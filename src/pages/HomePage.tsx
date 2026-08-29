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
import { FAQ_ITEMS, PRICE_PER_PERSON, SCHEDULE } from '@/lib/constants'
import { formatCurrency } from '@/lib/utils'
import { useState } from 'react'
import { useTranslation } from '@/i18n'

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5 },
}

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
      <MobileBookBar />
    </>
  )
}

function MobileBookBar() {
  const { t } = useTranslation()
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 md:hidden pointer-events-none safe-x">
      <div className="pointer-events-auto border-t border-border/80 bg-white/95 backdrop-blur-md px-4 pt-3 pb-safe shadow-elevated">
        <Button asChild size="lg" className="w-full min-h-12">
          <Link to="/book">{t('nav.bookSeat')}</Link>
        </Button>
      </div>
    </div>
  )
}

function Hero() {
  const { t, locale } = useTranslation()
  const [heroFailed, setHeroFailed] = useState(false)

  return (
    <section className="relative min-h-[min(78dvh,720px)] sm:min-h-[min(92dvh,880px)] flex items-end overflow-hidden">
      <div className="absolute inset-0 hero-fallback" aria-hidden />
      {!heroFailed && (
        <img
          src="/hero.jpg"
          alt="Sir Lowry's Pass on the N2 between Cape Town and the Eastern Cape"
          width={1920}
          height={1268}
          className="absolute inset-0 h-full w-full object-cover object-[center_40%]"
          onError={() => setHeroFailed(true)}
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgb(12 18 16 / 0.28) 0%, rgb(12 18 16 / 0.45) 40%, rgb(12 18 16 / 0.88) 100%)',
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(212_140_40/0.18),transparent_50%)]" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 pb-24 pt-24 sm:pb-20 sm:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl"
        >
          <p className="mb-3 sm:mb-4 font-display text-sm font-semibold tracking-[0.2em] uppercase text-gold-300">
            RSA Shuttle
          </p>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] text-balance">
            {t('home.heroTitle')}
          </h1>
          <p className="mt-4 sm:mt-5 text-base sm:text-lg text-white/80 max-w-xl leading-relaxed">
            {t('home.heroSubtitle')}
          </p>
          <p className="mt-3 text-sm text-white/55 hidden sm:block">{t('common.tagline')}</p>

          <div className="mt-6 sm:mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="gold" className="min-h-12 px-6">
              <Link to="/book">{t('nav.bookSeat')}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="hidden sm:inline-flex bg-white/10 text-white border-white/25 hover:bg-white/20 backdrop-blur-sm"
            >
              <a href="#schedule">{t('home.viewSchedule')}</a>
            </Button>
          </div>

          <div className="mt-8 sm:mt-10 hidden sm:inline-flex items-baseline gap-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-5 py-3">
            <span className="font-display text-3xl font-bold text-gold-300">
              {formatCurrency(PRICE_PER_PERSON, locale)}
            </span>
            <span className="text-sm text-white/70">{t('common.perPerson')}</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function WhyUs() {
  const { t } = useTranslation()
  const reasons = [
    { icon: Shield, title: t('home.reasonSafe'), desc: t('home.reasonSafeDesc') },
    { icon: Clock, title: t('home.reasonSchedule'), desc: t('home.reasonScheduleDesc') },
    { icon: Armchair, title: t('home.reasonComfort'), desc: t('home.reasonComfortDesc') },
    { icon: Wallet, title: t('home.reasonPrice'), desc: t('home.reasonPriceDesc') },
    { icon: Briefcase, title: t('home.reasonLuggage'), desc: t('home.reasonLuggageDesc') },
    { icon: Bus, title: t('home.reasonVehicle'), desc: t('home.reasonVehicleDesc') },
  ]

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="max-w-xl mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-ink">{t('home.whyTitle')}</h2>
          <p className="mt-3 text-ink-muted">{t('home.whySubtitle')}</p>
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
  const { t } = useTranslation()
  const steps = [
    { n: '1', title: t('home.how1Title'), desc: t('home.how1Desc') },
    { n: '2', title: t('home.how2Title'), desc: t('home.how2Desc') },
    { n: '3', title: t('home.how3Title'), desc: t('home.how3Desc') },
    { n: '4', title: t('home.how4Title'), desc: t('home.how4Desc') },
  ]

  return (
    <section className="py-20 sm:py-24 bg-white border-y border-border">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold">{t('home.howTitle')}</h2>
          <p className="mt-3 text-ink-muted">{t('home.howSubtitle')}</p>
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
  const { t, locale } = useTranslation()
  return (
    <section id="pricing" className="py-20 sm:py-24 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="max-w-lg mx-auto">
          <Card className="overflow-hidden border-0 shadow-elevated ring-1 ring-brand-200/60">
            <div className="gradient-brand px-8 py-10 text-center text-white">
              <p className="text-sm font-medium text-gold-200 uppercase tracking-widest">
                {t('home.simpleFare')}
              </p>
              <p className="mt-3 font-display text-6xl sm:text-7xl font-bold tracking-tight">
                {formatCurrency(PRICE_PER_PERSON, locale)}
              </p>
              <p className="mt-2 text-lg text-white/80">{t('home.perPassenger')}</p>
            </div>
            <CardContent className="p-8 space-y-4">
              <p className="font-display font-semibold text-ink">{t('home.includes')}</p>
              <ul className="space-y-3">
                {[t('home.includeSeat'), t('home.includeBag')].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-ink-muted">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-ink-muted pt-2">{t('home.extraLuggageNote')}</p>
              <Button asChild className="w-full min-h-12" size="lg">
                <Link to="/book">
                  {t('home.bookNowPrice', { price: formatCurrency(PRICE_PER_PERSON, locale) })}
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
  const { t, locale } = useTranslation()
  const days = [
    { schedule: SCHEDULE.friday, day: t('common.friday') },
    { schedule: SCHEDULE.sunday, day: t('common.sunday') },
  ]

  return (
    <section id="schedule" className="py-20 sm:py-24 bg-earth-100/50 scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold">{t('home.scheduleTitle')}</h2>
          <p className="mt-3 text-ink-muted">{t('home.scheduleSubtitle')}</p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {days.map((s, i) => (
            <motion.div key={s.schedule.direction} {...fadeUp} transition={{ delay: i * 0.1 }}>
              <Card className="h-full hover:shadow-elevated transition-shadow">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <span className="rounded-full bg-gold-100 text-gold-800 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                      {s.day}
                    </span>
                    <span className="text-sm font-medium text-brand-700">
                      {formatCurrency(PRICE_PER_PERSON, locale)} / {t('common.seat')}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold">
                    {t(`direction.${s.schedule.direction}`)}
                  </h3>
                  <div className="mt-6 space-y-4 text-sm">
                    <div className="flex justify-between border-b border-border pb-3 gap-3">
                      <span className="text-ink-muted">{t('common.departure')}</span>
                      <span className="font-semibold text-right">
                        {t(`city.${s.schedule.departureCity === 'Cape Town' ? 'capeTown' : 'easternCape'}`)} ·{' '}
                        {s.schedule.departureTime}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-ink-muted">{t('common.arrival')}</span>
                      <span className="font-semibold text-right">
                        {t(`city.${s.schedule.arrivalCity === 'Cape Town' ? 'capeTown' : 'easternCape'}`)}
                        <br />
                        <span className="text-xs font-normal text-ink-muted">
                          {t('common.arrivalNote')}
                        </span>
                      </span>
                    </div>
                  </div>
                  <Button asChild className="w-full mt-8 min-h-11" variant="outline">
                    <Link to="/book">{t('home.selectTrip')}</Link>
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
  const { t } = useTranslation()
  const [open, setOpen] = useState<number | null>(0)
  const items = FAQ_ITEMS.map((_, i) => ({
    q: t(`faq.q${i + 1}`),
    a: t(`faq.a${i + 1}`),
  }))

  return (
    <section id="faq" className="py-20 sm:py-24 scroll-mt-20 pb-28 md:pb-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold">{t('home.faqTitle')}</h2>
          <p className="mt-3 text-ink-muted">{t('home.faqSubtitle')}</p>
        </motion.div>

        <div className="space-y-3">
          {items.map((item, i) => {
            const isOpen = open === i
            return (
              <motion.div key={item.q} {...fadeUp} transition={{ delay: i * 0.04 }}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full text-left rounded-2xl border border-border bg-white px-5 py-4 shadow-soft hover:shadow-elevated transition-shadow min-h-14"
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
  const { t, locale } = useTranslation()
  return (
    <section className="py-16 pb-28 md:pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl gradient-brand px-8 py-12 sm:px-12 text-center text-white shadow-elevated relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgb(212_140_40/0.25),transparent_45%)]" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{t('home.ctaTitle')}</h2>
            <p className="mt-3 text-white/75 max-w-md mx-auto">{t('home.ctaSubtitle')}</p>
            <Button asChild size="lg" variant="gold" className="mt-8 min-h-12">
              <Link to="/book">
                {t('home.bookNowPrice', { price: formatCurrency(PRICE_PER_PERSON, locale) })}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
