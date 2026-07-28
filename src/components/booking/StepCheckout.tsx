import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CreditCard, Loader2, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { useBooking } from '@/context/BookingContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent } from '@/components/ui/card'
import { createBooking } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import { useTranslation } from '@/i18n'

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function StepCheckout() {
  const { draft, setCustomer, setStep, total, reset } = useBooking()
  const { t, locale } = useTranslation()
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const { customer } = draft

  const valid =
    customer.name.trim() &&
    customer.surname.trim() &&
    isValidEmail(customer.email) &&
    customer.phone.trim() &&
    customer.termsAccepted

  async function handleSubmit() {
    if (!valid || submitting) return
    setSubmitting(true)
    try {
      const booking = await createBooking(draft)
      toast.success(t('booking.created'))
      reset()
      navigate(`/confirmation/${booking.booking_reference}`)
    } catch (err) {
      const message = err instanceof Error ? err.message : t('booking.failed')
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('booking.checkoutTitle')}</h2>
      <p className="mt-2 text-ink-muted">{t('booking.checkoutSubtitle')}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardContent className="p-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="c-name">{t('booking.name')}</Label>
              <Input
                id="c-name"
                value={customer.name}
                onChange={(e) => setCustomer({ name: e.target.value })}
                placeholder={t('booking.firstNamePlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-surname">{t('booking.surname')}</Label>
              <Input
                id="c-surname"
                value={customer.surname}
                onChange={(e) => setCustomer({ surname: e.target.value })}
                placeholder={t('booking.surnamePlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-email">{t('booking.email')}</Label>
              <Input
                id="c-email"
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ email: e.target.value })}
                placeholder="name@email.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-phone">{t('booking.customerPhone')}</Label>
              <Input
                id="c-phone"
                type="tel"
                value={customer.phone}
                onChange={(e) => setCustomer({ phone: e.target.value })}
                placeholder="+27…"
              />
            </div>

            <div className="sm:col-span-2 flex items-start gap-3 pt-2">
              <Checkbox
                id="terms"
                checked={customer.termsAccepted}
                onCheckedChange={(c) => setCustomer({ termsAccepted: c === true })}
              />
              <Label
                htmlFor="terms"
                className="leading-relaxed font-normal text-ink-muted cursor-pointer"
              >
                {t('booking.terms', {
                  price: formatCurrency(PRICE_PER_PERSON, locale),
                })}
              </Label>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 h-fit">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-baseline gap-3">
              <span className="text-ink-muted text-sm">{t('booking.totalDue')}</span>
              <span className="font-display text-3xl font-bold text-brand-800">
                {formatCurrency(total, locale)}
              </span>
            </div>
            <div className="rounded-xl bg-earth-50 border border-border p-4 text-xs text-ink-muted space-y-2">
              <div className="flex items-center gap-2 font-medium text-ink">
                <CreditCard className="h-4 w-4 text-brand-600" />
                {t('booking.paymentPlaceholder')}
              </div>
              <p>{t('booking.paymentNote')}</p>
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
                  {t('booking.securing')}
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  {t('booking.proceedPayment')}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Button
          variant="ghost"
          className="min-h-11"
          onClick={() => setStep(5)}
          disabled={submitting}
        >
          <ArrowLeft className="h-4 w-4" />
          {t('common.back')}
        </Button>
      </div>
    </div>
  )
}
