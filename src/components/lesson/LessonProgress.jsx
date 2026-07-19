import { CloseIcon } from '../common/Icon'

/**
 * Barra superior de lección: botón X + segmentos de progreso.
 */
export default function LessonProgress({ total = 7, filled = 0, onExit }) {
  return (
    <div className="flex shrink-0 items-center gap-3 px-5 pb-1.5 pt-2.5">
      <button
        onClick={onExit}
        aria-label="Salir de la lección"
        className="-ml-2 grid h-9 w-9 shrink-0 cursor-pointer place-items-center border-none bg-transparent"
      >
        <CloseIcon />
      </button>
      <div className="flex flex-1 gap-[5px]">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={`h-[13px] flex-1 rounded-[7px] ${i < filled ? 'bg-primary' : 'bg-[#E9E9EE]'}`}
          />
        ))}
      </div>
    </div>
  )
}
