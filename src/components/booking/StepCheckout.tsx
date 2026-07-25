import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Building2, Loader2, Lock, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useBooking } from '@/context/BookingContext'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent } from '@/components/ui/card'
import { createBooking } from '@/lib/api'
import { BANK, CONTACT, PRICE_PER_PERSON } from '@/lib/constants'
import { formatCurrency } from '@/lib/utils'

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function StepCheckout() {
  const { draft, setCustomer, setStep, total, reset } = useBooking()
  const { t } = useLanguage()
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
      toast.success('Booking created successfully')
      reset()
      navigate(`/confirmation/${booking.booking_reference}`)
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
                placeholder="First name"
                autoComplete="given-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-surname">{t('details.surname')}</Label>
              <Input
                id="c-surname"
                value={customer.surname}
                onChange={(e) => setCustomer({ surname: e.target.value })}
                placeholder="Surname"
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
                placeholder="name@email.com"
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
                placeholder="+27…"
                autoComplete="tel"
              />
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
                . ({formatCurrency(PRICE_PER_PERSON)} / person)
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
                <Building2 className="h-4 w-4 text-brand-600" />
                {t('checkout.eftTitle')}
              </div>
              <p>{t('checkout.eftBody')}</p>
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
              <p className="text-[11px]">{BANK.referenceHint}</p>
              <a
                href={`https://wa.me/${CONTACT.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-brand-700 font-medium hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t('common.whatsapp')}
              </a>
            </div>

            <Button
              size="lg"
              className="w-full"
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
