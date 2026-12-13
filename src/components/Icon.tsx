interface Props {
  name: string
  className?: string
  filled?: boolean
}

/** Material Symbols Outlined */
export function Icon({ name, className = '', filled = false }: Props) {
  return (
    <span
      className={`material-symbols-outlined icon ${filled ? 'filled' : ''} ${className}`.trim()}
      aria-hidden
    >
      {name}
    </span>
  )
}
