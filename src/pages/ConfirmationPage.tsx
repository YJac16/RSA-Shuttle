import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, CheckCircle2, Loader2, MessageCircle } from 'lucide-react'
import { getBookingByReference } from '@/lib/api'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BANK, CONTACT } from '@/lib/constants'
import { directionLabel, formatCurrency, formatTripDate } from '@/lib/utils'
import type { Booking } from '@/types'

export function ConfirmationPage() {
  const { reference } = useParams<{ reference: string }>()
  const { t } = useLanguage()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!reference) return
    setLoading(true)
    getBookingByReference(reference)
      .then((b) => {
        if (!b) setError('Booking not found')
        else setBooking(b)
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false))
  }, [reference])

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32 text-ink-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t('confirm.loading')}
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="font-display text-2xl font-bold">{t('confirm.notFound')}</p>
        <p className="mt-2 text-ink-muted">{error}</p>
        <Button asChild className="mt-8">
          <Link to="/book">{t('confirm.make')}</Link>
        </Button>
      </div>
    )
  }

  const primary = booking.passengers?.[0]
  const waText = encodeURIComponent(
    `Hi RSA Shuttle, proof of payment for booking ${booking.booking_reference}. Amount: R${booking.total_price}.`,
  )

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
            <Badge variant="warning">{booking.status}</Badge>
          </div>

          <Divider />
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
          <Divider />
          <div className="flex justify-between items-baseline">
            <span className="font-display font-semibold">{t('confirm.total')}</span>
            <span className="font-display text-3xl font-bold text-brand-800">
              {formatCurrency(booking.total_price)}
            </span>
          </div>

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
            <p className="text-xs font-medium text-brand-800">
              Ref: {booking.booking_reference}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="w-full sm:w-auto">
          <a
            href={`https://wa.me/${CONTACT.whatsapp}?text=${waText}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle className="h-4 w-4" />
            {t('confirm.whatsappPop')}
          </a>
        </Button>
        <Button asChild variant="secondary" className="w-full sm:w-auto">
          <Link to="/">{t('confirm.home')}</Link>
        </Button>
        <Button asChild variant="outline" className="w-full sm:w-auto">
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

function Divider() {
  return <div className="border-t border-border" />
}
