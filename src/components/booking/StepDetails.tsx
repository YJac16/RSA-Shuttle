import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Home } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
import { useLanguage } from '@/context/LanguageContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CORRIDOR_STOPS } from '@/lib/constants'
import { isValidIdOrPassport, isValidSaMobile } from '@/lib/validation'
import type { Direction } from '@/types'

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function StepDetails() {
  const { draft, updatePassenger, setStep } = useBooking()
  const { t } = useLanguage()
  const direction = draft.direction as Direction
  const pickups = CORRIDOR_STOPS[direction]?.pickup ?? []
  const dropoffs = CORRIDOR_STOPS[direction]?.dropoff ?? []

  const allValid = draft.passengers.every(
    (p) =>
      p.name.trim() &&
      p.surname.trim() &&
      isValidSaMobile(p.phone) &&
      isValidEmail(p.email) &&
      isValidIdOrPassport(p.id_number) &&
      p.emergency_contact_name.trim() &&
      isValidSaMobile(p.emergency_contact_phone) &&
      p.pickup &&
      p.dropoff &&
      p.pickup_address.trim() &&
      p.dropoff_address.trim(),
  )

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('details.title')}</h2>
      <p className="mt-2 text-ink-muted">{t('details.subtitle')}</p>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-brand-50 border border-brand-100 px-4 py-3 text-sm text-brand-900">
        <Home className="h-4 w-4 mt-0.5 shrink-0" />
        <p>{t('details.addressHint')}</p>
      </div>

      <div className="mt-8 space-y-6">
        {draft.passengers.map((p, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">
                {t('details.passenger')} {i + 1}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label={t('details.name')} htmlFor={`name-${i}`}>
                <Input
                  id={`name-${i}`}
                  value={p.name}
                  onChange={(e) => updatePassenger(i, { name: e.target.value })}
                  placeholder="First name"
                  autoComplete="given-name"
                  required
                />
              </Field>
              <Field label={t('details.surname')} htmlFor={`surname-${i}`}>
                <Input
                  id={`surname-${i}`}
                  value={p.surname}
                  onChange={(e) => updatePassenger(i, { surname: e.target.value })}
                  placeholder="Surname"
                  autoComplete="family-name"
                  required
                />
              </Field>
              <Field label={t('details.phone')} htmlFor={`phone-${i}`}>
                <Input
                  id={`phone-${i}`}
                  type="tel"
                  inputMode="tel"
                  value={p.phone}
                  onChange={(e) => updatePassenger(i, { phone: e.target.value })}
                  placeholder="+27…"
                  required
                />
              </Field>
              <Field label={t('details.email')} htmlFor={`email-${i}`}>
                <Input
                  id={`email-${i}`}
                  type="email"
                  inputMode="email"
                  value={p.email}
                  onChange={(e) => updatePassenger(i, { email: e.target.value })}
                  placeholder="name@email.com"
                  required
                />
              </Field>
              <Field label={t('details.id')} htmlFor={`id-${i}`} className="sm:col-span-2">
                <Input
                  id={`id-${i}`}
                  value={p.id_number}
                  onChange={(e) => updatePassenger(i, { id_number: e.target.value })}
                  required
                />
              </Field>
              <Field label={t('details.emergencyName')} htmlFor={`ec-name-${i}`}>
                <Input
                  id={`ec-name-${i}`}
                  value={p.emergency_contact_name}
                  onChange={(e) =>
                    updatePassenger(i, { emergency_contact_name: e.target.value })
                  }
                  required
                />
              </Field>
              <Field label={t('details.emergencyPhone')} htmlFor={`ec-phone-${i}`}>
                <Input
                  id={`ec-phone-${i}`}
                  type="tel"
                  inputMode="tel"
                  value={p.emergency_contact_phone}
                  onChange={(e) =>
                    updatePassenger(i, { emergency_contact_phone: e.target.value })
                  }
                  required
                />
              </Field>
              <Field label={t('details.pickup')} htmlFor={`pickup-${i}`}>
                <Select
                  value={p.pickup || undefined}
                  onValueChange={(v) => updatePassenger(i, { pickup: v })}
                >
                  <SelectTrigger id={`pickup-${i}`}>
                    <SelectValue placeholder={t('details.selectPickup')} />
                  </SelectTrigger>
                  <SelectContent>
                    {pickups.map((pt) => (
                      <SelectItem key={pt} value={pt}>
                        {pt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t('details.dropoff')} htmlFor={`dropoff-${i}`}>
                <Select
                  value={p.dropoff || undefined}
                  onValueChange={(v) => updatePassenger(i, { dropoff: v })}
                >
                  <SelectTrigger id={`dropoff-${i}`}>
                    <SelectValue placeholder={t('details.selectDropoff')} />
                  </SelectTrigger>
                  <SelectContent>
                    {dropoffs.map((pt) => (
                      <SelectItem key={pt} value={pt}>
                        {pt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field
                label={t('details.pickupAddress')}
                htmlFor={`pickup-addr-${i}`}
                className="sm:col-span-2"
              >
                <Input
                  id={`pickup-addr-${i}`}
                  value={p.pickup_address}
                  onChange={(e) => updatePassenger(i, { pickup_address: e.target.value })}
                  placeholder="Suburb, street, landmark…"
                  required
                />
              </Field>
              <Field
                label={t('details.dropoffAddress')}
                htmlFor={`dropoff-addr-${i}`}
                className="sm:col-span-2"
              >
                <Input
                  id={`dropoff-addr-${i}`}
                  value={p.dropoff_address}
                  onChange={(e) => updatePassenger(i, { dropoff_address: e.target.value })}
                  placeholder="Suburb, street, landmark…"
                  required
                />
              </Field>
              <Field label={t('details.notes')} htmlFor={`notes-${i}`} className="sm:col-span-2">
                <Textarea
                  id={`notes-${i}`}
                  value={p.notes}
                  onChange={(e) => updatePassenger(i, { notes: e.target.value })}
                  placeholder={t('details.notesPlaceholder')}
                />
              </Field>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex justify-between gap-3 sticky bottom-3 z-10 sm:static bg-white/90 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none rounded-2xl sm:rounded-none p-2 sm:p-0 border sm:border-0 border-border shadow-soft sm:shadow-none">
        <Button variant="ghost" onClick={() => setStep(3)}>
          <ArrowLeft className="h-4 w-4" />
          {t('book.back')}
        </Button>
        <Button size="lg" disabled={!allValid} onClick={() => setStep(5)}>
          {t('book.continue')}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string
  htmlFor: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`space-y-2 ${className ?? ''}`}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}
