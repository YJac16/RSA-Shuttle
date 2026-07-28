import { AnimatePresence, motion } from 'framer-motion'
import { BookingProvider, useBooking } from '@/context/BookingContext'
import { StepDirection } from '@/components/booking/StepDirection'
import { StepDate } from '@/components/booking/StepDate'
import { StepPassengers } from '@/components/booking/StepPassengers'
import { StepDetails } from '@/components/booking/StepDetails'
import { StepSummary } from '@/components/booking/StepSummary'
import { StepCheckout } from '@/components/booking/StepCheckout'
import { cn, formatCurrency, directionShort } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import { useTranslation } from '@/i18n'

function BookingWizard() {
  const { step, draft, total } = useBooking()
  const { t, locale } = useTranslation()

  const STEPS = [
    t('booking.step.direction'),
    t('booking.step.date'),
    t('booking.step.passengers'),
    t('booking.step.details'),
    t('booking.step.summary'),
    t('booking.step.checkout'),
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">
          {t('booking.eyebrow')}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          {t('booking.title')}
        </h1>
        <p className="mt-2 text-ink-muted">
          {t('booking.subtitle', { price: formatCurrency(PRICE_PER_PERSON, locale) })}
        </p>
      </div>

      <ol className="mb-10 flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 snap-x">
        {STEPS.map((label, i) => {
          const n = i + 1
          const active = step === n
          const done = step > n
          return (
            <li key={`${n}-${label}`} className="flex-1 min-w-[5rem] max-w-[7.5rem] snap-start">
              <div
                className={cn(
                  'h-2 rounded-full transition-colors',
                  done || active ? 'bg-brand-600' : 'bg-earth-200',
                )}
              />
              <div className="mt-2 flex items-start gap-1.5">
                <span
                  className={cn(
                    'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                    active
                      ? 'bg-brand-700 text-white'
                      : done
                        ? 'bg-brand-100 text-brand-800'
                        : 'bg-earth-100 text-ink-muted',
                  )}
                >
                  {n}
                </span>
                <p
                  className={cn(
                    'text-[10px] sm:text-xs font-medium leading-snug break-words',
                    active ? 'text-brand-800' : 'text-ink-muted',
                  )}
                >
                  {label}
                </p>
              </div>
            </li>
          )
        })}
      </ol>

      {(draft.direction || draft.tripDate) && step < 6 && (
        <div className="mb-6 flex flex-wrap gap-3 text-xs sm:text-sm text-ink-muted">
          {draft.direction && (
            <span className="rounded-full bg-brand-50 text-brand-800 px-3 py-1.5 font-medium min-h-8 inline-flex items-center">
              {directionShort(draft.direction, t)}
            </span>
          )}
          {draft.tripDate && (
            <span className="rounded-full bg-earth-100 px-3 py-1.5 font-medium min-h-8 inline-flex items-center">
              {draft.tripDate}
            </span>
          )}
          {step >= 3 && (
            <span className="rounded-full bg-gold-100 text-gold-800 px-3 py-1.5 font-medium min-h-8 inline-flex items-center">
              {t('booking.paxChip', {
                count: draft.passengerCount,
                total: formatCurrency(total, locale),
              })}
            </span>
          )}
        </div>
      )}

      <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-soft">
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
