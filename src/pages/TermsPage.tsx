import { useLanguage } from '@/context/LanguageContext'
import { BUSINESS_NAME, PAYMENT, PRICE_PER_PERSON, VEHICLE_NAME } from '@/lib/constants'
import { formatCurrency } from '@/lib/utils'

export function TermsPage() {
  const { t } = useLanguage()

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-20">
      <h1 className="font-display text-3xl sm:text-4xl font-bold">{t('terms.title')}</h1>
      <p className="mt-2 text-sm text-ink-muted">
        {t('terms.updated')}: 25 July 2026
      </p>

      <div className="mt-10 prose-sm space-y-6 text-ink-muted leading-relaxed">
        <section>
          <h2 className="font-display text-xl font-semibold text-ink">1. Service</h2>
          <p className="mt-2">
            {BUSINESS_NAME} operates a scheduled shuttle service between Cape Town and the Eastern
            Cape using a single {VEHICLE_NAME} (22 seats). Departures are Fridays (Cape Town →
            Eastern Cape) and Sundays (Eastern Cape → Cape Town), subject to operational changes
            communicated to booked passengers.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-ink">2. Fare & payment</h2>
          <p className="mt-2">
            The fare is {formatCurrency(PRICE_PER_PERSON)} per passenger seat and includes one
            standard bag. Bookings are held as <strong>pending</strong> for{' '}
            {PAYMENT.holdHours} hours until payment is confirmed (EFT with booking reference, or
            card once Yoco is enabled). Unpaid bookings expire and seats are released.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-ink">3. Near-home stops</h2>
          <p className="mt-2">
            We aim to pick up and drop off as close to home as safely practical along the corridor.
            Exact stop points may vary with road conditions, time, and passenger clustering. Provide
            accurate suburb/street details when booking.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-ink">4. Passenger details</h2>
          <p className="mt-2">
            You must provide accurate ID/passport and emergency contact information for each
            passenger. Children require their own paid seat.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-ink">5. Cancellations</h2>
          <p className="mt-2">
            Use Find booking (reference + phone last-4) to request a cancel or change before
            Wednesday 18:00 of your travel week. Refund eligibility depends on notice and whether
            the seat can be resold; we confirm in writing (WhatsApp or email).
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-ink">6. Conduct & liability</h2>
          <p className="mt-2">
            Passengers must follow driver instructions and applicable road safety rules. We are not
            liable for delays caused by traffic, weather, road closures, or circumstances beyond our
            reasonable control. Travel is at your own risk subject to applicable South African
            consumer law.
          </p>
        </section>
      </div>
    </div>
  )
}
