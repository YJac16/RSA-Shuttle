import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { calcTotal, initialDraft, syncPassengerForms, clampPassengers } from '@/lib/booking'
import { readJson, removeKey, writeJson } from '@/lib/storage'
import type { BookingDraft, CustomerInfo, Direction, PassengerFormData } from '@/types'

const DRAFT_KEY = 'booking_draft'
const STEP_KEY = 'booking_step'

interface PersistedBooking {
  draft: BookingDraft
  step: number
}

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
  restored: boolean
  dismissRestored: () => void
}

const BookingContext = createContext<BookingContextValue | null>(null)

function loadPersisted(): PersistedBooking | null {
  const draft = readJson<BookingDraft>(DRAFT_KEY)
  const step = readJson<number>(STEP_KEY)
  if (!draft || typeof step !== 'number') return null
  if (step < 1 || step > 6) return null
  // Only restore if the user started something meaningful
  if (!draft.direction && !draft.tripDate && step <= 1) return null
  return {
    draft: {
      ...initialDraft(),
      ...draft,
      passengers: syncPassengerForms(
        clampPassengers(draft.passengerCount || 1),
        draft.passengers ?? [],
      ),
      customer: { ...initialDraft().customer, ...draft.customer },
    },
    step,
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const persisted = useRef(loadPersisted())
  const [draft, setDraft] = useState<BookingDraft>(
    () => persisted.current?.draft ?? initialDraft(),
  )
  const [step, setStep] = useState(() => persisted.current?.step ?? 1)
  const [restored, setRestored] = useState(() => Boolean(persisted.current))
  const hydrated = useRef(false)

  useEffect(() => {
    // Skip first paint write if we just loaded — still ok to overwrite same data
    hydrated.current = true
  }, [])

  useEffect(() => {
    if (!hydrated.current) return
    writeJson(DRAFT_KEY, draft)
    writeJson(STEP_KEY, step)
  }, [draft, step])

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
        removeKey(DRAFT_KEY)
        removeKey(STEP_KEY)
        setRestored(false)
      },
      restored,
      dismissRestored: () => setRestored(false),
    }),
    [draft, step, restored],
  )

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used within BookingProvider')
  return ctx
}
