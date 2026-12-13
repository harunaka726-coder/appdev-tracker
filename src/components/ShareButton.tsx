import { toPng } from 'html-to-image'
import { useRef, useState, type ReactNode, type RefObject } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import { IconButton } from './IconButton'

interface Props {
  card?: ReactNode
  /** Capture a live on-screen node (e.g. calendar panel) instead of the offscreen card */
  captureRef?: RefObject<HTMLElement | null>
  filename?: string
  className?: string
  label?: string
  tone?: 'standard' | 'tonal' | 'filled' | 'danger'
}

export function ShareButton({
  card,
  captureRef,
  filename = 'appdev-tracker.png',
  className,
  label,
  tone = 'tonal',
}: Props) {
  const { t } = useI18n()
  const cardRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)

  async function share() {
    if (busy) return
    const node = captureRef?.current ?? cardRef.current
    if (!node) return
    setBusy(true)
    try {
      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor:
          getComputedStyle(node).backgroundColor || '#ffffff',
        filter: (el) =>
          !(el instanceof HTMLElement && el.closest('[data-share-ignore]')),
      })
      const blob = await (await fetch(dataUrl)).blob()
      const file = new File([blob], filename, { type: 'image/png' })

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'AppDev Tracker',
          text: 'AppDev Tracker',
        })
      } else {
        const a = document.createElement('a')
        a.href = dataUrl
        a.download = filename
        a.click()
      }
    } catch {
      // user cancel / unsupported
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <IconButton
        icon="ios_share"
        label={label ?? t('share')}
        tone={tone}
        className={className}
        disabled={busy}
        onClick={() => void share()}
      />
      {card && (
        <div className="share-card-offscreen" aria-hidden>
          <div ref={cardRef} className="share-card">
            {card}
          </div>
        </div>
      )}
    </>
  )
}
