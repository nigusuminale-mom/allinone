import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'

export function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filtered = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Global Order Monitoring</h1>
        <p className="text-sm text-muted-foreground">
          Inspect multi-vendor checkout references, seller fulfillment, and delivery lifecycle states
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          'all',
          'pending',
          'accepted',
          'preparing',
          'ready_for_pickup',
          'out_for_delivery',
          'delivered',
          'cancelled',
          'failed',
        ].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium ${
              statusFilter === st ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}
          >
            {st.replace(/_/g, ' ').toUpperCase()}
          </button>
        ))}
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Order / Checkout</th>
              <th className="px-4 py-3 text-left">Business</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Payment</th>
              <th className="px-4 py-3 text-left">Total</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Override</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3">
                  <p className="font-mono font-semibold">{o.id}</p>
                  {o.checkoutReference && (
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {o.checkoutReference}
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3">{o.businessName || o.sellerId}</td>
                <td className="px-4 py-3 text-xs">{o.customerName || o.customerId}</td>
                <td className="px-4 py-3 text-xs capitalize">
                  {(o.paymentMethod || 'card').replace(/_/g, ' ')}
                </td>
                <td className="px-4 py-3 font-semibold">${o.total.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={o.status} />
                </td>
                <td className="px-4 py-3">
                  {o.status !== 'cancelled' && o.status !== 'delivered' && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        updateOrderStatus(
                          o.id,
                          'cancelled',
                          user?.name || 'Admin',
                          user?.role || 'admin',
                          'Cancelled by admin review'
                        )
                        addToast(`Order #${o.id} cancelled`)
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
