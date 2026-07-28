import { useEffect, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { format, parseISO, startOfDay, isBefore } from 'date-fns'
import { af, enZA } from 'date-fns/locale'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getTripAvailability } from '@/lib/api'
import { isValidTravelDate, toDateString, formatCurrency } from '@/lib/utils'
import { PRICE_PER_PERSON, MAX_CAPACITY } from '@/lib/constants'
import { useTranslation } from '@/i18n'
import 'react-day-picker/style.css'

export function StepDate() {
  const { draft, setTripDate, setStep } = useBooking()
  const { t, locale } = useTranslation()
  const [availability, setAvailability] = useState<{
    remaining: number
    booked: number
  } | null>(null)
  const [loading, setLoading] = useState(false)

  const selected = draft.tripDate ? parseISO(draft.tripDate) : undefined
  const calendarLocale = locale === 'af' ? af : enZA

  useEffect(() => {
    if (!draft.tripDate || !draft.direction) {
      setAvailability(null)
      return
    }
    let cancelled = false
    setLoading(true)
    getTripAvailability(draft.tripDate, draft.direction)
      .then((a) => {
        if (!cancelled) setAvailability({ remaining: a.remaining, booked: a.booked })
      })
      .catch(() => {
        if (!cancelled) setAvailability({ remaining: MAX_CAPACITY, booked: 0 })
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [draft.tripDate, draft.direction])

  const fullyBooked = availability !== null && availability.remaining <= 0

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('booking.dateTitle')}</h2>
      <p className="mt-2 text-ink-muted">
        {draft.direction === 'ct_to_ec'
          ? t('booking.dateHintFriday')
          : t('booking.dateHintSunday')}
      </p>

      <div className="mt-8 flex flex-col lg:flex-row gap-8 items-start">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-soft w-full max-w-md rsa-calendar">
          <DayPicker
            mode="single"
            locale={calendarLocale}
            selected={selected}
            onSelect={(date) => {
              if (!date || !draft.direction) return
              if (!isValidTravelDate(date, draft.direction)) return
              setTripDate(toDateString(date))
            }}
            disabled={(date) => {
              if (isBefore(startOfDay(date), startOfDay(new Date()))) return true
              if (!draft.direction) return true
              return !isValidTravelDate(date, draft.direction)
            }}
            modifiersClassNames={{
              selected: 'rdp-selected-rsa',
              disabled: 'rdp-disabled-rsa',
            }}
          />
        </div>

        <div className="flex-1 w-full space-y-4">
          {draft.tripDate ? (
            <div className="rounded-2xl border border-border bg-white p-6 shadow-soft">
              <p className="text-sm text-ink-muted">{t('booking.selectedDate')}</p>
              <p className="font-display text-xl font-bold mt-1">
                {format(parseISO(draft.tripDate), 'EEEE, d MMMM yyyy', {
                  locale: calendarLocale,
                })}
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {formatCurrency(PRICE_PER_PERSON, locale)} {t('common.perPerson')}
              </p>

              <div className="mt-5">
                {loading ? (
                  <div className="flex items-center gap-2 text-sm text-ink-muted">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t('booking.checkingSeats')}
                  </div>
                ) : fullyBooked ? (
                  <Badge variant="danger" className="text-sm px-3 py-1">
                    {t('booking.fullyBooked')}
                  </Badge>
                ) : availability ? (
                  <Badge variant="success" className="text-sm px-3 py-1">
                    {t('booking.seatsAvailable', {
                      remaining: availability.remaining,
                      capacity: MAX_CAPACITY,
                    })}
                  </Badge>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-earth-50/50 p-6 text-sm text-ink-muted">
              {t('booking.selectDay', {
                day:
                  draft.direction === 'ct_to_ec' ? t('common.friday') : t('common.sunday'),
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex justify-between gap-3">
        <Button variant="ghost" className="min-h-11" onClick={() => setStep(1)}>
          <ArrowLeft className="h-4 w-4" />
          {t('common.back')}
        </Button>
        <Button
          size="lg"
          className="min-h-12"
          disabled={!draft.tripDate || fullyBooked || loading}
          onClick={() => setStep(3)}
        >
          {t('common.continue')}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <style>{`
        .rsa-calendar .rdp-root {
          --rdp-accent-color: #285738;
          --rdp-accent-background-color: #e3efe6;
          margin: 0;
        }
        .rsa-calendar .rdp-day_button {
          border-radius: 0.75rem;
          min-width: 2.5rem;
          min-height: 2.5rem;
        }
        .rsa-calendar .rdp-selected .rdp-day_button {
          background: #285738 !important;
          color: white !important;
          font-weight: 700;
        }
        .rsa-calendar .rdp-disabled {
          opacity: 0.35;
        }
      `}</style>
    </div>
  )
}
