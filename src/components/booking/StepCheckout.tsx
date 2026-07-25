import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Building2, CreditCard, Loader2, Lock, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useBooking } from '@/context/BookingContext'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent } from '@/components/ui/card'
import { cacheConfirmationPhone, createBooking } from '@/lib/api'
import { trackEvent } from '@/lib/analytics'
import { BANK, CONTACT, PAYMENT, PRICE_PER_PERSON } from '@/lib/constants'
import { formatCurrency } from '@/lib/utils'
import { isValidSaMobile, normalizeSaPhone, validationMessagePhone } from '@/lib/validation'
import { cn } from '@/lib/utils'

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function StepCheckout() {
  const {
    draft,
    setCustomer,
    setStep,
    setPaymentMethod,
    total,
    reset,
  } = useBooking()
  const { t } = useLanguage()
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { customer } = draft
  const phoneErr = customer.phone ? validationMessagePhone(customer.phone) : null

  const yocoAvailable = PAYMENT.yocoReady
  const method = draft.paymentMethod

  const valid =
    customer.name.trim() &&
    customer.surname.trim() &&
    isValidEmail(customer.email) &&
    isValidSaMobile(customer.phone) &&
    customer.termsAccepted

  async function handleSubmit() {
    if (!valid || submitting) return
    setSubmitting(true)
    try {
      const normalized = {
        ...draft,
        customer: { ...customer, phone: normalizeSaPhone(customer.phone) },
      }
      const booking = await createBooking(normalized)
      cacheConfirmationPhone(booking.booking_reference, normalized.customer.phone)
      toast.success('Booking created successfully')
      trackEvent('booking_success', { ref: booking.booking_reference })
      reset()
      navigate(`/confirmation/${booking.booking_reference}`, {
        state: { phoneLast4: normalized.customer.phone.slice(-4), fromCheckout: true },
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Booking failed'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('checkout.title')}</h2>
      <p className="mt-2 text-ink-muted">{t('checkout.subtitle')}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardContent className="p-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="c-name">{t('details.name')}</Label>
              <Input
                id="c-name"
                value={customer.name}
                onChange={(e) => setCustomer({ name: e.target.value })}
                autoComplete="given-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-surname">{t('details.surname')}</Label>
              <Input
                id="c-surname"
                value={customer.surname}
                onChange={(e) => setCustomer({ surname: e.target.value })}
                autoComplete="family-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-email">{t('details.email')}</Label>
              <Input
                id="c-email"
                type="email"
                inputMode="email"
                value={customer.email}
                onChange={(e) => setCustomer({ email: e.target.value })}
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-phone">{t('details.phone')}</Label>
              <Input
                id="c-phone"
                type="tel"
                inputMode="tel"
                value={customer.phone}
                onChange={(e) => setCustomer({ phone: e.target.value })}
                placeholder="082 123 4567"
                autoComplete="tel"
                aria-invalid={Boolean(phoneErr)}
              />
              {phoneErr && <p className="text-xs text-red-600">{phoneErr}</p>}
            </div>

            <div className="sm:col-span-2 space-y-2">
              <Label>Payment method</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('eft')}
                  className={cn(
                    'rounded-xl border px-4 py-3 text-left text-sm transition-colors',
                    method === 'eft'
                      ? 'border-brand-600 ring-2 ring-brand-600/30 bg-brand-50'
                      : 'border-border hover:border-brand-200',
                  )}
                >
                  <Building2 className="h-4 w-4 text-brand-700 mb-1" />
                  <span className="font-semibold">EFT / bank transfer</span>
                </button>
                <button
                  type="button"
                  disabled={!yocoAvailable}
                  onClick={() => yocoAvailable && setPaymentMethod('yoco')}
                  className={cn(
                    'rounded-xl border px-4 py-3 text-left text-sm transition-colors',
                    method === 'yoco' && yocoAvailable
                      ? 'border-brand-600 ring-2 ring-brand-600/30 bg-brand-50'
                      : 'border-border',
                    !yocoAvailable && 'opacity-60 cursor-not-allowed',
                  )}
                >
                  <CreditCard className="h-4 w-4 text-brand-700 mb-1" />
                  <span className="font-semibold">Card (Yoco)</span>
                  {!yocoAvailable && (
                    <span className="block text-xs text-ink-muted mt-0.5">Coming soon</span>
                  )}
                </button>
              </div>
            </div>

            <div className="sm:col-span-2 flex items-start gap-3 pt-2">
              <Checkbox
                id="terms"
                checked={customer.termsAccepted}
                onCheckedChange={(c) => setCustomer({ termsAccepted: c === true })}
              />
              <Label htmlFor="terms" className="leading-relaxed font-normal text-ink-muted cursor-pointer">
                {t('checkout.terms')}{' '}
                <Link to="/terms" className="text-brand-700 underline underline-offset-2">
                  {t('checkout.termsLink')}
                </Link>
                . ({formatCurrency(PRICE_PER_PERSON)} / person
                {draft.includeReturn ? ' × 2 legs' : ''})
              </Label>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 h-fit">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-baseline">
              <span className="text-ink-muted text-sm">{t('checkout.totalDue')}</span>
              <span className="font-display text-3xl font-bold text-brand-800">
                {formatCurrency(total)}
              </span>
            </div>

            <div className="rounded-xl bg-earth-50 border border-border p-4 text-xs text-ink-muted space-y-3">
              <div className="flex items-center gap-2 font-medium text-ink">
                {method === 'yoco' ? (
                  <CreditCard className="h-4 w-4 text-brand-600" />
                ) : (
                  <Building2 className="h-4 w-4 text-brand-600" />
                )}
                {method === 'yoco' ? 'Pay with Yoco' : t('checkout.eftTitle')}
              </div>
              <p>
                {method === 'yoco'
                  ? 'You will be redirected to Yoco to pay securely. Seats confirm automatically on success.'
                  : t('checkout.eftBody')}
              </p>
              <p className="font-medium text-brand-800">
                Seat hold: {PAYMENT.holdHours} hours while payment is pending.
              </p>
              {method === 'eft' && (
                <>
                  <dl className="space-y-1.5 pt-1 text-ink">
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">{t('checkout.bank')}</dt>
                      <dd className="font-semibold text-right">{BANK.bankName}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">{t('checkout.accountName')}</dt>
                      <dd className="font-semibold text-right">{BANK.accountName}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">{t('checkout.accountNumber')}</dt>
                      <dd className="font-semibold text-right tabular-nums">{BANK.accountNumber}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">{t('checkout.branch')}</dt>
                      <dd className="font-semibold text-right tabular-nums">{BANK.branchCode}</dd>
                    </div>
                  </dl>
                  <a
                    href={`https://wa.me/${CONTACT.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-brand-700 font-medium hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {t('common.whatsapp')}
                  </a>
                </>
              )}
            </div>

            <Button
              size="lg"
              className="w-full min-h-12"
              disabled={!valid || submitting}
              onClick={handleSubmit}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t('checkout.securing')}
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  {t('checkout.submit')}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Button variant="ghost" onClick={() => setStep(5)} disabled={submitting}>
          <ArrowLeft className="h-4 w-4" />
          {t('book.back')}
        </Button>
      </div>
    </div>
  )
}
