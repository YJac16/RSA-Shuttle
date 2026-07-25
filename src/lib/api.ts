import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { BOOKING_REF_PREFIX, PRICE_PER_PERSON, MAX_CAPACITY } from '@/lib/constants'
import { calcTotal } from '@/lib/booking'
import { readJson, writeJson } from '@/lib/storage'
import type {
  Booking,
  BookingDraft,
  BookingStatus,
  DashboardStats,
  Direction,
  Passenger,
  Trip,
} from '@/types'

interface DemoStore {
  trips: Trip[]
  bookings: Booking[]
  passengers: Passenger[]
  seq: number
}

const DEMO_STORE_KEY = 'demo_store'

function loadDemo(): DemoStore {
  const saved = readJson<DemoStore>(DEMO_STORE_KEY)
  if (saved?.trips && saved?.bookings && saved?.passengers) {
    return {
      trips: saved.trips,
      bookings: saved.bookings,
      passengers: saved.passengers,
      seq: saved.seq || 1,
    }
  }
  return { trips: [], bookings: [], passengers: [], seq: 1 }
}

const demo = loadDemo()

function persistDemo() {
  writeJson(DEMO_STORE_KEY, demo)
}

function genReference(date: string): string {
  const compact = date.replace(/-/g, '')
  const n = String(demo.seq++).padStart(3, '0')
  return `${BOOKING_REF_PREFIX}-${compact}-${n}`
}

function ensureDemoTrip(tripDate: string, direction: Direction): Trip {
  let trip = demo.trips.find((t) => t.trip_date === tripDate && t.direction === direction)
  if (!trip) {
    trip = {
      id: crypto.randomUUID(),
      trip_date: tripDate,
      direction,
      capacity: MAX_CAPACITY,
      booked_seats: 0,
      status: 'scheduled',
      created_at: new Date().toISOString(),
    }
    demo.trips.push(trip)
    persistDemo()
  }
  return trip
}

export async function getTripAvailability(
  tripDate: string,
  direction: Direction,
): Promise<{ remaining: number; booked: number; capacity: number; status: string }> {
  if (!isSupabaseConfigured) {
    const trip = ensureDemoTrip(tripDate, direction)
    return {
      remaining: trip.capacity - trip.booked_seats,
      booked: trip.booked_seats,
      capacity: trip.capacity,
      status: trip.status,
    }
  }

  const { data, error } = await supabase.rpc('get_or_create_trip', {
    p_trip_date: tripDate,
    p_direction: direction,
  })

  if (error) throw error
  const trip = data as Trip
  return {
    remaining: trip.capacity - trip.booked_seats,
    booked: trip.booked_seats,
    capacity: trip.capacity,
    status: trip.status,
  }
}

export async function createBooking(draft: BookingDraft): Promise<Booking> {
  if (!draft.direction || !draft.tripDate) {
    throw new Error('Direction and date are required')
  }
  if (draft.passengerCount < 1 || draft.passengerCount > MAX_CAPACITY) {
    throw new Error('Invalid passenger count')
  }
  if (!draft.customer.termsAccepted) {
    throw new Error('You must accept the terms')
  }

  if (!isSupabaseConfigured) {
    const trip = ensureDemoTrip(draft.tripDate, draft.direction)
    const remaining = trip.capacity - trip.booked_seats
    if (draft.passengerCount > remaining) {
      throw new Error(
        remaining === 0 ? 'Fully Booked' : `Only ${remaining} seats remaining`,
      )
    }

    const startSeat = trip.booked_seats + 1
    const bookingId = crypto.randomUUID()
    const booking: Booking = {
      id: bookingId,
      booking_reference: genReference(draft.tripDate),
      trip_id: trip.id,
      trip_date: draft.tripDate,
      direction: draft.direction,
      passenger_count: draft.passengerCount,
      price_per_person: PRICE_PER_PERSON,
      total_price: calcTotal(draft.passengerCount),
      status: 'pending',
      payment_status: 'pending',
      customer_name: draft.customer.name,
      customer_surname: draft.customer.surname,
      customer_email: draft.customer.email,
      customer_phone: draft.customer.phone,
      terms_accepted: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const passengers: Passenger[] = draft.passengers.map((p, i) => ({
      id: crypto.randomUUID(),
      booking_id: bookingId,
      name: p.name,
      surname: p.surname,
      phone: p.phone,
      email: p.email,
      id_number: p.id_number,
      emergency_contact_name: p.emergency_contact_name,
      emergency_contact_phone: p.emergency_contact_phone,
      pickup: p.pickup,
      dropoff: p.dropoff,
      pickup_address: p.pickup_address,
      dropoff_address: p.dropoff_address,
      notes: p.notes || null,
      seat_number: startSeat + i,
      created_at: new Date().toISOString(),
    }))

    trip.booked_seats += draft.passengerCount
    if (trip.booked_seats >= trip.capacity) trip.status = 'full'

    demo.bookings.unshift(booking)
    demo.passengers.push(...passengers)
    persistDemo()
    return { ...booking, passengers }
  }

  const { data, error } = await supabase.rpc('create_booking_secure', {
    p_trip_date: draft.tripDate,
    p_direction: draft.direction,
    p_passenger_count: draft.passengerCount,
    p_customer: {
      name: draft.customer.name,
      surname: draft.customer.surname,
      email: draft.customer.email,
      phone: draft.customer.phone,
      terms_accepted: draft.customer.termsAccepted,
    },
    p_passengers: draft.passengers.map((p) => ({
      name: p.name,
      surname: p.surname,
      phone: p.phone,
      email: p.email,
      id_number: p.id_number,
      emergency_contact_name: p.emergency_contact_name,
      emergency_contact_phone: p.emergency_contact_phone,
      pickup: p.pickup,
      dropoff: p.dropoff,
      pickup_address: p.pickup_address,
      dropoff_address: p.dropoff_address,
      notes: p.notes || null,
    })),
  })

  if (error) throw error
  return data as Booking
}

export async function getBookingByReference(ref: string): Promise<Booking | null> {
  const normalized = ref.trim().toUpperCase()
  if (!normalized) return null

  if (!isSupabaseConfigured) {
    const booking = demo.bookings.find(
      (b) => b.booking_reference.toUpperCase() === normalized,
    )
    if (!booking) return null
    const passengers = demo.passengers.filter((p) => p.booking_id === booking.id)
    return { ...booking, passengers }
  }

  const { data, error } = await supabase
    .from('bookings')
    .select('*, passengers(*)')
    .eq('booking_reference', normalized)
    .maybeSingle()

  if (error) throw error
  return data as Booking | null
}

export async function listBookings(filters?: {
  date?: string
  direction?: Direction | 'all'
  status?: BookingStatus | 'all'
  search?: string
}): Promise<Booking[]> {
  if (!isSupabaseConfigured) {
    let list = [...demo.bookings]
    if (filters?.date) list = list.filter((b) => b.trip_date === filters.date)
    if (filters?.direction && filters.direction !== 'all') {
      list = list.filter((b) => b.direction === filters.direction)
    }
    if (filters?.status && filters.status !== 'all') {
      list = list.filter((b) => b.status === filters.status)
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase()
      list = list.filter(
        (b) =>
          b.booking_reference.toLowerCase().includes(q) ||
          b.customer_name.toLowerCase().includes(q) ||
          b.customer_surname.toLowerCase().includes(q) ||
          b.customer_email.toLowerCase().includes(q),
      )
    }
    return list.map((b) => ({
      ...b,
      passengers: demo.passengers.filter((p) => p.booking_id === b.id),
    }))
  }

  let query = supabase
    .from('bookings')
    .select('*, passengers(*)')
    .order('created_at', { ascending: false })

  if (filters?.date) query = query.eq('trip_date', filters.date)
  if (filters?.direction && filters.direction !== 'all') {
    query = query.eq('direction', filters.direction)
  }
  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status)
  }
  if (filters?.search) {
    query = query.or(
      `booking_reference.ilike.%${filters.search}%,customer_name.ilike.%${filters.search}%,customer_surname.ilike.%${filters.search}%`,
    )
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Booking[]
}

export async function listTrips(): Promise<Trip[]> {
  if (!isSupabaseConfigured) {
    return [...demo.trips].sort((a, b) => a.trip_date.localeCompare(b.trip_date))
  }

  const { data, error } = await supabase
    .from('trips')
    .select('*')
    .order('trip_date', { ascending: true })

  if (error) throw error
  return (data ?? []) as Trip[]
}

export async function getTripManifest(tripId: string): Promise<{
  trip: Trip
  passengers: (Passenger & { booking_status: BookingStatus; booking_reference: string })[]
}> {
  if (!isSupabaseConfigured) {
    const trip = demo.trips.find((t) => t.id === tripId)
    if (!trip) throw new Error('Trip not found')
    const bookingIds = demo.bookings
      .filter((b) => b.trip_id === tripId && b.status !== 'cancelled')
      .map((b) => b.id)
    const passengers = demo.passengers
      .filter((p) => bookingIds.includes(p.booking_id))
      .map((p) => {
        const booking = demo.bookings.find((b) => b.id === p.booking_id)!
        return {
          ...p,
          booking_status: booking.status,
          booking_reference: booking.booking_reference,
        }
      })
      .sort((a, b) => a.seat_number - b.seat_number)
    return { trip, passengers }
  }

  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .select('*')
    .eq('id', tripId)
    .single()
  if (tripError) throw tripError

  const { data: bookings, error } = await supabase
    .from('bookings')
    .select('id, status, booking_reference, passengers(*)')
    .eq('trip_id', tripId)
    .neq('status', 'cancelled')

  if (error) throw error

  const passengers = (bookings ?? [])
    .flatMap((b) =>
      ((b.passengers as Passenger[]) ?? []).map((p) => ({
        ...p,
        booking_status: b.status as BookingStatus,
        booking_reference: b.booking_reference as string,
      })),
    )
    .sort((a, b) => a.seat_number - b.seat_number)

  return { trip: trip as Trip, passengers }
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus,
): Promise<void> {
  if (!isSupabaseConfigured) {
    const booking = demo.bookings.find((b) => b.id === bookingId)
    if (!booking) throw new Error('Booking not found')
    const prev = booking.status
    booking.status = status
    booking.updated_at = new Date().toISOString()
    if (status === 'confirmed') booking.payment_status = 'paid'
    if (status === 'cancelled' && prev !== 'cancelled' && booking.trip_id) {
      const trip = demo.trips.find((t) => t.id === booking.trip_id)
      if (trip) {
        trip.booked_seats = Math.max(0, trip.booked_seats - booking.passenger_count)
        if (trip.booked_seats < trip.capacity && trip.status === 'full') {
          trip.status = 'scheduled'
        }
      }
    }
    persistDemo()
    return
  }

  const { error } = await supabase.rpc('update_booking_status', {
    p_booking_id: bookingId,
    p_status: status,
  })
  if (error) throw error
}

export async function updatePassenger(
  passengerId: string,
  patch: Partial<Passenger>,
): Promise<void> {
  if (!isSupabaseConfigured) {
    const p = demo.passengers.find((x) => x.id === passengerId)
    if (!p) throw new Error('Passenger not found')
    Object.assign(p, patch)
    persistDemo()
    return
  }

  const { error } = await supabase.from('passengers').update(patch).eq('id', passengerId)
  if (error) throw error
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const today = new Date().toISOString().slice(0, 10)

  if (!isSupabaseConfigured) {
    const active = demo.bookings.filter((b) => b.status !== 'cancelled')
    return {
      bookingsToday: active.filter((b) => b.created_at.slice(0, 10) === today).length,
      upcomingTrips: demo.trips.filter((t) => t.trip_date >= today && t.status !== 'cancelled')
        .length,
      seatsSold: active.reduce((s, b) => s + b.passenger_count, 0),
      revenue: active
        .filter((b) => b.status === 'confirmed' || b.payment_status === 'paid')
        .reduce((s, b) => s + b.total_price, 0),
      totalPassengers: demo.passengers.length,
    }
  }

  const { data, error } = await supabase.rpc('get_dashboard_stats')
  if (error) throw error
  return data as DashboardStats
}

export async function signInAdmin(email: string, password: string) {
  if (!isSupabaseConfigured) {
    if (email === 'admin@rsashuttle.co.za' && password === 'admin123') {
      localStorage.setItem('rsa_demo_admin', '1')
      return { user: { email } }
    }
    throw new Error('Invalid credentials. Demo: admin@rsashuttle.co.za / admin123')
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOutAdmin() {
  if (!isSupabaseConfigured) {
    localStorage.removeItem('rsa_demo_admin')
    return
  }
  await supabase.auth.signOut()
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  if (!isSupabaseConfigured) {
    return localStorage.getItem('rsa_demo_admin') ? { email: 'admin@rsashuttle.co.za' } : null
  }
  const { data } = await supabase.auth.getSession()
  return data.session?.user?.email ? { email: data.session.user.email } : null
}
