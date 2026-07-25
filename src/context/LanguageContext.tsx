import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  type AppLocale,
} from '@/lib/constants'
import { readJson, writeJson } from '@/lib/storage'
import { translate, type TranslationKey } from '@/i18n/translations'

interface LanguageContextValue {
  locale: AppLocale
  setLocale: (locale: AppLocale) => void
  t: (key: TranslationKey) => string
  labels: typeof LOCALE_LABELS
  locales: readonly AppLocale[]
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function isLocale(v: unknown): v is AppLocale {
  return typeof v === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(v)
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>(() => {
    const saved = readJson<string>('locale')
    return isLocale(saved) ? saved : 'en'
  })

  useEffect(() => {
    writeJson('locale', locale)
    document.documentElement.lang = locale === 'xh' ? 'xh' : locale
  }, [locale])

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale: setLocaleState,
      t: (key) => translate(locale, key),
      labels: LOCALE_LABELS,
      locales: SUPPORTED_LOCALES,
    }),
    [locale],
  )

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
