import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useToast } from '../../hooks/useToast'
import { useAuth } from '../../hooks/useAuth'
import { TrendingUp, Package, DollarSign, Zap, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { DeliveryAgent } from '../../types'

export function DeliveryDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { deliveryAgents, deliveryAssignments, setAgentAvailability } = useMarketplace()
  const { addToast } = useToast()

  const currentAgent = deliveryAgents.find((agent) => agent.userId === user?.id)
  const pendingCount = deliveryAssignments.filter(
    (d) => d.status === 'pending_acceptance'
  ).length
  const activeCount = deliveryAssignments.filter((d) =>
    ['accepted', 'picked_up', 'out_for_delivery'].includes(d.status)
  ).length
  const completedEarnings = deliveryAssignments
    .filter((d) => d.status === 'delivered')
    .reduce((sum, d) => sum + d.deliveryFee, 0)

  const handleAvailability = (status: DeliveryAgent['status']) => {
    if (!currentAgent) return
    setAgentAvailability(currentAgent.id, status)
    addToast(`Availability updated to ${status.toUpperCase()}`)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">Delivery Agent Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            {currentAgent?.name || 'Agent'} · Vehicle: {currentAgent?.vehicle || 'Motorbike'} ·
            Verification: {currentAgent?.verificationStatus || 'verified'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground mr-1">Availability:</span>
          {(['available', 'busy', 'offline'] as const).map((st) => (
            <Button
              key={st}
              size="sm"
              variant={currentAgent?.status === st ? 'default' : 'outline'}
              onClick={() => handleAvailability(st)}
              className="capitalize"
            >
              {st}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Earnings</p>
              <p className="text-2xl font-bold">
                ${((currentAgent?.earnings || 0) + completedEarnings).toFixed(2)}
              </p>
              <p className="text-xs text-green-600 mt-1">Delivery fees & tips</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-600 opacity-30" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Active Deliveries</p>
              <p className="text-2xl font-bold">{activeCount}</p>
              <p className="text-xs text-muted-foreground mt-1">In transit / accepted</p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-600 opacity-30" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Pending Requests</p>
              <p className="text-2xl font-bold">{pendingCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Awaiting accept/reject</p>
            </div>
            <Package className="w-8 h-8 text-purple-600 opacity-30" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <p className="text-2xl font-bold capitalize">{currentAgent?.status || 'available'}</p>
              <p className="text-xs text-green-600 mt-1">OTP-verified handoffs</p>
            </div>
            <Zap className="w-8 h-8 text-yellow-500 opacity-30" />
          </div>
        </Card>
      </div>

      {/* Assignments Table */}
      <Card>
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-lg font-bold">Assigned & Active Deliveries</h2>
          <Button size="sm" onClick={() => navigate('/delivery/assignments')}>
            Manage Requests <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted text-xs uppercase">
              <tr className="border-b">
                <th className="px-6 py-3 text-left">Delivery</th>
                <th className="px-6 py-3 text-left">Pickup</th>
                <th className="px-6 py-3 text-left">Destination</th>
                <th className="px-6 py-3 text-left">Fee</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {deliveryAssignments.map((d) => (
                <tr key={d.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4">
                    <p className="font-mono font-semibold">{d.id}</p>
                    <p className="text-xs text-muted-foreground">Order {d.orderId}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium">{d.businessName}</p>
                    <p className="text-xs text-muted-foreground">{d.pickupAddress}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium">{d.customerName}</p>
                    <p className="text-xs text-muted-foreground">{d.deliveryAddress}</p>
                  </td>
                  <td className="px-6 py-4 font-semibold">${d.deliveryFee.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="px-6 py-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(
                          d.status === 'pending_acceptance'
                            ? '/delivery/assignments'
                            : '/delivery/active'
                        )
                      }
                    >
                      Open
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button
          variant="outline"
          className="h-auto py-4 flex flex-col items-center gap-1"
          onClick={() => navigate('/delivery/assignments')}
        >
          <Package className="w-6 h-6" />
          <span className="font-semibold">Delivery Requests</span>
          <span className="text-xs text-muted-foreground">Accept or reject tasks</span>
        </Button>
        <Button
          variant="outline"
          className="h-auto py-4 flex flex-col items-center gap-1"
          onClick={() => navigate('/delivery/active')}
        >
          <TrendingUp className="w-6 h-6" />
          <span className="font-semibold">Active Delivery & OTP</span>
          <span className="text-xs text-muted-foreground">Transition lifecycle</span>
        </Button>
        <Button
          variant="outline"
          className="h-auto py-4 flex flex-col items-center gap-1"
          onClick={() => navigate('/delivery/earnings')}
        >
          <DollarSign className="w-6 h-6" />
          <span className="font-semibold">Earnings & History</span>
          <span className="text-xs text-muted-foreground">View completed payouts</span>
        </Button>
      </div>
    </div>
  )
}
