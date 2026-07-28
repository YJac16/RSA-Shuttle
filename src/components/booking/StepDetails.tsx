import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useBooking } from '@/context/BookingContext'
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
import { DROPOFF_POINTS, PICKUP_POINTS } from '@/lib/constants'
import { translatePoint } from '@/lib/utils'
import { useTranslation } from '@/i18n'
import type { Direction } from '@/types'

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function StepDetails() {
  const { draft, updatePassenger, setStep } = useBooking()
  const { t } = useTranslation()
  const direction = draft.direction as Direction
  const pickups = PICKUP_POINTS[direction] ?? []
  const dropoffs = DROPOFF_POINTS[direction] ?? []

  const allValid = draft.passengers.every(
    (p) =>
      p.name.trim() &&
      p.surname.trim() &&
      p.phone.trim() &&
      isValidEmail(p.email) &&
      p.id_number.trim() &&
      p.emergency_contact_name.trim() &&
      p.emergency_contact_phone.trim() &&
      p.pickup &&
      p.dropoff,
  )

  return (
    <div>
      <h2 className="font-display text-2xl sm:text-3xl font-bold">{t('booking.detailsTitle')}</h2>
      <p className="mt-2 text-ink-muted">{t('booking.detailsSubtitle')}</p>

      <div className="mt-8 space-y-6">
        {draft.passengers.map((p, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">
                {t('booking.passengerN', { n: i + 1 })}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label={t('booking.fullName')} htmlFor={`name-${i}`}>
                <Input
                  id={`name-${i}`}
                  value={p.name}
                  onChange={(e) => updatePassenger(i, { name: e.target.value })}
                  placeholder={t('booking.firstNamePlaceholder')}
                  autoComplete="given-name"
                  required
                />
              </Field>
              <Field label={t('booking.surname')} htmlFor={`surname-${i}`}>
                <Input
                  id={`surname-${i}`}
                  value={p.surname}
                  onChange={(e) => updatePassenger(i, { surname: e.target.value })}
                  placeholder={t('booking.surnamePlaceholder')}
                  autoComplete="family-name"
                  required
                />
              </Field>
              <Field label={t('booking.phone')} htmlFor={`phone-${i}`}>
                <Input
                  id={`phone-${i}`}
                  type="tel"
                  value={p.phone}
                  onChange={(e) => updatePassenger(i, { phone: e.target.value })}
                  placeholder="+27…"
                  required
                />
              </Field>
              <Field label={t('booking.email')} htmlFor={`email-${i}`}>
                <Input
                  id={`email-${i}`}
                  type="email"
                  value={p.email}
                  onChange={(e) => updatePassenger(i, { email: e.target.value })}
                  placeholder="name@email.com"
                  required
                />
              </Field>
              <Field
                label={t('booking.idNumber')}
                htmlFor={`id-${i}`}
                className="sm:col-span-2"
              >
                <Input
                  id={`id-${i}`}
                  value={p.id_number}
                  onChange={(e) => updatePassenger(i, { id_number: e.target.value })}
                  required
                />
              </Field>
              <Field label={t('booking.emergencyName')} htmlFor={`ec-name-${i}`}>
                <Input
                  id={`ec-name-${i}`}
                  value={p.emergency_contact_name}
                  onChange={(e) =>
                    updatePassenger(i, { emergency_contact_name: e.target.value })
                  }
                  required
                />
              </Field>
              <Field label={t('booking.emergencyPhone')} htmlFor={`ec-phone-${i}`}>
                <Input
                  id={`ec-phone-${i}`}
                  type="tel"
                  value={p.emergency_contact_phone}
                  onChange={(e) =>
                    updatePassenger(i, { emergency_contact_phone: e.target.value })
                  }
                  required
                />
              </Field>
              <Field label={t('booking.pickup')} htmlFor={`pickup-${i}`}>
                <Select
                  value={p.pickup || undefined}
                  onValueChange={(v) => updatePassenger(i, { pickup: v })}
                >
                  <SelectTrigger id={`pickup-${i}`}>
                    <SelectValue placeholder={t('booking.selectPickup')} />
                  </SelectTrigger>
                  <SelectContent>
                    {pickups.map((pt) => (
                      <SelectItem key={pt} value={pt}>
                        {translatePoint(pt, t)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t('booking.dropoff')} htmlFor={`dropoff-${i}`}>
                <Select
                  value={p.dropoff || undefined}
                  onValueChange={(v) => updatePassenger(i, { dropoff: v })}
                >
                  <SelectTrigger id={`dropoff-${i}`}>
                    <SelectValue placeholder={t('booking.selectDropoff')} />
                  </SelectTrigger>
                  <SelectContent>
                    {dropoffs.map((pt) => (
                      <SelectItem key={pt} value={pt}>
                        {translatePoint(pt, t)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t('booking.notes')} htmlFor={`notes-${i}`} className="sm:col-span-2">
                <Textarea
                  id={`notes-${i}`}
                  value={p.notes}
                  onChange={(e) => updatePassenger(i, { notes: e.target.value })}
                  placeholder={t('booking.notesPlaceholder')}
                />
              </Field>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex justify-between gap-3">
        <Button variant="ghost" className="min-h-11" onClick={() => setStep(3)}>
          <ArrowLeft className="h-4 w-4" />
          {t('common.back')}
        </Button>
        <Button
          size="lg"
          className="min-h-12"
          disabled={!allValid}
          onClick={() => setStep(5)}
        >
          {t('common.continue')}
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
