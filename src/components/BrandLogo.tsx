import { BUSINESS_NAME, BUSINESS_SHORT, LOGO_URL } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function BrandLogo({
  className,
  markClassName,
  showWordmark = true,
  invert = false,
}: {
  className?: string
  markClassName?: string
  showWordmark?: boolean
  invert?: boolean
}) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      {LOGO_URL ? (
        <img
          src={LOGO_URL}
          alt={BUSINESS_NAME}
          className={cn('h-9 w-9 object-contain', markClassName)}
        />
      ) : (
        <span
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl font-display font-bold text-sm shadow-soft',
            invert ? 'bg-brand-600 text-white' : 'gradient-brand text-white',
            markClassName,
          )}
        >
          {BUSINESS_SHORT}
        </span>
      )}
      {showWordmark && (
        <span
          className={cn(
            'font-display text-lg font-bold tracking-tight',
            invert ? 'text-white' : 'text-ink',
          )}
        >
          {BUSINESS_NAME}
        </span>
      )}
    </span>
  )
}
