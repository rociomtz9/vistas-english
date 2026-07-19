import AudioButton from './AudioButton'
import ChoiceOption from './ChoiceOption'

/**
 * Pregunta de opción múltiple generada automáticamente.
 * type 'vocab': palabra grande + audio. type 'dialogue'/'grammar': texto
 * con hueco a completar.
 * Después de responder: la correcta en verde, la elegida incorrecta en
 * coral y el resto atenuado.
 */
export default function MultipleChoice({
  question,
  selected,
  answered,
  onSelect,
}) {
  const optionState = (i) => {
    if (!answered) return selected === i ? 'selected' : 'idle'
    if (i === question.correct) return 'correct'
    if (i === selected) return 'incorrect'
    return 'dimmed'
  }

  return (
    <main className="no-scrollbar flex flex-1 flex-col overflow-y-auto px-5 pb-2.5 pt-[26px]">
      <div className="font-poppins text-[11px] font-bold tracking-[1.5px] text-primary">
        {question.prompt}
      </div>

      {question.type === 'vocab' ? (
        <div className="mb-[30px] mt-3.5 flex items-center gap-3.5">
          <AudioButton text={question.speak} />
          <div className="font-poppins text-[30px] font-extrabold leading-tight text-ink [text-wrap:balance]">
            {question.word}
          </div>
        </div>
      ) : (
        <div className="mb-[30px] mt-3.5 rounded-2xl border-2 border-line bg-white px-[18px] py-4 font-nunito text-[16.5px] font-bold leading-relaxed text-ink">
          {question.text}
        </div>
      )}

      <div className="flex flex-col gap-3.5">
        {question.options.map((option, i) => (
          <ChoiceOption
            key={`${question.correct}-${i}-${option}`}
            index={i + 1}
            text={option}
            state={optionState(i)}
            onClick={!answered ? () => onSelect(i) : undefined}
          />
        ))}
      </div>
    </main>
  )
}
