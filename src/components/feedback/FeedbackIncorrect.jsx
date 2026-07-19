import Button from '../common/Button'
import { CloseIcon } from '../common/Icon'

/**
 * Panel inferior de respuesta incorrecta (coral). No hay pantalla diseñada
 * aún: replica la estructura del feedback correcto con la paleta coral
 * definida en el design system.
 */
export default function FeedbackIncorrect({ equation, onNext }) {
  return (
    <div className="shrink-0 animate-[vistaSlideUp_.35s_ease-out] rounded-t-[26px] border-t-2 border-coral-border bg-coral-bg px-5 pb-6 pt-[22px] safe-bottom">
      <div className="mb-[18px] flex items-center gap-3.5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-coral shadow-[0_5px_14px_rgba(255,107,107,.35)]">
          <CloseIcon size={26} color="#fff" />
        </div>
        <div className="flex-1">
          <div className="font-poppins text-[23px] font-extrabold text-coral">
            No pasa nada
          </div>
          <div className="mt-px text-[13.5px] font-bold text-coral-ink">
            La respuesta correcta: {equation}
          </div>
        </div>
      </div>
      <Button onClick={onNext}>Siguiente</Button>
    </div>
  )
}
