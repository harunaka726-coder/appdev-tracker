import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type ThemePref = 'light' | 'dark'

const THEME_KEY = 'appdev-tracker:theme'

interface ThemeCtx {
  themePref: ThemePref
  theme: ThemePref
  setThemePref: (pref: ThemePref) => void
}

const Ctx = createContext<ThemeCtx | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themePref, setThemePrefState] = useState<ThemePref>(() => {
    const raw = localStorage.getItem(THEME_KEY)
    return raw === 'dark' ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.dataset.theme = themePref
  }, [themePref])

  function setThemePref(pref: ThemePref) {
    setThemePrefState(pref)
    localStorage.setItem(THEME_KEY, pref)
  }

  const value = useMemo(
    () => ({ themePref, theme: themePref, setThemePref }),
    [themePref],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useTheme() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useTheme outside provider')
  return ctx
}
