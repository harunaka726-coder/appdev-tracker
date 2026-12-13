import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { useI18n } from '../i18n/I18nProvider'
import { LANG_OPTIONS } from '../i18n/locales'
import { useAppStore } from '../store/useAppStore'
import { useTheme, type ThemePref } from '../theme/ThemeProvider'

export const CONTACT = 'https://forms.gle/d2LnPuYavV1zRWom8'
export const WORKS = 'https://harunakajima.com/'
/** Updated after GitHub Pages publish */
export const PRIVACY_PUBLIC_URL =
  'https://harunaka726-coder.github.io/appdev-tracker-privacy/'

export function Settings() {
  const { t, langPref, setLangPref } = useI18n()
  const { themePref, setThemePref } = useTheme()
  const exportData = useAppStore((s) => s.exportData)
  const importData = useAppStore((s) => s.importData)
  const clearAllData = useAppStore((s) => s.clearAllData)
  const fileRef = useRef<HTMLInputElement>(null)

  function onExport() {
    const json = exportData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `appdev-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function onImportFile(file: File | null) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importData(String(reader.result))
        alert('OK')
      } catch {
        alert('Import failed')
      }
    }
    reader.readAsText(file)
  }

  function onDelete() {
    if (!confirm(t('settings.deleteConfirm'))) return
    clearAllData()
  }

  return (
    <div className="page settings-page">
      <div className="page-header compact">
        <h1>{t('settings.title')}</h1>
      </div>

      <section className="settings-block">
        <h2>{t('settings.language')}</h2>
        <div className="settings-options">
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              className={`settings-chip ${langPref === opt.code ? 'on' : ''}`}
              onClick={() => setLangPref(opt.code)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-block">
        <h2>{t('settings.appearance')}</h2>
        <div className="settings-options">
          {(
            [
              ['light', t('settings.theme.light')],
              ['dark', t('settings.theme.dark')],
            ] as [ThemePref, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`settings-chip ${themePref === value ? 'on' : ''}`}
              onClick={() => setThemePref(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-block">
        <h2>{t('settings.data')}</h2>
        <div className="settings-actions">
          <button type="button" className="settings-row" onClick={onExport}>
            <Icon name="download" />
            <span>{t('settings.export')}</span>
          </button>
          <button
            type="button"
            className="settings-row"
            onClick={() => fileRef.current?.click()}
          >
            <Icon name="upload" />
            <span>{t('settings.import')}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              onImportFile(e.target.files?.[0] ?? null)
              e.target.value = ''
            }}
          />
          <button type="button" className="settings-row danger" onClick={onDelete}>
            <Icon name="delete_forever" />
            <span>{t('settings.delete')}</span>
          </button>
        </div>
      </section>

      <section className="settings-block">
        <h2>{t('settings.links')}</h2>
        <div className="settings-actions">
          <Link to="/help" className="settings-row">
            <Icon name="menu_book" />
            <span>{t('settings.help')}</span>
          </Link>
          <a
            className="settings-row"
            href={PRIVACY_PUBLIC_URL}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="policy" />
            <span>{t('settings.privacy')}</span>
          </a>
          <a className="settings-row" href={CONTACT} target="_blank" rel="noreferrer">
            <Icon name="mail" />
            <span>{t('settings.contact')}</span>
          </a>
          <a className="settings-row" href={WORKS} target="_blank" rel="noreferrer">
            <Icon name="public" />
            <span>{t('settings.works')}</span>
          </a>
        </div>
      </section>
    </div>
  )
}
