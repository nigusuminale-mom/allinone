import React, { useState, useRef, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { useTheme } from '../hooks/useTheme'
import { useMarketplace } from '../context/MarketplaceContext'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import CategoryBrowser from '../components/CategoryBrowser'
import {
  Moon,
  Sun,
  ShoppingCart,
  LogOut,
  Search,
  Bell,
  Heart,
  Store,
  LayoutDashboard,
  Package,
  LayoutGrid,
  ChevronDown,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { UserRole } from '../types'

interface HeaderProps {
  onCartClick?: () => void
}

const ROLE_DASHBOARD_MAP: Record<UserRole, { label: string; path: string }> = {
  customer: { label: 'My Orders', path: '/orders' },
  seller: { label: 'Seller Portal', path: '/seller/dashboard' },
  delivery_agent: { label: 'Delivery Hub', path: '/delivery/dashboard' },
  support_agent: { label: 'Support Desk', path: '/support-agent/dashboard' },
  admin: { label: 'Admin Console', path: '/admin/dashboard' },
  super_admin: { label: 'Super Admin', path: '/super-admin/dashboard' },
}

export function Header({ onCartClick }: HeaderProps) {
  const { user, logout, isAuthenticated } = useAuth()
  const { cartCount } = useCart()
  const { theme, toggleTheme } = useTheme()
  const { notifications } = useMarketplace()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false)
  const categoryMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        categoryMenuRef.current &&
        !categoryMenuRef.current.contains(event.target as Node)
      ) {
        setCategoryMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const unreadCount = notifications.filter(
    (n) => !n.isRead && n.userId === user?.id
  ).length

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchTerm.trim()
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products')
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (err) {
      console.error('Logout failed:', err)
    }
  }

  const dashboardInfo = user ? ROLE_DASHBOARD_MAP[user.role] : null

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-lg text-primary whitespace-nowrap"
          >
            <Store className="w-5 h-5" />
            <span>ALL-IN-ONE</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-4 text-sm font-medium text-muted-foreground">
            <Link to="/businesses" className="hover:text-foreground transition-colors">
              Businesses
            </Link>
            <Link to="/products" className="hover:text-foreground transition-colors">
              Products
            </Link>
            {isAuthenticated && user?.role === 'customer' && (
              <Link to="/orders" className="hover:text-foreground transition-colors">
                Orders
              </Link>
            )}
            {isAuthenticated && user?.role === 'seller' && (
              <>
                <Link to="/seller/products" className="hover:text-foreground transition-colors">
                  Inventory
                </Link>
                <Link to="/seller/orders" className="hover:text-foreground transition-colors">
                  Orders
                </Link>
              </>
            )}
            {isAuthenticated && (user?.role === 'admin' || user?.role === 'super_admin') && (
              <Link to="/admin/sellers" className="hover:text-foreground transition-colors">
                Moderation
              </Link>
            )}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:flex items-center gap-2">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products, businesses, categories..."
              className="w-full pl-9"
            />
          </div>
        </form>

        {/* Right Top Corner Controls + Browse by Category */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </Button>

          {isAuthenticated && (
            <Link to="/notifications" aria-label="Notifications">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </Link>
          )}

          {(!isAuthenticated || user?.role === 'customer') && (
            <>
              {isAuthenticated && (
                <Link to="/wishlist" aria-label="Wishlist" className="hidden sm:block">
                  <Button variant="ghost" size="icon">
                    <Heart className="w-4 h-4" />
                  </Button>
                </Link>
              )}

              <Link to="/cart" className="hidden md:block" aria-label="Shopping Cart">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="w-4 h-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>

              <Button
                variant="ghost"
                size="icon"
                className="md:hidden relative"
                onClick={onCartClick}
                aria-label="Open Cart Drawer"
              >
                <ShoppingCart className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              {dashboardInfo && (
                <Link to={dashboardInfo.path}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden sm:flex items-center gap-1.5"
                  >
                    {user.role === 'customer' ? (
                      <Package className="w-3.5 h-3.5" />
                    ) : (
                      <LayoutDashboard className="w-3.5 h-3.5" />
                    )}
                    <span>{dashboardInfo.label}</span>
                  </Button>
                </Link>
              )}

              <Link to="/profile" className="text-sm hidden md:block hover:opacity-80">
                <p className="font-medium leading-none">{user.name}</p>
                <Badge variant="secondary" className="text-[10px] mt-0.5 capitalize">
                  {user.role.replace(/_/g, ' ')}
                </Badge>
              </Link>

              <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Sign out">
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Sign Up</Button>
              </Link>
            </div>
          )}

          {/* Browse by Category anchored at top-right corner */}
          <div className="relative" ref={categoryMenuRef}>
            <Button
              type="button"
              variant={categoryMenuOpen ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCategoryMenuOpen((v) => !v)}
              className="flex items-center gap-1.5"
              aria-expanded={categoryMenuOpen}
              aria-label="Browse by Category"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Categories</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  categoryMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </Button>

            {categoryMenuOpen && (
              <div className="absolute right-0 top-full mt-2 z-50">
                <CategoryBrowser
                  variant="popover"
                  onClose={() => setCategoryMenuOpen(false)}
                  onCategorySelect={(category) => navigate(`/products?category=${category}`)}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
