import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { Printer, Check, X, PackageCheck } from 'lucide-react'
import type { Order } from '../../types'

export function SellerOrdersPage() {
  const { orders, updateOrderStatus } = useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()
  const [filter, setFilter] = useState<string>('all')

  const sellerOrders = orders
  const filtered = filter === 'all' ? sellerOrders : sellerOrders.filter((o) => o.status === filter)

  const handlePrintInvoice = (order: Order) => {
    const content = [
      `SELLER RECEIPT / INVOICE`,
      `Order: #${order.id} (Checkout: ${order.checkoutReference || 'N/A'})`,
      `Business: ${order.businessName || order.sellerId}`,
      `Customer: ${order.customerName || 'Customer'}`,
      `Address: ${order.deliveryAddress.street}, ${order.deliveryAddress.city}`,
      `------------------------------------`,
      ...order.items.map(
        (i) => `${i.productName} x${i.quantity} = $${(i.price * i.quantity).toFixed(2)}`
      ),
      `Total: $${order.total.toFixed(2)}`,
    ].join('\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `seller-receipt-${order.id}.txt`
    a.click()
    URL.revokeObjectURL(url)
    addToast(`Receipt for #${order.id} downloaded`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Seller Order Management</h1>
        <p className="text-sm text-muted-foreground">
          Accept/reject new orders, update preparation status, mark ready for pickup, and print
          receipts
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          'all',
          'pending',
          'accepted',
          'preparing',
          'ready_for_pickup',
          'delivered',
          'cancelled',
        ].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
              filter === st
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {st.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((order) => (
          <Card key={order.id} className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold">Order #{order.id}</h2>
                  {order.checkoutReference && (
                    <Badge variant="outline" className="font-mono text-xs">
                      {order.checkoutReference}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Customer: {order.customerName || 'Customer'} ·{' '}
                  {order.deliveryAddress.street}, {order.deliveryAddress.city}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-lg">${order.total.toFixed(2)}</span>
                <StatusBadge status={order.status} />
              </div>
            </div>

            <div className="bg-muted/40 rounded-lg p-3 space-y-1 text-sm">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {order.status === 'pending' && (
                <>
                  <Button
                    size="sm"
                    onClick={() => {
                      updateOrderStatus(order.id, 'accepted', user?.name || 'Seller', 'seller')
                      addToast(`Order #${order.id} accepted`)
                    }}
                  >
                    <Check className="w-4 h-4 mr-1" /> Accept Order
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      updateOrderStatus(
                        order.id,
                        'cancelled',
                        user?.name || 'Seller',
                        'seller',
                        'Rejected by seller'
                      )
                      addToast(`Order #${order.id} rejected`)
                    }}
                  >
                    <X className="w-4 h-4 mr-1" /> Reject
                  </Button>
                </>
              )}

              {order.status === 'accepted' && (
                <Button
                  size="sm"
                  onClick={() => {
                    updateOrderStatus(order.id, 'preparing', user?.name || 'Seller', 'seller')
                    addToast(`Order #${order.id} marked Preparing`)
                  }}
                >
                  Start Preparing
                </Button>
              )}

              {order.status === 'preparing' && (
                <Button
                  size="sm"
                  onClick={() => {
                    updateOrderStatus(
                      order.id,
                      'ready_for_pickup',
                      user?.name || 'Seller',
                      'seller'
                    )
                    addToast(`Order #${order.id} Ready for Pickup`)
                  }}
                >
                  <PackageCheck className="w-4 h-4 mr-1" /> Mark Ready for Pickup
                </Button>
              )}

              <Button
                size="sm"
                variant="outline"
                onClick={() => handlePrintInvoice(order)}
              >
                <Printer className="w-4 h-4 mr-1" /> Print / Download Receipt
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
