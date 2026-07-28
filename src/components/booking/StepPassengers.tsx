import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Minus, Plus, Loader2 } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { Button } from '@/components/ui/button'
import { getTripAvailability } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'
import { PRICE_PER_PERSON, MAX_CAPACITY } from '@/lib/constants'
import { useTranslation } from '@/i18n'

export function StepPassengers() {
  const { draft, setPassengerCount, setStep, total } = useBooking()
  const { t, locale } = useTranslation()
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
      <h2 className="font-display text-2xl sm:text-3xl font-bold">
        {t('booking.passengersTitle')}
      </h2>
      <p className="mt-2 text-ink-muted">
        {t('booking.passengersSubtitle', { max: MAX_CAPACITY })}
      </p>

      {loading ? (
        <div className="mt-10 flex items-center gap-2 text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t('booking.loadingAvailability')}
        </div>
      ) : fullyBooked ? (
        <div className="mt-10 rounded-2xl bg-red-50 border border-red-200 px-6 py-8 text-center">
          <p className="font-display text-2xl font-bold text-red-700">
            {t('booking.fullyBooked')}
          </p>
          <p className="mt-2 text-sm text-red-600">{t('booking.chooseAnotherDate')}</p>
          <Button className="mt-6 min-h-11" variant="outline" onClick={() => setStep(2)}>
            {t('booking.changeDate')}
          </Button>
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
                  {draft.passengerCount === 1
                    ? t('booking.passenger')
                    : t('booking.passengers')}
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
              {t('booking.seatsRemaining', { count: remaining })}
            </p>

            <div className="mt-10 w-full max-w-sm rounded-2xl border border-border bg-white p-6 shadow-soft text-center">
              <p className="text-sm text-ink-muted">{t('common.total')}</p>
              <p className="font-display text-4xl font-bold text-brand-800 mt-1">
                {formatCurrency(total, locale)}
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                {formatCurrency(PRICE_PER_PERSON, locale)} × {draft.passengerCount}
              </p>
            </div>
          </div>

          <div className="mt-8 flex justify-between gap-3">
            <Button variant="ghost" className="min-h-11" onClick={() => setStep(2)}>
              <ArrowLeft className="h-4 w-4" />
              {t('common.back')}
            </Button>
            <Button size="lg" className="min-h-12" onClick={() => setStep(4)}>
              {t('common.continue')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
