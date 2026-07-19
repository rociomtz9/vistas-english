const VARIANTS = {
  yellow: 'bg-yellow text-yellow-ink shadow-cta-yellow',
  primary: 'bg-primary text-white shadow-node-primary',
  mint: 'bg-mint text-white shadow-cta-mint',
}

/**
 * Botón CTA del design system: flat, full-width, radius 16px,
 * Poppins 800 MAYÚSCULAS. Deshabilitado: gris sin sombra.
 */
export default function Button({
  children,
  variant = 'yellow',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      disabled={disabled}
      className={`
        w-full rounded-2xl border-none p-[17px] font-poppins text-base font-extrabold
        uppercase tracking-[1px] transition-colors duration-150 select-none cursor-pointer
        ${disabled ? 'bg-disabled-bg text-disabled-text shadow-none pointer-events-none' : VARIANTS[variant] ?? VARIANTS.yellow}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  )
}

/** Link de texto secundario (ej. "Volver al mapa"). */
export function TextButton({ children, className = '', ...props }) {
  return (
    <button
      className={`border-none bg-transparent p-2.5 font-poppins text-sm font-bold text-primary cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
