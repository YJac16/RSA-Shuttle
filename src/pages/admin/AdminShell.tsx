import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  LogOut,
  Bus,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { getAdminSession, signInAdmin, signOutAdmin } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { cn } from '@/lib/utils'
import { isSupabaseConfigured } from '@/lib/supabase'
import { useTranslation } from '@/i18n'

export function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { t } = useTranslation()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await signInAdmin(email, password)
      toast.success(t('admin.welcome'))
      navigate('/admin')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('admin.loginFailed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-12 bg-surface-muted safe-top pb-safe">
      <Card className="w-full max-w-md shadow-elevated">
        <CardHeader>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand text-white font-display font-bold text-sm">
                RSA
              </span>
              <span className="font-display font-bold">{t('admin.title')}</span>
            </div>
            <LanguageSwitcher compact />
          </div>
          <CardTitle>{t('admin.signIn')}</CardTitle>
          <CardDescription>
            {isSupabaseConfigured ? t('admin.supabaseCreds') : t('admin.demoCreds')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('admin.email')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('admin.password')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full min-h-12" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t('admin.signIn')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export function AdminGuard() {
  const [session, setSession] = useState<{ email: string } | null | undefined>(undefined)
  const { t } = useTranslation()

  useEffect(() => {
    getAdminSession().then(setSession)
  }, [])

  if (session === undefined) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-ink-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t('admin.checkingSession')}
      </div>
    )
  }

  if (!session) return <Navigate to="/admin/login" replace />

  return <AdminShell email={session.email} />
}

function AdminShell({ email }: { email: string }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const nav = [
    { to: '/admin', label: t('admin.dashboard'), icon: LayoutDashboard, end: true },
    { to: '/admin/bookings', label: t('admin.bookings'), icon: BookOpen },
    { to: '/admin/trips', label: t('admin.trips'), icon: CalendarDays },
  ]

  async function logout() {
    await signOutAdmin()
    toast.success(t('admin.signedOut'))
    navigate('/admin/login')
  }

  return (
    <div className="min-h-dvh flex bg-surface-muted">
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-white">
        <div className="p-5 border-b border-border space-y-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand text-white font-display font-bold text-xs">
              RSA
            </span>
            <span className="font-display font-bold text-sm">{t('admin.title')}</span>
          </Link>
          <LanguageSwitcher />
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((item) => {
            const active = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-brand-50 text-brand-800'
                    : 'text-ink-muted hover:bg-earth-50 hover:text-ink',
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <p className="text-xs text-ink-muted truncate mb-2">{email}</p>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={logout}>
            <LogOut className="h-4 w-4" />
            {t('admin.signOut')}
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between gap-2 border-b border-border bg-white px-4 h-14 safe-top">
          <div className="flex items-center gap-2 min-w-0">
            <Bus className="h-5 w-5 text-brand-700 shrink-0" />
            <span className="font-display font-bold text-sm">{t('admin.title')}</span>
          </div>
          <div className="flex items-center gap-1">
            <LanguageSwitcher compact />
            <Button variant="ghost" size="sm" className="min-h-10 min-w-10" onClick={logout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <div className="md:hidden flex gap-1 overflow-x-auto border-b border-border bg-white px-2 py-2">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap min-h-9 inline-flex items-center',
                location.pathname === item.to ||
                  (!item.end && location.pathname.startsWith(item.to))
                  ? 'bg-brand-50 text-brand-800'
                  : 'text-ink-muted',
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-safe">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
