import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Shield,
  Clock,
  Armchair,
  Wallet,
  Briefcase,
  Home,
  ChevronDown,
  Check,
  ArrowDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useLanguage } from '@/context/LanguageContext'
import {
  PRICE_PER_PERSON,
  SCHEDULE,
  TAGLINE,
  BUSINESS_NAME,
  HERO_IMAGE,
  TESTIMONIALS,
} from '@/lib/constants'
import { faqForLocale } from '@/i18n/faq'
import { trackEvent } from '@/lib/analytics'
import { formatCurrency } from '@/lib/utils'
import { useEffect, useState } from 'react'
import type { TranslationKey } from '@/i18n/translations'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5 },
}

export function HomePage() {
  useEffect(() => {
    trackEvent('home_view')
  }, [])

  return (
    <>
      <Hero />
      <WhyUs />
      <HowItWorks />
      <SocialProof />
      <PricingSection />
      <ScheduleSection />
      <FaqSection />
      <CtaBand />
      <MobileBookBar />
    </>
  )
}

function Hero() {
  const { t } = useLanguage()
  return (
    <section className="relative min-h-[min(92dvh,880px)] flex items-end overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(180deg, rgb(12 18 16 / 0.4) 0%, rgb(12 18 16 / 0.55) 40%, rgb(12 18 16 / 0.92) 100%), url(${HERO_IMAGE})`,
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
            {BUSINESS_NAME}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] text-balance">
            {t('hero.title')}
          </h1>
          <p className="mt-5 text-lg text-white/80 max-w-xl leading-relaxed">
            {t('hero.subtitle')}
          </p>
          <p className="mt-3 text-sm text-white/55">{TAGLINE}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="gold" className="min-h-12">
              <Link to="/book" onClick={() => trackEvent('book_cta', { from: 'hero' })}>
                {t('hero.ctaBook')}
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="min-h-12 bg-white/10 text-white border-white/25 hover:bg-white/20 backdrop-blur-sm"
            >
              <a href="#schedule">{t('hero.ctaSchedule')}</a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="min-h-12 text-white/90 hover:text-white hover:bg-white/10"
            >
              <Link to="/route">Near-home route</Link>
            </Button>
          </div>

          <div className="mt-10 inline-flex items-baseline gap-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-5 py-3">
            <span className="font-display text-3xl font-bold text-gold-300">
              {formatCurrency(PRICE_PER_PERSON)}
            </span>
            <span className="text-sm text-white/70">{t('hero.perPerson')}</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function WhyUs() {
  const { t } = useLanguage()
  const reasons: { icon: typeof Shield; title: TranslationKey; desc: TranslationKey }[] = [
    { icon: Shield, title: 'why.safe', desc: 'why.safeDesc' },
    { icon: Clock, title: 'why.reliable', desc: 'why.reliableDesc' },
    { icon: Armchair, title: 'why.comfort', desc: 'why.comfortDesc' },
    { icon: Wallet, title: 'why.price', desc: 'why.priceDesc' },
    { icon: Briefcase, title: 'why.luggage', desc: 'why.luggageDesc' },
    { icon: Home, title: 'why.homes', desc: 'why.homesDesc' },
  ]

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="max-w-xl mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-ink">{t('why.title')}</h2>
          <p className="mt-3 text-ink-muted">{t('why.subtitle')}</p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r, i) => (
            <motion.div
              key={r.title}
              {...fadeUp}
              transition={{ duration: 0.45, delay: i * 0.05 }}
            >
              <div className="h-full rounded-2xl border border-border bg-white/80 p-6 hover:shadow-elevated transition-shadow duration-300 group">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 group-hover:bg-brand-700 group-hover:text-white transition-colors">
                  <r.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display font-semibold text-lg">{t(r.title)}</h3>
                <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">{t(r.desc)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const { t } = useLanguage()
  const steps: { n: string; title: TranslationKey; desc: TranslationKey }[] = [
    { n: '1', title: 'how.1', desc: 'how.1d' },
    { n: '2', title: 'how.2', desc: 'how.2d' },
    { n: '3', title: 'how.3', desc: 'how.3d' },
    { n: '4', title: 'how.4', desc: 'how.4d' },
  ]

  return (
    <section className="py-20 sm:py-24 bg-white border-y border-border">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold">{t('how.title')}</h2>
          <p className="mt-3 text-ink-muted">{t('how.subtitle')}</p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div key={s.n} {...fadeUp} transition={{ delay: i * 0.08 }} className="relative text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-brand text-white font-display text-xl font-bold shadow-soft">
                {s.n}
              </div>
              <h3 className="font-display font-semibold text-lg">{t(s.title)}</h3>
              <p className="mt-1.5 text-sm text-ink-muted">{t(s.desc)}</p>
              {i < steps.length - 1 && (
                <ArrowDown className="hidden lg:block absolute -right-3 top-6 h-5 w-5 text-gold-400 -rotate-90" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  const { t } = useLanguage()
  const includes = ['pricing.seat', 'pricing.bag', 'pricing.nearHome'] as const

  return (
    <section id="pricing" className="py-20 sm:py-24 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="max-w-lg mx-auto">
          <Card className="overflow-hidden border-0 shadow-elevated ring-1 ring-brand-200/60">
            <div className="gradient-brand px-8 py-10 text-center text-white">
              <p className="text-sm font-medium text-gold-200 uppercase tracking-widest">
                {t('pricing.simple')}
              </p>
              <p className="mt-3 font-display text-6xl sm:text-7xl font-bold tracking-tight">
                {formatCurrency(PRICE_PER_PERSON)}
              </p>
              <p className="mt-2 text-lg text-white/80">{t('pricing.perPassenger')}</p>
            </div>
            <CardContent className="p-8 space-y-4">
              <p className="font-display font-semibold text-ink">{t('pricing.includes')}</p>
              <ul className="space-y-3">
                {includes.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-ink-muted">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {t(item)}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-ink-muted pt-2">{t('pricing.extraLuggage')}</p>
              <Button asChild className="w-full" size="lg">
                <Link to="/book">
                  {t('pricing.bookNow')} — {formatCurrency(PRICE_PER_PERSON)}
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}

function ScheduleSection() {
  const { t } = useLanguage()
  return (
    <section id="schedule" className="py-20 sm:py-24 bg-earth-100/50 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold">{t('schedule.title')}</h2>
          <p className="mt-3 text-ink-muted">{t('schedule.subtitle')}</p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {[SCHEDULE.friday, SCHEDULE.sunday].map((s, i) => (
            <motion.div key={s.direction} {...fadeUp} transition={{ delay: i * 0.1 }}>
              <div className="h-full rounded-2xl border border-border bg-white p-8 hover:shadow-elevated transition-shadow">
                <div className="flex items-center justify-between mb-6">
                  <span className="rounded-full bg-gold-100 text-gold-800 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                    {i === 0 ? t('schedule.friday') : t('schedule.sunday')}
                  </span>
                  <span className="text-sm font-medium text-brand-700">
                    {formatCurrency(PRICE_PER_PERSON)} {t('schedule.seat')}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold">{s.label}</h3>
                <div className="mt-6 space-y-4 text-sm">
                  <div className="flex justify-between border-b border-border pb-3 gap-3">
                    <span className="text-ink-muted">{t('schedule.departure')}</span>
                    <span className="font-semibold text-right">
                      {s.departureCity} · {s.departureTime}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-muted">{t('schedule.arrival')}</span>
                    <span className="font-semibold text-right">
                      {s.arrivalCity}
                      <br />
                      <span className="text-xs font-normal text-ink-muted">{s.arrivalNote}</span>
                    </span>
                  </div>
                </div>
                <Button asChild className="w-full mt-8" variant="outline">
                  <Link to="/book">{t('schedule.select')}</Link>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function SocialProof() {
  return (
    <section className="py-16 sm:py-20 border-y border-border bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="mb-10 max-w-xl">
          <h2 className="text-3xl sm:text-4xl font-bold">Trusted on the corridor</h2>
          <p className="mt-3 text-ink-muted">
            Real travellers booking the Friday / Sunday Coaster — with permission to share.
          </p>
        </motion.div>
        <div className="grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((item, i) => (
            <motion.blockquote
              key={item.name}
              {...fadeUp}
              transition={{ delay: i * 0.06 }}
              className="rounded-2xl border border-border bg-earth-50/60 p-6"
            >
              <p className="text-sm leading-relaxed text-ink">“{item.quote}”</p>
              <footer className="mt-4 text-xs font-semibold text-brand-800">
                {item.name} · {item.route}
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  const { t, locale } = useLanguage()
  const [open, setOpen] = useState<number | null>(0)
  const items = faqForLocale(locale)

  return (
    <section id="faq" className="py-20 sm:py-24 scroll-mt-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold">{t('faq.title')}</h2>
          <p className="mt-3 text-ink-muted">{t('faq.subtitle')}</p>
        </motion.div>

        <div className="space-y-3">
          {items.map((item, i) => {
            const isOpen = open === i
            return (
              <motion.div key={item.q} {...fadeUp} transition={{ delay: i * 0.04 }}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full text-left rounded-2xl border border-border bg-white px-5 py-4 shadow-soft hover:shadow-elevated transition-shadow touch-manipulation min-h-14"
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
  const { t } = useLanguage()
  return (
    <section className="py-16 pb-28 md:pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl gradient-brand px-8 py-12 sm:px-12 text-center text-white shadow-elevated relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgb(212_140_40/0.25),transparent_45%)]" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('cta.title')}</h2>
            <p className="mt-3 text-white/75 max-w-md mx-auto">{t('cta.subtitle')}</p>
            <Button asChild size="lg" variant="gold" className="mt-8">
              <Link to="/book">
                {t('hero.ctaBook')} — {formatCurrency(PRICE_PER_PERSON)}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

function MobileBookBar() {
  const { t } = useLanguage()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 md:hidden pointer-events-none pb-[env(safe-area-inset-bottom)]">
      <div className="mx-3 mb-3 pointer-events-auto rounded-2xl border border-border bg-white/95 backdrop-blur-md shadow-elevated p-3 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-display font-semibold text-sm truncate">{BUSINESS_NAME}</p>
          <p className="text-xs text-ink-muted">
            {formatCurrency(PRICE_PER_PERSON)} {t('hero.perPerson')}
          </p>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <Link to="/book">{t('nav.book')}</Link>
        </Button>
      </div>
    </div>
  )
}
