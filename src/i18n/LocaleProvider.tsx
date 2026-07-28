import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { af } from './locales/af'
import { en } from './locales/en'
import { xh } from './locales/xh'
import {
  BCP47,
  LOCALES,
  type Locale,
  type Messages,
  type TranslationVars,
} from './types'

const catalogs: Record<Locale, Messages> = { en, xh, af }

const STORAGE_KEY = 'rsa-shuttle-locale'

type LocaleContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, vars?: TranslationVars) => string
  bcp47: string
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Locale | null
    if (saved && LOCALES.includes(saved)) return saved
  } catch {
    /* ignore */
  }
  const langs = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : []
  for (const lang of langs) {
    const code = lang.toLowerCase().split('-')[0]
    if (code === 'xh' || code === 'zu') return 'xh'
    if (code === 'af') return 'af'
    if (code === 'en') return 'en'
  }
  return 'en'
}

function interpolate(template: string, vars?: TranslationVars) {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`,
  )
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() =>
    typeof window === 'undefined' ? 'en' : detectLocale(),
  )

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale === 'xh' ? 'xh' : locale === 'af' ? 'af' : 'en'
  }, [locale])

  const t = useCallback(
    (key: string, vars?: TranslationVars) => {
      const message = catalogs[locale][key] ?? catalogs.en[key] ?? key
      return interpolate(message, vars)
    },
    [locale],
  )

  const value = useMemo(
    () => ({ locale, setLocale, t, bcp47: BCP47[locale] }),
    [locale, setLocale, t],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useTranslation() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useTranslation must be used within LocaleProvider')
  return ctx
}
