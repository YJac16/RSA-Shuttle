export type Locale = 'en' | 'xh' | 'af'

export const LOCALES: Locale[] = ['en', 'xh', 'af']

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  xh: 'isiXhosa',
  af: 'Afrikaans',
}

export const LOCALE_SHORT: Record<Locale, string> = {
  en: 'EN',
  xh: 'XH',
  af: 'AF',
}

export const BCP47: Record<Locale, string> = {
  en: 'en-ZA',
  xh: 'xh-ZA',
  af: 'af-ZA',
}

export type TranslationVars = Record<string, string | number>

export type Messages = Record<string, string>
