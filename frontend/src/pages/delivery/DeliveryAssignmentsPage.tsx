import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { StatusBadge } from '../../components/StatusBadge'
import { EmptyState } from '../../components/EmptyState'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { MapPin, Check, X } from 'lucide-react'

export function DeliveryAssignmentsPage() {
  const { deliveryAssignments, respondToAssignment } = useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Delivery Assignments</h1>
          <p className="text-sm text-muted-foreground">
            Accept or reject assigned delivery requests with pickup & dropoff details
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate('/delivery/active')}>
          Go to Active Delivery
        </Button>
      </div>

      {deliveryAssignments.length === 0 ? (
        <EmptyState title="No assignments" message="New delivery requests will appear here." />
      ) : (
        <div className="space-y-4">
          {deliveryAssignments.map((a) => (
            <Card key={a.id} className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold">{a.id}</h2>
                  <Badge variant="outline" className="font-mono text-xs">
                    {a.orderId}
                  </Badge>
                  <Badge variant="secondary" className="capitalize">
                    {a.paymentMethod.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <StatusBadge status={a.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> Pickup Location
                  </p>
                  <p className="font-semibold">{a.businessName}</p>
                  <p className="text-muted-foreground">{a.pickupAddress}</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-green-600" /> Customer Destination
                  </p>
                  <p className="font-semibold">
                    {a.customerName} ({a.customerPhone})
                  </p>
                  <p className="text-muted-foreground">{a.deliveryAddress}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t text-sm">
                <div>
                  <span className="text-muted-foreground">Items:</span>{' '}
                  <span className="font-medium">{a.itemCount}</span> ·{' '}
                  <span className="text-muted-foreground">Your Fee:</span>{' '}
                  <span className="font-bold text-primary">${a.deliveryFee.toFixed(2)}</span> ·{' '}
                  <span className="text-muted-foreground">ETA:</span> {a.estimatedTime}
                </div>

                {a.status === 'pending_acceptance' ? (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        respondToAssignment(a.id, true, user?.name || 'Delivery Agent')
                        addToast(`Accepted delivery ${a.id}`)
                        navigate('/delivery/active')
                      }}
                    >
                      <Check className="w-4 h-4 mr-1" /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        respondToAssignment(a.id, false, user?.name || 'Delivery Agent')
                        addToast(`Rejected delivery ${a.id}`)
                      }}
                    >
                      <X className="w-4 h-4 mr-1" /> Reject
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate('/delivery/active')}
                  >
                    Manage Lifecycle
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
