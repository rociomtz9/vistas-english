import { CheckIcon, CloseIcon } from '../common/Icon'

/**
 * Opción de respuesta.
 * state: 'idle' | 'selected' | 'correct' | 'incorrect' | 'dimmed'
 */
export default function ChoiceOption({ index, text, state = 'idle', onClick }) {
  const base =
    'flex w-full items-center gap-3.5 rounded-2xl border-2 border-line px-[18px] py-4 text-left'

  const styles = {
    idle: 'bg-white shadow-option cursor-pointer',
    selected:
      'bg-primary-50 shadow-[0_0_0_2.5px_#7B6EF6,0_5px_14px_rgba(123,110,246,.22)] cursor-pointer',
    correct: 'bg-mint-bg shadow-[0_0_0_2.5px_#6BCB77,0_5px_14px_rgba(107,203,119,.25)]',
    incorrect: 'bg-coral-bg shadow-[0_0_0_2.5px_#FF6B6B,0_5px_14px_rgba(255,107,107,.25)]',
    dimmed: 'bg-white opacity-50',
  }

  const textColor = {
    correct: 'text-mint-ink',
    incorrect: 'text-coral-ink',
  }

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`${base} ${styles[state] ?? styles.idle}`}
    >
      {state === 'correct' ? (
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] bg-mint">
          <CheckIcon />
        </span>
      ) : state === 'incorrect' ? (
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] bg-coral">
          <CloseIcon size={16} color="#fff" />
        </span>
      ) : (
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] border-2 border-line font-poppins text-[13px] font-bold text-muted-2">
          {index}
        </span>
      )}
      <span
        className={`font-nunito text-[17px] font-extrabold ${textColor[state] ?? 'text-ink'}`}
      >
        {text}
      </span>
    </button>
  )
}
