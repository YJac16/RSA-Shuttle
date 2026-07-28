import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, Users, Wallet, Armchair } from 'lucide-react'
import { getDashboardStats, listBookings, listTrips } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  directionShort,
  formatCurrency,
  formatShortDate,
  statusLabel,
} from '@/lib/utils'
import { useTranslation } from '@/i18n'
import type { Booking, DashboardStats, Trip } from '@/types'

export function AdminDashboardPage() {
  const { t, locale } = useTranslation()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recent, setRecent] = useState<Booking[]>([])
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getDashboardStats(), listBookings(), listTrips()])
      .then(([s, b, tps]) => {
        setStats(s)
        setRecent(b.slice(0, 6))
        const today = new Date().toISOString().slice(0, 10)
        setTrips(tps.filter((x) => x.trip_date >= today).slice(0, 5))
      })
      .finally(() => setLoading(false))
  }, [])

  const cards = stats
    ? [
        { label: t('admin.bookingsToday'), value: stats.bookingsToday, icon: BookOpen },
        { label: t('admin.upcomingTrips'), value: stats.upcomingTrips, icon: CalendarDays },
        { label: t('admin.seatsSold'), value: stats.seatsSold, icon: Armchair },
        {
          label: t('admin.revenue'),
          value: formatCurrency(stats.revenue, locale),
          icon: Wallet,
        },
        { label: t('admin.passengers'), value: stats.totalPassengers, icon: Users },
      ]
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">{t('admin.dashboard')}</h1>
        <p className="text-ink-muted mt-1 text-sm">{t('admin.overview')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))
          : cards.map((c) => (
              <Card key={c.label}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <p className="text-xs font-medium text-ink-muted uppercase tracking-wide leading-snug">
                      {c.label}
                    </p>
                    <c.icon className="h-4 w-4 text-brand-600 shrink-0" />
                  </div>
                  <p className="font-display text-2xl font-bold">{c.value}</p>
                </CardContent>
              </Card>
            ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-lg">{t('admin.recentBookings')}</CardTitle>
            <Link
              to="/admin/bookings"
              className="text-sm text-brand-700 font-medium hover:underline"
            >
              {t('admin.viewAll')}
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <Skeleton className="h-24" />
            ) : recent.length === 0 ? (
              <p className="text-sm text-ink-muted py-4">{t('admin.noBookings')}</p>
            ) : (
              recent.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{b.booking_reference}</p>
                    <p className="text-xs text-ink-muted truncate">
                      {b.customer_name} {b.customer_surname} ·{' '}
                      {formatShortDate(b.trip_date, locale)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <Badge
                      variant={
                        b.status === 'confirmed'
                          ? 'success'
                          : b.status === 'cancelled'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {statusLabel(b.status, t)}
                    </Badge>
                    <p className="text-xs font-medium mt-1">
                      {formatCurrency(b.total_price, locale)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-lg">{t('admin.upcomingTrips')}</CardTitle>
            <Link
              to="/admin/trips"
              className="text-sm text-brand-700 font-medium hover:underline"
            >
              {t('admin.manage')}
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <Skeleton className="h-24" />
            ) : trips.length === 0 ? (
              <p className="text-sm text-ink-muted py-4">{t('admin.noTripsYet')}</p>
            ) : (
              trips.map((trip) => (
                <div
                  key={trip.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold">{formatShortDate(trip.trip_date, locale)}</p>
                    <p className="text-xs text-ink-muted">
                      {directionShort(trip.direction, t)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {trip.booked_seats}/{trip.capacity}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {t('admin.left', { count: trip.capacity - trip.booked_seats })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
