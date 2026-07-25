import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { LanguageProvider } from '@/context/LanguageContext'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { HomePage } from '@/pages/HomePage'
import { BookingPage } from '@/pages/BookingPage'
import { ConfirmationPage } from '@/pages/ConfirmationPage'
import { LookupPage } from '@/pages/LookupPage'
import { TermsPage } from '@/pages/TermsPage'
import {
  AdminGuard,
  AdminLoginPage,
} from '@/pages/admin/AdminShell'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminBookingsPage } from '@/pages/admin/AdminBookingsPage'
import { AdminTripsPage } from '@/pages/admin/AdminTripsPage'
import { AdminManifestPage } from '@/pages/admin/AdminManifestPage'

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Toaster position="top-center" richColors closeButton />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="book" element={<BookingPage />} />
            <Route path="confirmation/:reference" element={<ConfirmationPage />} />
            <Route path="lookup" element={<LookupPage />} />
            <Route path="terms" element={<TermsPage />} />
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
      </BrowserRouter>
    </LanguageProvider>
  )
}
