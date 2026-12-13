import { STAGE_TEMPLATES } from './stageTemplates'
import type { App, AppStage, AppStoreData, Platform } from '../types'
import { STORAGE_VERSION } from '../types'
import { paletteColorAt } from '../utils/color'

interface SampleSpec {
  id: string
  name: string
  platforms: Platform[]
  status: App['status']
  /** completed stages per platform (count from start). rest in progress / pending */
  done: Partial<Record<Platform, number>>
  start: string
}

const SPECS: SampleSpec[] = [
  {
    id: 's01',
    name: 'FocusTimer',
    platforms: ['android', 'ios', 'web'],
    status: 'active',
    done: { android: 3, ios: 2, web: 3 },
    start: '2026-09-01',
  },
  {
    id: 's02',
    name: 'MealLog',
    platforms: ['android', 'ios'],
    status: 'active',
    done: { android: 1, ios: 1 },
    start: '2026-10-10',
  },
  {
    id: 's03',
    name: 'Portfolio Site',
    platforms: ['web'],
    status: 'active',
    done: { web: 3 },
    start: '2026-11-01',
  },
  {
    id: 's04',
    name: 'HabitGarden',
    platforms: ['android', 'ios', 'web'],
    status: 'active',
    done: { android: 2, ios: 1, web: 1 },
    start: '2026-08-12',
  },
  {
    id: 's05',
    name: 'InvoiceLite',
    platforms: ['web'],
    status: 'active',
    done: { web: 2 },
    start: '2026-11-15',
  },
  {
    id: 's06',
    name: 'KidsStory',
    platforms: ['ios'],
    status: 'active',
    done: { ios: 2 },
    start: '2026-09-20',
  },
  {
    id: 's07',
    name: 'TrailMap',
    platforms: ['android'],
    status: 'active',
    done: { android: 4 },
    start: '2026-07-08',
  },
  {
    id: 's08',
    name: 'QuietRadio',
    platforms: ['android', 'ios'],
    status: 'active',
    done: { android: 5, ios: 4 },
    start: '2026-06-01',
  },
  {
    id: 's09',
    name: 'DeskPet',
    platforms: ['android', 'web'],
    status: 'discontinued',
    done: { android: 1, web: 1 },
    start: '2026-05-03',
  },
  {
    id: 's10',
    name: 'LanguageDrill',
    platforms: ['android', 'ios', 'web'],
    status: 'active',
    done: { android: 5, ios: 4, web: 3 },
    start: '2026-04-10',
  },
]

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d + days)
  const yy = dt.getFullYear()
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const dd = String(dt.getDate()).padStart(2, '0')
  return `${yy}-${mm}-${dd}`
}

function build(): { apps: App[]; stages: AppStage[] } {
  const apps: App[] = []
  const stages: AppStage[] = []

  SPECS.forEach((spec, i) => {
    apps.push({
      id: spec.id,
      name: spec.name,
      color: paletteColorAt(i),
      iconDataUrl: null,
      enabledPlatforms: spec.platforms,
      sortOrder: i,
      status: spec.status,
      createdAt: `${spec.start}T00:00:00.000Z`,
      updatedAt: '2026-12-13T00:00:00.000Z',
    })

    for (const platform of spec.platforms) {
      const templates = STAGE_TEMPLATES[platform]
      const doneCount = spec.done[platform] ?? 0
      templates.forEach((t, idx) => {
        const completed = idx < doneCount
        const current = idx === doneCount
        const startedAt = completed || current ? addDays(spec.start, idx * 12) : null
        const completedAt = completed ? addDays(spec.start, idx * 12 + 8) : null
        const targetDate =
          current ? addDays(spec.start, idx * 12 + 14) : completed ? null : null
        stages.push({
          id: `${spec.id}-${platform}-${t.stageKey}`,
          appId: spec.id,
          platform,
          stageKey: t.stageKey,
          stageName: t.stageName,
          sortOrder: t.sortOrder,
          isCompleted: completed,
          startedAt,
          completedAt,
          targetDate,
          memo: completed && idx === 0 ? 'MVP scoped' : null,
          todos:
            current
              ? [
                  { id: `${spec.id}-${platform}-td1`, text: 'Check blockers', done: false },
                  { id: `${spec.id}-${platform}-td2`, text: 'Update screenshots', done: true },
                ]
              : [],
        })
      })
    }
  })

  return { apps, stages }
}

const built = build()

export const SAMPLE_APPS = built.apps
export const SAMPLE_STAGES = built.stages

export const SAMPLE_STORE: AppStoreData = {
  apps: SAMPLE_APPS,
  stages: SAMPLE_STAGES,
  version: STORAGE_VERSION,
}
