import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { joinWaitlist } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { isValidSaMobile, normalizeSaPhone } from '@/lib/validation'
import type { Direction } from '@/types'

export function WaitlistForm({
  tripDate,
  direction,
  seatsWanted = 1,
}: {
  tripDate: string
  direction: Direction
  seatsWanted?: number
}) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !isValidSaMobile(phone)) {
      toast.error('Enter your name and a valid SA mobile number')
      return
    }
    setLoading(true)
    try {
      await joinWaitlist({
        tripDate,
        direction,
        name,
        phone: normalizeSaPhone(phone),
        email: email || undefined,
        seatsWanted,
      })
      setDone(true)
      toast.success('You are on the waiting list — we will WhatsApp if a seat opens.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not join waitlist')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <p className="text-sm text-brand-800 font-medium">
        You are on the waiting list for {tripDate}. We will contact you if seats free up.
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl border border-border bg-white p-4">
      <p className="text-sm font-medium text-ink">Join the waiting list</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="wl-name">Name</Label>
          <Input id="wl-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="wl-phone">WhatsApp / phone</Label>
          <Input
            id="wl-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="082…"
            required
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="wl-email">Email (optional)</Label>
          <Input
            id="wl-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>
      <Button type="submit" disabled={loading} className="w-full sm:w-auto">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Notify me
      </Button>
    </form>
  )
}
