import { Link, NavLink } from 'react-router-dom'
import { Menu, X, Phone } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { BUSINESS_NAME, CONTACT } from '@/lib/constants'
import { cn } from '@/lib/utils'

const links = [
  { to: '/', label: 'Home' },
  { to: '/#schedule', label: 'Schedule' },
  { to: '/#pricing', label: 'Pricing' },
  { to: '/#faq', label: 'FAQ' },
  { to: '/book', label: 'Book' },
]

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand text-white font-display font-bold text-sm shadow-soft">
            RSA
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink group-hover:text-brand-800 transition-colors">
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
          <a
            href={`tel:${CONTACT.phone}`}
            className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-brand-700"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden lg:inline">{CONTACT.phone}</span>
          </a>
          <Button asChild size="sm">
            <Link to="/book">Book Your Seat</Link>
          </Button>
        </div>

        <button
          type="button"
          className="md:hidden p-2 rounded-lg hover:bg-earth-100"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-white px-4 py-4 space-y-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-earth-50"
            >
              {l.label}
            </Link>
          ))}
          <Button asChild className="w-full mt-2">
            <Link to="/book" onClick={() => setOpen(false)}>
              Book Your Seat
            </Link>
          </Button>
        </div>
      )}
    </header>
  )
}
