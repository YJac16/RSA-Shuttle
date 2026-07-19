import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield,
  Clock,
  Armchair,
  Wallet,
  Briefcase,
  Bus,
  ChevronDown,
  Check,
  ArrowDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FAQ_ITEMS, PRICE_PER_PERSON, SCHEDULE, TAGLINE } from '@/lib/constants'
import { formatCurrency } from '@/lib/utils'
import { useState } from 'react'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5 },
}

const reasons = [
  { icon: Shield, title: 'Safe Drivers', desc: 'Experienced long-distance drivers you can trust.' },
  { icon: Clock, title: 'Reliable Schedule', desc: 'Every Friday and Sunday — dependable departures.' },
  { icon: Armchair, title: 'Comfortable Seating', desc: '22-seater Toyota Coaster built for the journey.' },
  { icon: Wallet, title: 'Affordable Pricing', desc: 'Transparent fare. No hidden surprises.' },
  { icon: Briefcase, title: 'Luggage Included', desc: 'One standard bag included with every seat.' },
  { icon: Bus, title: 'Toyota Coaster', desc: 'A proven, comfortable coach for the N2 corridor.' },
]

export function HomePage() {
  return (
    <>
      <Hero />
      <WhyUs />
      <HowItWorks />
      <PricingSection />
      <ScheduleSection />
      <FaqSection />
      <CtaBand />
    </>
  )
}

function Hero() {
  return (
    <section className="relative min-h-[min(92dvh,880px)] flex items-end overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            'linear-gradient(180deg, rgb(12 18 16 / 0.35) 0%, rgb(12 18 16 / 0.55) 40%, rgb(12 18 16 / 0.92) 100%), url(https://images.unsplash.com/photo-1544620341-11cdd01f1bba?auto=format&fit=crop&w=2000&q=80)',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(212_140_40/0.18),transparent_50%)]" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 pb-16 pt-28 sm:pb-20 sm:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl"
        >
          <p className="mb-4 font-display text-sm font-semibold tracking-[0.2em] uppercase text-gold-300">
            RSA Shuttle
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] text-balance">
            Travel Between Cape Town & Eastern Cape
          </h1>
          <p className="mt-5 text-lg text-white/80 max-w-xl leading-relaxed">
            Safe, comfortable, affordable long-distance transport every Friday and Sunday.
          </p>
          <p className="mt-3 text-sm text-white/55">{TAGLINE}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="gold">
              <Link to="/book">Book Your Seat</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="bg-white/10 text-white border-white/25 hover:bg-white/20 backdrop-blur-sm"
            >
              <a href="#schedule">View Schedule</a>
            </Button>
          </div>

          <div className="mt-10 inline-flex items-baseline gap-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-5 py-3">
            <span className="font-display text-3xl font-bold text-gold-300">
              {formatCurrency(PRICE_PER_PERSON)}
            </span>
            <span className="text-sm text-white/70">per person</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function WhyUs() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="max-w-xl mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-ink">Why Travel With Us</h2>
          <p className="mt-3 text-ink-muted">
            Premium long-distance shuttle service focused on one route — done properly.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r, i) => (
            <motion.div
              key={r.title}
              {...fadeUp}
              transition={{ duration: 0.45, delay: i * 0.05 }}
            >
              <Card className="h-full hover:shadow-elevated transition-shadow duration-300 group">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 group-hover:bg-brand-700 group-hover:text-white transition-colors">
                    <r.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-semibold text-lg">{r.title}</h3>
                  <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">{r.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { n: '1', title: 'Choose Direction', desc: 'Friday CT→EC or Sunday EC→CT' },
    { n: '2', title: 'Choose Date', desc: 'Pick an available Friday or Sunday' },
    { n: '3', title: 'Book Seats', desc: 'Add passengers and confirm details' },
    { n: '4', title: 'Travel', desc: 'Board your Toyota Coaster and go' },
  ]

  return (
    <section className="py-20 sm:py-24 bg-white border-y border-border">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold">How It Works</h2>
          <p className="mt-3 text-ink-muted">Book your seat in under three minutes.</p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div key={s.n} {...fadeUp} transition={{ delay: i * 0.08 }} className="relative text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-brand text-white font-display text-xl font-bold shadow-soft">
                {s.n}
              </div>
              <h3 className="font-display font-semibold text-lg">{s.title}</h3>
              <p className="mt-1.5 text-sm text-ink-muted">{s.desc}</p>
              {i < steps.length - 1 && (
                <ArrowDown className="hidden lg:block absolute -right-3 top-6 h-5 w-5 text-gold-400 rotate-[-90deg]" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  return (
    <section id="pricing" className="py-20 sm:py-24 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="max-w-lg mx-auto">
          <Card className="overflow-hidden border-0 shadow-elevated ring-1 ring-brand-200/60">
            <div className="gradient-brand px-8 py-10 text-center text-white">
              <p className="text-sm font-medium text-gold-200 uppercase tracking-widest">
                Simple Fare
              </p>
              <p className="mt-3 font-display text-6xl sm:text-7xl font-bold tracking-tight">
                {formatCurrency(PRICE_PER_PERSON)}
              </p>
              <p className="mt-2 text-lg text-white/80">Per Passenger</p>
            </div>
            <CardContent className="p-8 space-y-4">
              <p className="font-display font-semibold text-ink">Includes</p>
              <ul className="space-y-3">
                {['1 Passenger Seat', '1 Standard Bag'].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-ink-muted">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-ink-muted pt-2">
                Extra luggage is currently unavailable.
              </p>
              <Button asChild className="w-full" size="lg">
                <Link to="/book">Book Now — {formatCurrency(PRICE_PER_PERSON)}</Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}

function ScheduleSection() {
  return (
    <section id="schedule" className="py-20 sm:py-24 bg-earth-100/50 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold">Schedule</h2>
          <p className="mt-3 text-ink-muted">One vehicle. Two directions. Every weekend.</p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {[SCHEDULE.friday, SCHEDULE.sunday].map((s, i) => (
            <motion.div key={s.direction} {...fadeUp} transition={{ delay: i * 0.1 }}>
              <Card className="h-full hover:shadow-elevated transition-shadow">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <span className="rounded-full bg-gold-100 text-gold-800 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                      {i === 0 ? 'Friday' : 'Sunday'}
                    </span>
                    <span className="text-sm font-medium text-brand-700">
                      {formatCurrency(PRICE_PER_PERSON)} / seat
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold">{s.label}</h3>
                  <div className="mt-6 space-y-4 text-sm">
                    <div className="flex justify-between border-b border-border pb-3">
                      <span className="text-ink-muted">Departure</span>
                      <span className="font-semibold">
                        {s.departureCity} · {s.departureTime}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Arrival</span>
                      <span className="font-semibold text-right">
                        {s.arrivalCity}
                        <br />
                        <span className="text-xs font-normal text-ink-muted">{s.arrivalNote}</span>
                      </span>
                    </div>
                  </div>
                  <Button asChild className="w-full mt-8" variant="outline">
                    <Link to="/book">Select This Trip</Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="py-20 sm:py-24 scroll-mt-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold">FAQ</h2>
          <p className="mt-3 text-ink-muted">Answers to common questions.</p>
        </motion.div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i
            return (
              <motion.div key={item.q} {...fadeUp} transition={{ delay: i * 0.04 }}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full text-left rounded-2xl border border-border bg-white px-5 py-4 shadow-soft hover:shadow-elevated transition-shadow"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-display font-semibold">{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-ink-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </div>
                  {isOpen && (
                    <p className="mt-3 text-sm text-ink-muted leading-relaxed pr-8">{item.a}</p>
                  )}
                </button>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function CtaBand() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl gradient-brand px-8 py-12 sm:px-12 text-center text-white shadow-elevated relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgb(212_140_40/0.25),transparent_45%)]" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">Ready for the road?</h2>
            <p className="mt-3 text-white/75 max-w-md mx-auto">
              Secure your seat on our Toyota Coaster — Cape Town ⇄ Eastern Cape.
            </p>
            <Button asChild size="lg" variant="gold" className="mt-8">
              <Link to="/book">Book Your Seat — {formatCurrency(PRICE_PER_PERSON)}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
