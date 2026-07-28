import { Languages } from 'lucide-react'
import { useTranslation, LOCALES, LOCALE_SHORT, LOCALE_LABELS, type Locale } from '@/i18n'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
  compact?: boolean
}

export function LanguageSwitcher({ className, compact }: Props) {
  const { locale, setLocale, t } = useTranslation()

  return (
    <div
      className={cn('inline-flex items-center gap-1', className)}
      role="group"
      aria-label={t('nav.language')}
    >
      {!compact && <Languages className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden />}
      <div className="inline-flex rounded-lg border border-border bg-white p-0.5">
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code as Locale)}
            className={cn(
              'min-h-9 min-w-9 shrink-0 rounded-md px-2 text-xs font-semibold transition-colors',
              locale === code
                ? 'bg-brand-700 text-white shadow-soft'
                : 'text-ink-muted hover:text-ink hover:bg-earth-50',
            )}
            aria-pressed={locale === code}
            title={LOCALE_LABELS[code]}
          >
            {LOCALE_SHORT[code]}
          </button>
        ))}
      </div>
    </div>
  )
}
