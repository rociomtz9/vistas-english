import Button from '../common/Button'
import { CheckIcon } from '../common/Icon'

/**
 * Panel inferior de respuesta correcta (verde menta, se desliza hacia arriba).
 */
export default function FeedbackCorrect({ equation, onNext }) {
  return (
    <div className="shrink-0 animate-[vistaSlideUp_.35s_ease-out] rounded-t-[26px] border-t-2 border-mint-border bg-mint-panel px-5 pb-6 pt-[22px] safe-bottom">
      <div className="mb-[18px] flex items-center gap-3.5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-mint shadow-cta-mint">
          <CheckIcon size={26} />
        </div>
        <div className="flex-1">
          <div className="font-poppins text-[23px] font-extrabold text-mint-bright">
            ¡Excelente!
          </div>
          <div className="mt-px text-[13.5px] font-bold text-[#6E9E76]">
            {equation}
          </div>
        </div>
      </div>
      <Button onClick={onNext}>Siguiente</Button>
    </div>
  )
}
