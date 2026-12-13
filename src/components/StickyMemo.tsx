import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

interface Props {
  value: string | null
  stageName: string
  onChange: (value: string | null) => void
}

const NOTE_COLORS = ['#fff59d', '#ffcc80', '#c5e1a5', '#80deea', '#f8bbd0']

export function StickyMemo({ value, stageName, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value ?? '')
  const draftRef = useRef(draft)
  const [color] = useState(
    () => NOTE_COLORS[Math.abs(hash(stageName)) % NOTE_COLORS.length],
  )
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const noteRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const valueRef = useRef(value)
  const onChangeRef = useRef(onChange)

  draftRef.current = draft
  valueRef.current = value
  onChangeRef.current = onChange

  useEffect(() => {
    if (open) setDraft(value ?? '')
  }, [open, value])

  useEffect(() => {
    if (!open) return

    function persistAndClose() {
      const next = draftRef.current.trim() || null
      if (next !== (valueRef.current ?? null)) onChangeRef.current(next)
      setOpen(false)
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') persistAndClose()
    }
    function onPointer(e: MouseEvent) {
      const t = e.target as Node
      if (noteRef.current?.contains(t) || triggerRef.current?.contains(t)) return
      persistAndClose()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onPointer)
    }
  }, [open])

  function openNote() {
    const rect = triggerRef.current?.getBoundingClientRect()
    const width = 240
    const height = 220
    const x = Math.min(
      Math.max(12, (rect?.left ?? 80) - 40),
      window.innerWidth - width - 12,
    )
    const y = Math.min(
      Math.max(12, (rect?.bottom ?? 80) + 8),
      window.innerHeight - height - 12,
    )
    setPos({ x, y })
    setOpen(true)
  }

  function close() {
    const next = draft.trim() || null
    if (next !== (value ?? null)) onChange(next)
    setOpen(false)
  }

  const preview = value?.trim() || ''

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`sticky-trigger ${preview ? 'has-memo' : ''}`}
        aria-label="メモ"
        title={preview || 'メモ'}
        onClick={openNote}
      >
        <Icon name="sticky_note_2" filled={!!preview} />
        <span className="sticky-preview">{preview || 'メモ'}</span>
      </button>

      {open &&
        createPortal(
          <div
            ref={noteRef}
            className="sticky-note"
            style={{
              left: pos.x,
              top: pos.y,
              background: color,
            }}
            role="dialog"
            aria-label={`${stageName}のメモ`}
          >
            <div className="sticky-note-bar">
              <span className="sticky-note-title">{stageName}</span>
              <button
                type="button"
                className="sticky-note-close"
                aria-label="閉じる"
                onClick={close}
              >
                ×
              </button>
            </div>
            <textarea
              className="sticky-note-body"
              value={draft}
              autoFocus
              placeholder="メモを書く…"
              onChange={(e) => setDraft(e.target.value)}
            />
          </div>,
          document.body,
        )}
    </>
  )
}

function hash(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return h
}
