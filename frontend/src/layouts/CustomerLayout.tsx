import React, { useState } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import MobileBottomNav from '../components/MobileBottomNav'
import CartDrawer from '../components/CartDrawer'

interface CustomerLayoutProps {
  children: React.ReactNode
}

export function CustomerLayout({ children }: CustomerLayoutProps) {
  const [isCartOpen, setIsCartOpen] = useState(false)

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground pb-16 md:pb-0">
      <Header onCartClick={() => setIsCartOpen(true)} />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  )
}
