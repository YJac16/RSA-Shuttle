import { Link } from 'react-router-dom'
import { Mail, MessageCircle, Phone } from 'lucide-react'
import { BUSINESS_NAME, CONTACT, hasPublicPhone, hasWhatsApp, telHref } from '@/lib/constants'
import { useTranslation } from '@/i18n'

export function Footer() {
  const year = new Date().getFullYear()
  const { t } = useTranslation()

  return (
    <footer className="border-t border-border bg-ink text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 pb-safe">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 font-display font-bold text-sm">
                RSA
              </span>
              <span className="font-display text-lg font-bold">{BUSINESS_NAME}</span>
            </div>
            <p className="text-sm text-white/70 leading-relaxed max-w-xs">{t('common.tagline')}</p>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-gold-300">{t('footer.quickLinks')}</h4>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <Link to="/book" className="hover:text-white transition-colors">
                  {t('footer.bookSeat')}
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
                <a href="/#faq" className="hover:text-white transition-colors">
                  {t('nav.faq')}
                </a>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  {t('footer.admin')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold mb-4 text-gold-300">{t('footer.contact')}</h4>
            <ul className="space-y-3 text-sm text-white/75">
              {hasPublicPhone && (
                <li>
                  <a
                    href={telHref(CONTACT.phone)}
                    className="flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <Phone className="h-4 w-4 text-gold-400" />
                    {CONTACT.phone}
                  </a>
                </li>
              )}
              {hasWhatsApp && (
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
              )}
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
            © {year} {BUSINESS_NAME}. {t('common.allRights')}
          </p>
          <p>{t('common.vehicleLine')}</p>
        </div>
      </div>
    </footer>
  )
}
