import { useMemo } from 'react'
import { AnalysisShareCard } from '../components/ShareCards'
import { ShareButton } from '../components/ShareButton'
import { useI18n } from '../i18n/I18nProvider'
import { fill, stageLabel } from '../i18n/locales'
import { useAppStore } from '../store/useAppStore'
import type { AppStage, Platform } from '../types'
import { APP_COLOR_PALETTE, PLATFORM_LABELS } from '../types'
import {
  average,
  collectDurationStats,
  sum,
} from '../utils/progress'

const PLATFORM_COLORS: Record<Platform, string> = {
  android: APP_COLOR_PALETTE[2],
  ios: APP_COLOR_PALETTE[1],
  web: APP_COLOR_PALETTE[0],
}

export function Analysis() {
  const { t } = useI18n()
  const apps = useAppStore((s) => s.apps)
  const stages = useAppStore((s) => s.stages)
  const visibleApps = useMemo(
    () => apps.filter((a) => a.status !== 'discontinued'),
    [apps],
  )
  const stats = useMemo(
    () => collectDurationStats(visibleApps, stages),
    [visibleApps, stages],
  )

  return (
    <div className="page">
      <div className="page-header compact">
        <h1>{t('analysis.title')}</h1>
        <div className="page-actions">
          <ShareButton
            filename="appdev-tracker-analysis.png"
            card={
              <AnalysisShareCard
                avgDays={average(stats.map((s) => s.days))}
                count={stats.length}
              />
            }
          />
        </div>
      </div>
      <StatsView apps={visibleApps} stages={stages} />
    </div>
  )
}

function StatsView({
  apps,
  stages,
}: {
  apps: ReturnType<typeof useAppStore.getState>['apps']
  stages: AppStage[]
}) {
  const { t } = useI18n()
  const stats = useMemo(() => collectDurationStats(apps, stages), [apps, stages])
  const byPlatform = useMemo(() => {
    const map: Record<Platform, number[]> = { android: [], ios: [], web: [] }
    for (const s of stats) map[s.platform].push(s.days)
    return map
  }, [stats])

  const byStageName = useMemo(() => {
    const map = new Map<
      string,
      { days: number[]; platform: Platform; stageKey: string; stageName: string }
    >()
    for (const s of stats) {
      const key = `${s.platform}:${s.stageKey}`
      const prev = map.get(key) ?? {
        days: [] as number[],
        platform: s.platform,
        stageKey: s.stageKey,
        stageName: s.stageName,
      }
      prev.days.push(s.days)
      map.set(key, prev)
    }
    return [...map.entries()]
      .map(([key, { days, platform, stageKey, stageName }]) => ({
        key,
        label: `${PLATFORM_LABELS[platform]} / ${stageLabel(t, stageKey, stageName)}`,
        platform,
        avg: average(days) ?? 0,
        total: sum(days),
        count: days.length,
      }))
      .sort((a, b) => b.avg - a.avg)
  }, [stats, t])

  const maxDays = Math.max(1, ...stats.map((s) => s.days))

  if (stats.length === 0) {
    return (
      <div className="empty">
        <p>{t('analysis.empty')}</p>
      </div>
    )
  }

  const overallColor = APP_COLOR_PALETTE[3]

  return (
    <div className="stats-layout">
      <section className="stat-cards">
        {(Object.keys(byPlatform) as Platform[]).map((p) => {
          const days = byPlatform[p]
          if (days.length === 0) return null
          const color = PLATFORM_COLORS[p]
          return (
            <div
              key={p}
              className="stat-card colored"
              style={{ ['--accent' as string]: color }}
            >
              <h3>{PLATFORM_LABELS[p]}</h3>
              <p className="stat-num" style={{ color }}>
                {average(days)}
              </p>
              <p className="muted">
                {fill(t('analysis.avgLine'), { count: days.length, total: sum(days) })}
              </p>
            </div>
          )
        })}
        <div
          className="stat-card colored"
          style={{ ['--accent' as string]: overallColor }}
        >
          <h3>{t('analysis.overall')}</h3>
          <p className="stat-num" style={{ color: overallColor }}>
            {average(stats.map((s) => s.days))}
          </p>
          <p className="muted">
            {fill(t('analysis.avgOverall'), { count: stats.length })}
          </p>
        </div>
      </section>

      <section>
        <h2 className="section-title">{t('analysis.byStage')}</h2>
        <ul className="bar-list">
          {byStageName.map((row, i) => {
            const color =
              PLATFORM_COLORS[row.platform] ??
              APP_COLOR_PALETTE[i % APP_COLOR_PALETTE.length]
            return (
              <li key={row.key}>
                <div className="bar-meta">
                  <span>{row.label}</span>
                  <span style={{ color }}>
                    {fill(t('analysis.avgShort'), { avg: row.avg, count: row.count })}
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.min(100, (row.avg / maxDays) * 100)}%`,
                      background: color,
                    }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <h2 className="section-title">{t('analysis.completedList')}</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('analysis.col.app')}</th>
                <th>{t('analysis.col.platform')}</th>
                <th>{t('analysis.col.stage')}</th>
                <th>{t('analysis.col.started')}</th>
                <th>{t('analysis.col.completed')}</th>
                <th>{t('analysis.col.days')}</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s, i) => (
                <tr key={`${s.appId}-${s.stageKey}-${i}`}>
                  <td>
                    <span
                      className="table-swatch"
                      style={{ background: s.appColor ?? PLATFORM_COLORS[s.platform] }}
                    />
                    {s.appName}
                  </td>
                  <td style={{ color: PLATFORM_COLORS[s.platform] }}>
                    {PLATFORM_LABELS[s.platform]}
                  </td>
                  <td>{stageLabel(t, s.stageKey, s.stageName)}</td>
                  <td>{s.startedAt}</td>
                  <td>{s.completedAt}</td>
                  <td>
                    <strong style={{ color: PLATFORM_COLORS[s.platform] }}>
                      {fill(t('analysis.days'), { n: s.days })}
                    </strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
