import { NavLink } from 'react-router-dom'
import { HomeIcon, CardsIcon, PersonIcon } from './Icon'

const ACTIVE = '#7B6EF6'
const INACTIVE = '#B4B4BC'

const TABS = [
  { to: '/', label: 'Aprender', Icon: HomeIcon },
  { to: '/flashcards', label: 'Tarjetas', Icon: CardsIcon },
  { to: '/perfil', label: 'Perfil', Icon: PersonIcon },
]

/**
 * Barra de navegación inferior con íconos SVG.
 */
export default function Navigation() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t-[1.5px] border-[#F0F0F3] bg-white safe-bottom">
      <div className="mx-auto flex max-w-md items-start justify-around px-3 pb-4 pt-2.5">
        {TABS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className="flex flex-1 flex-col items-center gap-1"
          >
            {({ isActive }) => (
              <>
                <Icon color={isActive ? ACTIVE : INACTIVE} active={isActive} />
                <span
                  className="font-poppins text-[11px] font-bold"
                  style={{ color: isActive ? ACTIVE : INACTIVE }}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
