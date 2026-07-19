import UnitCard from './UnitCard'
import UnitNode from './UnitNode'

// Cada fila mide 74px de nodo + 26px de separación
const ROW = 100

/**
 * Timeline de una unidad: tarjeta cabecera + nodos conectados por el
 * spine vertical (base gris + overlay de progreso violeta claro).
 */
export default function UnitMap({
  unit,
  unlocked,
  statusFor,
  onOpenLesson,
  first = false,
}) {
  const doneCount = unit.lessons.filter(
    (l) => statusFor(l.lessonNumber) === 'done'
  ).length
  const spineHeight = (unit.lessons.length - 1) * ROW
  const progressHeight = Math.min(doneCount * ROW, spineHeight)

  return (
    <section>
      <div className={first ? 'mb-[22px]' : 'mb-[22px] mt-[30px]'}>
        <UnitCard unit={unit} unlocked={unlocked} completedCount={doneCount} />
      </div>

      <div className="relative pl-1">
        {spineHeight > 0 && (
          <div
            className="absolute left-[35px] top-[37px] w-[3px] rounded-sm bg-line-soft"
            style={{ height: spineHeight }}
          />
        )}
        {progressHeight > 0 && (
          <div
            className="absolute left-[35px] top-[37px] w-[3px] rounded-sm bg-primary-200"
            style={{ height: progressHeight }}
          />
        )}

        <div className="flex flex-col gap-[26px]">
          {unit.lessons.map((lesson) => (
            <UnitNode
              key={lesson.id}
              lesson={lesson}
              status={statusFor(lesson.lessonNumber)}
              onClick={() => onOpenLesson(unit.unitId, lesson.lessonNumber)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
