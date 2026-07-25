import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { LanguageProvider } from '@/context/LanguageContext'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { HomePage } from '@/pages/HomePage'
import { BookingPage } from '@/pages/BookingPage'

const ConfirmationPage = lazy(() =>
  import('@/pages/ConfirmationPage').then((m) => ({ default: m.ConfirmationPage })),
)
const LookupPage = lazy(() =>
  import('@/pages/LookupPage').then((m) => ({ default: m.LookupPage })),
)
const TermsPage = lazy(() =>
  import('@/pages/TermsPage').then((m) => ({ default: m.TermsPage })),
)
const RoutePage = lazy(() =>
  import('@/pages/RoutePage').then((m) => ({ default: m.RoutePage })),
)
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminShell').then((m) => ({ default: m.AdminLoginPage })),
)
const AdminGuard = lazy(() =>
  import('@/pages/admin/AdminShell').then((m) => ({ default: m.AdminGuard })),
)
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
)
const AdminBookingsPage = lazy(() =>
  import('@/pages/admin/AdminBookingsPage').then((m) => ({ default: m.AdminBookingsPage })),
)
const AdminTripsPage = lazy(() =>
  import('@/pages/admin/AdminTripsPage').then((m) => ({ default: m.AdminTripsPage })),
)
const AdminManifestPage = lazy(() =>
  import('@/pages/admin/AdminManifestPage').then((m) => ({ default: m.AdminManifestPage })),
)

function PageLoader() {
  return (
    <div className="flex justify-center items-center py-24 text-ink-muted text-sm">Loading…</div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Toaster position="top-center" richColors closeButton />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="book" element={<BookingPage />} />
              <Route path="confirmation/:reference" element={<ConfirmationPage />} />
              <Route path="lookup" element={<LookupPage />} />
              <Route path="terms" element={<TermsPage />} />
              <Route path="route" element={<RoutePage />} />
            </Route>

            <Route path="admin/login" element={<AdminLoginPage />} />
            <Route path="admin" element={<AdminGuard />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="trips" element={<AdminTripsPage />} />
              <Route path="trips/:tripId" element={<AdminManifestPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LanguageProvider>
  )
}
