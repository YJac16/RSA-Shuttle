import { useEffect, useState } from 'react'
import { CheckCircle2, Download, MessageCircle, Search, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { listBookings, markBookingPaid, updateBookingStatus } from '@/lib/api'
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
} from '@/lib/utils'
import { CONTACT } from '@/lib/constants'
import { digitsOnly } from '@/lib/validation'
import type { Booking, BookingStatus, Direction } from '@/types'

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [date, setDate] = useState('')
  const [direction, setDirection] = useState<Direction | 'all'>('all')
  const [status, setStatus] = useState<BookingStatus | 'all'>('all')
  const [pendingOnly, setPendingOnly] = useState(false)
  const [popFor, setPopFor] = useState<string | null>(null)
  const [popNote, setPopNote] = useState('')
  const [popUrl, setPopUrl] = useState('')

  async function load() {
    setLoading(true)
    try {
      const data = await listBookings({
        search: search || undefined,
        date: date || undefined,
        direction,
        status: pendingOnly ? 'pending' : status,
        pendingPayment: pendingOnly || undefined,
      })
      setBookings(data)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [date, direction, status, pendingOnly])

  async function changeStatus(id: string, next: BookingStatus) {
    try {
      await updateBookingStatus(id, next)
      toast.success(`Status updated to ${next}`)
      load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Update failed')
    }
  }

  async function confirmPaid(id: string) {
    try {
      await markBookingPaid(id, popNote || undefined, popUrl || undefined)
      toast.success('Marked paid & confirmed')
      setPopFor(null)
      setPopNote('')
      setPopUrl('')
      load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to confirm payment')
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
        expires_at: b.expires_at ?? '',
        pop_note: b.pop_note ?? '',
        total_price: b.total_price,
        passenger_name: `${p.name} ${p.surname}`,
        phone: p.phone,
        email: p.email,
        seat: 'seat_number' in p ? p.seat_number : '',
        pickup: 'pickup' in p ? p.pickup : '',
        dropoff: 'dropoff' in p ? p.dropoff : '',
        cancel_requested: b.cancel_requested ? 'yes' : '',
        change_request: b.change_request ?? '',
      }))
    })
    downloadCsv(`rsa-bookings-${new Date().toISOString().slice(0, 10)}.csv`, rows)
  }

  function waConfirm(b: Booking) {
    const phone = digitsOnly(b.customer_phone)
    const local = phone.startsWith('27') ? phone : phone.replace(/^0/, '27')
    const text = encodeURIComponent(
      `Hi ${b.customer_name}, your RSA Shuttle booking ${b.booking_reference} is confirmed. See you on ${b.trip_date}. — ${CONTACT.email}`,
    )
    return `https://wa.me/${local}?text=${text}`
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Bookings</h1>
          <p className="text-ink-muted mt-1 text-sm">
            Search, confirm EFT payments, and manage requests
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={pendingOnly ? 'default' : 'secondary'}
            onClick={() => setPendingOnly((v) => !v)}
          >
            Pending payment
          </Button>
          <Button variant="secondary" onClick={exportCsv} disabled={bookings.length === 0}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <Input
              className="pl-9"
              placeholder="Search name or reference…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
            />
          </div>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Select
            value={direction}
            onValueChange={(v) => setDirection(v as Direction | 'all')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Direction" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All directions</SelectItem>
              <SelectItem value="ct_to_ec">CT → EC</SelectItem>
              <SelectItem value="ec_to_ct">EC → CT</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(v) => {
              setPendingOnly(false)
              setStatus(v as BookingStatus | 'all')
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {loading ? 'Loading…' : `${bookings.length} booking${bookings.length === 1 ? '' : 's'}`}
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center gap-2 text-ink-muted py-8 justify-center">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-sm text-ink-muted py-8 text-center">No bookings match filters.</p>
          ) : (
            <table className="w-full text-sm text-left min-w-[860px]">
              <thead>
                <tr className="border-b border-border text-ink-muted text-xs uppercase tracking-wide">
                  <th className="pb-3 pr-3 font-medium">Reference</th>
                  <th className="pb-3 pr-3 font-medium">Customer</th>
                  <th className="pb-3 pr-3 font-medium">Trip</th>
                  <th className="pb-3 pr-3 font-medium">Pax</th>
                  <th className="pb-3 pr-3 font-medium">Total</th>
                  <th className="pb-3 pr-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b border-border/70 last:border-0 align-top">
                    <td className="py-3 pr-3 font-semibold whitespace-nowrap">
                      {b.booking_reference}
                      {b.cancel_requested && (
                        <div className="text-[10px] text-red-600 font-medium">Cancel requested</div>
                      )}
                      {b.change_request && (
                        <div className="text-[10px] text-gold-700 max-w-[140px] truncate">
                          Change: {b.change_request}
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-medium">
                        {b.customer_name} {b.customer_surname}
                      </div>
                      <div className="text-xs text-ink-muted">{b.customer_phone}</div>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      {formatShortDate(b.trip_date)}
                      <br />
                      <span className="text-xs text-ink-muted">
                        {directionShort(b.direction)}
                      </span>
                    </td>
                    <td className="py-3 pr-3">{b.passenger_count}</td>
                    <td className="py-3 pr-3 font-medium">{formatCurrency(b.total_price)}</td>
                    <td className="py-3 pr-3">
                      <Badge
                        variant={
                          b.status === 'confirmed'
                            ? 'success'
                            : b.status === 'cancelled' || b.status === 'expired'
                              ? 'danger'
                              : b.status === 'completed'
                                ? 'muted'
                                : 'warning'
                        }
                      >
                        {b.status}
                      </Badge>
                      {b.payment_status === 'pending' && b.status === 'pending' && (
                        <div className="text-[10px] text-ink-muted mt-1">Awaiting EFT</div>
                      )}
                    </td>
                    <td className="py-3 space-y-2">
                      {b.status === 'pending' && b.payment_status === 'pending' && (
                        <div className="space-y-1">
                          {popFor === b.id ? (
                            <div className="space-y-1.5 max-w-[200px]">
                              <Input
                                placeholder="POP note"
                                value={popNote}
                                onChange={(e) => setPopNote(e.target.value)}
                                className="h-8 text-xs"
                              />
                              <Input
                                placeholder="POP link (optional)"
                                value={popUrl}
                                onChange={(e) => setPopUrl(e.target.value)}
                                className="h-8 text-xs"
                              />
                              <div className="flex gap-1">
                                <Button size="sm" className="h-8" onClick={() => confirmPaid(b.id)}>
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Confirm
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8"
                                  onClick={() => setPopFor(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              className="h-8"
                              onClick={() => {
                                setPopFor(b.id)
                                setPopNote('')
                                setPopUrl('')
                              }}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark paid
                            </Button>
                          )}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1">
                        <Button size="sm" variant="outline" className="h-8" asChild>
                          <a href={waConfirm(b)} target="_blank" rel="noreferrer">
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                        </Button>
                        <Select
                          value={b.status}
                          onValueChange={(v) => changeStatus(b.id, v as BookingStatus)}
                        >
                          <SelectTrigger className="h-8 w-[120px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                            <SelectItem value="expired">Expired</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
