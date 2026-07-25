import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0'
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'

/**
 * Drain email_queue via Resend.
 * Deploy: supabase functions deploy process-email-queue
 * Secrets: RESEND_API_KEY, FROM_EMAIL, ADMIN_EMAIL, SUPABASE_SERVICE_ROLE_KEY
 * Schedule: cron every minute or invoke after enqueue.
 */

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const FROM_EMAIL = Deno.env.get('FROM_EMAIL') ?? 'bookings@rsashuttle.co.za'
const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL') ?? 'bookings@rsashuttle.co.za'
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

serve(async (req) => {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 })
  }
  if (!RESEND_API_KEY || !SERVICE_KEY) {
    return json({ ok: false, error: 'Missing RESEND_API_KEY or service role' }, 500)
  }

  const sb = createClient(SUPABASE_URL, SERVICE_KEY)
  const { data: rows, error } = await sb
    .from('email_queue')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: true })
    .limit(25)

  if (error) return json({ ok: false, error: error.message }, 500)

  let sent = 0
  for (const row of rows ?? []) {
    const built = buildEmail(row.template, row.payload as Record<string, unknown>)
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [built.to],
        subject: built.subject,
        html: built.html,
      }),
    })
    await sb
      .from('email_queue')
      .update({
        status: res.ok ? 'sent' : 'failed',
        sent_at: res.ok ? new Date().toISOString() : null,
      })
      .eq('id', row.id)
    if (res.ok) sent++
  }

  return json({ ok: true, processed: rows?.length ?? 0, sent })
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function buildEmail(template: string, payload: Record<string, unknown>) {
  const ref = String(payload.booking_reference ?? '')
  const name = String(payload.name ?? 'Traveller')

  switch (template) {
    case 'booking_confirmation':
      return {
        to: String(payload.email),
        subject: `RSA Shuttle booking received — ${ref}`,
        html: `<p>Hi ${name},</p><p>We received your booking <strong>${ref}</strong> for ${payload.passenger_count} passenger(s) on ${payload.trip_date}.</p><p>Total: R${payload.total_price}. Please pay by EFT using <strong>${ref}</strong> as reference within your seat hold window, then WhatsApp proof of payment.</p><p>— RSA Shuttle</p>`,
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
        html: `<p>Hi ${name},</p><p>Payment received. Your booking <strong>${ref}</strong> is confirmed. See you on board.</p><p>— RSA Shuttle</p>`,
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
        html: `<p>Hi ${name},</p><p>Reminder: your trip is tomorrow (<strong>${payload.trip_date}</strong>, ${payload.direction}). Booking <strong>${ref}</strong> for ${payload.passenger_count} passenger(s).</p><p>Pack one standard bag. We will message your pickup window on WhatsApp.</p><p>— RSA Shuttle</p>`,
      }
    case 'admin_change_request':
      return {
        to: ADMIN_EMAIL,
        subject: `Change request ${ref}`,
        html: `<p>${payload.customer} requested ${payload.cancel ? 'cancellation' : 'a change'} on ${ref}.</p><p>${payload.change_request ?? ''}</p>`,
      }
    default:
      return {
        to: ADMIN_EMAIL,
        subject: `RSA Shuttle event: ${template}`,
        html: `<pre>${JSON.stringify(payload, null, 2)}</pre>`,
      }
  }
}
