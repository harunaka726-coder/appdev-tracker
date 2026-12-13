import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEffect, useMemo, useState } from 'react'
import { AddAppModal } from '../components/AddAppModal'
import { AppCard } from '../components/AppCard'
import { Fab } from '../components/IconButton'
import { Icon } from '../components/Icon'
import { ShareButton } from '../components/ShareButton'
import { HomeShareCard } from '../components/ShareCards'
import { useI18n } from '../i18n/I18nProvider'
import { useAppStore } from '../store/useAppStore'
import type { App, AppStage } from '../types'
import { isAppReleased, sortAppsByOrder } from '../utils/progress'

function SortableAppCard({
  app,
  stages,
  onDiscontinue,
  onRestore,
}: {
  app: App
  stages: AppStage[]
  onDiscontinue?: (id: string) => void
  onRestore?: (id: string) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: app.id })

  return (
    <div
      ref={setNodeRef}
      className={`sortable-app ${isDragging ? 'dragging' : ''}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition ?? 'transform 200ms cubic-bezier(0.2, 0, 0, 1)',
      }}
    >
      <AppCard
        app={app}
        stages={stages}
        onDiscontinue={onDiscontinue}
        onRestore={onRestore}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}

type SectionKey = 'active' | 'released' | 'discontinued'

export function Dashboard() {
  const apps = useAppStore((s) => s.apps)
  const stages = useAppStore((s) => s.stages)
  const createApp = useAppStore((s) => s.createApp)
  const discontinueApp = useAppStore((s) => s.discontinueApp)
  const restoreApp = useAppStore((s) => s.restoreApp)
  const reorderApps = useAppStore((s) => s.reorderApps)
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [releasedOpen, setReleasedOpen] = useState(false)
  const [discontinuedOpen, setDiscontinuedOpen] = useState(false)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [sectionIds, setSectionIds] = useState<Record<SectionKey, string[]>>({
    active: [],
    released: [],
    discontinued: [],
  })

  const ordered = useMemo(() => sortAppsByOrder(apps), [apps])

  const storeSections = useMemo(() => {
    const discontinued = ordered.filter((a) => a.status === 'discontinued')
    const live = ordered.filter((a) => a.status !== 'discontinued')
    const released = live.filter((a) => isAppReleased(a, stages))
    const active = live.filter((a) => !isAppReleased(a, stages))
    return {
      active: active.map((a) => a.id),
      released: released.map((a) => a.id),
      discontinued: discontinued.map((a) => a.id),
    }
  }, [ordered, stages])

  useEffect(() => {
    setSectionIds(storeSections)
  }, [storeSections])

  const appMap = useMemo(() => new Map(apps.map((a) => [a.id, a])), [apps])

  function appsFromIds(ids: string[]) {
    return ids.map((id) => appMap.get(id)).filter(Boolean) as App[]
  }

  const activeApps = appsFromIds(sectionIds.active)
  const releasedApps = appsFromIds(sectionIds.released)
  const discontinuedApps = appsFromIds(sectionIds.discontinued)

  const draggingApp = draggingId ? appMap.get(draggingId) ?? null : null

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  function persistOrder(next: Record<SectionKey, string[]>) {
    reorderApps([...next.active, ...next.released, ...next.discontinued])
  }

  function makeHandlers(section: SectionKey) {
    return {
      onDragStart(event: DragStartEvent) {
        setDraggingId(String(event.active.id))
      },
      onDragOver(event: DragOverEvent) {
        const { active, over } = event
        if (!over || active.id === over.id) return
        setSectionIds((prev) => {
          const ids = prev[section]
          const oldIndex = ids.indexOf(String(active.id))
          const newIndex = ids.indexOf(String(over.id))
          if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return prev
          return { ...prev, [section]: arrayMove(ids, oldIndex, newIndex) }
        })
      },
      onDragEnd(_event: DragEndEvent) {
        setDraggingId(null)
        setSectionIds((prev) => {
          persistOrder(prev)
          return prev
        })
      },
      onDragCancel() {
        setDraggingId(null)
        setSectionIds(storeSections)
      },
    }
  }

  const empty =
    activeApps.length === 0 &&
    releasedApps.length === 0 &&
    discontinuedApps.length === 0

  return (
    <div className="page">
      <div className="page-header compact">
        <h1>{t('home.title')}</h1>
        <div className="page-actions">
          <ShareButton
            filename="appdev-tracker-home.png"
            card={<HomeShareCard apps={apps} stages={stages} />}
          />
          <Fab icon="add" label={t('home.add')} onClick={() => setOpen(true)} />
        </div>
      </div>

      {empty ? (
        <div className="empty">
          <Fab icon="add" label="アプリを追加" onClick={() => setOpen(true)} />
        </div>
      ) : (
        <>
          <SortableSection
            ids={sectionIds.active}
            apps={activeApps}
            stages={stages}
            sensors={sensors}
            handlers={makeHandlers('active')}
            draggingApp={draggingApp}
            onDiscontinue={discontinueApp}
          />

          <CollapsibleSortableSection
            title={t('home.released')}
            open={releasedOpen}
            onToggle={() => setReleasedOpen((v) => !v)}
            count={releasedApps.length}
            ids={sectionIds.released}
            apps={releasedApps}
            stages={stages}
            sensors={sensors}
            handlers={makeHandlers('released')}
            draggingApp={draggingApp}
            onDiscontinue={discontinueApp}
          />

          <CollapsibleSortableSection
            title={t('home.discontinued')}
            open={discontinuedOpen}
            onToggle={() => setDiscontinuedOpen((v) => !v)}
            count={discontinuedApps.length}
            ids={sectionIds.discontinued}
            apps={discontinuedApps}
            stages={stages}
            sensors={sensors}
            handlers={makeHandlers('discontinued')}
            draggingApp={draggingApp}
            onRestore={restoreApp}
          />
        </>
      )}

      <AddAppModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={createApp}
        nextColorIndex={apps.length}
      />
    </div>
  )
}

function SortableSection({
  ids,
  apps,
  stages,
  sensors,
  handlers,
  draggingApp,
  onDiscontinue,
  onRestore,
}: {
  ids: string[]
  apps: App[]
  stages: AppStage[]
  sensors: ReturnType<typeof useSensors>
  handlers: ReturnType<typeof Object>
  draggingApp: App | null
  onDiscontinue?: (id: string) => void
  onRestore?: (id: string) => void
}) {
  if (apps.length === 0) return null
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} {...handlers}>
      <SortableContext items={ids} strategy={rectSortingStrategy}>
        <div className="app-grid">
          {apps.map((app) => (
            <SortableAppCard
              key={app.id}
              app={app}
              stages={stages}
              onDiscontinue={onDiscontinue}
              onRestore={onRestore}
            />
          ))}
        </div>
      </SortableContext>
      <DragOverlay
        dropAnimation={{
          duration: 200,
          easing: 'cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        {draggingApp && ids.includes(draggingApp.id) ? (
          <div className="drag-overlay-card">
            <AppCard app={draggingApp} stages={stages} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

function CollapsibleSortableSection({
  title,
  open,
  onToggle,
  count,
  ...rest
}: {
  title: string
  open: boolean
  onToggle: () => void
  count: number
  ids: string[]
  apps: App[]
  stages: AppStage[]
  sensors: ReturnType<typeof useSensors>
  handlers: object
  draggingApp: App | null
  onDiscontinue?: (id: string) => void
  onRestore?: (id: string) => void
}) {
  if (count === 0) return null
  return (
    <section className="released-section">
      <button
        type="button"
        className="released-toggle"
        aria-expanded={open}
        onClick={onToggle}
      >
        <Icon name={open ? 'expand_more' : 'chevron_right'} />
        <span>{title}</span>
        <span className="count-chip">{count}</span>
      </button>
      {open && (
        <div className="released-grid">
          <SortableSection {...rest} />
        </div>
      )}
    </section>
  )
}
