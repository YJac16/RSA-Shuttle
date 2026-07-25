import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, CheckCircle2, Clock, Loader2, MessageCircle } from 'lucide-react'
import {
  cacheConfirmationPhone,
  getBookingByReference,
  lookupBookingSecure,
  requestBookingChange,
} from '@/lib/api'
import { readJson } from '@/lib/storage'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { BANK, CHANGE_CUTOFF, CONTACT, PAYMENT } from '@/lib/constants'
import { directionLabel, formatCurrency, formatTripDate } from '@/lib/utils'
import { toast } from 'sonner'
import type { Booking } from '@/types'

function canRequestChange(tripDate: string): boolean {
  const trip = new Date(`${tripDate}T00:00:00`)
  // Find Wednesday 18:00 SAST before the trip weekend → approximate: trip week Wednesday
  const day = trip.getDay()
  const daysBack = (day - CHANGE_CUTOFF.weekday + 7) % 7
  const cutoff = new Date(trip)
  cutoff.setDate(trip.getDate() - (daysBack || 7))
  cutoff.setHours(CHANGE_CUTOFF.hourSast - 2, 0, 0, 0) // rough SAST→local
  return Date.now() < cutoff.getTime()
}

function HoldCountdown({ expiresAt }: { expiresAt: string }) {
  const [left, setLeft] = useState(() => new Date(expiresAt).getTime() - Date.now())
  useEffect(() => {
    const id = setInterval(() => setLeft(new Date(expiresAt).getTime() - Date.now()), 1000)
    return () => clearInterval(id)
  }, [expiresAt])
  if (left <= 0) return <span className="text-red-600 font-semibold">Hold expired</span>
  const h = Math.floor(left / 3600000)
  const m = Math.floor((left % 3600000) / 60000)
  const s = Math.floor((left % 60000) / 1000)
  return (
    <span className="font-semibold tabular-nums text-brand-800">
      {h}h {String(m).padStart(2, '0')}m {String(s).padStart(2, '0')}s
    </span>
  )
}

export function ConfirmationPage() {
  const { reference } = useParams<{ reference: string }>()
  const location = useLocation()
  const { t } = useLanguage()
  const state = location.state as { phoneLast4?: string; fromCheckout?: boolean } | null
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [phoneLast, setPhoneLast] = useState(state?.phoneLast4 ?? '')
  const [needsVerify, setNeedsVerify] = useState(false)
  const [changeText, setChangeText] = useState('')
  const [requesting, setRequesting] = useState(false)

  async function loadWithPhone(last4: string) {
    if (!reference) return
    setLoading(true)
    setError(null)
    try {
      cacheConfirmationPhone(reference, last4)
      const b = await lookupBookingSecure(reference, last4)
      if (!b) setError('Booking not found')
      else {
        setBooking(b)
        setNeedsVerify(false)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
      setNeedsVerify(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!reference) return
    const cached =
      state?.phoneLast4 ||
      readJson<string>(`confirm_phone_${reference.toUpperCase()}`) ||
      ''
    if (cached && cached !== '0000') {
      setPhoneLast(cached)
      void loadWithPhone(cached)
      return
    }
    // Demo / admin fallback without phone (works in demo store)
    setLoading(true)
    getBookingByReference(reference)
      .then((b) => {
        if (b) {
          setBooking(b)
          setNeedsVerify(false)
        } else {
          setNeedsVerify(true)
        }
      })
      .catch(() => setNeedsVerify(true))
      .finally(() => setLoading(false))
  }, [reference])

  const waText = useMemo(() => {
    if (!booking) return ''
    return encodeURIComponent(
      `Hi RSA Shuttle, proof of payment for booking ${booking.booking_reference}. Amount: R${booking.total_price}.`,
    )
  }, [booking])

  async function submitChange(cancel: boolean) {
    if (!booking || !phoneLast) return
    setRequesting(true)
    try {
      const updated = await requestBookingChange({
        reference: booking.booking_reference,
        phoneLast4: phoneLast,
        cancel,
        changeRequest: cancel ? 'Cancel requested by customer' : changeText,
      })
      setBooking(updated)
      toast.success(cancel ? 'Cancel request sent' : 'Change request sent')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setRequesting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32 text-ink-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t('confirm.loading')}
      </div>
    )
  }

  if (needsVerify && !booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <h1 className="font-display text-2xl font-bold">{t('lookup.title')}</h1>
        <p className="mt-2 text-ink-muted text-sm">
          For your privacy, enter the last 4 digits of the phone used when booking.
        </p>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-6 space-y-3">
          <Label htmlFor="last4">Last 4 digits of phone</Label>
          <Input
            id="last4"
            inputMode="numeric"
            maxLength={4}
            value={phoneLast}
            onChange={(e) => setPhoneLast(e.target.value.replace(/\D/g, '').slice(0, 4))}
          />
          <Button
            className="w-full"
            disabled={phoneLast.length < 4}
            onClick={() => loadWithPhone(phoneLast)}
          >
            View booking
          </Button>
        </div>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="font-display text-2xl font-bold">{t('confirm.notFound')}</p>
        <p className="mt-2 text-ink-muted">{error}</p>
        <Button asChild className="mt-8">
          <Link to="/lookup">{t('nav.findBooking')}</Link>
        </Button>
      </div>
    )
  }

  const primary = booking.passengers?.[0]
  const pendingPay = booking.status === 'pending' && booking.payment_status === 'pending'
  const allowChange =
    (booking.status === 'pending' || booking.status === 'confirmed') &&
    canRequestChange(booking.trip_date)

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12 sm:py-20">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="text-center mb-10"
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">{t('confirm.title')}</h1>
        <p className="mt-3 text-ink-muted max-w-md mx-auto">{t('confirm.subtitle')}</p>
      </motion.div>

      <Card className="shadow-elevated">
        <CardContent className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-ink-muted">{t('confirm.number')}</p>
              <p className="font-display text-2xl font-bold text-brand-800 mt-0.5">
                {booking.booking_reference}
              </p>
            </div>
            <Badge
              variant={
                booking.status === 'confirmed'
                  ? 'success'
                  : booking.status === 'expired' || booking.status === 'cancelled'
                    ? 'danger'
                    : 'warning'
              }
            >
              {booking.status}
            </Badge>
          </div>

          {pendingPay && booking.expires_at && (
            <div className="flex items-center gap-2 rounded-xl bg-gold-50 border border-gold-200 px-4 py-3 text-sm">
              <Clock className="h-4 w-4 text-gold-700 shrink-0" />
              <span>
                Seat hold ends in <HoldCountdown expiresAt={booking.expires_at} /> ({PAYMENT.holdHours}h
                window)
              </span>
            </div>
          )}

          <div className="border-t border-border" />
          <Row label={t('confirm.passengers')} value={String(booking.passenger_count)} />
          <Row label={t('confirm.date')} value={formatTripDate(booking.trip_date)} />
          <Row label={t('confirm.direction')} value={directionLabel(booking.direction)} />
          {primary && (
            <>
              <Row
                label={t('confirm.pickup')}
                value={`${primary.pickup}${primary.pickup_address ? ` — ${primary.pickup_address}` : ''}`}
              />
              <Row
                label={t('confirm.dropoff')}
                value={`${primary.dropoff}${primary.dropoff_address ? ` — ${primary.dropoff_address}` : ''}`}
              />
            </>
          )}
          <div className="border-t border-border" />
          <div className="flex justify-between items-baseline">
            <span className="font-display font-semibold">{t('confirm.total')}</span>
            <span className="font-display text-3xl font-bold text-brand-800">
              {formatCurrency(booking.total_price)}
            </span>
          </div>

          {pendingPay && (
            <div className="rounded-xl bg-earth-50 border border-border p-4 text-sm space-y-2">
              <div className="flex items-center gap-2 font-medium">
                <Building2 className="h-4 w-4 text-brand-600" />
                {t('checkout.eftTitle')}
              </div>
              <p className="text-xs text-ink-muted">{t('confirm.paymentPending')}</p>
              <dl className="text-xs space-y-1 pt-1">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">{BANK.bankName}</dt>
                  <dd className="font-semibold">{BANK.accountNumber}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">{BANK.accountName}</dt>
                  <dd className="font-semibold">{BANK.branchCode}</dd>
                </div>
              </dl>
              <p className="text-xs font-medium text-brand-800">Ref: {booking.booking_reference}</p>
            </div>
          )}

          {allowChange && (
            <div className="rounded-xl border border-border p-4 space-y-3">
              <p className="text-sm font-semibold">Need to change or cancel?</p>
              <p className="text-xs text-ink-muted">
                Requests accepted until Wednesday 18:00 before your travel weekend. Our team will
                confirm by WhatsApp.
              </p>
              {(booking.cancel_requested || booking.change_request) && (
                <p className="text-xs text-brand-800 font-medium">
                  Request on file
                  {booking.cancel_requested ? ' (cancel)' : ''}.
                  {booking.change_request ? ` ${booking.change_request}` : ''}
                </p>
              )}
              <Textarea
                value={changeText}
                onChange={(e) => setChangeText(e.target.value)}
                placeholder="Describe a stop or date change…"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={requesting || !changeText.trim()}
                  onClick={() => submitChange(false)}
                >
                  Request change
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={requesting}
                  onClick={() => submitChange(true)}
                >
                  Request cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-8 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
        {pendingPay && (
          <Button asChild size="lg" className="w-full sm:w-auto min-h-12">
            <a
              href={`https://wa.me/${CONTACT.whatsapp}?text=${waText}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle className="h-4 w-4" />
              {t('confirm.whatsappPop')}
            </a>
          </Button>
        )}
        <Button asChild variant="secondary" className="w-full sm:w-auto min-h-12">
          <Link to="/">{t('confirm.home')}</Link>
        </Button>
        <Button asChild variant="outline" className="w-full sm:w-auto min-h-12">
          <Link to="/book">{t('confirm.another')}</Link>
        </Button>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-ink-muted shrink-0">{label}</span>
      <span className="font-semibold text-right">{value}</span>
    </div>
  )
}
