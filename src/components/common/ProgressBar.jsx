/**
 * Barra de progreso: track #EDEDF0, relleno primario, animada.
 */
export default function ProgressBar({
  value = 0,
  max = 100,
  color = 'bg-primary',
  className = '',
}) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={`h-3 w-full overflow-hidden rounded-md bg-line-soft ${className}`}
    >
      <div
        className={`h-full rounded-md ${color} transition-[width] duration-500 ease-out`}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
