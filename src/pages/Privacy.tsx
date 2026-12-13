import { IconLink } from '../components/IconButton'
import { useI18n } from '../i18n/I18nProvider'
import { PRIVACY_PUBLIC_URL } from './Settings'

export function Privacy() {
  const { t } = useI18n()

  return (
    <div className="page privacy-page prose">
      <div className="page-header compact">
        <div className="title-row">
          <IconLink to="/settings" icon="arrow_back" label={t('back')} />
          <h1>{t('privacy.title')}</h1>
        </div>
      </div>
      <p className="muted">
        Canonical public copy:{' '}
        <a href={PRIVACY_PUBLIC_URL} target="_blank" rel="noreferrer">
          {PRIVACY_PUBLIC_URL}
        </a>
      </p>
      <article className="privacy-body">
        <p>
          <strong>Last updated:</strong> December 13, 2026
        </p>
        <p>
          AppDev Tracker stores your project data locally on your device by default.
          If advertising is shown, ad partners may collect device/browser information
          and use cookies to deliver and measure ads. You can export, import, or delete
          local data in Settings. For questions, use our contact form.
        </p>
        <p>
          Full policy (English, ads-supported):{' '}
          <a href={PRIVACY_PUBLIC_URL} target="_blank" rel="noreferrer">
            GitHub Pages
          </a>
          .
        </p>
      </article>
    </div>
  )
}
