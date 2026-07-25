import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'

/**
 * Edge Function: process email_queue with Resend (or similar).
 * Deploy: supabase functions deploy send-booking-email
 * Secrets: RESEND_API_KEY, FROM_EMAIL, ADMIN_EMAIL
 */

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const FROM_EMAIL = Deno.env.get('FROM_EMAIL') ?? 'bookings@rsashuttle.co.za'
const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL') ?? 'bookings@rsashuttle.co.za'

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const body = await req.json()
  const template = body.template as string
  const payload = body.payload as Record<string, unknown>

  if (!RESEND_API_KEY) {
    return new Response(JSON.stringify({ ok: false, error: 'RESEND_API_KEY not set' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { to, subject, html } = buildEmail(template, payload)

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
  })

  const data = await res.json()
  return new Response(JSON.stringify({ ok: res.ok, data }), {
    status: res.ok ? 200 : 500,
    headers: { 'Content-Type': 'application/json' },
  })
})

function buildEmail(template: string, payload: Record<string, unknown>) {
  const ref = String(payload.booking_reference ?? '')
  const name = String(payload.name ?? 'Traveller')

  switch (template) {
    case 'booking_confirmation':
      return {
        to: String(payload.email),
        subject: `RSA Shuttle booking received — ${ref}`,
        html: `<p>Hi ${name},</p><p>We received your booking <strong>${ref}</strong> for ${payload.passenger_count} passenger(s) on ${payload.trip_date}.</p><p>Total: R${payload.total_price}. Payment instructions will follow.</p><p>— RSA Shuttle</p>`,
      }
    case 'admin_notification':
      return {
        to: ADMIN_EMAIL,
        subject: `New booking ${ref}`,
        html: `<p>New booking ${ref} from ${payload.customer} — ${payload.trip_date} (${payload.direction}) — R${payload.total_price}</p>`,
      }
    case 'booking_confirmed':
      return {
        to: String(payload.email),
        subject: `Booking confirmed — ${ref}`,
        html: `<p>Hi ${name},</p><p>Your booking <strong>${ref}</strong> is confirmed. See you on board.</p><p>— RSA Shuttle</p>`,
      }
    case 'booking_cancelled':
      return {
        to: String(payload.email),
        subject: `Booking cancelled — ${ref}`,
        html: `<p>Hi ${name},</p><p>Your booking <strong>${ref}</strong> has been cancelled. Contact us if you need help.</p><p>— RSA Shuttle</p>`,
      }
    case 'trip_reminder':
      return {
        to: String(payload.email),
        subject: `Reminder: RSA Shuttle tomorrow — ${ref}`,
        html: `<p>Hi ${name},</p><p>Reminder: your trip is tomorrow (<strong>${payload.trip_date}</strong>). Booking <strong>${ref}</strong>.</p><p>One standard bag. Pickup details on WhatsApp.</p><p>— RSA Shuttle</p>`,
      }
    default:
      return {
        to: ADMIN_EMAIL,
        subject: `RSA Shuttle event: ${template}`,
        html: `<pre>${JSON.stringify(payload, null, 2)}</pre>`,
      }
  }
}
