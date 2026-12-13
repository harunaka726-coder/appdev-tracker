import type { HTMLAttributes } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import { stageLabel } from '../i18n/locales'
import type { AppStage } from '../types'
import { todayISODate } from '../utils/dates'
import { getStageDurationDays } from '../utils/progress'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { StageTodos } from './StageTodos'
import { StickyMemo } from './StickyMemo'

interface Props {
  stage: AppStage
  isCurrent: boolean
  onUpdate: (patch: Partial<AppStage>) => void
  onDelete?: () => void
  dragHandleProps?: HTMLAttributes<HTMLButtonElement>
}

export function StageCard({
  stage,
  isCurrent,
  onUpdate,
  onDelete,
  dragHandleProps,
}: Props) {
  const { t } = useI18n()
  const days = getStageDurationDays(stage)
  const label = stageLabel(t, stage.stageKey, stage.stageName)
  const today = todayISODate()

  function stampStart() {
    onUpdate({ startedAt: today })
  }

  function stampComplete() {
    onUpdate({
      completedAt: today,
      isCompleted: true,
      startedAt: stage.startedAt ?? today,
    })
  }

  return (
    <article
      className={`stage-card ${stage.isCompleted ? 'done' : ''} ${isCurrent ? 'current' : ''}`}
    >
      <div className="stage-card-top">
        {dragHandleProps && (
          <button
            type="button"
            className="drag-handle"
            aria-label="工程を並べ替え"
            {...dragHandleProps}
          >
            <Icon name="drag_indicator" />
          </button>
        )}
        <button
          type="button"
          className={`check-btn ${stage.isCompleted ? 'checked' : ''}`}
          aria-label={stage.isCompleted ? '完了を解除' : '完了にする'}
          aria-pressed={stage.isCompleted}
          onClick={() =>
            onUpdate(
              stage.isCompleted
                ? { isCompleted: false }
                : {
                    isCompleted: true,
                    completedAt: stage.completedAt ?? today,
                    startedAt: stage.startedAt ?? today,
                  },
            )
          }
        >
          <Icon
            name={stage.isCompleted ? 'check_circle' : 'radio_button_unchecked'}
            filled={stage.isCompleted}
          />
        </button>
        {isCurrent && (
          <span className="status-pill current" title="進行中">
            <Icon name="play_arrow" filled />
          </span>
        )}
        {days != null && (
          <span className="status-pill duration" title={`所要${days}日`}>
            {days}d
          </span>
        )}
        {onDelete && (
          <IconButton
            icon="delete"
            label="工程を削除"
            tone="danger"
            className="stage-delete"
            onClick={onDelete}
          />
        )}
      </div>

      <input
        className="stage-card-title-input"
        value={label}
        aria-label="工程名"
        onChange={(e) => {
          const next = e.target.value
          if (next === label) return
          const known = t(`stage.${stage.stageKey}`) !== `stage.${stage.stageKey}`
          onUpdate(
            known
              ? { stageName: next, stageKey: `custom_${stage.id.slice(0, 8)}` }
              : { stageName: next },
          )
        }}
      />

      <div className="stage-card-fields">
        <div className="date-row">
          <IconButton
            icon="flag"
            label="着手日を今日にする"
            tone={stage.startedAt ? 'tonal' : 'standard'}
            filledIcon={!!stage.startedAt}
            onClick={stampStart}
          />
          <input
            type="date"
            title="着手日"
            value={stage.startedAt ?? ''}
            onChange={(e) => onUpdate({ startedAt: e.target.value || null })}
          />
        </div>
        <div className="date-row">
          <IconButton
            icon="event_available"
            label="完了日を今日にする"
            tone={stage.completedAt ? 'tonal' : 'standard'}
            filledIcon={!!stage.completedAt}
            onClick={stampComplete}
          />
          <input
            type="date"
            title="完了日"
            value={stage.completedAt ?? ''}
            onChange={(e) =>
              onUpdate({
                completedAt: e.target.value || null,
                isCompleted: e.target.value ? true : stage.isCompleted,
              })
            }
          />
        </div>
        <div className="date-row">
          <span className="date-icon-static" title="予定日">
            <Icon name="event" />
          </span>
          <input
            type="date"
            title="予定日"
            value={stage.targetDate ?? ''}
            onChange={(e) => onUpdate({ targetDate: e.target.value || null })}
          />
        </div>

        <StickyMemo
          value={stage.memo}
          stageName={label}
          onChange={(memo) => onUpdate({ memo })}
        />

        <StageTodos
          todos={stage.todos ?? []}
          stageName={label}
          onChange={(todos) => onUpdate({ todos })}
        />
      </div>
    </article>
  )
}
