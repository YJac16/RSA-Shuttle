import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { directionLabel, formatCurrency, formatTripDate } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'

export function StepSummary() {
  const { draft, total, setStep } = useBooking()

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">Booking Summary</h2>
      <p className="mt-2 text-ink-muted">Review your trip before checkout.</p>

      <Card className="mt-8">
        <CardContent className="p-6 space-y-5">
          <Row label="Direction" value={draft.direction ? directionLabel(draft.direction) : '—'} />
          <Row
            label="Date"
            value={draft.tripDate ? formatTripDate(draft.tripDate) : '—'}
          />
          <Row
            label="Passengers"
            value={`${draft.passengerCount}`}
          />
          <div className="border-t border-border pt-4">
            <p className="text-sm text-ink-muted mb-2">Passenger names</p>
            <ul className="space-y-1.5">
              {draft.passengers.map((p, i) => (
                <li key={i} className="text-sm font-medium">
                  {i + 1}. {p.name} {p.surname}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-border pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-ink-muted">Price per person</span>
              <span className="font-semibold">{formatCurrency(PRICE_PER_PERSON)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink-muted">Price</span>
              <span className="font-semibold">
                {formatCurrency(PRICE_PER_PERSON)} × {draft.passengerCount}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2">
              <span className="font-display font-semibold text-lg">Total</span>
              <span className="font-display text-3xl font-bold text-brand-800">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-between">
        <Button variant="ghost" onClick={() => setStep(4)}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button size="lg" onClick={() => setStep(6)}>
          Proceed to Checkout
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
