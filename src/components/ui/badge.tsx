import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

function Badge({
  className,
  variant = 'default',
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'muted' | 'gold'
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        {
          'bg-brand-100 text-brand-800': variant === 'default',
          'bg-emerald-100 text-emerald-800': variant === 'success',
          'bg-amber-100 text-amber-800': variant === 'warning',
          'bg-red-100 text-red-800': variant === 'danger',
          'bg-earth-100 text-earth-800': variant === 'muted',
          'bg-gold-100 text-gold-800': variant === 'gold',
        },
        className,
      )}
      {...props}
    />
  )
}

export { Badge }
