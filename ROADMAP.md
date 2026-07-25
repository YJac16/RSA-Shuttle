# RSA Shuttle — Live Roadmap

Premium Cape Town ⇄ Eastern Cape shuttle (1× 22-seater Toyota Coaster).  
Mobile-first booking product aimed at taking real customers.

## Phase 1 — Product foundation (this PR)

Make the public product **finished and usable** without waiting on final brand assets or secrets.

- Booking wizard progress survives refresh (same step + form data)
- English / isiXhosa / Afrikaans language selection
- Corridor stops + near-home address fields (drop-offs close to homes)
- EFT / WhatsApp payment instructions (Yoco reserved for later)
- Find booking by reference; terms page
- Brand, logo, bank, contact, and env placeholders ready to fill at the end
- Demo mode persists bookings so the full flow works before Supabase

## Phase 2 — Connect & go live (ops)

- Create Supabase project → run `supabase/schema.sql` (+ emails)
- Create Vercel project → set `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
- Promote admin user; replace placeholder contact + bank details
- Deploy email edge function (Resend) for booking confirmations
- Smoke-test Friday/Sunday capacity locking with a real booking

## Phase 3 — Payments & trust

- Integrate **Yoco** checkout (replace EFT as primary)
- Auto-confirm seats on successful payment webhook
- Clear cancellation / refund policy copy
- WhatsApp deep-link with booking reference prefilled

## Phase 4 — Compete & scale ops

- Driver/day-of-trip tools (manifest WhatsApp share, departure checklist)
- Seat hold timer while paying
- SMS / WhatsApp reminders day-before
- SEO, PWA install, offline-friendly confirmation cache
- Optional return-trip discount / multi-passenger promo codes

## Fill-in checklist (you, at the end)

Edit [`src/lib/constants.ts`](src/lib/constants.ts):

- Business name, logo URL, phone, WhatsApp, email
- Bank name, account name, account number, branch code
- Optional custom domain on Vercel

Environment (Vercel + local `.env`):

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```
