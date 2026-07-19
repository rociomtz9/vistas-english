import { BookmarkIcon, LockIcon } from '../common/Icon'
import { unitLabel } from '../../services/lessons'

/**
 * Tarjeta cabecera de unidad. Activa: violeta con contador y bookmark.
 * Bloqueada: gris con candado.
 */
export default function UnitCard({ unit, unlocked, completedCount }) {
  const label = unitLabel(unit.unitId).toUpperCase()

  if (!unlocked) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-[20px] bg-[#F0F0F3] px-[18px] py-4">
        <div>
          <div className="font-poppins text-[11px] font-bold tracking-[1.5px] text-muted-4">
            {label}
          </div>
          <div className="mt-0.5 font-poppins text-[19px] font-extrabold text-muted-1">
            {unit.name}
          </div>
          <div className="mt-px text-[13px] font-semibold text-[#AEAEB6]">
            {unit.description}
          </div>
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E4E4E9]">
          <LockIcon size={20} color="#AEAEB6" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-[20px] bg-primary px-[18px] py-4">
      <div>
        <div className="font-poppins text-[11px] font-bold tracking-[1.5px] text-white/[.78]">
          {label}
        </div>
        <div className="mt-0.5 font-poppins text-[19px] font-extrabold text-white">
          {unit.name}
        </div>
        <div className="mt-px text-[13px] font-semibold text-white/85">
          {unit.description}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <div className="rounded-full bg-white/[.22] px-[11px] py-1 font-poppins text-xs font-extrabold text-white">
          {completedCount}/{unit.lessons.length}
        </div>
        <button className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl border-none bg-white/[.22]">
          <BookmarkIcon />
        </button>
      </div>
    </div>
  )
}
