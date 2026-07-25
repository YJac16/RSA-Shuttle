import { Link } from 'react-router-dom'
import { Mail, MessageCircle, Phone } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { useLanguage } from '@/context/LanguageContext'
import { CONTACT, TAGLINE } from '@/lib/constants'

export function Footer() {
  const year = new Date().getFullYear()
  const { t } = useLanguage()

  return (
    <footer className="border-t border-border bg-ink text-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="mb-4">
              <BrandLogo invert />
            </div>
            <p className="text-sm text-white/70 leading-relaxed max-w-xs">{TAGLINE}</p>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-gold-300">{t('footer.quick')}</h4>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link to="/book" className="hover:text-white transition-colors">
                  {t('nav.bookSeat')}
                </Link>
              </li>
              <li>
                <Link to="/lookup" className="hover:text-white transition-colors">
                  {t('footer.find')}
                </Link>
              </li>
              <li>
                <Link to="/route" className="hover:text-white transition-colors">
                  Near-home route
                </Link>
              </li>
              <li>
                <a href="/#schedule" className="hover:text-white transition-colors">
                  {t('nav.schedule')}
                </a>
              </li>
              <li>
                <a href="/#pricing" className="hover:text-white transition-colors">
                  {t('nav.pricing')}
                </a>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  {t('footer.terms')}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-gold-300">{t('footer.contact')}</h4>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <a
                  href={`tel:${CONTACT.phone}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Phone className="h-4 w-4 text-gold-400" />
                  {CONTACT.phone}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-gold-400" />
                  {t('footer.whatsapp')}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Mail className="h-4 w-4 text-gold-400" />
                  {CONTACT.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-3 text-xs text-white/50">
          <p>
            © {year} RSA Shuttle. {t('footer.rights')}
          </p>
          <p>{t('footer.taglineVehicle')}</p>
        </div>
      </div>
    </footer>
  )
}
