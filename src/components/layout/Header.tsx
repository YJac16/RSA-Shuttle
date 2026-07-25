import { Link, NavLink } from 'react-router-dom'
import { Menu, X, Phone } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/BrandLogo'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { useLanguage } from '@/context/LanguageContext'
import { CONTACT } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function Header() {
  const [open, setOpen] = useState(false)
  const { t } = useLanguage()

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/route', label: 'Route' },
    { to: '/#schedule', label: t('nav.schedule') },
    { to: '/#pricing', label: t('nav.pricing') },
    { to: '/#faq', label: t('nav.faq') },
    { to: '/book', label: t('nav.book') },
    { to: '/lookup', label: t('nav.findBooking') },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-white/85 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 gap-3">
        <Link to="/" className="group shrink-0" onClick={() => setOpen(false)}>
          <BrandLogo className="group-hover:opacity-90 transition-opacity" />
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  'px-2.5 py-2 text-sm font-medium rounded-lg transition-colors',
                  isActive && (l.to === '/book' || l.to === '/lookup')
                    ? 'text-brand-800'
                    : 'text-ink-muted hover:text-ink hover:bg-earth-50',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2 lg:gap-3">
          <LanguageSwitcher compact />
          <a
            href={`tel:${CONTACT.phone}`}
            className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-brand-700"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden xl:inline">{CONTACT.phone}</span>
          </a>
          <Button asChild size="sm">
            <Link to="/book">{t('nav.bookSeat')}</Link>
          </Button>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <LanguageSwitcher compact />
          <button
            type="button"
            className="p-2 rounded-lg hover:bg-earth-100 touch-manipulation"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-white px-4 py-4 space-y-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 text-sm font-medium text-ink hover:bg-earth-50 touch-manipulation"
            >
              {l.label}
            </Link>
          ))}
          <Button asChild className="w-full mt-2">
            <Link to="/book" onClick={() => setOpen(false)}>
              {t('nav.bookSeat')}
            </Link>
          </Button>
        </div>
      )}
    </header>
  )
}
