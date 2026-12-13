import { create } from 'zustand'
import { appRepository } from '../repositories/appRepository'
import type { App, AppPatch, AppStage, Platform, StagePatch } from '../types'
import { STORAGE_VERSION } from '../types'

function dataOf(get: () => { apps: App[]; stages: AppStage[] }) {
  return { apps: get().apps, stages: get().stages, version: STORAGE_VERSION }
}

interface AppState {
  apps: App[]
  stages: AppStage[]
  hydrated: boolean
  hydrate: () => void
  createApp: (input: {
    name: string
    enabledPlatforms: Platform[]
    color?: string
    iconDataUrl?: string | null
  }) => void
  updateApp: (appId: string, patch: AppPatch) => void
  discontinueApp: (appId: string) => void
  restoreApp: (appId: string) => void
  reorderApps: (orderedIds: string[]) => void
  setPlatforms: (appId: string, platforms: Platform[]) => void
  updateStage: (stageId: string, patch: StagePatch) => void
  addStage: (input: {
    appId: string
    platform: Platform
    stageName: string
  }) => void
  deleteStage: (stageId: string) => void
  reorderStages: (
    appId: string,
    platform: Platform,
    orderedIds: string[],
  ) => void
  resetToSample: () => void
  exportData: () => string
  importData: (raw: string) => void
  clearAllData: () => void
}

export const useAppStore = create<AppState>((set, get) => ({
  apps: [],
  stages: [],
  hydrated: false,

  hydrate: () => {
    const data = appRepository.load()
    set({ apps: data.apps, stages: data.stages, hydrated: true })
  },

  createApp: (input) => {
    const data = appRepository.createApp(dataOf(get), input)
    set({ apps: data.apps, stages: data.stages })
  },

  updateApp: (appId, patch) => {
    const data = appRepository.updateApp(dataOf(get), appId, patch)
    set({ apps: data.apps, stages: data.stages })
  },

  discontinueApp: (appId) => {
    const data = appRepository.discontinueApp(dataOf(get), appId)
    set({ apps: data.apps, stages: data.stages })
  },

  restoreApp: (appId) => {
    const data = appRepository.restoreApp(dataOf(get), appId)
    set({ apps: data.apps, stages: data.stages })
  },

  reorderApps: (orderedIds) => {
    const data = appRepository.reorderApps(dataOf(get), orderedIds)
    set({ apps: data.apps, stages: data.stages })
  },

  setPlatforms: (appId, platforms) => {
    const data = appRepository.setPlatforms(dataOf(get), appId, platforms)
    set({ apps: data.apps, stages: data.stages })
  },

  updateStage: (stageId, patch) => {
    const data = appRepository.updateStage(dataOf(get), stageId, patch)
    set({ apps: data.apps, stages: data.stages })
  },

  addStage: (input) => {
    const data = appRepository.addStage(dataOf(get), input)
    set({ apps: data.apps, stages: data.stages })
  },

  deleteStage: (stageId) => {
    const data = appRepository.deleteStage(dataOf(get), stageId)
    set({ apps: data.apps, stages: data.stages })
  },

  reorderStages: (appId, platform, orderedIds) => {
    const data = appRepository.reorderStages(
      dataOf(get),
      appId,
      platform,
      orderedIds,
    )
    set({ apps: data.apps, stages: data.stages })
  },

  resetToSample: () => {
    const data = appRepository.resetToSample()
    set({ apps: data.apps, stages: data.stages })
  },

  exportData: () => appRepository.exportJson(),

  importData: (raw) => {
    const data = appRepository.importJson(raw)
    set({ apps: data.apps, stages: data.stages })
  },

  clearAllData: () => {
    const data = appRepository.clearAll()
    set({ apps: data.apps, stages: data.stages })
  },
}))
