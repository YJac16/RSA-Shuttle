export const PRICE_PER_PERSON = 1000
export const MAX_CAPACITY = 22
export const BUSINESS_NAME = 'RSA Shuttle'
export const TAGLINE = 'Connecting Cape Town & the Eastern Cape. Comfort. Safety. Reliability.'

export const CONTACT = {
  phone: '+27 82 000 0000',
  whatsapp: '+27820000000',
  email: 'bookings@rsashuttle.co.za',
} as const

export const SCHEDULE = {
  friday: {
    direction: 'ct_to_ec' as const,
    label: 'Cape Town → Eastern Cape',
    departureCity: 'Cape Town',
    arrivalCity: 'Eastern Cape',
    departureTime: '06:00',
    arrivalNote: 'Approximate — depends on traffic & stops',
  },
  sunday: {
    direction: 'ec_to_ct' as const,
    label: 'Eastern Cape → Cape Town',
    departureCity: 'Eastern Cape',
    arrivalCity: 'Cape Town',
    departureTime: '06:00',
    arrivalNote: 'Approximate — depends on traffic & stops',
  },
} as const

export const PICKUP_POINTS = {
  ct_to_ec: [
    'Cape Town CBD — Civic Centre',
    'Bellville Station',
    'Khayelitsha Mall',
    'Somerset West — Checkers',
    'Custom (specify in notes)',
  ],
  ec_to_ct: [
    'East London — Orient Theatre',
    'Mthatha — Shell Ultra City',
    'Queenstown — Pick n Pay',
    'King William\'s Town',
    'Custom (specify in notes)',
  ],
} as const

export const DROPOFF_POINTS = {
  ct_to_ec: [
    'East London — Orient Theatre',
    'Mthatha — Shell Ultra City',
    'Queenstown — Pick n Pay',
    'King William\'s Town',
    'Custom (specify in notes)',
  ],
  ec_to_ct: [
    'Cape Town CBD — Civic Centre',
    'Bellville Station',
    'Khayelitsha Mall',
    'Somerset West — Checkers',
    'Custom (specify in notes)',
  ],
} as const

export const FAQ_ITEMS = [
  {
    q: 'How much does a seat cost?',
    a: 'R1000 per passenger. This includes your seat and one standard bag.',
  },
  {
    q: 'How much luggage can I bring?',
    a: 'One standard bag is included with your fare. Extra luggage is currently unavailable — please travel light or contact us for special arrangements.',
  },
  {
    q: 'Can I cancel my booking?',
    a: 'Cancellation terms are set by our admin team. Contact bookings@rsashuttle.co.za or WhatsApp us for assistance with cancellations and refunds.',
  },
  {
    q: 'Can children travel?',
    a: 'Yes — children require their own seat at the full fare. Infants and child seating policies can be confirmed with our team when booking.',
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
