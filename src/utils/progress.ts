import type { App, AppStage, Platform } from '../types'
import { daysBetween } from './dates'

export function stagesForAppPlatform(
  stages: AppStage[],
  appId: string,
  platform: Platform,
): AppStage[] {
  return stages
    .filter((s) => s.appId === appId && s.platform === platform)
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

export function getCurrentStage(stages: AppStage[]): AppStage | null {
  const sorted = [...stages].sort((a, b) => a.sortOrder - b.sortOrder)
  return sorted.find((s) => !s.isCompleted) ?? null
}

export function getCompletedCount(stages: AppStage[]): {
  done: number
  total: number
} {
  return { done: stages.filter((s) => s.isCompleted).length, total: stages.length }
}

export function getStageDurationDays(stage: AppStage): number | null {
  if (!stage.isCompleted || !stage.startedAt || !stage.completedAt) return null
  return daysBetween(stage.startedAt, stage.completedAt)
}

export function platformProgress(
  stages: AppStage[],
  appId: string,
  platform: Platform,
) {
  const list = stagesForAppPlatform(stages, appId, platform)
  const { done, total } = getCompletedCount(list)
  const current = getCurrentStage(list)
  return { done, total, current, stages: list }
}

export function appOverallProgress(app: App, stages: AppStage[]) {
  let done = 0
  let total = 0
  for (const p of app.enabledPlatforms) {
    const prog = platformProgress(stages, app.id, p)
    done += prog.done
    total += prog.total
  }
  return { done, total }
}

/** All enabled platforms have at least one stage and all those stages are completed */
export function isAppReleased(app: App, stages: AppStage[]): boolean {
  if (app.enabledPlatforms.length === 0) return false
  for (const p of app.enabledPlatforms) {
    const list = stagesForAppPlatform(stages, app.id, p)
    if (list.length === 0) return false
    if (list.some((s) => !s.isCompleted)) return false
  }
  return true
}

export interface DurationStat {
  stageKey: string
  stageName: string
  platform: Platform
  appId: string
  appName: string
  appColor: string
  days: number
  startedAt: string
  completedAt: string
}

export function collectDurationStats(
  apps: App[],
  stages: AppStage[],
): DurationStat[] {
  const appMap = new Map(apps.map((a) => [a.id, a]))
  const stats: DurationStat[] = []
  for (const stage of stages) {
    const days = getStageDurationDays(stage)
    if (days == null || !stage.startedAt || !stage.completedAt) continue
    const app = appMap.get(stage.appId)
    if (!app) continue
    stats.push({
      stageKey: stage.stageKey,
      stageName: stage.stageName,
      platform: stage.platform,
      appId: stage.appId,
      appName: app.name,
      appColor: app.color,
      days,
      startedAt: stage.startedAt,
      completedAt: stage.completedAt,
    })
  }
  return stats.sort((a, b) => b.days - a.days)
}

export function average(nums: number[]): number | null {
  if (nums.length === 0) return null
  return Math.round((nums.reduce((s, n) => s + n, 0) / nums.length) * 10) / 10
}

export function sum(nums: number[]): number {
  return nums.reduce((s, n) => s + n, 0)
}

export function sortAppsByOrder(apps: App[]): App[] {
  return [...apps].sort((a, b) => a.sortOrder - b.sortOrder)
}
