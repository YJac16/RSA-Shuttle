import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Printer, Users } from 'lucide-react'
import { toast } from 'sonner'
import { listTrips } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { directionLabel, formatCurrency, formatShortDate } from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import type { Trip } from '@/types'

export function AdminTripsPage() {
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listTrips()
      .then(setTrips)
      .catch((e) => toast.error(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false))
  }, [])

  const friday = trips.filter((t) => t.direction === 'ct_to_ec')
  const sunday = trips.filter((t) => t.direction === 'ec_to_ct')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Trip Management</h1>
        <p className="text-ink-muted mt-1 text-sm">Friday and Sunday Toyota Coaster trips</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-ink-muted gap-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading trips…
        </div>
      ) : (
        <>
          <TripGroup title="Friday Trips — Cape Town → Eastern Cape" trips={friday} />
          <TripGroup title="Sunday Trips — Eastern Cape → Cape Town" trips={sunday} />
        </>
      )}
    </div>
  )
}

function TripGroup({ title, trips }: { title: string; trips: Trip[] }) {
  return (
    <section>
      <h2 className="font-display text-lg font-semibold mb-4">{title}</h2>
      {trips.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink-muted">
            No trips scheduled yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {trips.map((t) => {
            const remaining = t.capacity - t.booked_seats
            const revenue = t.booked_seats * PRICE_PER_PERSON
            return (
              <Card key={t.id} className="hover:shadow-elevated transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{formatShortDate(t.trip_date)}</CardTitle>
                    <Badge
                      variant={
                        t.status === 'full'
                          ? 'danger'
                          : t.status === 'cancelled'
                            ? 'muted'
                            : 'success'
                      }
                    >
                      {t.status === 'full' ? 'Fully Booked' : t.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-muted">{directionLabel(t.direction)}</p>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Seats sold</span>
                    <span className="font-semibold">
                      {t.booked_seats} / {t.capacity}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Remaining</span>
                    <span className="font-semibold">{remaining}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Revenue</span>
                    <span className="font-semibold">{formatCurrency(revenue)}</span>
                  </div>
                  <div className="pt-2 flex gap-2">
                    <Button asChild size="sm" variant="secondary" className="flex-1">
                      <Link to={`/admin/trips/${t.id}`}>
                        <Users className="h-3.5 w-3.5" />
                        Passengers
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link to={`/admin/trips/${t.id}?print=1`}>
                        <Printer className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}
