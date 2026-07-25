import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import {
  BOOKING_REF_PREFIX,
  PRICE_PER_PERSON,
  MAX_CAPACITY,
  PAYMENT,
  RETURN_DISCOUNT_PER_PERSON,
} from '@/lib/constants'
import { calcTotal, oppositeDirection } from '@/lib/booking'
import { stopOrderIndex, sortPassengersForTrip } from '@/lib/corridor'
import { normalizeSaPhone, phoneLast4 } from '@/lib/validation'
import { readJson, writeJson } from '@/lib/storage'
import { trackEvent } from '@/lib/analytics'
import type {
  Booking,
  BookingDraft,
  BookingStatus,
  DashboardStats,
  Direction,
  Passenger,
  Trip,
  WaitlistEntry,
} from '@/types'

interface DemoStore {
  trips: Trip[]
  bookings: Booking[]
  passengers: Passenger[]
  waitlist: WaitlistEntry[]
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
      waitlist: saved.waitlist ?? [],
      seq: saved.seq || 1,
    }
  }
  return { trips: [], bookings: [], passengers: [], waitlist: [], seq: 1 }
}

const demo = loadDemo()

function persistDemo() {
  writeJson(DEMO_STORE_KEY, demo)
}

function holdExpiryIso(from = new Date()): string {
  return new Date(from.getTime() + PAYMENT.holdHours * 60 * 60 * 1000).toISOString()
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

/** Release expired pending holds (demo + called before availability checks). */
export function releaseExpiredBookingsLocal(): number {
  const now = Date.now()
  let n = 0
  for (const booking of demo.bookings) {
    if (
      booking.status === 'pending' &&
      booking.payment_status === 'pending' &&
      booking.expires_at &&
      new Date(booking.expires_at).getTime() < now
    ) {
      booking.status = 'expired'
      booking.updated_at = new Date().toISOString()
      if (booking.trip_id) {
        const trip = demo.trips.find((t) => t.id === booking.trip_id)
        if (trip) {
          trip.booked_seats = Math.max(0, trip.booked_seats - booking.passenger_count)
          if (trip.booked_seats < trip.capacity && trip.status === 'full') {
            trip.status = 'scheduled'
          }
        }
      }
      n++
    }
  }
  if (n) persistDemo()
  return n
}

async function releaseExpired(): Promise<void> {
  if (!isSupabaseConfigured) {
    releaseExpiredBookingsLocal()
    return
  }
  await supabase.rpc('release_expired_bookings')
}

export async function getTripAvailability(
  tripDate: string,
  direction: Direction,
): Promise<{ remaining: number; booked: number; capacity: number; status: string }> {
  await releaseExpired()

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

function buildDemoBooking(
  draft: BookingDraft,
  tripDate: string,
  direction: Direction,
  linkedId?: string | null,
  isReturn = false,
): Booking {
  const trip = ensureDemoTrip(tripDate, direction)
  const remaining = trip.capacity - trip.booked_seats
  if (draft.passengerCount > remaining) {
    throw new Error(
      remaining === 0 ? 'Fully Booked' : `Only ${remaining} seats remaining`,
    )
  }

  const price = isReturn
    ? Math.max(0, PRICE_PER_PERSON - RETURN_DISCOUNT_PER_PERSON)
    : PRICE_PER_PERSON
  const startSeat = trip.booked_seats + 1
  const bookingId = crypto.randomUUID()
  const phone = normalizeSaPhone(draft.customer.phone)

  const booking: Booking = {
    id: bookingId,
    booking_reference: genReference(tripDate),
    trip_id: trip.id,
    trip_date: tripDate,
    direction,
    passenger_count: draft.passengerCount,
    price_per_person: price,
    total_price: price * draft.passengerCount,
    status: 'pending',
    payment_status: 'pending',
    customer_name: draft.customer.name,
    customer_surname: draft.customer.surname,
    customer_email: draft.customer.email,
    customer_phone: phone,
    terms_accepted: true,
    expires_at: holdExpiryIso(),
    pop_note: null,
    pop_url: null,
    linked_booking_id: linkedId ?? null,
    cancel_requested: false,
    change_request: null,
    payment_method: draft.paymentMethod || 'eft',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  const passengers: Passenger[] = draft.passengers.map((p, i) => {
    const pickup = isReturn ? p.dropoff : p.pickup
    const dropoff = isReturn ? p.pickup : p.dropoff
    const pickup_address = isReturn ? p.dropoff_address : p.pickup_address
    const dropoff_address = isReturn ? p.pickup_address : p.dropoff_address
    return {
      id: crypto.randomUUID(),
      booking_id: bookingId,
      name: p.name,
      surname: p.surname,
      phone: normalizeSaPhone(p.phone),
      email: p.email,
      id_number: p.id_number,
      emergency_contact_name: p.emergency_contact_name,
      emergency_contact_phone: normalizeSaPhone(p.emergency_contact_phone),
      pickup,
      dropoff,
      pickup_address,
      dropoff_address,
      notes: p.notes || null,
      seat_number: startSeat + i,
      no_show: false,
      stop_order: stopOrderIndex(pickup),
      created_at: new Date().toISOString(),
    }
  })

  trip.booked_seats += draft.passengerCount
  if (trip.booked_seats >= trip.capacity) trip.status = 'full'

  demo.bookings.unshift(booking)
  demo.passengers.push(...passengers)
  return { ...booking, passengers }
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
  if (draft.includeReturn && !draft.returnDate) {
    throw new Error('Select a return date')
  }

  await releaseExpired()
  trackEvent('checkout_submit', {
    direction: draft.direction,
    pax: draft.passengerCount,
    return: draft.includeReturn,
    method: draft.paymentMethod,
  })

  if (!isSupabaseConfigured) {
    const outbound = buildDemoBooking(draft, draft.tripDate, draft.direction)
    if (draft.includeReturn && draft.returnDate) {
      const retDir = oppositeDirection(draft.direction)
      const inbound = buildDemoBooking(draft, draft.returnDate, retDir, outbound.id, true)
      outbound.linked_booking_id = inbound.id
      persistDemo()
      trackEvent('booking_created', { ref: outbound.booking_reference, linked: inbound.booking_reference })
      return { ...outbound, passengers: demo.passengers.filter((p) => p.booking_id === outbound.id) }
    }
    persistDemo()
    trackEvent('booking_created', { ref: outbound.booking_reference })
    return outbound
  }

  const { data, error } = await supabase.rpc('create_booking_secure', {
    p_trip_date: draft.tripDate,
    p_direction: draft.direction,
    p_passenger_count: draft.passengerCount,
    p_customer: {
      name: draft.customer.name,
      surname: draft.customer.surname,
      email: draft.customer.email,
      phone: normalizeSaPhone(draft.customer.phone),
      terms_accepted: draft.customer.termsAccepted,
    },
    p_passengers: draft.passengers.map((p) => ({
      name: p.name,
      surname: p.surname,
      phone: normalizeSaPhone(p.phone),
      email: p.email,
      id_number: p.id_number,
      emergency_contact_name: p.emergency_contact_name,
      emergency_contact_phone: normalizeSaPhone(p.emergency_contact_phone),
      pickup: p.pickup,
      dropoff: p.dropoff,
      pickup_address: p.pickup_address,
      dropoff_address: p.dropoff_address,
      notes: p.notes || null,
    })),
  })

  if (error) throw error
  const outbound = data as Booking

  if (draft.includeReturn && draft.returnDate) {
    const retDir = oppositeDirection(draft.direction)
    const { data: retData, error: retErr } = await supabase.rpc('create_booking_secure', {
      p_trip_date: draft.returnDate,
      p_direction: retDir,
      p_passenger_count: draft.passengerCount,
      p_customer: {
        name: draft.customer.name,
        surname: draft.customer.surname,
        email: draft.customer.email,
        phone: normalizeSaPhone(draft.customer.phone),
        terms_accepted: draft.customer.termsAccepted,
      },
      p_passengers: draft.passengers.map((p) => ({
        name: p.name,
        surname: p.surname,
        phone: normalizeSaPhone(p.phone),
        email: p.email,
        id_number: p.id_number,
        emergency_contact_name: p.emergency_contact_name,
        emergency_contact_phone: normalizeSaPhone(p.emergency_contact_phone),
        pickup: p.dropoff,
        dropoff: p.pickup,
        pickup_address: p.dropoff_address,
        dropoff_address: p.pickup_address,
        notes: p.notes || null,
      })),
    })
    if (!retErr && retData) {
      const inbound = retData as Booking
      await supabase
        .from('bookings')
        .update({ linked_booking_id: inbound.id, payment_method: draft.paymentMethod })
        .eq('id', outbound.id)
      await supabase
        .from('bookings')
        .update({ linked_booking_id: outbound.id, payment_method: draft.paymentMethod })
        .eq('id', inbound.id)
    }
  } else {
    await supabase
      .from('bookings')
      .update({ payment_method: draft.paymentMethod })
      .eq('id', outbound.id)
  }

  trackEvent('booking_created', { ref: outbound.booking_reference })
  return outbound
}

export async function lookupBookingSecure(
  ref: string,
  phoneLast: string,
): Promise<Booking | null> {
  await releaseExpired()
  const normalized = ref.trim().toUpperCase()
  const last4 = phoneLast4(phoneLast)

  if (!isSupabaseConfigured) {
    const booking = demo.bookings.find(
      (b) => b.booking_reference.toUpperCase() === normalized,
    )
    if (!booking) return null
    if (phoneLast4(booking.customer_phone) !== last4) {
      throw new Error('Phone digits do not match this booking')
    }
    const passengers = demo.passengers.filter((p) => p.booking_id === booking.id)
    return { ...booking, passengers }
  }

  const { data, error } = await supabase.rpc('lookup_booking_secure', {
    p_reference: normalized,
    p_phone_last4: last4,
  })
  if (error) throw error
  return data as Booking | null
}

/** @deprecated use lookupBookingSecure — kept for confirmation deep links with stored session */
export async function getBookingByReference(ref: string): Promise<Booking | null> {
  await releaseExpired()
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

  const cachedPhone = readJson<string>(`confirm_phone_${normalized}`)
  if (cachedPhone && cachedPhone !== '0000') {
    const { data, error } = await supabase.rpc('lookup_booking_secure', {
      p_reference: normalized,
      p_phone_last4: cachedPhone,
    })
    if (!error && data) return data as Booking
  }

  // Admin session can still read via RLS
  const { data: row, error: e2 } = await supabase
    .from('bookings')
    .select('*, passengers(*)')
    .eq('booking_reference', normalized)
    .maybeSingle()
  if (e2) return null
  return row as Booking | null
}

export function cacheConfirmationPhone(reference: string, phone: string) {
  writeJson(`confirm_phone_${reference.toUpperCase()}`, phoneLast4(phone))
}

export async function listBookings(filters?: {
  date?: string
  direction?: Direction | 'all'
  status?: BookingStatus | 'all'
  search?: string
  pendingPayment?: boolean
}): Promise<Booking[]> {
  await releaseExpired()

  if (!isSupabaseConfigured) {
    let list = [...demo.bookings]
    if (filters?.date) list = list.filter((b) => b.trip_date === filters.date)
    if (filters?.direction && filters.direction !== 'all') {
      list = list.filter((b) => b.direction === filters.direction)
    }
    if (filters?.status && filters.status !== 'all') {
      list = list.filter((b) => b.status === filters.status)
    }
    if (filters?.pendingPayment) {
      list = list.filter((b) => b.status === 'pending' && b.payment_status === 'pending')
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
  if (filters?.pendingPayment) {
    query = query.eq('status', 'pending').eq('payment_status', 'pending')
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
  await releaseExpired()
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
      .filter((b) => b.trip_id === tripId && b.status !== 'cancelled' && b.status !== 'expired')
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
    return {
      trip,
      passengers: sortPassengersForTrip(passengers, trip.direction),
    }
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
    .filter((b) => b.status !== 'expired')
    .flatMap((b) =>
      ((b.passengers as Passenger[]) ?? []).map((p) => ({
        ...p,
        booking_status: b.status as BookingStatus,
        booking_reference: b.booking_reference as string,
      })),
    )

  return {
    trip: trip as Trip,
    passengers: sortPassengersForTrip(passengers, (trip as Trip).direction),
  }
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
    if (status === 'confirmed') {
      booking.payment_status = 'paid'
      booking.expires_at = null
    }
    if (
      (status === 'cancelled' || status === 'expired') &&
      prev !== 'cancelled' &&
      prev !== 'expired' &&
      booking.trip_id
    ) {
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

export async function markBookingPaid(
  bookingId: string,
  popNote?: string,
  popUrl?: string,
): Promise<void> {
  if (!isSupabaseConfigured) {
    const booking = demo.bookings.find((b) => b.id === bookingId)
    if (!booking) throw new Error('Booking not found')
    booking.status = 'confirmed'
    booking.payment_status = 'paid'
    booking.expires_at = null
    booking.pop_note = popNote ?? booking.pop_note ?? null
    booking.pop_url = popUrl ?? booking.pop_url ?? null
    booking.updated_at = new Date().toISOString()
    persistDemo()
    trackEvent('booking_paid', { id: bookingId })
    return
  }

  const { error } = await supabase.rpc('mark_booking_paid', {
    p_booking_id: bookingId,
    p_pop_note: popNote ?? null,
    p_pop_url: popUrl ?? null,
  })
  if (error) throw error
  trackEvent('booking_paid', { id: bookingId })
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

export async function joinWaitlist(input: {
  tripDate: string
  direction: Direction
  name: string
  phone: string
  email?: string
  seatsWanted: number
}): Promise<WaitlistEntry> {
  const entry: WaitlistEntry = {
    id: crypto.randomUUID(),
    trip_date: input.tripDate,
    direction: input.direction,
    name: input.name.trim(),
    phone: normalizeSaPhone(input.phone),
    email: input.email?.trim() || null,
    seats_wanted: input.seatsWanted,
    status: 'waiting',
    created_at: new Date().toISOString(),
  }

  if (!isSupabaseConfigured) {
    demo.waitlist.push(entry)
    persistDemo()
    trackEvent('waitlist_join', { date: input.tripDate })
    return entry
  }

  const { data, error } = await supabase
    .from('waitlist')
    .insert({
      trip_date: entry.trip_date,
      direction: entry.direction,
      name: entry.name,
      phone: entry.phone,
      email: entry.email,
      seats_wanted: entry.seats_wanted,
    })
    .select()
    .single()
  if (error) throw error
  trackEvent('waitlist_join', { date: input.tripDate })
  return data as WaitlistEntry
}

export async function requestBookingChange(input: {
  reference: string
  phoneLast4: string
  cancel: boolean
  changeRequest?: string
}): Promise<Booking> {
  if (!isSupabaseConfigured) {
    const booking = await lookupBookingSecure(input.reference, input.phoneLast4)
    if (!booking) throw new Error('Booking not found')
    if (booking.status !== 'pending' && booking.status !== 'confirmed') {
      throw new Error('This booking can no longer be changed')
    }
    booking.cancel_requested = input.cancel || booking.cancel_requested
    if (input.changeRequest?.trim()) booking.change_request = input.changeRequest.trim()
    booking.updated_at = new Date().toISOString()
    const idx = demo.bookings.findIndex((b) => b.id === booking.id)
    if (idx >= 0) demo.bookings[idx] = booking
    persistDemo()
    return booking
  }

  const { data, error } = await supabase.rpc('request_booking_change', {
    p_reference: input.reference,
    p_phone_last4: input.phoneLast4,
    p_cancel: input.cancel,
    p_change_request: input.changeRequest ?? null,
  })
  if (error) throw error
  return data as Booking
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const today = new Date().toISOString().slice(0, 10)
  await releaseExpired()

  if (!isSupabaseConfigured) {
    const active = demo.bookings.filter(
      (b) => b.status !== 'cancelled' && b.status !== 'expired',
    )
    return {
      bookingsToday: active.filter((b) => b.created_at.slice(0, 10) === today).length,
      upcomingTrips: demo.trips.filter((t) => t.trip_date >= today && t.status !== 'cancelled')
        .length,
      seatsSold: active.reduce((s, b) => s + b.passenger_count, 0),
      revenue: active
        .filter((b) => b.status === 'confirmed' || b.payment_status === 'paid')
        .reduce((s, b) => s + b.total_price, 0),
      totalPassengers: demo.passengers.length,
      pendingPayment: demo.bookings.filter(
        (b) => b.status === 'pending' && b.payment_status === 'pending',
      ).length,
      tripsCompleted: demo.bookings.filter((b) => b.status === 'completed').length,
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

export { calcTotal }
