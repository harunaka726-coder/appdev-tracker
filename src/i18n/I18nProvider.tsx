import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DICTS,
  resolveLang,
  type LangCode,
  type ResolvedLang,
} from './locales'

const LANG_KEY = 'appdev-tracker:lang'

interface I18nCtx {
  langPref: LangCode
  lang: ResolvedLang
  setLangPref: (code: LangCode) => void
  t: (key: string) => string
}

const Ctx = createContext<I18nCtx | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [langPref, setLangPrefState] = useState<LangCode>(() => {
    const raw = localStorage.getItem(LANG_KEY) as LangCode | null
    return raw && ['auto', 'en', 'es', 'zh', 'ja'].includes(raw) ? raw : 'auto'
  })

  const lang = useMemo(() => resolveLang(langPref), [langPref])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  function setLangPref(code: LangCode) {
    setLangPrefState(code)
    localStorage.setItem(LANG_KEY, code)
  }

  function t(key: string) {
    return DICTS[lang][key] ?? DICTS.en[key] ?? key
  }

  const value = useMemo(
    () => ({ langPref, lang, setLangPref, t }),
    [langPref, lang],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useI18n outside provider')
  return ctx
}
