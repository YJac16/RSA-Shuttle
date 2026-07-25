import { Languages } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { cn } from '@/lib/utils'

export function LanguageSwitcher({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  const { locale, setLocale, locales, labels, t } = useLanguage()

  return (
    <div
      className={cn('inline-flex items-center gap-1.5', className)}
      role="group"
      aria-label={t('nav.language')}
    >
      {!compact && <Languages className="h-4 w-4 text-ink-muted shrink-0" aria-hidden />}
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as typeof locale)}
        className={cn(
          'rounded-lg border border-border bg-white/90 text-sm font-medium text-ink',
          'px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500/40',
          'max-w-[9.5rem] touch-manipulation',
        )}
      >
        {locales.map((code) => (
          <option key={code} value={code}>
            {labels[code]}
          </option>
        ))}
      </select>
    </div>
  )
}
