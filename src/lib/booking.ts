import { PRICE_PER_PERSON, MAX_CAPACITY } from '@/lib/constants'
import type {
  BookingDraft,
  CustomerInfo,
  Direction,
  PassengerFormData,
} from '@/types'

const emptyPassenger = (): PassengerFormData => ({
  name: '',
  surname: '',
  phone: '',
  email: '',
  id_number: '',
  emergency_contact_name: '',
  emergency_contact_phone: '',
  pickup: '',
  dropoff: '',
  pickup_address: '',
  dropoff_address: '',
  notes: '',
})

const emptyCustomer = (): CustomerInfo => ({
  name: '',
  surname: '',
  email: '',
  phone: '',
  termsAccepted: false,
})

export const initialDraft = (): BookingDraft => ({
  direction: null,
  tripDate: null,
  passengerCount: 1,
  passengers: [emptyPassenger()],
  customer: emptyCustomer(),
})

export function syncPassengerForms(
  count: number,
  existing: PassengerFormData[],
): PassengerFormData[] {
  const next = existing.slice(0, count).map((p) => ({
    ...emptyPassenger(),
    ...p,
    pickup_address: p.pickup_address ?? '',
    dropoff_address: p.dropoff_address ?? '',
  }))
  while (next.length < count) next.push(emptyPassenger())
  return next
}

export function calcTotal(passengerCount: number): number {
  return passengerCount * PRICE_PER_PERSON
}

export function clampPassengers(n: number): number {
  return Math.min(MAX_CAPACITY, Math.max(1, n))
}

export function directionFromDay(day: 'friday' | 'sunday'): Direction {
  return day === 'friday' ? 'ct_to_ec' : 'ec_to_ct'
}

export function needsNearHomeAddress(stop: string): boolean {
  return /near my home/i.test(stop) || !stop
}
