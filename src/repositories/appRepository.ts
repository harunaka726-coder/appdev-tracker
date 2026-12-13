import { v4 as uuidv4 } from 'uuid'
import { SAMPLE_STORE } from '../data/sampleData'
import { STAGE_TEMPLATES } from '../data/stageTemplates'
import type {
  App,
  AppPatch,
  AppStage,
  AppStoreData,
  Platform,
  StagePatch,
} from '../types'
import { APP_COLOR_PALETTE, STORAGE_VERSION } from '../types'
import { nearestPaletteColor, paletteColorAt } from '../utils/color'
import { nowISO, todayISODate } from '../utils/dates'
import { localStorageAdapter, type KeyValueStorage } from './storage'

const STORAGE_KEY = 'app-for-app-dev:v6'

function createStagesForPlatforms(
  appId: string,
  platforms: Platform[],
): AppStage[] {
  const stages: AppStage[] = []
  for (const platform of platforms) {
    for (const t of STAGE_TEMPLATES[platform]) {
      stages.push({
        id: uuidv4(),
        appId,
        platform,
        stageKey: t.stageKey,
        stageName: t.stageName,
        sortOrder: t.sortOrder,
        isCompleted: false,
        startedAt: null,
        completedAt: null,
        targetDate: null,
        memo: null,
        todos: [],
      })
    }
  }
  return stages
}

function migrate(data: AppStoreData): AppStoreData {
  const apps = data.apps.map((a, i) => {
    const legacy = a as App & { iconOrColor?: string }
    const rawColor = a.color || legacy.iconOrColor || paletteColorAt(i)
    return {
      ...a,
      iconDataUrl: a.iconDataUrl ?? null,
      sortOrder: typeof a.sortOrder === 'number' ? a.sortOrder : i,
      color: nearestOrKeep(rawColor, i),
      enabledPlatforms: a.enabledPlatforms ?? [],
      status: (a.status === 'discontinued' ? 'discontinued' : 'active') as App['status'],
    }
  })
  const stages = data.stages.map((s) => ({
    ...s,
    todos: Array.isArray(s.todos) ? s.todos : [],
  }))
  return { ...data, apps, stages, version: STORAGE_VERSION }
}

function nearestOrKeep(color: string, index: number): string {
  const normalized = color.toUpperCase()
  if (
    (APP_COLOR_PALETTE as readonly string[]).some(
      (c) => c.toUpperCase() === normalized,
    )
  ) {
    return color
  }
  try {
    return nearestPaletteColor(color)
  } catch {
    return paletteColorAt(index)
  }
}

export class AppRepository {
  private storage: KeyValueStorage

  constructor(storage: KeyValueStorage = localStorageAdapter) {
    this.storage = storage
  }

  load(): AppStoreData {
    const raw = this.storage.getItem(STORAGE_KEY)
    if (!raw) {
      this.save(SAMPLE_STORE)
      return structuredClone(SAMPLE_STORE)
    }
    try {
      const parsed = JSON.parse(raw) as AppStoreData
      if (!parsed.apps || !parsed.stages) {
        this.save(SAMPLE_STORE)
        return structuredClone(SAMPLE_STORE)
      }
      const migrated = migrate(parsed)
      this.save(migrated)
      return migrated
    } catch {
      this.save(SAMPLE_STORE)
      return structuredClone(SAMPLE_STORE)
    }
  }

  save(data: AppStoreData): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  createApp(
    data: AppStoreData,
    input: {
      name: string
      enabledPlatforms: Platform[]
      color?: string
      iconDataUrl?: string | null
    },
  ): AppStoreData {
    const now = nowISO()
    const maxOrder = data.apps.reduce((m, a) => Math.max(m, a.sortOrder), -1)
    const app: App = {
      id: uuidv4(),
      name: input.name.trim(),
      color: input.color ?? paletteColorAt(data.apps.length),
      iconDataUrl: input.iconDataUrl ?? null,
      enabledPlatforms: [...input.enabledPlatforms],
      sortOrder: maxOrder + 1,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    }
    const stages = createStagesForPlatforms(app.id, app.enabledPlatforms)
    const next: AppStoreData = {
      ...data,
      apps: [...data.apps, app],
      stages: [...data.stages, ...stages],
    }
    this.save(next)
    return next
  }

  updateApp(data: AppStoreData, appId: string, patch: AppPatch): AppStoreData {
    const apps = data.apps.map((a) =>
      a.id === appId ? { ...a, ...patch, updatedAt: nowISO() } : a,
    )
    const next = { ...data, apps }
    this.save(next)
    return next
  }

  discontinueApp(data: AppStoreData, appId: string): AppStoreData {
    return this.updateApp(data, appId, { status: 'discontinued' })
  }

  restoreApp(data: AppStoreData, appId: string): AppStoreData {
    return this.updateApp(data, appId, { status: 'active' })
  }

  reorderApps(data: AppStoreData, orderedIds: string[]): AppStoreData {
    const orderMap = new Map(orderedIds.map((id, i) => [id, i]))
    const apps = data.apps.map((a) => ({
      ...a,
      sortOrder: orderMap.get(a.id) ?? a.sortOrder,
      updatedAt: nowISO(),
    }))
    const next = { ...data, apps }
    this.save(next)
    return next
  }

  setPlatforms(
    data: AppStoreData,
    appId: string,
    platforms: Platform[],
  ): AppStoreData {
    const app = data.apps.find((a) => a.id === appId)
    if (!app) return data

    const prev = new Set(app.enabledPlatforms)
    const nextSet = new Set(platforms)
    const added = platforms.filter((p) => !prev.has(p))
    const removed = app.enabledPlatforms.filter((p) => !nextSet.has(p))

    let stages = data.stages.filter(
      (s) => !(s.appId === appId && removed.includes(s.platform)),
    )
    if (added.length) {
      stages = [...stages, ...createStagesForPlatforms(appId, added)]
    }

    const apps = data.apps.map((a) =>
      a.id === appId
        ? { ...a, enabledPlatforms: [...platforms], updatedAt: nowISO() }
        : a,
    )
    const next = { ...data, apps, stages }
    this.save(next)
    return next
  }

  reorderPlatforms(
    data: AppStoreData,
    appId: string,
    platforms: Platform[],
  ): AppStoreData {
    return this.setPlatforms(data, appId, platforms)
  }

  updateStage(
    data: AppStoreData,
    stageId: string,
    patch: StagePatch,
  ): AppStoreData {
    const stages = data.stages.map((s) => {
      if (s.id !== stageId) return s
      const next: AppStage = { ...s, ...patch }
      if (patch.isCompleted === true && !next.completedAt) {
        next.completedAt = todayISODate()
      }
      return next
    })

    const stage = stages.find((s) => s.id === stageId)
    const apps = data.apps.map((a) =>
      stage && a.id === stage.appId ? { ...a, updatedAt: nowISO() } : a,
    )

    const next: AppStoreData = { ...data, apps, stages }
    this.save(next)
    return next
  }

  addStage(
    data: AppStoreData,
    input: { appId: string; platform: Platform; stageName: string },
  ): AppStoreData {
    const existing = data.stages.filter(
      (s) => s.appId === input.appId && s.platform === input.platform,
    )
    const maxOrder = existing.reduce((m, s) => Math.max(m, s.sortOrder), 0)
    const stage: AppStage = {
      id: uuidv4(),
      appId: input.appId,
      platform: input.platform,
      stageKey: `custom_${uuidv4().slice(0, 8)}`,
      stageName: input.stageName.trim(),
      sortOrder: maxOrder + 1,
      isCompleted: false,
      startedAt: null,
      completedAt: null,
      targetDate: null,
      memo: null,
      todos: [],
    }
    const apps = data.apps.map((a) =>
      a.id === input.appId ? { ...a, updatedAt: nowISO() } : a,
    )
    const next = { ...data, apps, stages: [...data.stages, stage] }
    this.save(next)
    return next
  }

  deleteStage(data: AppStoreData, stageId: string): AppStoreData {
    const stage = data.stages.find((s) => s.id === stageId)
    const stages = data.stages.filter((s) => s.id !== stageId)
    const apps = data.apps.map((a) =>
      stage && a.id === stage.appId ? { ...a, updatedAt: nowISO() } : a,
    )
    const next = { ...data, apps, stages }
    this.save(next)
    return next
  }

  reorderStages(
    data: AppStoreData,
    appId: string,
    platform: Platform,
    orderedIds: string[],
  ): AppStoreData {
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]))
    const stages = data.stages.map((s) => {
      if (s.appId !== appId || s.platform !== platform) return s
      const order = orderMap.get(s.id)
      return order != null ? { ...s, sortOrder: order } : s
    })
    const apps = data.apps.map((a) =>
      a.id === appId ? { ...a, updatedAt: nowISO() } : a,
    )
    const next = { ...data, apps, stages }
    this.save(next)
    return next
  }

  resetToSample(): AppStoreData {
    const data = structuredClone(SAMPLE_STORE)
    this.save(data)
    return data
  }

  exportJson(): string {
    const data = this.load()
    return JSON.stringify(
      {
        app: 'AppDev Tracker',
        exportedAt: new Date().toISOString(),
        data,
      },
      null,
      2,
    )
  }

  importJson(raw: string): AppStoreData {
    const parsed = JSON.parse(raw) as { data?: AppStoreData } & AppStoreData
    const payload = parsed.data ?? parsed
    if (!payload.apps || !payload.stages) {
      throw new Error('Invalid backup file')
    }
    const migrated = migrate(payload)
    this.save(migrated)
    return migrated
  }

  clearAll(): AppStoreData {
    const empty: AppStoreData = {
      apps: [],
      stages: [],
      version: STORAGE_VERSION,
    }
    this.save(empty)
    return empty
  }
}

export const appRepository = new AppRepository()

