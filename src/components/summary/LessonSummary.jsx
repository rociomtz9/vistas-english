import Button, { TextButton } from '../common/Button'
import Card from '../common/Card'
import ProgressBar from '../common/ProgressBar'
import { StarIcon } from '../common/Icon'

/**
 * Fin de lección. Aprobada (≥80%): estrellas + desbloqueo. Reprobada:
 * variante "sigue practicando" con reintento.
 */
export default function LessonSummary({
  passed,
  accuracy,
  lessonLabel,
  unitLabel,
  completedCount,
  totalLessons,
  learned,
  mistakes = [],
  hasNextLesson,
  onOpenFlashcards,
  onNextLesson,
  onRetry,
  onBackToMap,
}) {
  const percent = Math.round(accuracy * 100)

  return (
    <div className="flex min-h-screen flex-col bg-paper safe-top">
      <main className="flex flex-1 flex-col items-center overflow-y-auto px-6 pb-2.5 pt-[30px] text-center">
        {passed ? (
          <div className="relative mb-2.5 mt-4 h-[100px] w-[170px]">
            <StarIcon
              size={42}
              className="absolute left-0 top-[34px] opacity-85 animate-[vistaFloat_2.4s_ease-in-out_infinite]"
            />
            <StarIcon
              size={76}
              className="absolute left-[47px] top-1.5 animate-[vistaFloat3_2.4s_ease-in-out_infinite]"
              style={{ filter: 'drop-shadow(0 8px 16px rgba(224,168,31,.4))' }}
            />
            <StarIcon
              size={34}
              className="absolute right-0 top-[22px] opacity-70 animate-[vistaFloat2_2.4s_ease-in-out_infinite]"
            />
          </div>
        ) : (
          <div className="relative mb-2.5 mt-4 grid h-[100px] w-[170px] place-items-center">
            <StarIcon
              size={76}
              color="#D5D5DB"
              className="animate-[vistaFloat3_2.4s_ease-in-out_infinite]"
            />
          </div>
        )}

        <h1
          className={`font-poppins text-[26px] font-extrabold ${passed ? 'text-primary' : 'text-ink'}`}
        >
          {passed ? '¡Lección completada!' : '¡Casi lo logras!'}
        </h1>
        <div className="mt-1 text-[15px] font-bold text-muted-1">{lessonLabel}</div>

        <Card className="mt-[26px] w-full text-left">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="font-poppins text-[11px] font-bold tracking-[1.5px] text-muted-4">
              TU RESULTADO
            </div>
            <div
              className={`font-poppins text-[13px] font-extrabold ${passed ? 'text-mint-bright' : 'text-coral'}`}
            >
              {percent}%
            </div>
          </div>
          <ProgressBar value={percent} color={passed ? 'bg-mint' : 'bg-coral'} />
          <div className="mt-2 text-[12.5px] font-bold text-muted-1">
            {passed
              ? 'Superaste el 80% necesario para avanzar'
              : 'Necesitas 80% de aciertos para desbloquear la siguiente'}
          </div>
        </Card>

        <Card className="mt-3.5 w-full text-left">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="font-poppins text-[11px] font-bold tracking-[1.5px] text-muted-4">
              {unitLabel.toUpperCase()}
            </div>
            <div className="font-poppins text-[13px] font-extrabold text-primary">
              {completedCount}/{totalLessons}
            </div>
          </div>
          <ProgressBar value={completedCount} max={totalLessons} />
          <div className="mt-2 text-[12.5px] font-bold text-muted-1">
            {completedCount} de {totalLessons} lecciones completadas
          </div>
        </Card>

        {mistakes.length > 0 && (
          <Card className="mt-3.5 w-full text-left">
            <div className="mb-3 font-poppins text-[11px] font-bold tracking-[1.5px] text-muted-4">
              REPASA LO QUE FALLASTE
            </div>
            <div className="flex flex-col gap-2.5">
              {mistakes.map((m, i) => (
                <MistakeRow key={i} mistake={m} />
              ))}
            </div>
          </Card>
        )}

        {passed && learned.length > 0 && (
          <Card className="mt-3.5 w-full text-left">
            <div className="mb-[11px] font-poppins text-[11px] font-bold tracking-[1.5px] text-muted-4">
              APRENDISTE
            </div>
            <div
              onClick={onOpenFlashcards}
              className="flex cursor-pointer flex-wrap gap-2"
            >
              {learned.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-primary-50 px-[13px] py-1.5 text-[13px] font-extrabold text-primary-dark"
                >
                  {item}
                </span>
              ))}
            </div>
          </Card>
        )}
      </main>

      <div className="flex shrink-0 flex-col gap-3 px-5 pb-[30px] pt-3.5 safe-bottom">
        {passed ? (
          <Button onClick={onNextLesson}>
            {hasNextLesson ? 'Siguiente lección' : 'Volver al mapa'}
          </Button>
        ) : (
          <Button onClick={onRetry}>Repetir lección</Button>
        )}
        <TextButton onClick={onBackToMap}>Volver al mapa</TextButton>
      </div>
    </div>
  )
}

/**
 * Una fila de repaso: el enunciado (palabra o diálogo con hueco), la
 * respuesta elegida (coral) y la correcta (verde).
 */
function MistakeRow({ mistake }) {
  const { question, selectedIndex } = mistake
  const prompt = question.type === 'vocab' ? question.word : question.text
  const yours = question.options[selectedIndex]
  const right = question.options[question.correct]

  return (
    <div className="rounded-xl border border-line bg-[#FAFAFA] px-3.5 py-2.5">
      <div className="text-[13.5px] font-extrabold text-ink">{prompt}</div>
      <div className="mt-1.5 text-[12.5px] font-bold text-coral">
        Marcaste: {yours}
      </div>
      <div className="text-[12.5px] font-bold text-mint-bright">
        Correcta: {right}
      </div>
    </div>
  )
}
