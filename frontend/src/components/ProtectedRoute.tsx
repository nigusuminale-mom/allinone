import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { UserRole } from '../types'

const ROLE_HOME: Record<UserRole, string> = {
  customer: '/orders',
  seller: '/seller/dashboard',
  delivery_agent: '/delivery/dashboard',
  support_agent: '/support-agent/dashboard',
  admin: '/admin/dashboard',
  super_admin: '/super-admin/dashboard',
}

interface ProtectedRouteProps {
  children: React.ReactNode
  roles?: UserRole[]
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role]} replace />
  }

  return <>{children}</>
}
