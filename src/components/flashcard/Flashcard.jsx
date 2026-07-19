import { useState } from 'react'
import FlipCard from './FlipCard'
import { TextButton } from '../common/Button'
import { BackIcon, ChevronLeftIcon, ChevronRightIcon } from '../common/Icon'

/**
 * Mazo de flashcards: cabecera, tarjeta con giro y navegación circular.
 */
export default function Flashcard({ unitLabel, cards, onBack, startIndex = 0 }) {
  const [index, setIndex] = useState(startIndex)
  const [flipped, setFlipped] = useState(false)
  const n = cards.length

  const go = (delta) => {
    setIndex((i) => (i + delta + n) % n)
    setFlipped(false)
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper safe-top">
      <div className="flex shrink-0 items-center gap-2.5 px-5 pb-1 pt-2.5">
        <button
          onClick={onBack}
          aria-label="Volver"
          className="-ml-2 grid h-9 w-9 cursor-pointer place-items-center border-none bg-transparent"
        >
          <BackIcon />
        </button>
        <div>
          <div className="font-poppins text-[11px] font-bold tracking-[1.5px] text-primary">
            VOCABULARIO
          </div>
          <div className="font-poppins text-[17px] font-extrabold text-ink">
            {unitLabel}
          </div>
        </div>
      </div>

      <main className="flex flex-1 flex-col justify-center px-7 py-2.5 pb-28">
        <FlipCard
          card={cards[index]}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
        />

        <div className="mt-[26px] flex items-center justify-between px-1.5">
          <NavCircle onClick={() => go(-1)} label="Anterior">
            <ChevronLeftIcon />
          </NavCircle>
          <div className="font-poppins text-[15px] font-extrabold text-muted-1">
            {index + 1}/{n} palabras
          </div>
          <NavCircle onClick={() => go(1)} label="Siguiente">
            <ChevronRightIcon />
          </NavCircle>
        </div>

        <TextButton onClick={onBack} className="mx-auto mt-[18px] block">
          Volver al resumen
        </TextButton>
      </main>
    </div>
  )
}

function NavCircle({ children, onClick, label }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="grid h-[52px] w-[52px] cursor-pointer place-items-center rounded-full border-2 border-line bg-white shadow-option"
    >
      {children}
    </button>
  )
}
