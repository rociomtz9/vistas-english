import index from '../data/vistas-lessons-index.json'
import gettingStarted from '../data/vistas-getting-started.json'
import unitLessons from '../data/vistas-units.json'

/*
 * Carga del curso completo: 11 unidades (Getting Started + Units 1-10),
 * 44 lecciones. El progreso se guarda con (unitId, lessonNumber).
 */

const allLessons = [...gettingStarted.lessons, ...unitLessons.lessons]
const byStringId = new Map(allLessons.map((l) => [l.id, l]))

export const course = index.course

/** Unidades en orden de estudio, con sus lecciones ordenadas. */
export function getUnits() {
  return index.units.map((unit) => ({
    unitId: unit.unitId,
    name: unit.name,
    description: unit.description,
    lessons: unit.lessons
      .map((id) => byStringId.get(id))
      .filter(Boolean)
      .sort((a, b) => a.lessonNumber - b.lessonNumber),
  }))
}

export function getLesson(unitId, lessonNumber) {
  return (
    allLessons.find(
      (l) => l.unitId === Number(unitId) && l.lessonNumber === Number(lessonNumber)
    ) ?? null
  )
}

export function getLessonByStringId(id) {
  return byStringId.get(id) ?? null
}

/** Lección siguiente en el orden del curso (cruza unidades). Null al final. */
export function getNextLesson(unitId, lessonNumber) {
  const units = getUnits()
  const unitIndex = units.findIndex((u) => u.unitId === Number(unitId))
  if (unitIndex === -1) return null

  const unit = units[unitIndex]
  const next = unit.lessons.find((l) => l.lessonNumber === Number(lessonNumber) + 1)
  if (next) return next

  return units[unitIndex + 1]?.lessons[0] ?? null
}

/** Etiqueta de la unidad para la UI ("Introducción" / "Unidad N"). */
export function unitLabel(unitId) {
  return Number(unitId) === 0 ? 'Introducción' : `Unidad ${unitId}`
}
