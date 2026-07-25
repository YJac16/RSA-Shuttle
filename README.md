# RSA Shuttle

Premium booking platform for a single **Toyota Coaster (22-seater)** between **Cape Town** and the **Eastern Cape**, with corridor pickups and near-home drop-offs.

**Stack:** React · Vite · TypeScript · Tailwind · Supabase · Vercel

See **[ROADMAP.md](ROADMAP.md)** for go-live phases.

## Highlights

- Mobile-first booking with **progress saved on refresh**
- English / isiXhosa / Afrikaans (+ translated FAQ)
- Near-home corridor stops + `/route` story page
- **3-hour seat hold** on unpaid bookings; admin **Mark paid** + POP
- Secure booking lookup (reference + phone last-4)
- Return-trip booking · waiting list when full
- EFT/WhatsApp now · **Yoco-ready** webhook stub for later
- Driver manifest: stop order, WhatsApp share, no-show, checklist
- PWA + SEO (sitemap, JSON-LD, og image)
- Demo mode without Supabase (local persistence)

## Quick start

```bash
npm install
npm run dev
npm test
npm run build
```

### Demo admin

- `/admin/login` · `admin@rsashuttle.co.za` / `admin123`

## Supabase

1. Run `supabase/schema.sql`
2. Run `supabase/emails.sql`
3. Run **`supabase/elevate.sql`** (holds, secure lookup, waitlist, mark-paid)
4. Set env vars; promote admin in `profiles`
5. Deploy `process-email-queue` (Resend secrets) and optionally `yoco-webhook`

## Fill before real customers

[`src/lib/constants.ts`](src/lib/constants.ts) — name, logo, hero photo, phone, WhatsApp, email, bank.  
Vercel env — `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
