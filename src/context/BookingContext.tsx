import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { calcTotal, initialDraft, syncPassengerForms, clampPassengers } from '@/lib/booking'
import type { BookingDraft, CustomerInfo, Direction, PassengerFormData } from '@/types'

interface BookingContextValue {
  draft: BookingDraft
  step: number
  setStep: (n: number) => void
  setDirection: (d: Direction) => void
  setTripDate: (date: string) => void
  setPassengerCount: (n: number) => void
  updatePassenger: (index: number, data: Partial<PassengerFormData>) => void
  setCustomer: (data: Partial<CustomerInfo>) => void
  total: number
  reset: () => void
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft>(initialDraft)
  const [step, setStep] = useState(1)

  const value = useMemo<BookingContextValue>(
    () => ({
      draft,
      step,
      setStep,
      setDirection: (direction) =>
        setDraft((d) => ({ ...d, direction, tripDate: null })),
      setTripDate: (tripDate) => setDraft((d) => ({ ...d, tripDate })),
      setPassengerCount: (n) => {
        const passengerCount = clampPassengers(n)
        setDraft((d) => ({
          ...d,
          passengerCount,
          passengers: syncPassengerForms(passengerCount, d.passengers),
        }))
      },
      updatePassenger: (index, data) =>
        setDraft((d) => ({
          ...d,
          passengers: d.passengers.map((p, i) => (i === index ? { ...p, ...data } : p)),
        })),
      setCustomer: (data) =>
        setDraft((d) => ({ ...d, customer: { ...d.customer, ...data } })),
      total: calcTotal(draft.passengerCount),
      reset: () => {
        setDraft(initialDraft())
        setStep(1)
      },
    }),
    [draft, step],
  )

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used within BookingProvider')
  return ctx
}
