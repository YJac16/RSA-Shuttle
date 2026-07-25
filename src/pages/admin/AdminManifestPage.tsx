import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CheckSquare, Download, Loader2, MessageCircle, Printer } from 'lucide-react'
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
} from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import type { BookingStatus, Passenger, Trip } from '@/types'

type ManifestPassenger = Passenger & {
  booking_status: BookingStatus
  booking_reference: string
}

export function AdminManifestPage() {
  const { tripId } = useParams<{ tripId: string }>()
  const [searchParams] = useSearchParams()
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
      toast.error(e instanceof Error ? e.message : 'Failed to load manifest')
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
      toast.success('Seat updated')
      setEditingSeat(null)
      load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update seat')
    }
  }

  function exportCsv() {
    if (!trip) return
    downloadCsv(`manifest-${trip.trip_date}.csv`, passengers.map((p) => ({
      seat: p.seat_number,
      name: `${p.name} ${p.surname}`,
      phone: p.phone,
      emergency_contact: p.emergency_contact_name,
      emergency_phone: p.emergency_contact_phone,
      pickup: p.pickup,
      pickup_address: p.pickup_address,
      dropoff: p.dropoff,
      dropoff_address: p.dropoff_address,
      booking_reference: p.booking_reference,
      status: p.booking_status,
    })))
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16 text-ink-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading manifest…
      </div>
    )
  }

  if (!trip) {
    return <p className="text-ink-muted">Trip not found.</p>
  }

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
            <Link to="/admin/trips">
              <ArrowLeft className="h-4 w-4" />
              Trips
            </Link>
          </Button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Passenger Manifest</h1>
          <p className="text-ink-muted mt-1 text-sm">
            {formatTripDate(trip.trip_date)} · {directionLabel(trip.direction)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              const lines = [
                `RSA Shuttle manifest — ${trip.trip_date} ${directionLabel(trip.direction)}`,
                ...passengers.map(
                  (p) =>
                    `#${p.seat_number} ${p.name} ${p.surname} | ${p.phone} | Pickup: ${p.pickup}${p.pickup_address ? ` (${p.pickup_address})` : ''} → ${p.dropoff}${p.dropoff_address ? ` (${p.dropoff_address})` : ''}${p.no_show ? ' | NO-SHOW' : ''}`,
                ),
              ]
              const text = encodeURIComponent(lines.join('\n'))
              window.open(`https://wa.me/?text=${text}`, '_blank')
            }}
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp share
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      <Card className="print:hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <CheckSquare className="h-4 w-4" />
            Departure checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-ink-muted space-y-1.5">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="rounded" /> Vehicle inspection / fuel
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="rounded" /> Manifest printed / on phone
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="rounded" /> Confirmed passengers contacted
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="rounded" /> Stops sequenced west→east / east→west
          </label>
        </CardContent>
      </Card>

      <div className="hidden print:block mb-4">
        <h1 className="text-xl font-bold">RSA Shuttle — Passenger Manifest</h1>
        <p>
          {formatTripDate(trip.trip_date)} · {directionLabel(trip.direction)}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Seats sold" value={`${trip.booked_seats} / ${trip.capacity}`} />
        <Stat label="Remaining" value={String(trip.capacity - trip.booked_seats)} />
        <Stat
          label="Revenue"
          value={formatCurrency(trip.booked_seats * PRICE_PER_PERSON)}
        />
      </div>

      <Card>
        <CardHeader className="print:pb-2">
          <CardTitle className="text-lg">
            {passengers.length} passenger{passengers.length === 1 ? '' : 's'}
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {passengers.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">No passengers on this trip.</p>
          ) : (
            <table className="w-full text-sm text-left min-w-[800px]">
              <thead>
                <tr className="border-b border-border text-ink-muted text-xs uppercase tracking-wide">
                  <th className="pb-3 pr-2 font-medium">Seat</th>
                  <th className="pb-3 pr-2 font-medium">Passenger</th>
                  <th className="pb-3 pr-2 font-medium">Phone</th>
                  <th className="pb-3 pr-2 font-medium">Emergency</th>
                  <th className="pb-3 pr-2 font-medium">Pickup</th>
                  <th className="pb-3 pr-2 font-medium">Drop-off</th>
                  <th className="pb-3 pr-2 font-medium">Status</th>
                  <th className="pb-3 font-medium print:hidden">No-show</th>
                </tr>
              </thead>
              <tbody>
                {passengers.map((p) => (
                  <tr
                    key={p.id}
                    className={`border-b border-border/70 last:border-0 align-top ${p.no_show ? 'opacity-50' : ''}`}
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
                              saveSeat(p.id, Number((e.target as HTMLInputElement).value))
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
                      <div className="text-xs text-ink-muted">{p.emergency_contact_phone}</div>
                    </td>
                    <td className="py-3 pr-2 max-w-[160px]">
                      <div>{p.pickup}</div>
                      {p.pickup_address && (
                        <div className="text-xs text-ink-muted mt-0.5">{p.pickup_address}</div>
                      )}
                    </td>
                    <td className="py-3 pr-2 max-w-[160px]">
                      <div>{p.dropoff}</div>
                      {p.dropoff_address && (
                        <div className="text-xs text-ink-muted mt-0.5">{p.dropoff_address}</div>
                      )}
                    </td>
                    <td className="py-3 pr-2">
                      <Badge
                        variant={
                          p.booking_status === 'confirmed'
                            ? 'success'
                            : p.booking_status === 'cancelled'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {p.booking_status}
                      </Badge>
                    </td>
                    <td className="py-3 print:hidden">
                      <input
                        type="checkbox"
                        checked={Boolean(p.no_show)}
                        aria-label={`No-show ${p.name}`}
                        onChange={async (e) => {
                          try {
                            await updatePassenger(p.id, { no_show: e.target.checked })
                            load()
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : 'Update failed')
                          }
                        }}
                      />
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
