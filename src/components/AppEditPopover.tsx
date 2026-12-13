import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { App } from '../types'
import { APP_COLOR_PALETTE } from '../types'
import {
  extractDominantPaletteColor,
  fileToIconDataUrl,
} from '../utils/color'
import { AppAvatar } from './AppAvatar'
import { Icon } from './Icon'
import { IconButton } from './IconButton'

interface Props {
  app: App
  open: boolean
  anchorEl: HTMLElement | null
  onClose: () => void
  onSave: (patch: {
    name: string
    color: string
    iconDataUrl: string | null
  }) => void
}

export function AppEditPopover({
  app,
  open,
  anchorEl,
  onClose,
  onSave,
}: Props) {
  const [name, setName] = useState(app.name)
  const [color, setColor] = useState(app.color)
  const [iconDataUrl, setIconDataUrl] = useState<string | null>(app.iconDataUrl)
  const [busy, setBusy] = useState(false)
  const [pos, setPos] = useState({ x: 16, y: 16 })
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    setName(app.name)
    setColor(app.color)
    setIconDataUrl(app.iconDataUrl)
    const rect = anchorEl?.getBoundingClientRect()
    const width = 300
    const x = Math.min(
      Math.max(12, rect?.left ?? 16),
      window.innerWidth - width - 12,
    )
    const y = Math.min(
      Math.max(12, (rect?.bottom ?? 16) + 8),
      window.innerHeight - 360,
    )
    setPos({ x, y })
  }, [open, app, anchorEl])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    function onPointer(e: MouseEvent) {
      if (panelRef.current?.contains(e.target as Node)) return
      onClose()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onPointer)
    }
  }, [open, onClose])

  if (!open) return null

  async function onIconChange(file: File | null) {
    if (!file) {
      setIconDataUrl(null)
      return
    }
    setBusy(true)
    try {
      const dataUrl = await fileToIconDataUrl(file)
      const extracted = await extractDominantPaletteColor(dataUrl)
      setIconDataUrl(dataUrl)
      setColor(extracted)
    } finally {
      setBusy(false)
    }
  }

  function save() {
    const trimmed = name.trim()
    if (!trimmed) return
    onSave({ name: trimmed, color, iconDataUrl })
    onClose()
  }

  const preview = { name: name || 'A', color, iconDataUrl }

  return createPortal(
    <div
      ref={panelRef}
      className="app-edit-popover"
      style={{ left: pos.x, top: pos.y }}
      role="dialog"
      aria-label="アプリを編集"
    >
      <div className="app-edit-head">
        <strong>編集</strong>
        <IconButton icon="close" label="閉じる" onClick={onClose} />
      </div>

      <div className="icon-picker">
        <label className="avatar-edit large" title="画像を選択">
          <AppAvatar app={preview} size={64} />
          <span className="avatar-edit-badge" aria-hidden>
            <Icon name="edit" />
          </span>
          <input
            type="file"
            accept="image/*"
            hidden
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null
              e.target.value = ''
              void onIconChange(file)
            }}
          />
        </label>
        {iconDataUrl && (
          <IconButton
            icon="hide_image"
            label="アイコンをクリア"
            onClick={() => void onIconChange(null)}
          />
        )}
      </div>

      <label className="field">
        <span>アプリ名</span>
        <input
          type="text"
          value={name}
          autoFocus
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save()
          }}
        />
      </label>

      {!iconDataUrl && (
        <fieldset className="field">
          <legend>カラー</legend>
          <div className="color-row">
            {APP_COLOR_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                className={`color-swatch ${color === c ? 'on' : ''}`}
                style={{ background: c }}
                aria-label={c}
                title={c}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
        </fieldset>
      )}

      <div className="modal-actions">
        <IconButton icon="close" label="キャンセル" onClick={onClose} />
        <IconButton
          icon="check"
          label="保存"
          tone="filled"
          disabled={!name.trim() || busy}
          onClick={save}
        />
      </div>
    </div>,
    document.body,
  )
}
