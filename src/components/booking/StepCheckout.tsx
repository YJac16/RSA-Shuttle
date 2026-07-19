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

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function StepCheckout() {
  const { draft, setCustomer, setStep, total, reset } = useBooking()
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
      <h2 className="font-display text-2xl sm:text-3xl font-bold">Checkout</h2>
      <p className="mt-2 text-ink-muted">Customer information and payment.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardContent className="p-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="c-name">Name</Label>
              <Input
                id="c-name"
                value={customer.name}
                onChange={(e) => setCustomer({ name: e.target.value })}
                placeholder="First name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-surname">Surname</Label>
              <Input
                id="c-surname"
                value={customer.surname}
                onChange={(e) => setCustomer({ surname: e.target.value })}
                placeholder="Surname"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-email">Email</Label>
              <Input
                id="c-email"
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ email: e.target.value })}
                placeholder="name@email.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-phone">Phone</Label>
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
              <Label htmlFor="terms" className="leading-relaxed font-normal text-ink-muted cursor-pointer">
                I accept the booking terms and conditions. I understand the fare is{' '}
                {formatCurrency(1000)} per passenger and seats are non-transferable without notice.
              </Label>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 h-fit">
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-baseline">
              <span className="text-ink-muted text-sm">Total due</span>
              <span className="font-display text-3xl font-bold text-brand-800">
                {formatCurrency(total)}
              </span>
            </div>
            <div className="rounded-xl bg-earth-50 border border-border p-4 text-xs text-ink-muted space-y-2">
              <div className="flex items-center gap-2 font-medium text-ink">
                <CreditCard className="h-4 w-4 text-brand-600" />
                Payment placeholder
              </div>
              <p>
                Online payment (PayFast, Yoco, or Ozow) will be connected here. Your booking will be
                saved as <strong>Pending</strong> until payment is confirmed.
              </p>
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
                  Securing seats…
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Proceed to Payment
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Button variant="ghost" onClick={() => setStep(5)} disabled={submitting}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </div>
    </div>
  )
}
