export type Platform = 'android' | 'ios' | 'web'

/**
 * Deep / dull tones — 臙脂・濃紺・モスグリーン・カラシ基調
 * 目安: S 30–55%, L 25–45%（黄系は明度を抑える）
 */
export const APP_COLOR_PALETTE = [
  '#7B323E', // 臙脂
  '#334470', // 濃紺
  '#3E6F48', // モスグリーン
  '#8F7A32', // カラシ（明度抑えめ）
] as const

export type AppColor = (typeof APP_COLOR_PALETTE)[number]

export type AppStatus = 'active' | 'discontinued'

export interface App {
  id: string
  name: string
  color: string
  /** data URL of uploaded icon; null = use color + initial */
  iconDataUrl: string | null
  enabledPlatforms: Platform[]
  sortOrder: number
  status: AppStatus
  createdAt: string
  updatedAt: string
}

export interface StageTodo {
  id: string
  text: string
  done: boolean
}

export interface AppStage {
  id: string
  appId: string
  platform: Platform
  stageKey: string
  stageName: string
  sortOrder: number
  isCompleted: boolean
  startedAt: string | null
  completedAt: string | null
  targetDate: string | null
  memo: string | null
  todos: StageTodo[]
}

export interface StageTemplate {
  stageKey: string
  stageName: string
  sortOrder: number
}

export interface AppStoreData {
  apps: App[]
  stages: AppStage[]
  version: number
}

export type StagePatch = Partial<
  Pick<
    AppStage,
    | 'isCompleted'
    | 'startedAt'
    | 'completedAt'
    | 'targetDate'
    | 'memo'
    | 'stageName'
    | 'stageKey'
    | 'sortOrder'
    | 'todos'
  >
>

export type AppPatch = Partial<
  Pick<
    App,
    'name' | 'color' | 'iconDataUrl' | 'enabledPlatforms' | 'sortOrder' | 'status'
  >
>

export const PLATFORM_LABELS: Record<Platform, string> = {
  android: 'Android',
  ios: 'iPhone',
  web: 'Web',
}

export const ALL_PLATFORMS: Platform[] = ['android', 'ios', 'web']

export const STORAGE_VERSION = 6
