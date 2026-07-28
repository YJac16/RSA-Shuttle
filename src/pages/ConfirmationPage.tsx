import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { getBookingByReference } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  directionLabel,
  formatCurrency,
  formatTripDate,
  statusLabel,
  translatePoint,
} from '@/lib/utils'
import { useTranslation } from '@/i18n'
import type { Booking } from '@/types'

export function ConfirmationPage() {
  const { reference } = useParams<{ reference: string }>()
  const { t, locale } = useTranslation()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!reference) return
    setLoading(true)
    getBookingByReference(reference)
      .then((b) => {
        if (!b) setError(t('confirm.notFound'))
        else setBooking(b)
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : t('confirm.loadFailed')),
      )
      .finally(() => setLoading(false))
  }, [reference, t])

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
        <Button asChild className="mt-8 min-h-12">
          <Link to="/book">{t('confirm.makeBooking')}</Link>
        </Button>
      </div>
    )
  }

  const primary = booking.passengers?.[0]

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-14 sm:py-20">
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
        <p className="mt-3 text-ink-muted max-w-md mx-auto">{t('confirm.thanks')}</p>
      </motion.div>

      <Card className="shadow-elevated">
        <CardContent className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-ink-muted">
                {t('confirm.bookingNumber')}
              </p>
              <p className="font-display text-2xl font-bold text-brand-800 mt-0.5">
                {booking.booking_reference}
              </p>
            </div>
            <Badge variant="warning">{statusLabel(booking.status, t)}</Badge>
          </div>

          <Divider />
          <Row label={t('confirm.passengers')} value={String(booking.passenger_count)} />
          <Row label={t('confirm.date')} value={formatTripDate(booking.trip_date, locale)} />
          <Row
            label={t('confirm.direction')}
            value={directionLabel(booking.direction, t)}
          />
          {primary && (
            <>
              <Row label={t('confirm.pickup')} value={translatePoint(primary.pickup, t)} />
              <Row label={t('confirm.dropoff')} value={translatePoint(primary.dropoff, t)} />
            </>
          )}
          <Divider />
          <div className="flex justify-between items-baseline gap-3">
            <span className="font-display font-semibold">{t('common.total')}</span>
            <span className="font-display text-3xl font-bold text-brand-800">
              {formatCurrency(booking.total_price, locale)}
            </span>
          </div>
          <p className="text-xs text-ink-muted">
            {t('confirm.paymentStatus', {
              status: statusLabel(booking.payment_status, t),
            })}
          </p>
        </CardContent>
      </Card>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild variant="secondary" className="min-h-11">
          <Link to="/">{t('confirm.backHome')}</Link>
        </Button>
        <Button asChild className="min-h-11">
          <Link to="/book">{t('confirm.bookAnother')}</Link>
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

function Divider() {
  return <div className="border-t border-border" />
}
