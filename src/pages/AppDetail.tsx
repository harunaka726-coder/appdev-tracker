import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useMemo, useRef, useState, type HTMLAttributes } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import { Navigate, useParams } from 'react-router-dom'
import { AppAvatar } from '../components/AppAvatar'
import { AppEditPopover } from '../components/AppEditPopover'
import { Icon } from '../components/Icon'
import { IconButton, IconLink } from '../components/IconButton'
import { ShareButton } from '../components/ShareButton'
import { AppDetailShareCard, PlatformShareCard } from '../components/ShareCards'
import { StageCard } from '../components/StageCard'
import { useAppStore } from '../store/useAppStore'
import type { AppStage, Platform, StagePatch } from '../types'
import { ALL_PLATFORMS, PLATFORM_LABELS } from '../types'
import { getCurrentStage, stagesForAppPlatform } from '../utils/progress'

function platformIcon(p: Platform) {
  return p === 'android' ? 'android' : p === 'ios' ? 'phone_iphone' : 'language'
}

export function AppDetail() {
  const { appId } = useParams<{ appId: string }>()
  const apps = useAppStore((s) => s.apps)
  const stages = useAppStore((s) => s.stages)
  const updateStage = useAppStore((s) => s.updateStage)
  const updateApp = useAppStore((s) => s.updateApp)
  const setPlatforms = useAppStore((s) => s.setPlatforms)
  const addStage = useAppStore((s) => s.addStage)
  const deleteStage = useAppStore((s) => s.deleteStage)
  const reorderStages = useAppStore((s) => s.reorderStages)

  const app = apps.find((a) => a.id === appId)
  const [tab, setTab] = useState<Platform | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const avatarBtnRef = useRef<HTMLButtonElement>(null)

  const activeTab = useMemo(() => {
    if (!app) return null
    if (tab && app.enabledPlatforms.includes(tab)) return tab
    return app.enabledPlatforms[0] ?? null
  }, [app, tab])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  if (!appId) return <Navigate to="/" replace />
  if (!app) {
    return (
      <div className="page">
        <p>アプリが見つかりません。</p>
        <IconLink to="/" icon="arrow_back" label="戻る" />
      </div>
    )
  }

  const current = app

  function togglePlatform(p: Platform) {
    const has = current.enabledPlatforms.includes(p)
    if (has) {
      if (current.enabledPlatforms.length <= 1) return
      if (!confirm(`${PLATFORM_LABELS[p]} を削除しますか？（工程も消えます）`)) return
      setPlatforms(
        current.id,
        current.enabledPlatforms.filter((x) => x !== p),
      )
    } else {
      setPlatforms(current.id, [...current.enabledPlatforms, p])
    }
  }

  function onPlatformDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const ids = current.enabledPlatforms.map(String)
    const oldIndex = ids.indexOf(String(active.id))
    const newIndex = ids.indexOf(String(over.id))
    if (oldIndex < 0 || newIndex < 0) return
    setPlatforms(
      current.id,
      arrayMove(current.enabledPlatforms, oldIndex, newIndex),
    )
  }

  function onStageDragEnd(platform: Platform, event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const list = stagesForAppPlatform(stages, current.id, platform)
    const ids = list.map((s) => s.id)
    const oldIndex = ids.indexOf(String(active.id))
    const newIndex = ids.indexOf(String(over.id))
    if (oldIndex < 0 || newIndex < 0) return
    reorderStages(current.id, platform, arrayMove(ids, oldIndex, newIndex))
  }

  function promptAddStage(platform: Platform) {
    const name = prompt('工程名')
    if (name?.trim()) {
      addStage({ appId: current.id, platform, stageName: name.trim() })
    }
  }

  function confirmDeleteStage(id: string) {
    if (confirm('この工程を削除しますか？')) deleteStage(id)
  }

  return (
    <div className="page detail-page">
      <div className="page-header compact">
        <div className="title-row">
          <IconLink to="/" icon="arrow_back" label="戻る" />
          <button
            ref={avatarBtnRef}
            type="button"
            className="avatar-edit"
            title="アプリを編集"
            aria-label="アプリを編集"
            onClick={() => setEditOpen(true)}
          >
            <AppAvatar app={app} size={40} />
            <span className="avatar-edit-badge" aria-hidden>
              <Icon name="edit" />
            </span>
          </button>
          <h1 className="detail-title">{app.name}</h1>
        </div>
        <div className="page-actions">
          <ShareButton
            filename={`appdev-tracker-${app.name}.png`}
            card={
              <AppDetailShareCard
                app={app}
                stages={stages.filter((s) => s.appId === app.id)}
              />
            }
          />
        </div>
      </div>

      <AppEditPopover
        app={app}
        open={editOpen}
        anchorEl={avatarBtnRef.current}
        onClose={() => setEditOpen(false)}
        onSave={(patch) => updateApp(current.id, patch)}
      />

      <div className="platform-manage">
        {ALL_PLATFORMS.map((p) => {
          const on = app.enabledPlatforms.includes(p)
          return (
            <button
              key={p}
              type="button"
              className={`chip-icon ${on ? 'on' : ''}`}
              aria-pressed={on}
              aria-label={`${PLATFORM_LABELS[p]}を${on ? '削除' : '追加'}`}
              title={`${PLATFORM_LABELS[p]}を${on ? '削除' : '追加'}`}
              onClick={() => togglePlatform(p)}
            >
              <Icon name={platformIcon(p)} filled={on} />
            </button>
          )
        })}
      </div>

      <div className="platform-tabs mobile-only" role="tablist">
        {app.enabledPlatforms.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={activeTab === p}
            className={`platform-tab ${activeTab === p ? 'active' : ''}`}
            onClick={() => setTab(p)}
            aria-label={PLATFORM_LABELS[p]}
            title={PLATFORM_LABELS[p]}
          >
            <Icon name={platformIcon(p)} />
          </button>
        ))}
      </div>

      <div className="mobile-only">
        {activeTab && (
          <FlowLane
            app={app}
            platform={activeTab}
            stages={stagesForAppPlatform(stages, app.id, activeTab)}
            onUpdate={(id, patch) => updateStage(id, patch)}
            onAdd={() => promptAddStage(activeTab)}
            onDeleteStage={confirmDeleteStage}
            onDragEnd={(e) => onStageDragEnd(activeTab, e)}
            sensors={sensors}
            showLabel={false}
          />
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onPlatformDragEnd}
      >
        <SortableContext
          items={app.enabledPlatforms}
          strategy={verticalListSortingStrategy}
        >
          <div className="desktop-only flow-stack">
            {app.enabledPlatforms.map((p) => (
              <SortablePlatformLane
                key={p}
                app={app}
                platform={p}
                stages={stagesForAppPlatform(stages, app.id, p)}
                onUpdate={(id, patch) => updateStage(id, patch)}
                onAdd={() => promptAddStage(p)}
                onDeleteStage={confirmDeleteStage}
                onStageDragEnd={(e) => onStageDragEnd(p, e)}
                sensors={sensors}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}

function SortablePlatformLane({
  platform,
  onStageDragEnd,
  app,
  ...rest
}: {
  app: import('../types').App
  platform: Platform
  stages: AppStage[]
  onUpdate: (stageId: string, patch: StagePatch) => void
  onAdd: () => void
  onDeleteStage: (id: string) => void
  onStageDragEnd: (event: DragEndEvent) => void
  sensors: ReturnType<typeof useSensors>
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: platform })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.9 : 1,
      }}
    >
      <FlowLane
        app={app}
        platform={platform}
        {...rest}
        onDragEnd={onStageDragEnd}
        showLabel
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}

function SortableStageItem({
  stage,
  showConnector,
  isCurrent,
  onUpdate,
  onDelete,
}: {
  stage: AppStage
  showConnector: boolean
  isCurrent: boolean
  onUpdate: (patch: StagePatch) => void
  onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: stage.id,
  })

  return (
    <div
      ref={setNodeRef}
      className="flow-step-wrap"
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      {showConnector && (
        <div className="flow-connector" aria-hidden>
          <span className="flow-arrow">▶</span>
        </div>
      )}
      <StageCard
        stage={stage}
        isCurrent={isCurrent}
        onUpdate={onUpdate}
        onDelete={onDelete}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}

function FlowLane({
  app,
  platform,
  stages,
  onUpdate,
  onAdd,
  onDeleteStage,
  onDragEnd,
  sensors,
  showLabel,
  dragHandleProps,
}: {
  app: import('../types').App
  platform: Platform
  stages: AppStage[]
  onUpdate: (stageId: string, patch: StagePatch) => void
  onAdd: () => void
  onDeleteStage: (id: string) => void
  onDragEnd: (event: DragEndEvent) => void
  sensors: ReturnType<typeof useSensors>
  showLabel: boolean
  dragHandleProps?: HTMLAttributes<HTMLButtonElement>
}) {
  const { t } = useI18n()
  const current = getCurrentStage(stages)
  const done = stages.filter((s) => s.isCompleted).length

  return (
    <section className="flow-lane" aria-label={PLATFORM_LABELS[platform]}>
      <header className="flow-lane-head">
        {dragHandleProps && (
          <button
            type="button"
            className="drag-handle"
            aria-label="プラットフォーム並べ替え"
            {...dragHandleProps}
          >
            <Icon name="drag_indicator" />
          </button>
        )}
        {showLabel && (
          <>
            <Icon name={platformIcon(platform)} />
            <h2>{PLATFORM_LABELS[platform]}</h2>
          </>
        )}
        <span className="muted progress-chip">
          {done}/{stages.length}
        </span>
        <ShareButton
          label={t('share.platform')}
          filename={`appdev-tracker-${app.name}-${platform}.png`}
          card={
            <PlatformShareCard app={app} stages={stages} platform={platform} />
          }
        />
        <IconButton icon="add" label="工程を追加" tone="tonal" onClick={onAdd} />
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={stages.map((s) => s.id)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="flow-scroll">
            <div className="flow-track">
              {stages.map((stage, index) => (
                <SortableStageItem
                  key={stage.id}
                  stage={stage}
                  showConnector={index > 0}
                  isCurrent={current?.id === stage.id}
                  onUpdate={(patch) => onUpdate(stage.id, patch)}
                  onDelete={() => onDeleteStage(stage.id)}
                />
              ))}
            </div>
          </div>
        </SortableContext>
      </DndContext>
    </section>
  )
}
