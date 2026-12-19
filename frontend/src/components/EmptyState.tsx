import React from 'react'
import { AlertCircle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from './ui/Button'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  message?: string
  action?: React.ReactNode
  actionLabel?: string
  onAction?: () => void | Promise<void>
}

export function EmptyState({ 
  icon: Icon = AlertCircle, 
  title, 
  description, 
  message,
  action,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const descriptionText = description || message

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Icon className="w-16 h-16 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      {descriptionText && (
        <p className="text-muted-foreground text-center max-w-sm mb-6">{descriptionText}</p>
      )}
      {action}
      {actionLabel && onAction && (
        <Button onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  )
}
