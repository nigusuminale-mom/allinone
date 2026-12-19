import React from 'react'
import { useTheme } from '../hooks/useTheme'

interface RootLayoutProps {
  children: React.ReactNode
}

export function RootLayout({ children }: RootLayoutProps) {
  const { theme } = useTheme()

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="bg-background text-foreground min-h-screen">
        {children}
      </div>
    </div>
  )
}
