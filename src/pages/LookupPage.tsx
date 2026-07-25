import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, Search } from 'lucide-react'
import { toast } from 'sonner'
import { cacheConfirmationPhone, lookupBookingSecure } from '@/lib/api'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'

export function LookupPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [ref, setRef] = useState('')
  const [phoneLast, setPhoneLast] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = ref.trim()
    if (!value || phoneLast.length < 4) return
    setLoading(true)
    try {
      const booking = await lookupBookingSecure(value, phoneLast)
      if (!booking) {
        toast.error(t('confirm.notFound'))
        return
      }
      cacheConfirmationPhone(booking.booking_reference, phoneLast)
      navigate(`/confirmation/${booking.booking_reference}`, {
        state: { phoneLast4: phoneLast },
      })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lookup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 sm:px-6 py-14 sm:py-20">
      <h1 className="font-display text-3xl sm:text-4xl font-bold">{t('lookup.title')}</h1>
      <p className="mt-3 text-ink-muted">{t('lookup.subtitle')}</p>
      <p className="mt-2 text-sm text-ink-muted">
        For privacy (POPIA), we also need the last 4 digits of the phone on the booking.
      </p>

      <Card className="mt-8 shadow-soft">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ref">{t('confirm.number')}</Label>
              <Input
                id="ref"
                value={ref}
                onChange={(e) => setRef(e.target.value.toUpperCase())}
                placeholder={t('lookup.placeholder')}
                autoCapitalize="characters"
                autoComplete="off"
                className="font-mono tracking-wide"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last4">Last 4 digits of phone</Label>
              <Input
                id="last4"
                inputMode="numeric"
                maxLength={4}
                value={phoneLast}
                onChange={(e) => setPhoneLast(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="1234"
                autoComplete="off"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="w-full min-h-12"
              disabled={loading || !ref.trim() || phoneLast.length < 4}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t('lookup.searching')}
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  {t('lookup.submit')}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
