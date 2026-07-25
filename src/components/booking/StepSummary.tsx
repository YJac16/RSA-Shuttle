import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { directionLabel, formatCurrency, formatTripDate } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'

export function StepSummary() {
  const { draft, total, setStep } = useBooking()
  const { t } = useLanguage()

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
              <span className="text-ink-muted">{t('summary.price')}</span>
              <span className="font-semibold">
                {formatCurrency(PRICE_PER_PERSON)} × {draft.passengerCount}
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
        <Button size="lg" onClick={() => setStep(6)}>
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
