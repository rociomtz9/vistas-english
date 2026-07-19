/**
 * Nodo de lección: tarjeta "página de libro" 64×74 con esquina doblada
 * (dog-ear), conectada por el spine vertical.
 *
 * status: 'done' | 'current' | 'locked'
 */
export default function UnitNode({ lesson, status, onClick }) {
  const clickable = status === 'current' || status === 'done'

  return (
    <div
      onClick={clickable ? onClick : undefined}
      className={`relative z-[1] flex h-[74px] items-center gap-4 ${clickable ? 'cursor-pointer' : ''}`}
    >
      {status === 'current' ? (
        <div className="relative h-[74px] w-16 shrink-0 animate-[vistaBob_1.9s_ease-in-out_infinite]">
          <div className="absolute -inset-1.5 rounded-[17px] border-[2.5px] border-yellow animate-[vistaPulse_1.9s_ease-out_infinite]" />
          <div className="relative h-[74px] w-16 rounded-[13px] bg-yellow shadow-node-yellow">
            <DogEar color="#FFD968" />
            <div className="absolute inset-0 grid place-items-center font-poppins text-[26px] font-extrabold text-yellow-ink">
              {lesson.lessonNumber}
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`relative h-[74px] w-16 shrink-0 rounded-[13px] ${
            status === 'done'
              ? 'bg-primary shadow-node-primary'
              : 'bg-[#EFEFF2] shadow-node-locked'
          }`}
        >
          <DogEar color={status === 'done' ? '#9C92F8' : '#F7F7F9'} />
          <div className="absolute inset-0 grid place-items-center">
            <span
              className={`font-poppins text-[26px] font-extrabold ${
                status === 'done' ? 'text-white' : 'text-[#C4C4CC]'
              }`}
            >
              {lesson.lessonNumber}
            </span>
          </div>
          {status === 'done' && (
            <div className="absolute -bottom-[7px] -right-2 rotate-[-9deg] rounded-md border-2 border-white bg-primary px-1.5 py-0.5 font-poppins text-[8px] font-extrabold tracking-[1px] text-white">
              LISTO
            </div>
          )}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div
          className={`truncate font-poppins text-[16.5px] font-extrabold ${
            status === 'locked' ? 'text-muted-2' : 'text-ink'
          }`}
        >
          {lesson.title}
        </div>
        {status === 'current' ? (
          <div className="mt-[3px] font-poppins text-xs font-extrabold tracking-[.4px] text-yellow-dark">
            EMPEZAR
          </div>
        ) : (
          <div className="mt-0.5 text-[11.5px] font-semibold text-muted-3">
            {status === 'done' ? 'Completado · Repasar' : 'Bloqueado'}
          </div>
        )}
      </div>
    </div>
  )
}

function DogEar({ color }) {
  return (
    <div
      className="absolute right-0 top-0 h-0 w-0 rounded-tr-[13px]"
      style={{
        borderTop: `18px solid ${color}`,
        borderLeft: '18px solid transparent',
      }}
    />
  )
}
