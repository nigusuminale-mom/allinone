import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/Tabs'
import type { UserRole } from '../../types'

const ROLE_DEMO_EMAILS: Record<UserRole, { email: string; label: string; redirect: string }> = {
  customer: { email: 'john@example.com', label: 'Customer', redirect: '/' },
  seller: { email: 'jane@example.com', label: 'Seller', redirect: '/seller/dashboard' },
  delivery_agent: { email: 'mike@example.com', label: 'Delivery', redirect: '/delivery/dashboard' },
  support_agent: { email: 'support@example.com', label: 'Support', redirect: '/support-agent/dashboard' },
  admin: { email: 'admin@example.com', label: 'Admin', redirect: '/admin/dashboard' },
  super_admin: { email: 'superadmin@example.com', label: 'Super Admin', redirect: '/super-admin/dashboard' },
}

export function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading, error } = useAuth()
  const [role, setRole] = useState<UserRole>('customer')
  const [email, setEmail] = useState('john@example.com')
  const [password, setPassword] = useState('password123')

  const handleRoleChange = (nextRole: string) => {
    const r = nextRole as UserRole
    setRole(r)
    setEmail(ROLE_DEMO_EMAILS[r].email)
    setPassword('password123')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const loggedIn = await login(email, password)
      const target = ROLE_DEMO_EMAILS[loggedIn.role]?.redirect || '/'
      navigate(target)
    } catch (err) {
      console.error('Login failed:', err)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-2xl">ALL-IN-ONE MARKETPLACE</CardTitle>
          <CardDescription>
            Sign in with any role to access your workspace (demo password: <code>password123</code>)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-destructive/10 text-destructive rounded text-sm">{error}</div>
            )}

            <div>
              <Label className="block mb-2 text-xs text-muted-foreground">Select Role Workspace</Label>
              <Tabs value={role} onValueChange={handleRoleChange}>
                <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 h-auto gap-1">
                  {(Object.keys(ROLE_DEMO_EMAILS) as UserRole[]).map((r) => (
                    <TabsTrigger key={r} value={r} className="text-xs py-1.5">
                      {ROLE_DEMO_EMAILS[r].label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button className="w-full" disabled={isLoading} type="submit">
              {isLoading ? 'Signing in...' : `Sign In as ${ROLE_DEMO_EMAILS[role].label}`}
            </Button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="text-primary hover:underline">
                Sign up
              </Link>
            </p>
            <p>
              <Link to="/forgot-password" className="text-primary hover:underline">
                Forgot password?
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
