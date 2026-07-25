import { describe, expect, it } from 'vitest'
import {
  isValidIdOrPassport,
  isValidSaMobile,
  normalizeSaPhone,
  phoneLast4,
} from './validation'
import { calcTotal, oppositeDirection } from './booking'
import { stopOrderIndex, sortPassengersForTrip } from './corridor'

describe('SA phone validation', () => {
  it('normalizes local mobiles to +27', () => {
    expect(normalizeSaPhone('0821234567')).toBe('+27821234567')
    expect(normalizeSaPhone('+27 82 123 4567')).toBe('+27821234567')
  })

  it('accepts valid SA mobiles', () => {
    expect(isValidSaMobile('0821234567')).toBe(true)
    expect(isValidSaMobile('0712345678')).toBe(true)
  })

  it('rejects short numbers', () => {
    expect(isValidSaMobile('08212')).toBe(false)
  })

  it('extracts last 4 digits', () => {
    expect(phoneLast4('+27821234567')).toBe('4567')
  })
})

describe('ID / passport', () => {
  it('accepts passport-like values', () => {
    expect(isValidIdOrPassport('A1234567')).toBe(true)
  })

  it('rejects empty', () => {
    expect(isValidIdOrPassport('')).toBe(false)
  })
})

describe('booking totals', () => {
  it('calculates one-way and return', () => {
    expect(calcTotal(2, false)).toBe(2000)
    expect(calcTotal(2, true)).toBe(4000)
  })

  it('flips direction', () => {
    expect(oppositeDirection('ct_to_ec')).toBe('ec_to_ct')
  })
})

describe('corridor ordering', () => {
  it('orders Cape Town before Mthatha', () => {
    expect(stopOrderIndex('Cape Town CBD — Civic Centre')).toBeLessThan(
      stopOrderIndex('Mthatha — Shell Ultra City'),
    )
  })

  it('sorts passengers by pickup along CT→EC', () => {
    const sorted = sortPassengersForTrip(
      [
        {
          pickup: 'Mthatha — Shell Ultra City',
          dropoff: 'x',
          seat_number: 2,
        },
        {
          pickup: 'Bellville Station',
          dropoff: 'y',
          seat_number: 1,
        },
      ],
      'ct_to_ec',
    )
    expect(sorted[0].pickup).toContain('Bellville')
  })
})
