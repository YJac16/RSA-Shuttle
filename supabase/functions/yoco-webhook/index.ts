import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0'
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'

/**
 * Yoco payment webhook (Phase 3).
 * Deploy when YOCO_WEBHOOK_SECRET + live keys are ready.
 * On successful payment: mark booking paid/confirmed and clear expires_at.
 *
 * Expected metadata on checkout: { booking_reference }
 */

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const YOCO_WEBHOOK_SECRET = Deno.env.get('YOCO_WEBHOOK_SECRET')

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  if (!YOCO_WEBHOOK_SECRET) {
    return new Response(JSON.stringify({ ok: false, error: 'Yoco not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Verify signature when wiring real Yoco docs (header name may vary by API version)
  const signature = req.headers.get('x-yoco-signature') || req.headers.get('webhook-signature')
  if (!signature) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing signature' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const payload = await req.json()
  const eventType = String(payload.type || payload.event || '')
  const success =
    eventType.toLowerCase().includes('payment.succeeded') ||
    eventType.toLowerCase().includes('charge.succeeded') ||
    payload.status === 'successful'

  if (!success) {
    return new Response(JSON.stringify({ ok: true, ignored: true }), {
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const ref =
    payload.metadata?.booking_reference ||
    payload.data?.metadata?.booking_reference ||
    payload.booking_reference

  if (!ref) {
    return new Response(JSON.stringify({ ok: false, error: 'No booking_reference' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const sb = createClient(SUPABASE_URL, SERVICE_KEY)
  const { data: booking, error } = await sb
    .from('bookings')
    .select('id')
    .eq('booking_reference', ref)
    .maybeSingle()

  if (error || !booking) {
    return new Response(JSON.stringify({ ok: false, error: 'Booking not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  await sb
    .from('bookings')
    .update({
      status: 'confirmed',
      payment_status: 'paid',
      payment_method: 'yoco',
      expires_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', booking.id)

  return new Response(JSON.stringify({ ok: true, booking_id: booking.id }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
