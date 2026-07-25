import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { getTripAvailability } from '@/lib/api'
import { oppositeDirection } from '@/lib/booking'
import { directionLabel, formatCurrency, formatTripDate, isValidTravelDate, toDateString } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import { addDays, parseISO } from 'date-fns'

export function StepSummary() {
  const {
    draft,
    total,
    setStep,
    setIncludeReturn,
    setReturnDate,
  } = useBooking()
  const { t } = useLanguage()
  const [returnRemaining, setReturnRemaining] = useState<number | null>(null)

  const returnDir = draft.direction ? oppositeDirection(draft.direction) : null

  useEffect(() => {
    if (!draft.includeReturn || !draft.returnDate || !returnDir) {
      setReturnRemaining(null)
      return
    }
    getTripAvailability(draft.returnDate, returnDir)
      .then((a) => setReturnRemaining(a.remaining))
      .catch(() => setReturnRemaining(null))
  }, [draft.includeReturn, draft.returnDate, returnDir])

  function suggestReturnDate() {
    if (!draft.tripDate || !draft.direction || !returnDir) return
    let candidate = addDays(parseISO(draft.tripDate), 1)
    let guard = 0
    while (!isValidTravelDate(candidate, returnDir) && guard < 21) {
      candidate = addDays(candidate, 1)
      guard++
    }
    setReturnDate(toDateString(candidate))
  }

  const returnOk =
    !draft.includeReturn ||
    (Boolean(draft.returnDate) &&
      returnRemaining !== null &&
      returnRemaining >= draft.passengerCount)

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('summary.title')}</h2>
      <p className="mt-2 text-ink-muted">{t('summary.subtitle')}</p>

      <Card className="mt-8">
        <CardContent className="p-6 space-y-5">
          <Row
            label={t('summary.direction')}
            value={draft.direction ? directionLabel(draft.direction) : '—'}
          />
          <Row
            label={t('summary.date')}
            value={draft.tripDate ? formatTripDate(draft.tripDate) : '—'}
          />
          <Row label={t('summary.passengers')} value={`${draft.passengerCount}`} />

          <div className="rounded-xl border border-border bg-earth-50/80 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <Checkbox
                id="return"
                checked={draft.includeReturn}
                onCheckedChange={(c) => {
                  const on = c === true
                  setIncludeReturn(on)
                  if (on && !draft.returnDate) suggestReturnDate()
                }}
              />
              <div>
                <Label htmlFor="return" className="font-semibold cursor-pointer">
                  Book return trip too
                </Label>
                <p className="text-xs text-ink-muted mt-1">
                  Reserve the opposite weekend leg (Friday ⇄ Sunday) for the same passengers.
                </p>
              </div>
            </div>
            {draft.includeReturn && (
              <div className="pl-8 space-y-2">
                <Label htmlFor="return-date">Return date</Label>
                <input
                  id="return-date"
                  type="date"
                  className="flex h-11 w-full max-w-xs rounded-xl border border-border bg-white px-3.5 text-sm"
                  value={draft.returnDate ?? ''}
                  onChange={(e) => setReturnDate(e.target.value || null)}
                />
                {draft.returnDate && returnDir && (
                  <p className="text-xs text-ink-muted">
                    {directionLabel(returnDir)}
                    {returnRemaining !== null
                      ? ` · ${returnRemaining} seats left`
                      : ''}
                  </p>
                )}
                {draft.includeReturn && returnRemaining !== null && returnRemaining < draft.passengerCount && (
                  <p className="text-xs text-red-600">Not enough seats on the return date.</p>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-sm text-ink-muted mb-2">{t('summary.names')}</p>
            <ul className="space-y-3">
              {draft.passengers.map((p, i) => (
                <li key={i} className="text-sm">
                  <p className="font-medium">
                    {i + 1}. {p.name} {p.surname}
                  </p>
                  <p className="text-ink-muted mt-0.5">
                    {t('summary.pickup')}: {p.pickup}
                    {p.pickup_address ? ` — ${p.pickup_address}` : ''}
                  </p>
                  <p className="text-ink-muted">
                    {t('summary.dropoff')}: {p.dropoff}
                    {p.dropoff_address ? ` — ${p.dropoff_address}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-border pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-ink-muted">{t('summary.priceEach')}</span>
              <span className="font-semibold">{formatCurrency(PRICE_PER_PERSON)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink-muted">
                {draft.includeReturn ? 'Outbound + return' : t('summary.price')}
              </span>
              <span className="font-semibold">
                {formatCurrency(PRICE_PER_PERSON)} × {draft.passengerCount}
                {draft.includeReturn ? ' × 2' : ''}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2">
              <span className="font-display font-semibold text-lg">{t('summary.total')}</span>
              <span className="font-display text-3xl font-bold text-brand-800">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-between gap-3 sticky bottom-3 z-10 sm:static bg-white/90 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none rounded-2xl sm:rounded-none p-2 sm:p-0 border sm:border-0 border-border shadow-soft sm:shadow-none">
        <Button variant="ghost" onClick={() => setStep(4)}>
          <ArrowLeft className="h-4 w-4" />
          {t('book.back')}
        </Button>
        <Button size="lg" disabled={!returnOk} onClick={() => setStep(6)}>
          {t('summary.proceed')}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-ink-muted">{label}</span>
      <span className="font-semibold text-right">{value}</span>
    </div>
  )
}
