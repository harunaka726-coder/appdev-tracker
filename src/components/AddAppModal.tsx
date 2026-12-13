import { useState, type FormEvent } from 'react'
import type { Platform } from '../types'
import { ALL_PLATFORMS, APP_COLOR_PALETTE, PLATFORM_LABELS } from '../types'
import {
  extractDominantPaletteColor,
  fileToIconDataUrl,
  paletteColorAt,
} from '../utils/color'
import { AppAvatar } from './AppAvatar'
import { Icon } from './Icon'
import { IconButton } from './IconButton'

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (input: {
    name: string
    enabledPlatforms: Platform[]
    color?: string
    iconDataUrl?: string | null
  }) => void
  nextColorIndex?: number
}

export function AddAppModal({
  open,
  onClose,
  onSubmit,
  nextColorIndex = 0,
}: Props) {
  const [name, setName] = useState('')
  const [platforms, setPlatforms] = useState<Platform[]>(['android', 'ios', 'web'])
  const [color, setColor] = useState(paletteColorAt(nextColorIndex))
  const [iconDataUrl, setIconDataUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!open) return null

  function toggle(p: Platform) {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    )
  }

  async function onIconChange(file: File | null) {
    if (!file) {
      setIconDataUrl(null)
      setColor(paletteColorAt(nextColorIndex))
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

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || platforms.length === 0) return
    onSubmit({
      name: name.trim(),
      enabledPlatforms: platforms,
      color,
      iconDataUrl,
    })
    setName('')
    setPlatforms(['android', 'ios', 'web'])
    setIconDataUrl(null)
    setColor(paletteColorAt(nextColorIndex + 1))
    onClose()
  }

  const preview = { name: name || 'A', color, iconDataUrl }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="add-app-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="add-app-title">アプリを追加</h2>
          <IconButton icon="close" label="閉じる" onClick={onClose} />
        </div>
        <form onSubmit={handleSubmit} className="form">
          <div className="icon-picker">
            <AppAvatar app={preview} size={64} />
            <label className="icon-upload">
              <Icon name="upload" />
              <input
                type="file"
                accept="image/*"
                hidden
                disabled={busy}
                onChange={(e) => onIconChange(e.target.files?.[0] ?? null)}
              />
            </label>
            {iconDataUrl && (
              <IconButton
                icon="hide_image"
                label="アイコンをクリア"
                onClick={() => onIconChange(null)}
              />
            )}
          </div>

          <label className="field">
            <span>アプリ名</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="FocusTimer"
              autoFocus
              required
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

          <fieldset className="field">
            <legend>プラットフォーム</legend>
            <div className="chip-row">
              {ALL_PLATFORMS.map((p) => {
                const icon =
                  p === 'android' ? 'android' : p === 'ios' ? 'phone_iphone' : 'language'
                const on = platforms.includes(p)
                return (
                  <button
                    key={p}
                    type="button"
                    className={`chip-icon ${on ? 'on' : ''}`}
                    aria-pressed={on}
                    aria-label={PLATFORM_LABELS[p]}
                    title={PLATFORM_LABELS[p]}
                    onClick={() => toggle(p)}
                  >
                    <Icon name={icon} filled={on} />
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="modal-actions">
            <IconButton icon="close" label="キャンセル" onClick={onClose} />
            <IconButton
              type="submit"
              icon="check"
              label="作成"
              tone="filled"
              disabled={!name.trim() || platforms.length === 0 || busy}
            />
          </div>
        </form>
      </div>
    </div>
  )
}
