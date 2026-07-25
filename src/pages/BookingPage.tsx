import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { BookingProvider, useBooking } from '@/context/BookingContext'
import { useLanguage } from '@/context/LanguageContext'
import { StepDirection } from '@/components/booking/StepDirection'
import { StepDate } from '@/components/booking/StepDate'
import { StepPassengers } from '@/components/booking/StepPassengers'
import { StepDetails } from '@/components/booking/StepDetails'
import { StepSummary } from '@/components/booking/StepSummary'
import { StepCheckout } from '@/components/booking/StepCheckout'
import { Button } from '@/components/ui/button'
import { cn, formatCurrency } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import { trackEvent } from '@/lib/analytics'

const STEP_KEYS = [
  'book.step.direction',
  'book.step.date',
  'book.step.passengers',
  'book.step.details',
  'book.step.summary',
  'book.step.checkout',
] as const

function BookingWizard() {
  const { step, draft, total, restored, dismissRestored, reset } = useBooking()
  const { t } = useLanguage()

  useEffect(() => {
    trackEvent('book_started', { step })
  }, [])

  useEffect(() => {
    if (!restored) return
    toast.message(t('book.restored'), {
      action: {
        label: t('book.clearDraft'),
        onClick: () => reset(),
      },
    })
    dismissRestored()
  }, [restored, dismissRestored, reset, t])

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-14 pb-28 sm:pb-14">
      <div className="mb-8 sm:mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">
          {t('book.eyebrow')}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">{t('book.title')}</h1>
        <p className="mt-2 text-ink-muted">
          {formatCurrency(PRICE_PER_PERSON)} {t('book.meta')}
        </p>
      </div>

      <ol className="mb-8 sm:mb-10 flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
        {STEP_KEYS.map((key, i) => {
          const n = i + 1
          const active = step === n
          const done = step > n
          return (
            <li key={key} className="flex-1 min-w-[72px]">
              <div
                className={cn(
                  'h-1.5 rounded-full transition-colors',
                  done || active ? 'bg-brand-600' : 'bg-earth-200',
                )}
              />
              <p
                className={cn(
                  'mt-2 text-[11px] sm:text-xs font-medium truncate',
                  active ? 'text-brand-800' : 'text-ink-muted',
                )}
              >
                {t(key)}
              </p>
            </li>
          )
        })}
      </ol>

      {(draft.direction || draft.tripDate) && step < 6 && (
        <div className="mb-6 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-ink-muted">
          {draft.direction && (
            <span className="rounded-full bg-brand-50 text-brand-800 px-3 py-1 font-medium">
              {draft.direction === 'ct_to_ec' ? 'CT → EC' : 'EC → CT'}
            </span>
          )}
          {draft.tripDate && (
            <span className="rounded-full bg-earth-100 px-3 py-1 font-medium">
              {draft.tripDate}
            </span>
          )}
          {step >= 3 && (
            <span className="rounded-full bg-gold-100 text-gold-800 px-3 py-1 font-medium">
              {draft.passengerCount} pax · {formatCurrency(total)}
            </span>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ml-auto text-xs h-8"
            onClick={() => {
              if (confirm(t('book.clearDraft') + '?')) reset()
            }}
          >
            {t('book.clearDraft')}
          </Button>
        </div>
      )}

      <div className="rounded-3xl border border-border bg-white p-5 sm:p-8 shadow-soft">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
          >
            {step === 1 && <StepDirection />}
            {step === 2 && <StepDate />}
            {step === 3 && <StepPassengers />}
            {step === 4 && <StepDetails />}
            {step === 5 && <StepSummary />}
            {step === 6 && <StepCheckout />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function BookingPage() {
  return (
    <BookingProvider>
      <BookingWizard />
    </BookingProvider>
  )
}
