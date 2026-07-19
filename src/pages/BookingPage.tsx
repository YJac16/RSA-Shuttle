import { AnimatePresence, motion } from 'framer-motion'
import { BookingProvider, useBooking } from '@/context/BookingContext'
import { StepDirection } from '@/components/booking/StepDirection'
import { StepDate } from '@/components/booking/StepDate'
import { StepPassengers } from '@/components/booking/StepPassengers'
import { StepDetails } from '@/components/booking/StepDetails'
import { StepSummary } from '@/components/booking/StepSummary'
import { StepCheckout } from '@/components/booking/StepCheckout'
import { cn, formatCurrency } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'

const STEPS = [
  'Direction',
  'Date',
  'Passengers',
  'Details',
  'Summary',
  'Checkout',
]

function BookingWizard() {
  const { step, draft, total } = useBooking()

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">
          Book your seat
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          RSA Shuttle Booking
        </h1>
        <p className="mt-2 text-ink-muted">
          {formatCurrency(PRICE_PER_PERSON)} per person · Toyota Coaster · 22 seats
        </p>
      </div>

      <ol className="mb-10 flex gap-1.5 overflow-x-auto pb-1">
        {STEPS.map((label, i) => {
          const n = i + 1
          const active = step === n
          const done = step > n
          return (
            <li key={label} className="flex-1 min-w-[72px]">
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
                {label}
              </p>
            </li>
          )
        })}
      </ol>

      {(draft.direction || draft.tripDate) && step < 6 && (
        <div className="mb-6 flex flex-wrap gap-3 text-xs sm:text-sm text-ink-muted">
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
