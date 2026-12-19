import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { StatusBadge } from '../../components/StatusBadge'
import { EmptyState } from '../../components/EmptyState'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useToast } from '../../hooks/useToast'
import { MapPin, User, Clock, Package, AlertTriangle } from 'lucide-react'

export function DeliveryActivePage() {
  const navigate = useNavigate()
  const { deliveryAssignments, transitionDeliveryStatus } = useMarketplace()
  const { addToast } = useToast()

  const activeList = deliveryAssignments.filter((d) =>
    ['accepted', 'picked_up', 'out_for_delivery'].includes(d.status)
  )
  const [selectedId, setSelectedId] = useState<string>(activeList[0]?.id || '')
  const [failReason, setFailReason] = useState('')
  const [showFailInput, setShowFailInput] = useState(false)

  const delivery = activeList.find((d) => d.id === selectedId) || activeList[0]

  if (!delivery) {
    return (
      <EmptyState
        title="No active deliveries"
        message="Accept a delivery assignment to start tracking and OTP confirmation."
        actionLabel="View Assignments"
        onAction={() => navigate('/delivery/assignments')}
      />
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Active Delivery</h1>
          <p className="text-muted-foreground text-sm">
            {delivery.id} · Order {delivery.orderId}
          </p>
        </div>
        <StatusBadge status={delivery.status} />
      </div>

      {activeList.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {activeList.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={item.id === delivery.id ? 'default' : 'outline'}
              onClick={() => setSelectedId(item.id)}
            >
              {item.id} ({item.businessName})
            </Button>
          ))}
        </div>
      )}

      {/* Route Overview */}
      <Card className="p-6 space-y-4">
        <h2 className="font-bold text-lg">Route & Handoff Details</h2>
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">Pickup ({delivery.businessName})</p>
            <p className="font-medium text-sm">{delivery.pickupAddress}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">Drop-off ({delivery.customerName})</p>
            <p className="font-medium text-sm">{delivery.deliveryAddress}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-6 pt-2 text-sm text-muted-foreground border-t">
          <span className="flex items-center gap-1.5">
            <User className="w-4 h-4" /> {delivery.customerPhone}
          </span>
          <span className="flex items-center gap-1.5">
            <Package className="w-4 h-4" /> {delivery.itemCount} item(s)
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> ETA {delivery.estimatedTime}
          </span>
        </div>
      </Card>

      {/* Lifecycle Actions */}
      <Card className="p-6 space-y-4">
        <h2 className="font-bold text-lg">Delivery Status Transitions</h2>
        <div className="flex flex-wrap gap-3">
          {delivery.status === 'accepted' && (
            <Button
              onClick={() => {
                transitionDeliveryStatus(delivery.id, 'picked_up')
                addToast('Marked as Picked Up')
              }}
            >
              Confirm Picked Up from Seller
            </Button>
          )}
          {delivery.status === 'picked_up' && (
            <Button
              onClick={() => {
                transitionDeliveryStatus(delivery.id, 'out_for_delivery')
                addToast('Marked Out for Delivery')
              }}
            >
              Start Out for Delivery
            </Button>
          )}
          {delivery.status === 'out_for_delivery' && (
            <Button onClick={() => navigate(`/delivery/otp?assignment=${delivery.id}`)}>
              Confirm Delivery via Customer OTP
            </Button>
          )}
          <Button
            variant="destructive"
            onClick={() => setShowFailInput((v) => !v)}
          >
            <AlertTriangle className="w-4 h-4 mr-1" /> Report Failed Delivery
          </Button>
        </div>

        {showFailInput && (
          <div className="pt-3 border-t space-y-2">
            <Input
              placeholder="Failure reason (e.g., Customer unreachable, wrong address)..."
              value={failReason}
              onChange={(e) => setFailReason(e.target.value)}
            />
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                if (!failReason.trim()) {
                  addToast('Please enter a failure reason', undefined, 'error')
                  return
                }
                transitionDeliveryStatus(delivery.id, 'failed', failReason.trim())
                addToast('Marked as failed delivery with audit record')
                setShowFailInput(false)
              }}
            >
              Confirm Failed Delivery
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
