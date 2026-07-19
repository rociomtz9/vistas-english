import { useAuth } from '../../hooks/useAuth'
import { CalendarIcon } from './Icon'

/**
 * Header del mapa: fondo violeta con base redondeada, pill de racha
 * (calendario + "N días") y avatar con inicial.
 */
export default function Header({ streak = 0 }) {
  const { user } = useAuth()

  const initial =
    user?.user_metadata?.name?.[0]?.toUpperCase() ??
    user?.email?.[0]?.toUpperCase() ??
    'A'

  return (
    <header className="relative z-10 shrink-0 rounded-b-[30px] bg-primary safe-top">
      <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-3.5">
        <div className="flex items-center gap-[7px] rounded-[14px] bg-white py-[7px] pl-[11px] pr-[13px]">
          <CalendarIcon />
          <span className="font-poppins text-base font-extrabold text-primary">
            {streak}
          </span>
          <span className="text-xs font-bold text-[#A5A2BE]">
            {streak === 1 ? 'día' : 'días'}
          </span>
        </div>

        <div className="grid h-11 w-11 place-items-center rounded-full border-[2.5px] border-white bg-primary-100 font-poppins text-base font-extrabold text-primary">
          {initial}
        </div>
      </div>
    </header>
  )
}
