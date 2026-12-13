import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { IconButton } from '../components/IconButton'
import { DayShareCard } from '../components/ShareCards'
import { ShareButton } from '../components/ShareButton'
import { useI18n } from '../i18n/I18nProvider'
import { stageLabel } from '../i18n/locales'
import { useAppStore } from '../store/useAppStore'
import type { AppStage } from '../types'
import { PLATFORM_LABELS } from '../types'
import {
  getMonthGrid,
  monthLabel,
  parseISODate,
  toISODate,
  todayISODate,
} from '../utils/dates'

interface DayHit {
  stage: AppStage
  appName: string
  appColor: string
  kind: 'started' | 'completed' | 'target' | 'span'
}

interface SpanBar {
  id: string
  appName: string
  appColor: string
  stageName: string
  platform: AppStage['platform']
  startKey: string
  endKey: string
  stage: AppStage
}

export function CalendarPage() {
  const { t } = useI18n()
  const apps = useAppStore((s) => s.apps)
  const stages = useAppStore((s) => s.stages)
  const visibleApps = useMemo(
    () => apps.filter((a) => a.status !== 'discontinued'),
    [apps],
  )

  return <CalendarView title={t('calendar.title')} apps={visibleApps} stages={stages} />
}

function CalendarView({
  title,
  apps,
  stages,
}: {
  title: string
  apps: ReturnType<typeof useAppStore.getState>['apps']
  stages: AppStage[]
}) {
  const today = todayISODate()
  const initial = parseISODate(today)
  const { t } = useI18n()
  const [year, setYear] = useState(initial.getFullYear())
  const [month, setMonth] = useState(initial.getMonth())
  const [selected, setSelected] = useState<string | null>(today)
  const calendarRef = useRef<HTMLDivElement>(null)

  const appMap = useMemo(() => new Map(apps.map((a) => [a.id, a])), [apps])

  const spans = useMemo(() => {
    const list: SpanBar[] = []
    for (const stage of stages) {
      const app = appMap.get(stage.appId)
      if (!app || !stage.startedAt) continue
      const end =
        stage.completedAt ??
        (stage.isCompleted ? stage.startedAt : today)
      if (!end) continue
      const start = stage.startedAt
      if (start === end && !stage.completedAt) {
        // single day in-progress still gets a short span for visibility
      }
      list.push({
        id: stage.id,
        appName: app.name,
        appColor: app.color,
        stageName: stageLabel(t, stage.stageKey, stage.stageName),
        platform: stage.platform,
        startKey: start <= end ? start : end,
        endKey: start <= end ? end : start,
        stage,
      })
    }
    return list
  }, [stages, appMap, today, t])

  const eventsByDay = useMemo(() => {
    const map = new Map<string, DayHit[]>()

    function push(date: string, ev: DayHit) {
      const list = map.get(date) ?? []
      list.push(ev)
      map.set(date, list)
    }

    for (const stage of stages) {
      const app = appMap.get(stage.appId)
      if (!app) continue
      const base = { stage, appName: app.name, appColor: app.color }
      if (stage.startedAt) push(stage.startedAt, { ...base, kind: 'started' })
      if (stage.completedAt) push(stage.completedAt, { ...base, kind: 'completed' })
      if (stage.targetDate) push(stage.targetDate, { ...base, kind: 'target' })
    }

    for (const span of spans) {
      const start = parseISODate(span.startKey)
      const end = parseISODate(span.endKey)
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const key = toISODate(d)
        push(key, {
          stage: span.stage,
          appName: span.appName,
          appColor: span.appColor,
          kind: 'span',
        })
      }
    }

    return map
  }, [stages, appMap, spans])

  const grid = getMonthGrid(year, month)
  const weeks: (Date | null)[][] = []
  for (let i = 0; i < grid.length; i += 7) {
    weeks.push(grid.slice(i, i + 7))
  }

  const selectedEvents = selected
    ? (eventsByDay.get(selected) ?? []).filter(
        (e, idx, arr) =>
          // prefer unique stages; show span + markers
          arr.findIndex((x) => x.stage.id === e.stage.id && x.kind === e.kind) ===
          idx,
      )
    : []

  function shiftMonth(delta: number) {
    const d = new Date(year, month + delta, 1)
    setYear(d.getFullYear())
    setMonth(d.getMonth())
  }

  const kindLabel: Record<DayHit['kind'], string> = {
    started: '着手',
    completed: '完了',
    target: '予定',
    span: '期間中',
  }

  return (
    <div className="page">
      <div className="page-header compact">
        <h1>{title}</h1>
      </div>
    <div className="calendar-layout">
      <div className="calendar-panel" ref={calendarRef}>
        <div className="cal-nav">
          <div className="cal-nav-month">
            <IconButton icon="chevron_left" label="前月" onClick={() => shiftMonth(-1)} />
            <h2>{monthLabel(year, month)}</h2>
            <IconButton icon="chevron_right" label="翌月" onClick={() => shiftMonth(1)} />
          </div>
          <span data-share-ignore>
            <ShareButton
              captureRef={calendarRef}
              filename="appdev-tracker-calendar.png"
              label={t('share.calendar')}
              className="cal-share"
            />
          </span>
        </div>
        <div className="cal-weekdays">
          {['日', '月', '火', '水', '木', '金', '土'].map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>

        <div className="cal-weeks">
          {weeks.map((week, wi) => {
            const weekKeys = week.map((d) => (d ? toISODate(d) : null))
            const weekStart = week.find(Boolean)
            const weekEnd = [...week].reverse().find(Boolean)
            if (!weekStart || !weekEnd) {
              return (
                <div key={`w-${wi}`} className="cal-week">
                  <div className="cal-week-days">
                    {week.map((_, i) => (
                      <div key={i} className="cal-cell empty" />
                    ))}
                  </div>
                </div>
              )
            }
            const ws = toISODate(weekStart)
            const we = toISODate(weekEnd)

            const weekSpans = spans
              .filter((s) => s.startKey <= we && s.endKey >= ws)
              .map((s) => {
                const startIdx = weekKeys.findIndex(
                  (k) => k && k >= s.startKey && k <= s.endKey,
                )
                let endIdx = -1
                for (let i = weekKeys.length - 1; i >= 0; i--) {
                  const k = weekKeys[i]
                  if (k && k >= s.startKey && k <= s.endKey) {
                    endIdx = i
                    break
                  }
                }
                return { ...s, startIdx, endIdx }
              })
              .filter((s) => s.startIdx >= 0 && s.endIdx >= s.startIdx)

            const packed: Array<(typeof weekSpans)[number] & { row: number }> = []
            const occupied: Array<Array<{ startIdx: number; endIdx: number }>> = []
            for (const s of weekSpans) {
              let row = 0
              for (; row < occupied.length; row++) {
                const clash = occupied[row].some(
                  (o) => !(s.endIdx < o.startIdx || s.startIdx > o.endIdx),
                )
                if (!clash) break
              }
              if (!occupied[row]) occupied[row] = []
              occupied[row].push(s)
              packed.push({ ...s, row })
            }
            const spanRows = packed.length ? occupied.length : 0

            return (
              <div
                key={`w-${wi}`}
                className="cal-week"
                style={{ ['--span-rows' as string]: String(spanRows) }}
              >
                <div className="cal-week-days">
                  {week.map((date, di) => {
                    if (!date) return <div key={`e-${wi}-${di}`} className="cal-cell empty" />
                    const key = toISODate(date)
                    const events = eventsByDay.get(key) ?? []
                    const markers = events.filter(
                      (e) => e.kind === 'started' || e.kind === 'completed' || e.kind === 'target',
                    )
                    const isSelected = selected === key
                    const isToday = key === today
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`cal-cell ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                        onClick={() => setSelected(key)}
                      >
                        <span className="cal-day">{date.getDate()}</span>
                        <span className="cal-dots">
                          {markers.slice(0, 3).map((m, idx) => (
                            <span
                              key={`${m.stage.id}-${m.kind}-${idx}`}
                              className={`dot kind-${m.kind}`}
                              style={{ background: m.appColor }}
                              title={`${m.appName} ${kindLabel[m.kind]}`}
                            />
                          ))}
                        </span>
                      </button>
                    )
                  })}
                </div>
                {packed.length > 0 && (
                  <div className="cal-week-spans">
                    {packed.map((s) => (
                      <div
                        key={s.id}
                        className="cal-span"
                        style={{
                          gridColumn: `${s.startIdx + 1} / ${s.endIdx + 2}`,
                          gridRow: s.row + 1,
                          background: s.appColor,
                        }}
                        title={`${s.appName} / ${s.stageName}（${s.startKey}〜${s.endKey}）`}
                        onClick={() =>
                          setSelected(weekKeys[s.startIdx] ?? selected)
                        }
                      >
                        <span className="cal-span-label">
                          {s.appName} · {s.stageName}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="cal-legend">
          <span>
            <i className="dot kind-started" /> 着手
          </span>
          <span>
            <i className="dot kind-completed" /> 完了
          </span>
          <span>
            <i className="dot kind-target" /> 予定
          </span>
          <span>
            <i className="range-swatch" /> 期間（着手〜完了）
          </span>
        </div>
      </div>

      <aside className="day-detail">
        <div className="day-detail-head">
          <h2>{selected ?? '日付を選択'}</h2>
          {selected && (
            <ShareButton
              filename={`appdev-tracker-${selected}.png`}
              label={t('share.day')}
              card={
                <DayShareCard
                  date={selected}
                  items={selectedEvents.map((ev) => ({
                    appName: ev.appName,
                    appColor: ev.appColor,
                    platform: PLATFORM_LABELS[ev.stage.platform],
                    stageName: stageLabel(t, ev.stage.stageKey, ev.stage.stageName),
                    kind: kindLabel[ev.kind],
                  }))}
                />
              }
            />
          )}
        </div>
        {selectedEvents.length === 0 ? (
          <p className="muted">この日に該当する工程はありません。</p>
        ) : (
          <ul className="day-event-list">
            {selectedEvents.map((ev) => (
              <li key={`${ev.stage.id}-${ev.kind}`}>
                <span className="ev-swatch" style={{ background: ev.appColor }} />
                <div>
                  <p className="ev-title">
                    <strong>{ev.appName}</strong>
                    <span className={`ev-kind kind-${ev.kind}`}>
                      {kindLabel[ev.kind]}
                    </span>
                  </p>
                  <p className="muted">
                    {PLATFORM_LABELS[ev.stage.platform]} /{' '}
                    {stageLabel(t, ev.stage.stageKey, ev.stage.stageName)}
                  </p>
                  {ev.stage.startedAt && ev.stage.completedAt && (
                    <p className="muted">
                      {ev.stage.startedAt} 〜 {ev.stage.completedAt}
                    </p>
                  )}
                  {ev.stage.memo && <p className="ev-memo">{ev.stage.memo}</p>}
                  <Link
                    to={`/apps/${ev.stage.appId}`}
                    className="icon-btn m3-tonal inline-open"
                    aria-label="工程を開く"
                    title="工程を開く"
                  >
                    <Icon name="arrow_forward" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
    </div>
  )
}
