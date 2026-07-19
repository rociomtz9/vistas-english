import { useNavigate, useParams } from 'react-router-dom'
import Flashcard from '../components/flashcard/Flashcard'
import Navigation from '../components/common/Navigation'
import {
  getLessonByStringId,
  getUnits,
  unitLabel,
} from '../services/lessons'
import { generateFlashcards } from '../services/activities'
import { getProgress, lessonStatus } from '../services/progress'

/**
 * Flashcards del vocabulario de una lección. Sin parámetro muestra la
 * lección en curso.
 */
export default function FlashcardsPage() {
  const navigate = useNavigate()
  const { lessonId } = useParams()

  const lesson = lessonId ? getLessonByStringId(lessonId) : currentLesson()
  if (!lesson) {
    navigate('/', { replace: true })
    return null
  }

  const cards = generateFlashcards(lesson)

  return (
    <div className="pb-20">
      <Flashcard
        unitLabel={`${unitLabel(lesson.unitId)} · ${lesson.title}`}
        cards={cards}
        onBack={() => navigate(-1)}
      />
      <Navigation />
    </div>
  )
}

/** Primera lección desbloqueada sin completar; si no hay, la primera. */
function currentLesson() {
  const units = getUnits()
  const progress = getProgress()
  for (let i = 0; i < units.length; i++) {
    for (const lesson of units[i].lessons) {
      if (lessonStatus(progress, units, i, lesson.lessonNumber) === 'current') {
        return lesson
      }
    }
  }
  return units[0]?.lessons[0] ?? null
}
