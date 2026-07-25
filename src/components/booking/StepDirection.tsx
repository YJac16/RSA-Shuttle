import { motion } from 'framer-motion'
import { ArrowRight, MapPin } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { useLanguage } from '@/context/LanguageContext'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SCHEDULE, PRICE_PER_PERSON } from '@/lib/constants'
import { formatCurrency, cn } from '@/lib/utils'
import type { Direction } from '@/types'

export function StepDirection() {
  const { draft, setDirection, setStep } = useBooking()
  const { t } = useLanguage()

  const options = [
    { direction: 'ct_to_ec' as Direction, dayKey: 'schedule.friday' as const, schedule: SCHEDULE.friday },
    { direction: 'ec_to_ct' as Direction, dayKey: 'schedule.sunday' as const, schedule: SCHEDULE.sunday },
  ]

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('dir.title')}</h2>
      <p className="mt-2 text-ink-muted">{t('dir.subtitle')}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {options.map((opt, i) => {
          const selected = draft.direction === opt.direction
          return (
            <motion.button
              key={opt.direction}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => setDirection(opt.direction)}
              className="text-left touch-manipulation"
            >
              <Card
                className={cn(
                  'h-full transition-all duration-300 hover:shadow-elevated',
                  selected
                    ? 'ring-2 ring-brand-600 shadow-elevated border-brand-300'
                    : 'hover:border-brand-200',
                )}
              >
                <CardContent className="p-6">
                  <span className="inline-block rounded-full bg-gold-100 text-gold-800 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                    {t(opt.dayKey)}
                  </span>
                  <div className="mt-4 flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-brand-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-display text-xl font-bold leading-snug">
                        {opt.schedule.departureCity}
                      </p>
                      <ArrowRight className="my-2 h-4 w-4 text-gold-500" />
                      <p className="font-display text-xl font-bold leading-snug">
                        {opt.schedule.arrivalCity}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-ink-muted">
                    {t('dir.departs')} {opt.schedule.departureTime}
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-brand-800">
                    {formatCurrency(PRICE_PER_PERSON)}
                    <span className="text-sm font-normal text-ink-muted ml-1">
                      {t('dir.perPerson')}
                    </span>
                  </p>
                </CardContent>
              </Card>
            </motion.button>
          )
        })}
      </div>

      <div className="mt-8 flex justify-end sticky bottom-3 z-10 sm:static">
        <Button
          size="lg"
          className="w-full sm:w-auto shadow-soft sm:shadow-none"
          disabled={!draft.direction}
          onClick={() => setStep(2)}
        >
          {t('book.continue')}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
