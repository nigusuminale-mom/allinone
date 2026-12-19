import { Home, Store, Search, ShoppingCart, User } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useContext } from 'react'
import { CartContext } from '../context/CartContext'

export default function MobileBottomNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const cartContext = useContext(CartContext)

  const cartCount = cartContext?.cartCount || 0

  const isActive = (path: string) => location.pathname === path

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Store, label: 'Shops', path: '/businesses' },
    { icon: Search, label: 'Browse', path: '/products' },
    { icon: ShoppingCart, label: 'Cart', path: '/cart', badge: cartCount > 0 ? cartCount : null },
    { icon: User, label: 'Account', path: '/profile' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border md:hidden z-40">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center gap-1 py-2 px-3 relative transition-colors ${
                isActive(item.path)
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={20} />
              <span className="text-[11px] font-medium">{item.label}</span>
              {item.badge && (
                <span className="absolute top-1 right-1 bg-destructive text-destructive-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
