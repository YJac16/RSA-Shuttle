import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { directionLabel, formatCurrency, formatTripDate } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import { useTranslation } from '@/i18n'

export function StepSummary() {
  const { draft, total, setStep } = useBooking()
  const { t, locale } = useTranslation()

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('booking.summaryTitle')}</h2>
      <p className="mt-2 text-ink-muted">{t('booking.summarySubtitle')}</p>

      <Card className="mt-8">
        <CardContent className="p-6 space-y-5">
          <Row
            label={t('confirm.direction')}
            value={draft.direction ? directionLabel(draft.direction, t) : '—'}
          />
          <Row
            label={t('confirm.date')}
            value={draft.tripDate ? formatTripDate(draft.tripDate, locale) : '—'}
          />
          <Row label={t('confirm.passengers')} value={`${draft.passengerCount}`} />
          <div className="border-t border-border pt-4">
            <p className="text-sm text-ink-muted mb-2">{t('booking.passengerNames')}</p>
            <ul className="space-y-1.5">
              {draft.passengers.map((p, i) => (
                <li key={i} className="text-sm font-medium">
                  {i + 1}. {p.name} {p.surname}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-border pt-4 space-y-2">
            <div className="flex justify-between text-sm gap-3">
              <span className="text-ink-muted">{t('booking.pricePerPerson')}</span>
              <span className="font-semibold">{formatCurrency(PRICE_PER_PERSON, locale)}</span>
            </div>
            <div className="flex justify-between text-sm gap-3">
              <span className="text-ink-muted">{t('booking.price')}</span>
              <span className="font-semibold">
                {formatCurrency(PRICE_PER_PERSON, locale)} × {draft.passengerCount}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2 gap-3">
              <span className="font-display font-semibold text-lg">{t('common.total')}</span>
              <span className="font-display text-3xl font-bold text-brand-800">
                {formatCurrency(total, locale)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-between gap-3">
        <Button variant="ghost" className="min-h-11" onClick={() => setStep(4)}>
          <ArrowLeft className="h-4 w-4" />
          {t('common.back')}
        </Button>
        <Button size="lg" className="min-h-12" onClick={() => setStep(6)}>
          {t('booking.proceedCheckout')}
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
