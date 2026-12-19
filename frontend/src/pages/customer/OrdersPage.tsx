import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/Tabs'
import { EmptyState } from '../../components/EmptyState'
import { StatusBadge } from '../../components/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../context/MarketplaceContext'
import { ChevronRight } from 'lucide-react'

const ORDER_STATUSES = [
  'all',
  'pending',
  'accepted',
  'preparing',
  'ready_for_pickup',
  'picked_up',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'failed',
] as const

export function OrdersPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { orders, transactions } = useMarketplace()
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const userOrders = orders.filter((order) => order.customerId === user?.id)
  const filteredOrders =
    filterStatus === 'all' ? userOrders : userOrders.filter((o) => o.status === filterStatus)

  const userTransactions = transactions.filter((t) =>
    userOrders.some((o) => o.id === t.orderId)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Orders & Payments</h1>
          <p className="text-sm text-muted-foreground">
            Track seller orders, delivery OTPs, and payment verification records
          </p>
        </div>
        <Button onClick={() => navigate('/products')} variant="outline">
          Continue Shopping
        </Button>
      </div>

      <Tabs defaultValue="orders">
        <TabsList>
          <TabsTrigger value="orders">Orders ({userOrders.length})</TabsTrigger>
          <TabsTrigger value="payments">Payment History ({userTransactions.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-6 mt-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {ORDER_STATUSES.map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  filterStatus === status
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <EmptyState
              title={
                filterStatus === 'all'
                  ? 'No orders yet'
                  : `No ${filterStatus.replace(/_/g, ' ')} orders`
              }
              message="Start shopping across our multi-vendor marketplace."
              actionLabel="Start Shopping"
              onAction={() => navigate('/products')}
            />
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <Card
                  key={order.id}
                  className="p-6 hover:shadow-md transition cursor-pointer"
                  onClick={() => navigate(`/orders/${order.id}`)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-lg font-semibold">Order #{order.id}</p>
                        {order.checkoutReference && (
                          <Badge variant="outline" className="text-xs font-mono">
                            {order.checkoutReference}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Seller: {order.businessName || order.sellerId}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Date</p>
                      <p className="font-medium">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Items</p>
                      <p className="font-medium">{order.items.length} item(s)</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Total</p>
                      <p className="font-medium text-primary">${order.total.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Payment</p>
                      <p className="font-medium capitalize">
                        {(order.paymentMethod || 'card').replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="flex flex-wrap gap-2">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {item.productName} × {item.quantity}
                        </Badge>
                      ))}
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          {userTransactions.length === 0 ? (
            <EmptyState title="No payment records" message="Your payment history will appear here." />
          ) : (
            <Card className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted text-xs uppercase">
                  <tr className="border-b">
                    <th className="px-4 py-3 text-left">Tx ID</th>
                    <th className="px-4 py-3 text-left">Checkout Ref</th>
                    <th className="px-4 py-3 text-left">Order</th>
                    <th className="px-4 py-3 text-left">Provider</th>
                    <th className="px-4 py-3 text-left">Amount</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {userTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3 font-mono text-xs">{tx.id}</td>
                      <td className="px-4 py-3 font-mono text-xs">{tx.checkoutReference || '-'}</td>
                      <td className="px-4 py-3 font-mono text-xs">{tx.orderId}</td>
                      <td className="px-4 py-3 capitalize">{tx.provider.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 font-semibold">${tx.amount.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
