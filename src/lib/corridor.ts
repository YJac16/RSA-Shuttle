import type { Direction } from '@/types'

/**
 * Geographic stop order along the N2 / corridor.
 * Lower index = earlier on CT→EC (west→east). EC→CT reverses.
 */
export const CORRIDOR_ORDER = [
  'Cape Town CBD — Civic Centre',
  'Bellville Station',
  'Khayelitsha Mall',
  'Mitchells Plain Town Centre',
  'Somerset West — Checkers',
  'Grabouw / Elgin',
  'Swellendam',
  'Mossel Bay',
  'George',
  'Knysna',
  'Plettenberg Bay',
  'Humansdorp',
  'Gqeberha (Port Elizabeth)',
  'Kariega (Uitenhage)',
  'Makhanda (Grahamstown)',
  'King William\'s Town',
  'East London — Orient Theatre',
  'Mdantsane',
  'Butterworth',
  'Mthatha — Shell Ultra City',
  'Queenstown — Pick n Pay',
  'Near my home (address below)',
] as const

export function stopOrderIndex(stop: string): number {
  const i = CORRIDOR_ORDER.findIndex(
    (s) => s === stop || stop.toLowerCase().includes(s.toLowerCase().slice(0, 8)),
  )
  return i === -1 ? 500 : i
}

/** Sort passengers for driver: pickups along direction of travel */
export function sortPassengersForTrip<T extends { pickup: string; dropoff: string; seat_number: number }>(
  passengers: T[],
  direction: Direction,
): T[] {
  const reverse = direction === 'ec_to_ct'
  return [...passengers].sort((a, b) => {
    const ai = stopOrderIndex(a.pickup)
    const bi = stopOrderIndex(b.pickup)
    const aOrder = reverse ? -ai : ai
    const bOrder = reverse ? -bi : bi
    if (aOrder !== bOrder) return aOrder - bOrder
    return a.seat_number - b.seat_number
  })
}
