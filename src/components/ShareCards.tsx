import { useI18n } from '../i18n/I18nProvider'
import { stageLabel } from '../i18n/locales'
import type { App, AppStage } from '../types'
import { APP_COLOR_PALETTE, PLATFORM_LABELS } from '../types'
import { isAppReleased, platformProgress } from '../utils/progress'
import { AppAvatar } from './AppAvatar'

export function HomeShareCard({
  apps,
  stages,
}: {
  apps: App[]
  stages: AppStage[]
}) {
  const active = apps.filter(
    (a) => a.status !== 'discontinued' && !isAppReleased(a, stages),
  )
  return (
    <div className="share-card-body">
      <header className="share-card-brand">
        <span className="brand-mark tiny">
          {APP_COLOR_PALETTE.map((c) => (
            <span key={c} className="brand-tile" style={{ background: c }} />
          ))}
        </span>
        <strong>AppDev Tracker</strong>
      </header>
      <h2>Apps in progress</h2>
      <ul className="share-app-list">
        {active.slice(0, 5).map((app) => (
          <li key={app.id}>
            <AppAvatar app={app} size={28} />
            <span>{app.name}</span>
            <span className="share-meta">
              {app.enabledPlatforms.map((p) => PLATFORM_LABELS[p]).join(' · ')}
            </span>
          </li>
        ))}
        {active.length === 0 && <li>No active apps</li>}
      </ul>
    </div>
  )
}

export function AppDetailShareCard({
  app,
  stages,
}: {
  app: App
  stages: AppStage[]
}) {
  const { t } = useI18n()
  return (
    <div className="share-card-body">
      <header className="share-card-brand">
        <AppAvatar app={app} size={36} />
        <strong>{app.name}</strong>
      </header>
      <h2>Development progress</h2>
      <ul className="share-progress">
        {app.enabledPlatforms.map((p) => {
          const prog = platformProgress(stages, app.id, p)
          const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0
          return (
            <li key={p}>
              <div className="share-progress-row">
                <span>{PLATFORM_LABELS[p]}</span>
                <span>
                  {prog.done}/{prog.total}
                </span>
              </div>
              <div className="share-bar">
                <div style={{ width: `${pct}%`, background: app.color }} />
              </div>
              <p>
                {prog.current
                  ? stageLabel(t, prog.current.stageKey, prog.current.stageName)
                  : prog.total
                    ? t('stage.done')
                    : '—'}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function AnalysisShareCard({
  avgDays,
  count,
}: {
  avgDays: number | null
  count: number
}) {
  return (
    <div className="share-card-body">
      <header className="share-card-brand">
        <span className="brand-mark tiny">
          {APP_COLOR_PALETTE.map((c) => (
            <span key={c} className="brand-tile" style={{ background: c }} />
          ))}
        </span>
        <strong>AppDev Tracker</strong>
      </header>
      <h2>Analysis snapshot</h2>
      <p className="share-stat" style={{ color: APP_COLOR_PALETTE[3] }}>
        {avgDays ?? '—'}
        <small> avg days</small>
      </p>
      <p className="share-meta">{count} completed stages</p>
    </div>
  )
}

export function PlatformShareCard({
  app,
  stages,
  platform,
}: {
  app: App
  stages: AppStage[]
  platform: App['enabledPlatforms'][number]
}) {
  const { t } = useI18n()
  const prog = platformProgress(stages, app.id, platform)
  const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0
  return (
    <div className="share-card-body">
      <header className="share-card-brand">
        <AppAvatar app={app} size={36} />
        <strong>
          {app.name} · {PLATFORM_LABELS[platform]}
        </strong>
      </header>
      <h2>{PLATFORM_LABELS[platform]}</h2>
      <div className="share-progress-row">
        <span>
          {prog.done}/{prog.total}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="share-bar">
        <div style={{ width: `${pct}%`, background: app.color }} />
      </div>
      <ul className="share-progress">
        {prog.stages.map((s) => (
          <li key={s.id}>
            {s.isCompleted ? '✓' : '○'} {stageLabel(t, s.stageKey, s.stageName)}
            {s.startedAt && s.completedAt
              ? `  ${s.startedAt} → ${s.completedAt}`
              : s.startedAt
                ? `  ${s.startedAt} →`
                : ''}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function DayShareCard({
  date,
  items,
}: {
  date: string
  items: {
    appName: string
    appColor: string
    platform: string
    stageName: string
    kind: string
  }[]
}) {
  return (
    <div className="share-card-body">
      <header className="share-card-brand">
        <span className="brand-mark tiny">
          {APP_COLOR_PALETTE.map((c) => (
            <span key={c} className="brand-tile" style={{ background: c }} />
          ))}
        </span>
        <strong>AppDev Tracker</strong>
      </header>
      <h2>{date}</h2>
      {items.length === 0 ? (
        <p className="share-meta">No items</p>
      ) : (
        <ul className="share-progress">
          {items.map((it, i) => (
            <li key={`${it.appName}-${it.stageName}-${it.kind}-${i}`}>
              <span
                className="table-swatch"
                style={{ background: it.appColor }}
              />
              {it.appName} · {it.platform} / {it.stageName}
              <span className="share-meta"> {it.kind}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
