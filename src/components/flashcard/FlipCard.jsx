import AudioButton from '../lesson/AudioButton'
import { FlipIcon } from '../common/Icon'

/**
 * Tarjeta con giro 3D: frente violeta (inglés + audio),
 * reverso verde menta (español + definición).
 */
export default function FlipCard({ card, flipped, onFlip }) {
  return (
    <div
      onClick={onFlip}
      className="h-[440px] cursor-pointer"
      style={{ perspective: '1200px' }}
    >
      <div
        className="relative h-full w-full transition-transform duration-[550ms]"
        style={{
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transformStyle: 'preserve-3d',
          transitionTimingFunction: 'cubic-bezier(.4,.1,.2,1)',
        }}
      >
        {/* frente */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-[22px] rounded-[28px] bg-primary p-[30px] shadow-[0_16px_36px_rgba(123,110,246,.35)]"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          <div className="font-poppins text-[11px] font-bold tracking-[2px] text-white/65">
            INGLÉS
          </div>
          <div className="text-center font-poppins text-[34px] font-extrabold leading-[1.2] text-white [text-wrap:pretty]">
            {card.en}
          </div>
          <AudioButton
            text={card.en}
            size={52}
            className="!rounded-2xl !bg-white/[.22] !shadow-none"
          />
          <div className="absolute bottom-6 flex items-center gap-[7px] text-[12.5px] font-bold text-white/60">
            <FlipIcon />
            Toca para ver la traducción
          </div>
        </div>

        {/* reverso */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-[28px] border-2 border-mint-border bg-mint-bg p-[30px] shadow-[0_16px_36px_rgba(107,203,119,.25)]"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="font-poppins text-[11px] font-bold tracking-[2px] text-[#7FB98A]">
            ESPAÑOL
          </div>
          <div className="text-center font-poppins text-[32px] font-extrabold leading-[1.2] text-mint-ink [text-wrap:pretty]">
            {card.es}
          </div>
          {card.def && (
            <div className="max-w-[260px] text-center text-[15.5px] font-bold leading-[1.5] text-[#5B8A64] [text-wrap:pretty]">
              {card.def}
            </div>
          )}
          <div className="absolute bottom-6 text-[12.5px] font-bold text-[#8FBD98]">
            Toca para volver
          </div>
        </div>
      </div>
    </div>
  )
}
