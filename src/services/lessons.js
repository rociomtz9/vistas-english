/*
 * Carga del contenido del curso. Hay dos conjuntos posibles:
 *   - 'real'   : los 3 JSON del curso en src/data/ (material editorial de
 *                terceros, NO versionado; existen solo en la máquina local).
 *   - 'sample' : datos de ejemplo en src/data/sample/ (sí versionados), para
 *                que el repositorio público compile y sea navegable.
 *
 * Se elige con VITE_CONTENT_SET (por defecto 'sample'). Con import.meta.glob
 * eager la resolución es síncrona y el build NO falla si faltan archivos:
 * simplemente no aparecen en el glob. Si se pide 'real' y no están, se lanza
 * un error CLARO (fail-loud) en vez de servir el ejemplo por accidente.
 */

const CONTENT_SET = import.meta.env.VITE_CONTENT_SET ?? 'sample'

const realFiles = import.meta.glob('../data/vistas-*.json', { eager: true })
const sampleFiles = import.meta.glob('../data/sample/*.json', { eager: true })

function pickFile(files, needle) {
  const key = Object.keys(files).find((k) => k.includes(needle))
  if (!key) return null
  const mod = files[key]
  return mod.default ?? mod
}

function loadContent() {
  const files = CONTENT_SET === 'real' ? realFiles : sampleFiles
  const index = pickFile(files, 'lessons-index')
  const gettingStarted = pickFile(files, 'getting-started')
  const unitLessons = pickFile(files, 'units')

  if (!index || !gettingStarted || !unitLessons) {
    const dir = CONTENT_SET === 'real' ? 'src/data/vistas-*.json' : 'src/data/sample/*.json'
    throw new Error(
      `[lessons] VITE_CONTENT_SET="${CONTENT_SET}" pero no se encontró el contenido en ${dir}. ` +
        `El repositorio público no incluye el contenido del curso: usa VITE_CONTENT_SET=sample, ` +
        `o coloca los JSON reales en src/data/ y usa VITE_CONTENT_SET=real.`
    )
  }
  return { index, gettingStarted, unitLessons }
}

const { index, gettingStarted, unitLessons } = loadContent()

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
