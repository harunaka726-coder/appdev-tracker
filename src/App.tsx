import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { useI18n } from './i18n/I18nProvider'
import { Analysis } from './pages/Analysis'
import { AppDetail } from './pages/AppDetail'
import { CalendarPage } from './pages/CalendarPage'
import { Dashboard } from './pages/Dashboard'
import { Help } from './pages/Help'
import { Privacy } from './pages/Privacy'
import { Settings } from './pages/Settings'
import { useAppStore } from './store/useAppStore'

export default function App() {
  const hydrate = useAppStore((s) => s.hydrate)
  const hydrated = useAppStore((s) => s.hydrated)
  const { t } = useI18n()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  if (!hydrated) {
    return (
      <div className="boot">
        <p>{t('loading')}</p>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="apps/:appId" element={<AppDetail />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="settings" element={<Settings />} />
          <Route path="help" element={<Help />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="review" element={<Navigate to="/analysis" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
