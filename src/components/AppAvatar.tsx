import type { App } from '../types'

interface Props {
  app: Pick<App, 'name' | 'color' | 'iconDataUrl'>
  size?: number
  className?: string
}

export function AppAvatar({ app, size = 40, className = '' }: Props) {
  const initial = (app.name.trim().charAt(0) || '?').toUpperCase()

  if (app.iconDataUrl) {
    return (
      <img
        src={app.iconDataUrl}
        alt=""
        className={`app-avatar ${className}`.trim()}
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <span
      className={`app-avatar app-avatar-fallback ${className}`.trim()}
      style={{
        width: size,
        height: size,
        background: app.color,
        fontSize: size * 0.42,
      }}
      aria-hidden
    >
      {initial}
    </span>
  )
}
