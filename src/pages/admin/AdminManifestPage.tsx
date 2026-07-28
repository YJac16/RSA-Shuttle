import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Download, Loader2, Printer } from 'lucide-react'
import { toast } from 'sonner'
import { getTripManifest, updatePassenger } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  directionLabel,
  downloadCsv,
  formatCurrency,
  formatTripDate,
  statusLabel,
  translatePoint,
} from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import { useTranslation } from '@/i18n'
import type { BookingStatus, Passenger, Trip } from '@/types'

type ManifestPassenger = Passenger & {
  booking_status: BookingStatus
  booking_reference: string
}

export function AdminManifestPage() {
  const { tripId } = useParams<{ tripId: string }>()
  const [searchParams] = useSearchParams()
  const { t, locale } = useTranslation()
  const [trip, setTrip] = useState<Trip | null>(null)
  const [passengers, setPassengers] = useState<ManifestPassenger[]>([])
  const [loading, setLoading] = useState(true)
  const [editingSeat, setEditingSeat] = useState<string | null>(null)

  async function load() {
    if (!tripId) return
    setLoading(true)
    try {
      const data = await getTripManifest(tripId)
      setTrip(data.trip)
      setPassengers(data.passengers)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('admin.manifestFailed'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [tripId])

  useEffect(() => {
    if (!loading && searchParams.get('print') === '1') {
      setTimeout(() => window.print(), 400)
    }
  }, [loading, searchParams])

  async function saveSeat(id: string, seat: number) {
    try {
      await updatePassenger(id, { seat_number: seat })
      toast.success(t('admin.seatUpdated'))
      setEditingSeat(null)
      load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('admin.seatUpdateFailed'))
    }
  }

  function exportCsv() {
    if (!trip) return
    downloadCsv(
      `manifest-${trip.trip_date}.csv`,
      passengers.map((p) => ({
        seat: p.seat_number,
        name: `${p.name} ${p.surname}`,
        phone: p.phone,
        emergency_contact: p.emergency_contact_name,
        emergency_phone: p.emergency_contact_phone,
        pickup: p.pickup,
        dropoff: p.dropoff,
        booking_reference: p.booking_reference,
        status: p.booking_status,
      })),
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16 text-ink-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t('admin.loadingManifest')}
      </div>
    )
  }

  if (!trip) {
    return <p className="text-ink-muted">{t('admin.tripNotFound')}</p>
  }

  const countLabel =
    passengers.length === 1
      ? t('admin.passengerCount', { count: passengers.length })
      : t('admin.passengerCountPlural', { count: passengers.length })

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2 min-h-10">
            <Link to="/admin/trips">
              <ArrowLeft className="h-4 w-4" />
              {t('admin.trips')}
            </Link>
          </Button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{t('admin.manifest')}</h1>
          <p className="text-ink-muted mt-1 text-sm">
            {formatTripDate(trip.trip_date, locale)} · {directionLabel(trip.direction, t)}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" className="min-h-11" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            {t('admin.csv')}
          </Button>
          <Button variant="outline" className="min-h-11" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {t('admin.print')}
          </Button>
        </div>
      </div>

      <div className="hidden print:block mb-4">
        <h1 className="text-xl font-bold">{t('admin.printTitle')}</h1>
        <p>
          {formatTripDate(trip.trip_date, locale)} · {directionLabel(trip.direction, t)}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat
          label={t('admin.seatsSoldLabel')}
          value={`${trip.booked_seats} / ${trip.capacity}`}
        />
        <Stat
          label={t('admin.remaining')}
          value={String(trip.capacity - trip.booked_seats)}
        />
        <Stat
          label={t('admin.revenue')}
          value={formatCurrency(trip.booked_seats * PRICE_PER_PERSON, locale)}
        />
      </div>

      <Card>
        <CardHeader className="print:pb-2">
          <CardTitle className="text-lg">{countLabel}</CardTitle>
        </CardHeader>
        <CardContent>
          {passengers.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">
              {t('admin.noPassengers')}
            </p>
          ) : (
            <>
              <div className="md:hidden space-y-3 print:hidden">
                {passengers.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-border p-4 space-y-2 text-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          {p.name} {p.surname}
                        </p>
                        <p className="text-xs text-ink-muted">{p.booking_reference}</p>
                      </div>
                      <div className="text-right">
                        {editingSeat === p.id ? (
                          <Input
                            type="number"
                            className="h-9 w-16"
                            defaultValue={p.seat_number}
                            min={1}
                            max={22}
                            onBlur={(e) => saveSeat(p.id, Number(e.target.value))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                saveSeat(p.id, Number((e.target as HTMLInputElement).value))
                              }
                            }}
                            autoFocus
                          />
                        ) : (
                          <button
                            type="button"
                            className="font-bold text-brand-800 hover:underline min-h-9 px-2"
                            onClick={() => setEditingSeat(p.id)}
                          >
                            {t('admin.seat')} {p.seat_number}
                          </button>
                        )}
                        <div className="mt-1">
                          <Badge
                            variant={
                              p.booking_status === 'confirmed'
                                ? 'success'
                                : p.booking_status === 'cancelled'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {statusLabel(p.booking_status, t)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <p>
                      <span className="text-ink-muted">{t('admin.phone')}: </span>
                      {p.phone}
                    </p>
                    <p>
                      <span className="text-ink-muted">{t('admin.emergency')}: </span>
                      {p.emergency_contact_name} ({p.emergency_contact_phone})
                    </p>
                    <p>
                      <span className="text-ink-muted">{t('admin.pickup')}: </span>
                      {translatePoint(p.pickup, t)}
                    </p>
                    <p>
                      <span className="text-ink-muted">{t('admin.dropoff')}: </span>
                      {translatePoint(p.dropoff, t)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto print:block">
                <table className="w-full text-sm text-left min-w-[800px]">
                  <thead>
                    <tr className="border-b border-border text-ink-muted text-xs uppercase tracking-wide">
                      <th className="pb-3 pr-2 font-medium">{t('admin.seat')}</th>
                      <th className="pb-3 pr-2 font-medium">{t('admin.passenger')}</th>
                      <th className="pb-3 pr-2 font-medium">{t('admin.phone')}</th>
                      <th className="pb-3 pr-2 font-medium">{t('admin.emergency')}</th>
                      <th className="pb-3 pr-2 font-medium">{t('admin.pickup')}</th>
                      <th className="pb-3 pr-2 font-medium">{t('admin.dropoff')}</th>
                      <th className="pb-3 font-medium">{t('admin.status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passengers.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b border-border/70 last:border-0 align-top"
                      >
                        <td className="py-3 pr-2">
                          {editingSeat === p.id ? (
                            <Input
                              type="number"
                              className="h-8 w-16 print:hidden"
                              defaultValue={p.seat_number}
                              min={1}
                              max={22}
                              onBlur={(e) => saveSeat(p.id, Number(e.target.value))}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  saveSeat(
                                    p.id,
                                    Number((e.target as HTMLInputElement).value),
                                  )
                                }
                              }}
                              autoFocus
                            />
                          ) : (
                            <button
                              type="button"
                              className="font-bold text-brand-800 print:pointer-events-none hover:underline"
                              onClick={() => setEditingSeat(p.id)}
                            >
                              {p.seat_number}
                            </button>
                          )}
                        </td>
                        <td className="py-3 pr-2">
                          <div className="font-medium">
                            {p.name} {p.surname}
                          </div>
                          <div className="text-xs text-ink-muted">{p.booking_reference}</div>
                        </td>
                        <td className="py-3 pr-2 whitespace-nowrap">{p.phone}</td>
                        <td className="py-3 pr-2">
                          <div>{p.emergency_contact_name}</div>
                          <div className="text-xs text-ink-muted">
                            {p.emergency_contact_phone}
                          </div>
                        </td>
                        <td className="py-3 pr-2 max-w-[140px]">
                          {translatePoint(p.pickup, t)}
                        </td>
                        <td className="py-3 pr-2 max-w-[140px]">
                          {translatePoint(p.dropoff, t)}
                        </td>
                        <td className="py-3">
                          <Badge
                            variant={
                              p.booking_status === 'confirmed'
                                ? 'success'
                                : p.booking_status === 'cancelled'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {statusLabel(p.booking_status, t)}
                          </Badge>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs text-ink-muted uppercase tracking-wide">{label}</p>
        <p className="font-display text-xl font-bold mt-1">{value}</p>
      </CardContent>
    </Card>
  )
}
