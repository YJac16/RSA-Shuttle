import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Minus, Plus, Loader2 } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { getTripAvailability } from '@/lib/api'
import { WaitlistForm } from '@/components/WaitlistForm'
import { formatCurrency } from '@/lib/utils'
import { PRICE_PER_PERSON, MAX_CAPACITY } from '@/lib/constants'

export function StepPassengers() {
  const { draft, setPassengerCount, setStep, total } = useBooking()
  const { t } = useLanguage()
  const [remaining, setRemaining] = useState(MAX_CAPACITY)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!draft.tripDate || !draft.direction) return
    setLoading(true)
    getTripAvailability(draft.tripDate, draft.direction)
      .then((a) => {
        setRemaining(a.remaining)
        if (draft.passengerCount > a.remaining && a.remaining > 0) {
          setPassengerCount(a.remaining)
        }
      })
      .finally(() => setLoading(false))
  }, [draft.tripDate, draft.direction])

  const maxAllowed = Math.min(MAX_CAPACITY, remaining)
  const fullyBooked = remaining <= 0

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('pax.title')}</h2>
      <p className="mt-2 text-ink-muted">{t('pax.subtitle')}</p>

      {loading ? (
        <div className="mt-10 flex items-center gap-2 text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading availability…
        </div>
      ) : fullyBooked ? (
        <div className="mt-10 rounded-2xl bg-red-50 border border-red-200 px-6 py-8 text-left sm:text-center">
          <p className="font-display text-2xl font-bold text-red-700 text-center">Fully Booked</p>
          <p className="mt-2 text-sm text-red-600 text-center">
            This departure is full. Join the waiting list or choose another date.
          </p>
          {draft.tripDate && draft.direction && (
            <div className="mt-6 max-w-md mx-auto text-left">
              <WaitlistForm
                tripDate={draft.tripDate}
                direction={draft.direction}
                seatsWanted={draft.passengerCount}
              />
            </div>
          )}
          <div className="text-center">
            <Button className="mt-6" variant="outline" onClick={() => setStep(2)}>
              Change Date
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-10 flex flex-col items-center">
            <div className="flex items-center gap-6">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-14 w-14 rounded-2xl"
                disabled={draft.passengerCount <= 1}
                onClick={() => setPassengerCount(draft.passengerCount - 1)}
                aria-label="Decrease passengers"
              >
                <Minus className="h-5 w-5" />
              </Button>
              <div className="text-center min-w-[100px]">
                <p className="font-display text-6xl font-bold text-ink tabular-nums">
                  {draft.passengerCount}
                </p>
                <p className="text-sm text-ink-muted mt-1">
                  {draft.passengerCount === 1 ? 'Passenger' : 'Passengers'}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-14 w-14 rounded-2xl"
                disabled={draft.passengerCount >= maxAllowed}
                onClick={() => setPassengerCount(draft.passengerCount + 1)}
                aria-label="Increase passengers"
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>

            <p className="mt-4 text-sm text-ink-muted">
              {remaining} seats remaining on this trip
            </p>

            <div className="mt-10 w-full max-w-sm rounded-2xl border border-border bg-white p-6 shadow-soft text-center">
              <p className="text-sm text-ink-muted">Total</p>
              <p className="font-display text-4xl font-bold text-brand-800 mt-1">
                {formatCurrency(total)}
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                {formatCurrency(PRICE_PER_PERSON)} × {draft.passengerCount}
              </p>
            </div>
          </div>

          <div className="mt-8 flex justify-between gap-3 sticky bottom-3 z-10 sm:static bg-white/90 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none rounded-2xl sm:rounded-none p-2 sm:p-0 border sm:border-0 border-border shadow-soft sm:shadow-none">
            <Button variant="ghost" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4 w-4" />
              {t('book.back')}
            </Button>
            <Button size="lg" onClick={() => setStep(4)}>
              {t('book.continue')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
