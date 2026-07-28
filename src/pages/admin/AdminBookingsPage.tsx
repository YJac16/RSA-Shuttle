import { useEffect, useState } from 'react'
import { Download, Search, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { listBookings, updateBookingStatus } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  directionShort,
  downloadCsv,
  formatCurrency,
  formatShortDate,
  statusLabel,
} from '@/lib/utils'
import { useTranslation } from '@/i18n'
import type { Booking, BookingStatus, Direction } from '@/types'

export function AdminBookingsPage() {
  const { t, locale } = useTranslation()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [date, setDate] = useState('')
  const [direction, setDirection] = useState<Direction | 'all'>('all')
  const [status, setStatus] = useState<BookingStatus | 'all'>('all')

  async function load() {
    setLoading(true)
    try {
      const data = await listBookings({
        search: search || undefined,
        date: date || undefined,
        direction,
        status,
      })
      setBookings(data)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('admin.loadFailed'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [date, direction, status])

  async function changeStatus(id: string, next: BookingStatus) {
    try {
      await updateBookingStatus(id, next)
      toast.success(t('admin.statusUpdated', { status: statusLabel(next, t) }))
      load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('admin.updateFailed'))
    }
  }

  function exportCsv() {
    const rows = bookings.flatMap((b) => {
      const passengers = b.passengers?.length
        ? b.passengers
        : [
            {
              name: b.customer_name,
              surname: b.customer_surname,
              phone: b.customer_phone,
              email: b.customer_email,
              seat_number: '',
              pickup: '',
              dropoff: '',
            },
          ]
      return passengers.map((p) => ({
        booking_reference: b.booking_reference,
        trip_date: b.trip_date,
        direction: b.direction,
        status: b.status,
        payment_status: b.payment_status,
        total_price: b.total_price,
        passenger_name: `${p.name} ${p.surname}`,
        phone: p.phone,
        email: p.email,
        seat: 'seat_number' in p ? p.seat_number : '',
        pickup: 'pickup' in p ? p.pickup : '',
        dropoff: 'dropoff' in p ? p.dropoff : '',
      }))
    })
    downloadCsv(`rsa-bookings-${new Date().toISOString().slice(0, 10)}.csv`, rows)
  }

  const countLabel =
    bookings.length === 1
      ? t('admin.bookingCount', { count: bookings.length })
      : t('admin.bookingCountPlural', { count: bookings.length })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{t('admin.bookings')}</h1>
          <p className="text-ink-muted mt-1 text-sm">{t('admin.bookingsSubtitle')}</p>
        </div>
        <Button
          variant="secondary"
          className="min-h-11"
          onClick={exportCsv}
          disabled={bookings.length === 0}
        >
          <Download className="h-4 w-4" />
          {t('admin.exportCsv')}
        </Button>
      </div>

      <Card>
        <CardContent className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <Input
              className="pl-9 min-h-11"
              placeholder={t('admin.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
            />
          </div>
          <Input
            type="date"
            className="min-h-11"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Select
            value={direction}
            onValueChange={(v) => setDirection(v as Direction | 'all')}
          >
            <SelectTrigger className="min-h-11">
              <SelectValue placeholder={t('confirm.direction')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('admin.allDirections')}</SelectItem>
              <SelectItem value="ct_to_ec">{t('direction.short.ct_to_ec')}</SelectItem>
              <SelectItem value="ec_to_ct">{t('direction.short.ec_to_ct')}</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as BookingStatus | 'all')}
          >
            <SelectTrigger className="min-h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('admin.allStatuses')}</SelectItem>
              <SelectItem value="pending">{t('status.pending')}</SelectItem>
              <SelectItem value="confirmed">{t('status.confirmed')}</SelectItem>
              <SelectItem value="cancelled">{t('status.cancelled')}</SelectItem>
              <SelectItem value="completed">{t('status.completed')}</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {loading ? t('common.loading') : countLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-ink-muted py-8 justify-center">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-sm text-ink-muted py-8 text-center">{t('admin.noMatch')}</p>
          ) : (
            <>
              <div className="md:hidden space-y-3">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-border p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold">{b.booking_reference}</p>
                        <p className="text-sm text-ink-muted truncate">
                          {b.customer_name} {b.customer_surname}
                        </p>
                        <p className="text-xs text-ink-muted">{b.customer_phone}</p>
                      </div>
                      <Badge
                        variant={
                          b.status === 'confirmed'
                            ? 'success'
                            : b.status === 'cancelled'
                              ? 'danger'
                              : b.status === 'completed'
                                ? 'muted'
                                : 'warning'
                        }
                      >
                        {statusLabel(b.status, t)}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <span>
                        {formatShortDate(b.trip_date, locale)} ·{' '}
                        {directionShort(b.direction, t)}
                      </span>
                      <span>
                        {b.passenger_count} {t('admin.pax')}
                      </span>
                      <span className="font-semibold">
                        {formatCurrency(b.total_price, locale)}
                      </span>
                    </div>
                    <Select
                      value={b.status}
                      onValueChange={(v) => changeStatus(b.id, v as BookingStatus)}
                    >
                      <SelectTrigger className="h-11 w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">{t('status.pending')}</SelectItem>
                        <SelectItem value="confirmed">{t('status.confirmed')}</SelectItem>
                        <SelectItem value="cancelled">{t('status.cancelled')}</SelectItem>
                        <SelectItem value="completed">{t('status.completed')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[720px]">
                  <thead>
                    <tr className="border-b border-border text-ink-muted text-xs uppercase tracking-wide">
                      <th className="pb-3 pr-3 font-medium">{t('admin.reference')}</th>
                      <th className="pb-3 pr-3 font-medium">{t('admin.customer')}</th>
                      <th className="pb-3 pr-3 font-medium">{t('admin.trip')}</th>
                      <th className="pb-3 pr-3 font-medium">{t('admin.pax')}</th>
                      <th className="pb-3 pr-3 font-medium">{t('common.total')}</th>
                      <th className="pb-3 pr-3 font-medium">{t('admin.status')}</th>
                      <th className="pb-3 font-medium">{t('admin.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id} className="border-b border-border/70 last:border-0">
                        <td className="py-3 pr-3 font-semibold whitespace-nowrap">
                          {b.booking_reference}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-medium">
                            {b.customer_name} {b.customer_surname}
                          </div>
                          <div className="text-xs text-ink-muted">{b.customer_phone}</div>
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          {formatShortDate(b.trip_date, locale)}
                          <br />
                          <span className="text-xs text-ink-muted">
                            {directionShort(b.direction, t)}
                          </span>
                        </td>
                        <td className="py-3 pr-3">{b.passenger_count}</td>
                        <td className="py-3 pr-3 font-medium">
                          {formatCurrency(b.total_price, locale)}
                        </td>
                        <td className="py-3 pr-3">
                          <Badge
                            variant={
                              b.status === 'confirmed'
                                ? 'success'
                                : b.status === 'cancelled'
                                  ? 'danger'
                                  : b.status === 'completed'
                                    ? 'muted'
                                    : 'warning'
                            }
                          >
                            {statusLabel(b.status, t)}
                          </Badge>
                        </td>
                        <td className="py-3">
                          <Select
                            value={b.status}
                            onValueChange={(v) => changeStatus(b.id, v as BookingStatus)}
                          >
                            <SelectTrigger className="h-9 w-[130px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">{t('status.pending')}</SelectItem>
                              <SelectItem value="confirmed">{t('status.confirmed')}</SelectItem>
                              <SelectItem value="cancelled">{t('status.cancelled')}</SelectItem>
                              <SelectItem value="completed">{t('status.completed')}</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
