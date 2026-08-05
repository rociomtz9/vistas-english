import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../components/common/Button'
import LessonProgress from '../components/lesson/LessonProgress'
import MultipleChoice from '../components/lesson/MultipleChoice'
import FeedbackCorrect from '../components/feedback/FeedbackCorrect'
import FeedbackIncorrect from '../components/feedback/FeedbackIncorrect'
import LessonSummary from '../components/summary/LessonSummary'
import { getLesson, getNextLesson, unitLabel, getUnits } from '../services/lessons'
import { generateQuestions } from '../services/activities'
import { markLessonCompleted, getProgress } from '../services/progress'
import { registerActivity } from '../services/streak'
import { useAuth } from '../hooks/useAuth'

const PASS_THRESHOLD = 0.8

/**
 * Flujo de lección: preguntas generadas del contenido → feedback →
 * resumen. Con <80% de aciertos la lección no cuenta como completada.
 */
export default function LessonPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { unitId: unitIdParam, lessonId: lessonNumberParam } = useParams()
  const unitId = Number(unitIdParam)
  const lessonNumber = Number(lessonNumberParam)

  const lesson = getLesson(unitId, lessonNumber)

  // `attempt` fuerza regenerar preguntas al repetir la lección.
  const [attempt, setAttempt] = useState(0)
  const questions = useMemo(
    () => (lesson ? generateQuestions(lesson) : []),
    [lesson, attempt]
  )

  const [qIndex, setQIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [mistakes, setMistakes] = useState([])
  const [finished, setFinished] = useState(false)

  if (!lesson) {
    navigate('/', { replace: true })
    return null
  }

  const question = questions[qIndex]
  const isCorrect = selected === question?.correct

  const handleContinue = () => {
    if (selected === null) return
    if (selected === question.correct) {
      setCorrectCount((c) => c + 1)
    } else {
      // Se guarda el fallo para repasarlo al final de la lección.
      setMistakes((m) => [...m, { question, selectedIndex: selected }])
    }
    setAnswered(true)
  }

  const resetFlow = () => {
    setQIndex(0)
    setSelected(null)
    setAnswered(false)
    setCorrectCount(0)
    setMistakes([])
    setFinished(false)
  }

  const handleNext = () => {
    if (qIndex + 1 < questions.length) {
      setQIndex(qIndex + 1)
      setSelected(null)
      setAnswered(false)
    } else {
      const finalCorrect = correctCount
      const accuracy = finalCorrect / questions.length
      if (accuracy >= PASS_THRESHOLD) {
        markLessonCompleted(user?.id, unitId, lessonNumber, accuracy)
        registerActivity(user?.id)
      }
      setFinished(true)
    }
  }

  if (finished) {
    const accuracy = correctCount / questions.length
    const passed = accuracy >= PASS_THRESHOLD
    const progress = getProgress()
    const units = getUnits()
    const unit = units.find((u) => u.unitId === unitId)
    const completedCount = unit.lessons.filter((l) =>
      (progress[unitId] ?? []).includes(l.lessonNumber)
    ).length
    const next = getNextLesson(unitId, lessonNumber)

    return (
      <LessonSummary
        passed={passed}
        accuracy={accuracy}
        lessonLabel={`Lección ${lessonNumber} · ${lesson.title}`}
        unitLabel={`${unitLabel(unitId)} · ${lesson.unitName}`}
        completedCount={completedCount}
        totalLessons={unit.lessons.length}
        learned={lesson.vocabulary.slice(0, 3)}
        mistakes={mistakes}
        hasNextLesson={!!next}
        onOpenFlashcards={() => navigate(`/flashcards/${lesson.id}`)}
        onNextLesson={() => {
          if (!next) return navigate('/')
          resetFlow()
          navigate(`/leccion/${next.unitId}/${next.lessonNumber}`, {
            replace: true,
          })
        }}
        onRetry={() => {
          setAttempt((a) => a + 1)
          resetFlow()
        }}
        onBackToMap={() => navigate('/')}
      />
    )
  }

  return (
    <div className="flex h-screen flex-col bg-paper safe-top">
      <LessonProgress
        total={questions.length}
        filled={qIndex + (answered ? 1 : 0)}
        onExit={() => navigate('/')}
      />

      <MultipleChoice
        question={question}
        selected={selected}
        answered={answered}
        onSelect={setSelected}
      />

      {!answered ? (
        <div className="shrink-0 px-5 pb-[34px] pt-3.5 safe-bottom">
          <Button disabled={selected === null} onClick={handleContinue}>
            Continuar
          </Button>
        </div>
      ) : isCorrect ? (
        <FeedbackCorrect
          equation={feedbackEquation(question)}
          onNext={handleNext}
        />
      ) : (
        <FeedbackIncorrect
          equation={feedbackEquation(question)}
          onNext={handleNext}
        />
      )}
    </div>
  )
}

function feedbackEquation(question) {
  const correct = question.options[question.correct]
  return question.type === 'vocab'
    ? `${question.word} = ${correct}`
    : `La respuesta: ${correct}`
}
