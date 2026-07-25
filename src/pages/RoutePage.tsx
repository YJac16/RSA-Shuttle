import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, MapPin, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/context/LanguageContext'
import { CORRIDOR_STOPS, BUSINESS_NAME } from '@/lib/constants'
import { CORRIDOR_ORDER } from '@/lib/corridor'

export function RoutePage() {
  const { t } = useLanguage()

  return (
    <div className="pb-20">
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-brand-950 via-brand-900 to-ink text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(212_140_40/0.2),transparent_50%)]" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-300">
              {BUSINESS_NAME}
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold max-w-2xl text-balance">
              Near-home drop-offs along the corridor
            </h1>
            <p className="mt-5 text-lg text-white/75 max-w-xl leading-relaxed">
              We run one Toyota Coaster between Cape Town and the Eastern Cape. Along the way we
              pick up and drop off as close to home as safely practical — not a promise of every
              driveway, but a real effort to get you near your suburb.
            </p>
            <Button asChild size="lg" variant="gold" className="mt-8">
              <Link to="/book">{t('nav.bookSeat')}</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid gap-10 lg:grid-cols-3">
        {[
          {
            icon: Home,
            title: 'Close to home',
            body: 'Select your corridor town and enter suburb / street details. We cluster stops so the journey stays efficient.',
          },
          {
            icon: MapPin,
            title: 'Ordered along the route',
            body: 'Drivers follow a west→east (Friday) or east→west (Sunday) sequence so you are not looping the same road twice.',
          },
          {
            icon: Shield,
            title: 'Safety first',
            body: 'Late-night isolated stops or unsafe pull-offs may be adjusted to the nearest practical hub. We will message you if that happens.',
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-border bg-white p-6">
            <item.icon className="h-6 w-6 text-brand-700 mb-3" />
            <h2 className="font-display text-xl font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="bg-earth-100/50 border-y border-border py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold">Corridor towns</h2>
          <p className="mt-2 text-ink-muted max-w-2xl">
            Typical hubs we serve. Your exact stop may be a nearby street or landmark you specify
            when booking.
          </p>
          <ol className="mt-8 columns-1 sm:columns-2 lg:columns-3 gap-6 text-sm space-y-2">
            {CORRIDOR_ORDER.filter((s) => !/near my home/i.test(s)).map((stop, i) => (
              <li key={stop} className="break-inside-avoid flex gap-2">
                <span className="text-ink-muted tabular-nums w-6 shrink-0">{i + 1}.</span>
                <span className="font-medium">{stop}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="font-display text-xl font-semibold">Friday — Cape Town → Eastern Cape</h3>
          <ul className="mt-4 space-y-1.5 text-sm text-ink-muted">
            {CORRIDOR_STOPS.ct_to_ec.pickup.slice(0, 6).map((s) => (
              <li key={s}>· {s}</li>
            ))}
            <li>· … toward EC drop-offs near home</li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-xl font-semibold">Sunday — Eastern Cape → Cape Town</h3>
          <ul className="mt-4 space-y-1.5 text-sm text-ink-muted">
            {CORRIDOR_STOPS.ec_to_ct.pickup.slice(0, 6).map((s) => (
              <li key={s}>· {s}</li>
            ))}
            <li>· … toward CT drop-offs near home</li>
          </ul>
        </div>
      </section>
    </div>
  )
}
