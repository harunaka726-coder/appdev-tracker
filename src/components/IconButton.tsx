import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'

type Tone = 'standard' | 'tonal' | 'filled' | 'danger'

interface BaseProps {
  icon: string
  label: string
  tone?: Tone
  filledIcon?: boolean
  className?: string
}

type ButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'>

export function IconButton({
  icon,
  label,
  tone = 'standard',
  filledIcon,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`icon-btn m3-${tone} ${className}`.trim()}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon name={icon} filled={filledIcon} />
    </button>
  )
}

export function IconLink({
  icon,
  label,
  to,
  tone = 'standard',
  filledIcon,
  className = '',
}: BaseProps & { to: string }) {
  return (
    <Link
      to={to}
      className={`icon-btn m3-${tone} ${className}`.trim()}
      aria-label={label}
      title={label}
    >
      <Icon name={icon} filled={filledIcon} />
    </Link>
  )
}

export function Fab({
  icon,
  label,
  onClick,
  children,
}: {
  icon: string
  label: string
  onClick?: () => void
  children?: ReactNode
}) {
  return (
    <button type="button" className="fab" aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} />
      {children}
    </button>
  )
}
