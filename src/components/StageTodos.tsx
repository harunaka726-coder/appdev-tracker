import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { v4 as uuidv4 } from 'uuid'
import type { StageTodo } from '../types'
import { Icon } from './Icon'
import { IconButton } from './IconButton'

interface Props {
  todos: StageTodo[]
  stageName: string
  onChange: (todos: StageTodo[]) => void
}

export function StageTodos({ todos, stageName, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const list = todos ?? []
  const doneCount = list.filter((t) => t.done).length

  useEffect(() => {
    if (!open) return
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onPointer(e: MouseEvent) {
      const t = e.target as Node
      if (panelRef.current?.contains(t) || triggerRef.current?.contains(t)) return
      setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onPointer)
    }
  }, [open])

  function openPanel() {
    const rect = triggerRef.current?.getBoundingClientRect()
    const width = 280
    const height = 300
    const x = Math.min(
      Math.max(12, (rect?.left ?? 80) - 20),
      window.innerWidth - width - 12,
    )
    const y = Math.min(
      Math.max(12, (rect?.bottom ?? 80) + 8),
      window.innerHeight - height - 12,
    )
    setPos({ x, y })
    setOpen(true)
  }

  function addTodo() {
    const text = draft.trim()
    if (!text) return
    onChange([...list, { id: uuidv4(), text, done: false }])
    setDraft('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTodo()
    }
  }

  const preview =
    list.length === 0
      ? 'ToDo'
      : `${doneCount}/${list.length}`

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`sticky-trigger ${list.length ? 'has-memo' : ''}`}
        aria-label="ToDo"
        title={preview}
        onClick={openPanel}
      >
        <Icon name="checklist" filled={list.length > 0} />
        <span className="sticky-preview">{preview}</span>
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            className="todo-popup"
            style={{ left: pos.x, top: pos.y }}
            role="dialog"
            aria-label={`${stageName}のToDo`}
          >
            <div className="sticky-note-bar">
              <span className="sticky-note-title">ToDo · {stageName}</span>
              <button
                type="button"
                className="sticky-note-close"
                aria-label="閉じる"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>

            <ul className="todo-list popup">
              {list.length === 0 && (
                <li className="todo-empty">まだありません</li>
              )}
              {list.map((todo) => (
                <li key={todo.id} className={todo.done ? 'done' : ''}>
                  <label className="todo-check-label">
                    <input
                      type="checkbox"
                      checked={todo.done}
                      onChange={() =>
                        onChange(
                          list.map((t) =>
                            t.id === todo.id ? { ...t, done: !t.done } : t,
                          ),
                        )
                      }
                    />
                    <span className="todo-check-box" aria-hidden />
                  </label>
                  <input
                    className="todo-text"
                    value={todo.text}
                    aria-label="ToDo"
                    onChange={(e) =>
                      onChange(
                        list.map((t) =>
                          t.id === todo.id ? { ...t, text: e.target.value } : t,
                        ),
                      )
                    }
                  />
                  <IconButton
                    icon="close"
                    label="削除"
                    className="todo-delete"
                    onClick={() =>
                      onChange(list.filter((t) => t.id !== todo.id))
                    }
                  />
                </li>
              ))}
            </ul>

            <div className="todo-add">
              <input
                type="text"
                value={draft}
                placeholder="項目を追加"
                aria-label="ToDoを追加"
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
              />
              <IconButton
                icon="add"
                label="追加"
                tone="tonal"
                disabled={!draft.trim()}
                onClick={addTodo}
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
