import { Badge } from './ui/Badge'

interface StatusBadgeProps {
  status: string
  variant?: 'default' | 'secondary' | 'destructive' | 'outline'
}

export function StatusBadge({ status, variant = 'default' }: StatusBadgeProps) {
  const s = status.toLowerCase()

  const getVariant = () => {
    if (
      s.includes('delivered') ||
      s.includes('verified') ||
      s.includes('active') ||
      s.includes('completed') ||
      s.includes('resolved') ||
      s === 'available'
    ) {
      return 'default'
    }
    if (
      s.includes('pending') ||
      s.includes('preparing') ||
      s.includes('accepted') ||
      s.includes('ready') ||
      s.includes('picked') ||
      s.includes('out_for_delivery') ||
      s.includes('processing') ||
      s.includes('in_progress') ||
      s === 'open' ||
      s === 'busy'
    ) {
      return 'secondary'
    }
    if (
      s.includes('cancelled') ||
      s.includes('failed') ||
      s.includes('rejected') ||
      s.includes('banned') ||
      s.includes('suspended') ||
      s === 'offline'
    ) {
      return 'destructive'
    }
    return variant
  }

  const formatStatus = (raw: string) => {
    return raw
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  return <Badge variant={getVariant()}>{formatStatus(status)}</Badge>
}
