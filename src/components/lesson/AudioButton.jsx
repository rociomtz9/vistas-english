import { SpeakerIcon } from '../common/Icon'

/**
 * Botón de audio: pronuncia el texto en inglés con SpeechSynthesis.
 */
export default function AudioButton({ text, size = 48, className = '', ...props }) {
  const speak = (e) => {
    e.stopPropagation()
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.9
    window.speechSynthesis.speak(utterance)
  }

  return (
    <button
      onClick={speak}
      aria-label={`Escuchar "${text}"`}
      className={`grid shrink-0 cursor-pointer place-items-center rounded-[14px] border-none bg-primary shadow-node-primary ${className}`}
      style={{ width: size, height: size }}
      {...props}
    >
      <SpeakerIcon />
    </button>
  )
}
