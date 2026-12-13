import type { HTMLAttributes, KeyboardEvent, MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n/I18nProvider'
import { stageLabel } from '../i18n/locales'
import type { App, AppStage } from '../types'
import { PLATFORM_LABELS } from '../types'
import { platformProgress } from '../utils/progress'
import { AppAvatar } from './AppAvatar'
import { Icon } from './Icon'
import { IconButton } from './IconButton'

interface Props {
  app: App
  stages: AppStage[]
  onDiscontinue?: (id: string) => void
  onRestore?: (id: string) => void
  dragHandleProps?: HTMLAttributes<HTMLButtonElement>
}

export function AppCard({
  app,
  stages,
  onDiscontinue,
  onRestore,
  dragHandleProps,
}: Props) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const discontinued = app.status === 'discontinued'

  function openDetail() {
    navigate(`/apps/${app.id}`)
  }

  function onCardClick(e: MouseEvent) {
    const target = e.target as HTMLElement
    if (target.closest('[data-no-nav]')) return
    openDetail()
  }

  function onCardKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openDetail()
    }
  }

  return (
    <article
      className={`app-card app-card-clickable ${discontinued ? 'discontinued' : ''}`}
      style={{ ['--app-color' as string]: app.color }}
      role="link"
      tabIndex={0}
      aria-label={`${app.name}の工程を開く`}
      onClick={onCardClick}
      onKeyDown={onCardKeyDown}
    >
      <div className="app-card-body">
        <div className="app-card-head">
          <div className="app-card-identity">
            {dragHandleProps && (
              <button
                type="button"
                className="drag-handle"
                aria-label="並べ替え"
                data-no-nav
                {...dragHandleProps}
              >
                <Icon name="drag_indicator" />
              </button>
            )}
            <AppAvatar app={app} size={40} />
            <h2 className="app-card-title">{app.name}</h2>
          </div>
          <div className="app-card-actions" data-no-nav>
            {discontinued && onRestore ? (
              <IconButton
                icon="undo"
                label="開発に戻す"
                tone="tonal"
                onClick={(e) => {
                  e.stopPropagation()
                  onRestore(app.id)
                }}
              />
            ) : (
              onDiscontinue && (
                <IconButton
                  icon="block"
                  label={`${app.name}を開発中止`}
                  tone="danger"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (confirm(`「${app.name}」を開発中止にしますか？`)) {
                      onDiscontinue(app.id)
                    }
                  }}
                />
              )
            )}
          </div>
        </div>
        <ul className="platform-progress-list">
          {app.enabledPlatforms.map((platform) => {
            const prog = platformProgress(stages, app.id, platform)
            const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0
            return (
              <li key={platform}>
                <div className="pp-row">
                  <span className="pp-label">{PLATFORM_LABELS[platform]}</span>
                  <span className="pp-count">
                    {prog.done}/{prog.total}
                  </span>
                </div>
                <div className="pp-bar" aria-hidden>
                  <div className="pp-fill" style={{ width: `${pct}%` }} />
                </div>
                <p className="pp-current">
                  {prog.current
                    ? stageLabel(t, prog.current.stageKey, prog.current.stageName)
                    : prog.total > 0
                      ? t('stage.done')
                      : '—'}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </article>
  )
}
