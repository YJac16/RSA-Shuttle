/**
 * Brand & business config — fill final name, logo, contacts, and bank details here
 * before going live. Secrets (Supabase) belong in `.env` / Vercel env vars.
 */
export const BUSINESS_NAME = 'RSA Shuttle'
export const BUSINESS_SHORT = 'RSA'
export const TAGLINE = 'Connecting Cape Town & the Eastern Cape. Comfort. Safety. Reliability.'

/** Set to `/logo.png` (or a CDN URL) once you upload a logo to /public */
export const LOGO_URL = '' as string

export const PRICE_PER_PERSON = 1000
export const MAX_CAPACITY = 22
export const VEHICLE_NAME = 'Toyota Coaster'
export const BOOKING_REF_PREFIX = 'RSA'

export const CONTACT = {
  phone: '+27 82 000 0000',
  whatsapp: '+27820000000',
  email: 'bookings@rsashuttle.co.za',
} as const

/** EFT details — replace before taking real payments. Yoco comes in Phase 3. */
export const BANK = {
  bankName: 'Your Bank Name',
  accountName: 'RSA Shuttle',
  accountNumber: '0000000000',
  branchCode: '000000',
  referenceHint: 'Use your booking number as payment reference',
} as const

export const PAYMENT = {
  /** Primary checkout mode. Set yocoReady true when keys/webhook are live. */
  mode: 'eft' as 'eft' | 'yoco',
  yocoReady: false,
  /** Pending unpaid seat hold window */
  holdHours: 3,
}

/** Return-leg convenience (same passenger set). 0 = no discount. */
export const RETURN_DISCOUNT_PER_PERSON = 0

/** Hero — replace with your Coaster photo in /public/hero.jpg */
export const HERO_IMAGE = '/hero.svg'

export const TESTIMONIALS = [
  {
    quote:
      'Booked Cape Town to Mthatha and they dropped us close to home. Clear communication on WhatsApp.',
    name: 'Thandi M.',
    route: 'CT → EC',
  },
  {
    quote:
      'The Coaster was clean and on time. Easy to reserve seats for the whole family online.',
    name: 'Johan V.',
    route: 'EC → CT',
  },
  {
    quote:
      'isiXhosa on the site helped my parents book without calling. Highly recommend.',
    name: 'Lindiwe N.',
    route: 'CT → EC',
  },
] as const

/** Change/cancel requests close Wednesday 18:00 SAST before travel weekend */
export const CHANGE_CUTOFF = {
  /** 0=Sun … 3=Wed */
  weekday: 3,
  hourSast: 18,
} as const

export const SCHEDULE = {
  friday: {
    direction: 'ct_to_ec' as const,
    label: 'Cape Town → Eastern Cape',
    departureCity: 'Cape Town',
    arrivalCity: 'Eastern Cape',
    departureTime: '06:00',
    arrivalNote: 'Approximate — depends on traffic & home drop-offs',
  },
  sunday: {
    direction: 'ec_to_ct' as const,
    label: 'Eastern Cape → Cape Town',
    departureCity: 'Eastern Cape',
    arrivalCity: 'Cape Town',
    departureTime: '06:00',
    arrivalNote: 'Approximate — depends on traffic & home drop-offs',
  },
} as const

/** Corridor towns / hubs — we drop off and pick up close to homes along the route */
export const CORRIDOR_STOPS = {
  ct_to_ec: {
    pickup: [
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
      'Near my home (address below)',
    ],
    dropoff: [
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
    ],
  },
  ec_to_ct: {
    pickup: [
      'Mthatha — Shell Ultra City',
      'Butterworth',
      'East London — Orient Theatre',
      'Mdantsane',
      'King William\'s Town',
      'Queenstown — Pick n Pay',
      'Makhanda (Grahamstown)',
      'Gqeberha (Port Elizabeth)',
      'Kariega (Uitenhage)',
      'Near my home (address below)',
    ],
    dropoff: [
      'Plettenberg Bay',
      'Knysna',
      'George',
      'Mossel Bay',
      'Swellendam',
      'Grabouw / Elgin',
      'Somerset West — Checkers',
      'Khayelitsha Mall',
      'Mitchells Plain Town Centre',
      'Bellville Station',
      'Cape Town CBD — Civic Centre',
      'Near my home (address below)',
    ],
  },
} as const

/** @deprecated use CORRIDOR_STOPS — kept for any leftover imports */
export const PICKUP_POINTS = {
  ct_to_ec: CORRIDOR_STOPS.ct_to_ec.pickup,
  ec_to_ct: CORRIDOR_STOPS.ec_to_ct.pickup,
} as const

export const DROPOFF_POINTS = {
  ct_to_ec: CORRIDOR_STOPS.ct_to_ec.dropoff,
  ec_to_ct: CORRIDOR_STOPS.ec_to_ct.dropoff,
} as const

export const FAQ_ITEMS = [
  {
    q: 'How much does a seat cost?',
    a: 'R1000 per passenger. This includes your seat and one standard bag.',
  },
  {
    q: 'Do you drop off close to homes?',
    a: 'Yes. We travel the Cape Town–Eastern Cape corridor and arrange drop-offs and pickups as close to home as safely practical along the route. Select your area and enter your suburb / street details when booking.',
  },
  {
    q: 'How much luggage can I bring?',
    a: 'One standard bag is included with your fare. Extra luggage is currently unavailable — please travel light or contact us for special arrangements.',
  },
  {
    q: 'How do I pay?',
    a: 'Pay by EFT using your booking number as reference, then WhatsApp proof of payment. Card payments via Yoco will be added soon.',
  },
  {
    q: 'Can I cancel my booking?',
    a: 'Contact us on WhatsApp or email with your booking number. Cancellation and refund terms are confirmed by our team.',
  },
  {
    q: 'Can children travel?',
    a: 'Yes — children require their own seat at the full fare. Confirm infant and child seating with us when booking.',
  },
  {
    q: 'What vehicle do you use?',
    a: 'A comfortable 22-seater Toyota Coaster, maintained for long-distance highway travel between Cape Town and the Eastern Cape.',
  },
  {
    q: 'When do you depart?',
    a: 'Fridays leave Cape Town at 06:00 for the Eastern Cape. Sundays leave the Eastern Cape at 06:00 for Cape Town.',
  },
] as const

export const SUPPORTED_LOCALES = ['en', 'xh', 'af'] as const
export type AppLocale = (typeof SUPPORTED_LOCALES)[number]

export const LOCALE_LABELS: Record<AppLocale, string> = {
  en: 'English',
  xh: 'isiXhosa',
  af: 'Afrikaans',
}
