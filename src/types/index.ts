export type Direction = 'ct_to_ec' | 'ec_to_ct'

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'expired'
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed'
export type TripStatus = 'scheduled' | 'full' | 'departed' | 'cancelled'
export type PaymentMethod = 'eft' | 'yoco'

export interface Trip {
  id: string
  trip_date: string
  direction: Direction
  capacity: number
  booked_seats: number
  status: TripStatus
  created_at: string
}

export interface Booking {
  id: string
  booking_reference: string
  trip_id: string | null
  trip_date: string
  direction: Direction
  passenger_count: number
  price_per_person: number
  total_price: number
  status: BookingStatus
  payment_status: PaymentStatus
  customer_name: string
  customer_surname: string
  customer_email: string
  customer_phone: string
  terms_accepted: boolean
  expires_at?: string | null
  pop_note?: string | null
  pop_url?: string | null
  linked_booking_id?: string | null
  cancel_requested?: boolean
  change_request?: string | null
  payment_method?: PaymentMethod
  created_at: string
  updated_at: string
  passengers?: Passenger[]
  trips?: Trip | null
}

export interface Passenger {
  id: string
  booking_id: string
  name: string
  surname: string
  phone: string
  email: string
  id_number: string
  emergency_contact_name: string
  emergency_contact_phone: string
  pickup: string
  dropoff: string
  pickup_address: string
  dropoff_address: string
  notes: string | null
  seat_number: number
  no_show?: boolean
  stop_order?: number | null
  created_at: string
}

export interface PassengerFormData {
  name: string
  surname: string
  phone: string
  email: string
  id_number: string
  emergency_contact_name: string
  emergency_contact_phone: string
  pickup: string
  dropoff: string
  pickup_address: string
  dropoff_address: string
  notes: string
}

export interface CustomerInfo {
  name: string
  surname: string
  email: string
  phone: string
  termsAccepted: boolean
}

export interface BookingDraft {
  direction: Direction | null
  tripDate: string | null
  passengerCount: number
  passengers: PassengerFormData[]
  customer: CustomerInfo
  /** Book return leg in same checkout */
  includeReturn: boolean
  returnDate: string | null
  paymentMethod: PaymentMethod
}

export interface WaitlistEntry {
  id: string
  trip_date: string
  direction: Direction
  name: string
  phone: string
  email: string | null
  seats_wanted: number
  status: string
  created_at: string
}

export interface DashboardStats {
  bookingsToday: number
  upcomingTrips: number
  seatsSold: number
  revenue: number
  totalPassengers: number
  pendingPayment?: number
  tripsCompleted?: number
}
