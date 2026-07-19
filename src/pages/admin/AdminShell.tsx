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
import { cn } from '@/lib/utils'
import { isSupabaseConfigured } from '@/lib/supabase'

export function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await signInAdmin(email, password)
      toast.success('Welcome back')
      navigate('/admin')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-12 bg-surface-muted">
      <Card className="w-full max-w-md shadow-elevated">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand text-white font-display font-bold text-sm">
              RSA
            </span>
            <span className="font-display font-bold">Admin</span>
          </div>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>
            {isSupabaseConfigured
              ? 'Use your Supabase admin credentials.'
              : 'Demo mode: admin@rsashuttle.co.za / admin123'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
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
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export function AdminGuard() {
  const [session, setSession] = useState<{ email: string } | null | undefined>(undefined)

  useEffect(() => {
    getAdminSession().then(setSession)
  }, [])

  if (session === undefined) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-ink-muted gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        Checking session…
      </div>
    )
  }

  if (!session) return <Navigate to="/admin/login" replace />

  return <AdminShell email={session.email} />
}

function AdminShell({ email }: { email: string }) {
  const location = useLocation()
  const navigate = useNavigate()

  const nav = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/bookings', label: 'Bookings', icon: BookOpen },
    { to: '/admin/trips', label: 'Trips', icon: CalendarDays },
  ]

  async function logout() {
    await signOutAdmin()
    toast.success('Signed out')
    navigate('/admin/login')
  }

  return (
    <div className="min-h-dvh flex bg-surface-muted">
      <aside className="hidden md:flex w-60 flex-col border-r border-border bg-white">
        <div className="p-5 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand text-white font-display font-bold text-xs">
              RSA
            </span>
            <span className="font-display font-bold text-sm">Admin</span>
          </Link>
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
            Sign out
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between gap-2 border-b border-border bg-white px-4 h-14">
          <div className="flex items-center gap-2">
            <Bus className="h-5 w-5 text-brand-700" />
            <span className="font-display font-bold text-sm">Admin</span>
          </div>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </header>
        <div className="md:hidden flex gap-1 overflow-x-auto border-b border-border bg-white px-2 py-2">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap',
                location.pathname === item.to || (!item.end && location.pathname.startsWith(item.to))
                  ? 'bg-brand-50 text-brand-800'
                  : 'text-ink-muted',
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
