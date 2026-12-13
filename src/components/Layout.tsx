import { NavLink, Outlet } from 'react-router-dom'
import { useI18n } from '../i18n/I18nProvider'
import { CONTACT, PRIVACY_PUBLIC_URL, WORKS } from '../pages/Settings'
import { APP_COLOR_PALETTE } from '../types'
import { AdFooter } from './AdFooter'
import { Icon } from './Icon'

export function Layout() {
  const { t } = useI18n()

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand" aria-label={t('nav.home')}>
          <span className="brand-mark" aria-hidden>
            {APP_COLOR_PALETTE.map((color) => (
              <span key={color} className="brand-tile" style={{ background: color }} />
            ))}
          </span>
          <span className="brand-name">{t('brand.name')}</span>
        </NavLink>
        <nav className="nav" aria-label="Main">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-icon active' : 'nav-icon')}
            aria-label={t('nav.home')}
            title={t('nav.home')}
          >
            <Icon name="home" filled />
          </NavLink>
          <NavLink
            to="/analysis"
            className={({ isActive }) => (isActive ? 'nav-icon active' : 'nav-icon')}
            aria-label={t('nav.analysis')}
            title={t('nav.analysis')}
          >
            <Icon name="analytics" />
          </NavLink>
          <NavLink
            to="/calendar"
            className={({ isActive }) => (isActive ? 'nav-icon active' : 'nav-icon')}
            aria-label={t('nav.calendar')}
            title={t('nav.calendar')}
          >
            <Icon name="calendar_month" />
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) => (isActive ? 'nav-icon active' : 'nav-icon')}
            aria-label={t('nav.settings')}
            title={t('nav.settings')}
          >
            <Icon name="settings" />
          </NavLink>
        </nav>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <div className="bottom-chrome">
        <AdFooter />
        <footer className="site-footer">
          <nav aria-label={t('settings.links')}>
            <a href={PRIVACY_PUBLIC_URL} target="_blank" rel="noreferrer">
              {t('settings.privacy')}
            </a>
            <a href={CONTACT} target="_blank" rel="noreferrer">
              {t('settings.contact')}
            </a>
            <a href={WORKS} target="_blank" rel="noreferrer">
              {t('settings.works')}
            </a>
          </nav>
          <span>© 2026 Haru Nakajima</span>
        </footer>
      </div>
    </div>
  )
}
