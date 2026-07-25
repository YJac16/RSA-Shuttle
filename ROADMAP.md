# RSA Shuttle — Live Roadmap

Premium Cape Town ⇄ Eastern Cape shuttle (1× 22-seater Toyota Coaster).  
Mobile-first booking product aimed at taking real customers.

## Phase 1 — Product foundation

- Booking wizard progress survives refresh
- English / isiXhosa / Afrikaans
- Corridor stops + near-home addresses
- EFT + WhatsApp payment instructions
- Find booking; terms page
- Brand / bank / env placeholders

## Phase 2 — Connect & go live (ops)

1. Create Supabase project → run `supabase/schema.sql`, then `supabase/emails.sql`, then **`supabase/elevate.sql`**
2. Vercel → set `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
3. Promote admin; fill [`src/lib/constants.ts`](src/lib/constants.ts) (name, logo, contact, bank)
4. Deploy edge functions:
   - `process-email-queue` (+ Resend secrets)
   - Optional: schedule `enqueue_trip_reminders` daily + drain queue
5. Smoke-test hold expiry, mark-paid, secure lookup

## Elevation complete in codebase (this branch)

### P0 — Trust & seat integrity
- 3-hour unpaid seat hold + expiry (demo + SQL)
- Admin mark-paid + POP note/URL + pending filter + WhatsApp
- Email queue templates + `process-email-queue` + day-before reminders
- Secure lookup (reference + phone last-4); open RLS reads removed
- Brand hero SVG + logo slot + testimonials

### P1 — Competitive booking
- Yoco-ready checkout UI + `yoco-webhook` stub (EFT primary until keys)
- Return-trip booking in summary/checkout
- Waiting list when full
- SA phone + ID soft validation
- `/route` near-home corridor story

### P2 — Trust & conversion
- Testimonials, SEO (JSON-LD, sitemap, og-image), PWA (manifest + SW)
- FAQ translated EN/XH/AF
- Larger tap targets / focus-friendly booking actions

### P3 — Ops excellence
- Driver manifest: stop order, WhatsApp share, checklist, no-show
- T-24h reminder enqueue helper
- Customer cancel/change requests (Wed 18:00 cutoff)
- Light analytics (`trackEvent` + optional Supabase table)

### Engineering
- Vitest unit tests (`npm test`)
- Manual chunks + lazy admin/routes for smaller initial JS
- Staging tip: use a separate Supabase project for previews

## Phase 3 — Yoco live

1. Set `PAYMENT.yocoReady = true` in constants when keys ready
2. Deploy `yoco-webhook` with `YOCO_WEBHOOK_SECRET`
3. Create Yoco checkout session from StepCheckout (wire secret server-side)

## Fill-in checklist

Edit [`src/lib/constants.ts`](src/lib/constants.ts):

- Business name, `LOGO_URL`, `HERO_IMAGE` (e.g. `/hero.jpg` of your Coaster)
- Phone, WhatsApp, email, bank details

Environment:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```
