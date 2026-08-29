import { Link, NavLink } from 'react-router-dom'
import { Menu, X, Phone } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { BUSINESS_NAME, CONTACT, hasPublicPhone, telHref } from '@/lib/constants'
import { useTranslation } from '@/i18n'
import { cn } from '@/lib/utils'

export function Header() {
  const [open, setOpen] = useState(false)
  const { t } = useTranslation()

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/#schedule', label: t('nav.schedule') },
    { to: '/#pricing', label: t('nav.pricing') },
    { to: '/#faq', label: t('nav.faq') },
    { to: '/book', label: t('nav.book') },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-white/85 backdrop-blur-md safe-top">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 safe-x">
        <Link to="/" className="flex items-center gap-2.5 group min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl gradient-brand text-white font-display font-bold text-sm shadow-soft">
            RSA
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink group-hover:text-brand-800 transition-colors truncate">
            {BUSINESS_NAME}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  isActive && l.to === '/book'
                    ? 'text-brand-800'
                    : 'text-ink-muted hover:text-ink hover:bg-earth-50',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitcher />
          {hasPublicPhone && (
            <a
              href={telHref(CONTACT.phone)}
              className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-brand-700"
            >
              <Phone className="h-4 w-4" />
              <span className="hidden lg:inline">{CONTACT.phone}</span>
            </a>
          )}
          <Button asChild size="sm">
            <Link to="/book">{t('nav.bookSeat')}</Link>
          </Button>
        </div>

        <div className="flex md:hidden items-center gap-1">
          <LanguageSwitcher compact />
          <button
            type="button"
            className="p-2.5 rounded-lg hover:bg-earth-100 min-h-11 min-w-11 inline-flex items-center justify-center"
            onClick={() => setOpen((v) => !v)}
            aria-label={t('nav.toggleMenu')}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-white px-4 py-4 space-y-1 pb-safe">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 text-sm font-medium text-ink hover:bg-earth-50 min-h-11"
            >
              {l.label}
            </Link>
          ))}
          <Button asChild className="w-full mt-2 min-h-12">
            <Link to="/book" onClick={() => setOpen(false)}>
              {t('nav.bookSeat')}
            </Link>
          </Button>
        </div>
      )}
    </header>
  )
}
