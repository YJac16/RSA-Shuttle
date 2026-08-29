export const PRICE_PER_PERSON = 1000
export const MAX_CAPACITY = 22
export const BUSINESS_NAME = 'RSA Shuttle'

/**
 * Public contact details. Phone and WhatsApp stay empty until a real number
 * is confirmed — do not publish placeholder digits.
 */
export const CONTACT = {
  phone: '',
  whatsapp: '',
  email: 'bookings@rsashuttle.co.za',
} as const

export const hasPublicPhone = Boolean(CONTACT.phone)
export const hasWhatsApp = Boolean(CONTACT.whatsapp)

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/** Stable English values stored on bookings; display via i18n `points.*` keys. */
export const POINT_KEYS = {
  ct_cbd: 'Cape Town CBD — Civic Centre',
  bellville: 'Bellville Station',
  khayelitsha: 'Khayelitsha Mall',
  somerset: 'Somerset West — Checkers',
  custom: 'Custom (specify in notes)',
  eastLondon: 'East London — Orient Theatre',
  mthatha: 'Mthatha — Shell Ultra City',
  queenstown: 'Queenstown — Pick n Pay',
  kwt: "King William's Town",
} as const

export type PointKey = keyof typeof POINT_KEYS

export const POINT_I18N_KEY: Record<string, string> = {
  [POINT_KEYS.ct_cbd]: 'points.ct_cbd',
  [POINT_KEYS.bellville]: 'points.bellville',
  [POINT_KEYS.khayelitsha]: 'points.khayelitsha',
  [POINT_KEYS.somerset]: 'points.somerset',
  [POINT_KEYS.custom]: 'points.custom',
  [POINT_KEYS.eastLondon]: 'points.eastLondon',
  [POINT_KEYS.mthatha]: 'points.mthatha',
  [POINT_KEYS.queenstown]: 'points.queenstown',
  [POINT_KEYS.kwt]: 'points.kwt',
}

export const SCHEDULE = {
  friday: {
    direction: 'ct_to_ec' as const,
    departureCity: 'Cape Town' as const,
    arrivalCity: 'Eastern Cape' as const,
    departureTime: '06:00',
  },
  sunday: {
    direction: 'ec_to_ct' as const,
    departureCity: 'Eastern Cape' as const,
    arrivalCity: 'Cape Town' as const,
    departureTime: '06:00',
  },
} as const

export const PICKUP_POINTS = {
  ct_to_ec: [
    POINT_KEYS.ct_cbd,
    POINT_KEYS.bellville,
    POINT_KEYS.khayelitsha,
    POINT_KEYS.somerset,
    POINT_KEYS.custom,
  ],
  ec_to_ct: [
    POINT_KEYS.eastLondon,
    POINT_KEYS.mthatha,
    POINT_KEYS.queenstown,
    POINT_KEYS.kwt,
    POINT_KEYS.custom,
  ],
} as const

export const DROPOFF_POINTS = {
  ct_to_ec: [
    POINT_KEYS.eastLondon,
    POINT_KEYS.mthatha,
    POINT_KEYS.queenstown,
    POINT_KEYS.kwt,
    POINT_KEYS.custom,
  ],
  ec_to_ct: [
    POINT_KEYS.ct_cbd,
    POINT_KEYS.bellville,
    POINT_KEYS.khayelitsha,
    POINT_KEYS.somerset,
    POINT_KEYS.custom,
  ],
} as const

/** FAQ count for i18n keys faq.q1…faq.q6 */
export const FAQ_ITEMS = [1, 2, 3, 4, 5, 6] as const
