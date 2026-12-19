import React, { useState } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Card } from '../../components/ui/Card'
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/Tabs'
import { useToast } from '../../hooks/useToast'
import { LOGIN } from '../../constants/routes'

type RegisterRole = 'customer' | 'seller' | 'delivery_agent'

export function RegisterPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialRoleParam = searchParams.get('role')
  const initialRole: RegisterRole =
    initialRoleParam === 'seller' || initialRoleParam === 'delivery_agent'
      ? initialRoleParam
      : 'customer'

  const { register } = useAuth()
  const { addToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState<RegisterRole>(initialRole)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    businessDescription: '',
    vehicleType: 'Motorbike',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.email || !formData.password) {
      addToast('Please fill in all required fields', undefined, 'error')
      return
    }

    if (role === 'seller' && !formData.businessName.trim()) {
      addToast('Please provide your business name', undefined, 'error')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      addToast('Passwords do not match', undefined, 'error')
      return
    }

    if (formData.password.length < 6) {
      addToast('Password must be at least 6 characters', undefined, 'error')
      return
    }

    setLoading(true)
    try {
      await register(formData.name, formData.email, formData.password, role)
      addToast('Registration successful!', undefined, 'success')
      if (role === 'seller') {
        navigate('/seller/onboarding')
      } else if (role === 'delivery_agent') {
        navigate('/delivery/dashboard')
      } else {
        navigate('/')
      }
    } catch {
      addToast('Registration failed. Please try again.', undefined, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6">
        <h1 className="text-2xl font-bold text-center mb-2">Create Account</h1>
        <p className="text-center text-muted-foreground mb-6 text-sm">
          Join ALL-IN-ONE MARKETPLACE as a customer, seller, or delivery partner
        </p>

        <Tabs
          value={role}
          onValueChange={(value) => setRole(value as RegisterRole)}
          className="w-full mb-6"
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="customer">Customer</TabsTrigger>
            <TabsTrigger value="seller">Seller</TabsTrigger>
            <TabsTrigger value="delivery_agent">Delivery</TabsTrigger>
          </TabsList>
        </Tabs>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="reg-name">Full Name</Label>
            <Input
              id="reg-name"
              name="name"
              type="text"
              placeholder="Abebe Bikila"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label htmlFor="reg-email">Email Address</Label>
            <Input
              id="reg-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {role === 'seller' && (
            <>
              <div>
                <Label htmlFor="reg-business-name">Business Name</Label>
                <Input
                  id="reg-business-name"
                  name="businessName"
                  type="text"
                  placeholder="My Retail Store"
                  value={formData.businessName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <Label htmlFor="reg-business-desc">Business Description</Label>
                <textarea
                  id="reg-business-desc"
                  name="businessDescription"
                  placeholder="Describe your products or services"
                  value={formData.businessDescription}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                  rows={3}
                />
              </div>
            </>
          )}

          {role === 'delivery_agent' && (
            <div>
              <Label htmlFor="reg-vehicle">Vehicle Type</Label>
              <Input
                id="reg-vehicle"
                name="vehicleType"
                type="text"
                placeholder="Motorbike / Bicycle / Van"
                value={formData.vehicleType}
                onChange={handleChange}
              />
            </div>
          )}

          <div>
            <Label htmlFor="reg-password">Password</Label>
            <Input
              id="reg-password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <Label htmlFor="reg-confirm-password">Confirm Password</Label>
            <Input
              id="reg-confirm-password"
              name="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link to={LOGIN} className="text-primary hover:underline font-medium">
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  )
}
