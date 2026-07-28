import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Printer, Users } from 'lucide-react'
import { toast } from 'sonner'
import { listTrips } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  directionLabel,
  formatCurrency,
  formatShortDate,
  statusLabel,
} from '@/lib/utils'
import { PRICE_PER_PERSON } from '@/lib/constants'
import { useTranslation } from '@/i18n'
import type { Trip } from '@/types'

export function AdminTripsPage() {
  const { t } = useTranslation()
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listTrips()
      .then(setTrips)
      .catch((e) => toast.error(e instanceof Error ? e.message : t('admin.loadFailed')))
      .finally(() => setLoading(false))
  }, [t])

  const friday = trips.filter((trip) => trip.direction === 'ct_to_ec')
  const sunday = trips.filter((trip) => trip.direction === 'ec_to_ct')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">
          {t('admin.tripManagement')}
        </h1>
        <p className="text-ink-muted mt-1 text-sm">{t('admin.tripSubtitle')}</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-ink-muted gap-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t('admin.loadingTrips')}
        </div>
      ) : (
        <>
          <TripGroup title={t('admin.fridayTrips')} trips={friday} />
          <TripGroup title={t('admin.sundayTrips')} trips={sunday} />
        </>
      )}
    </div>
  )
}

function TripGroup({ title, trips }: { title: string; trips: Trip[] }) {
  const { t, locale } = useTranslation()

  return (
    <section>
      <h2 className="font-display text-lg font-semibold mb-4 leading-snug">{title}</h2>
      {trips.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-ink-muted">
            {t('admin.noTripsScheduled')}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {trips.map((trip) => {
            const remaining = trip.capacity - trip.booked_seats
            const revenue = trip.booked_seats * PRICE_PER_PERSON
            return (
              <Card key={trip.id} className="hover:shadow-elevated transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">
                      {formatShortDate(trip.trip_date, locale)}
                    </CardTitle>
                    <Badge
                      variant={
                        trip.status === 'full'
                          ? 'danger'
                          : trip.status === 'cancelled'
                            ? 'muted'
                            : 'success'
                      }
                    >
                      {trip.status === 'full'
                        ? t('status.full')
                        : statusLabel(trip.status, t)}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {directionLabel(trip.direction, t)}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-muted">{t('admin.seatsSoldLabel')}</span>
                    <span className="font-semibold">
                      {trip.booked_seats} / {trip.capacity}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-muted">{t('admin.remaining')}</span>
                    <span className="font-semibold">{remaining}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-muted">{t('admin.revenue')}</span>
                    <span className="font-semibold">
                      {formatCurrency(revenue, locale)}
                    </span>
                  </div>
                  <div className="pt-2 flex gap-2">
                    <Button asChild size="sm" variant="secondary" className="flex-1 min-h-10">
                      <Link to={`/admin/trips/${trip.id}`}>
                        <Users className="h-3.5 w-3.5" />
                        {t('admin.passengersBtn')}
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline" className="min-h-10 min-w-10">
                      <Link to={`/admin/trips/${trip.id}?print=1`}>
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
