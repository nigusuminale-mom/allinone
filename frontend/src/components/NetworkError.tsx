import React from 'react'
import { Button } from './ui'

interface NetworkErrorProps {
  error: string
  onRetry?: () => void
  onDismiss?: () => void
}

export const NetworkError: React.FC<NetworkErrorProps> = ({
  error,
  onRetry,
  onDismiss,
}) => {
  return (
    <div className="fixed bottom-4 right-4 max-w-md bg-destructive text-destructive-foreground rounded-lg shadow-lg p-4 z-50 animate-in slide-in-from-bottom-4">
      <div className="flex items-start gap-3">
        <div className="text-xl mt-0.5">🌐</div>
        <div className="flex-1">
          <h3 className="font-semibold text-sm mb-1">Network Error</h3>
          <p className="text-sm opacity-90 mb-3">{error}</p>
          <div className="flex gap-2">
            {onRetry && (
              <Button
                size="sm"
                variant="outline"
                className="bg-destructive-foreground text-destructive hover:bg-destructive-foreground/90"
                onClick={onRetry}
              >
                Retry
              </Button>
            )}
            {onDismiss && (
              <Button
                size="sm"
                variant="outline"
                className="bg-destructive-foreground text-destructive hover:bg-destructive-foreground/90"
                onClick={onDismiss}
              >
                Dismiss
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
