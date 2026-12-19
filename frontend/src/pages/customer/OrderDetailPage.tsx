import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/EmptyState'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { Download, Copy, Check, XCircle } from 'lucide-react'
import type { OrderStatus } from '../../types'

const DELIVERY_STAGES: Array<{ key: OrderStatus; name: string }> = [
  { key: 'pending', name: 'Pending Confirmation' },
  { key: 'accepted', name: 'Accepted by Seller' },
  { key: 'preparing', name: 'Preparing Order' },
  { key: 'ready_for_pickup', name: 'Ready for Pickup' },
  { key: 'picked_up', name: 'Picked Up by Agent' },
  { key: 'out_for_delivery', name: 'Out for Delivery' },
  { key: 'delivered', name: 'Delivered' },
]

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { orders, cancelOrder } = useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()
  const [copiedOTP, setCopiedOTP] = useState(false)

  const order = orders.find((o) => o.id === id)
  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message="This order doesn't exist."
        actionLabel="Back to Orders"
        onAction={() => navigate('/orders')}
      />
    )
  }

  const currentStage = DELIVERY_STAGES.findIndex((s) => s.key === order.status)
  const canCancel = order.status === 'pending' || order.status === 'accepted'
  const showActiveOTP =
    order.otp &&
    ['ready_for_pickup', 'picked_up', 'out_for_delivery'].includes(order.status)

  const handleCopyOTP = () => {
    if (order.otp) {
      navigator.clipboard.writeText(order.otp)
      setCopiedOTP(true)
      setTimeout(() => setCopiedOTP(false), 2000)
    }
  }

  const handleCancelOrder = () => {
    cancelOrder(order.id, 'Cancelled by customer before preparation', user?.name || 'Customer', 'customer')
    addToast(`Order #${order.id} cancelled`)
  }

  const handleDownloadInvoice = () => {
    const lines = [
      `ALL-IN-ONE MARKETPLACE INVOICE`,
      `Order ID: ${order.id}`,
      `Checkout Reference: ${order.checkoutReference || 'N/A'}`,
      `Seller: ${order.businessName || order.sellerId}`,
      `Date: ${new Date(order.createdAt).toLocaleString()}`,
      `Payment Method: ${(order.paymentMethod || 'card').toUpperCase()} (${order.paymentStatus || 'verified'})`,
      `----------------------------------------`,
      ...order.items.map(
        (i) => `${i.productName} x${i.quantity} - $${(i.price * i.quantity).toFixed(2)}`
      ),
      `----------------------------------------`,
      `Delivery Fee: $${(order.deliveryFee ?? 0).toFixed(2)}`,
      `Total: $${order.total.toFixed(2)}`,
    ].join('\n')
    const blob = new Blob([lines], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoice-${order.id}.txt`
    a.click()
    URL.revokeObjectURL(url)
    addToast('Invoice downloaded')
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/orders')}
        className="text-primary hover:underline text-sm font-medium"
      >
        ← Back to Orders
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">Order #{order.id}</h1>
                  {order.checkoutReference && (
                    <Badge variant="outline" className="font-mono text-xs">
                      {order.checkoutReference}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Seller: {order.businessName || order.sellerId} · Placed on{' '}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            {order.cancellationReason && (
              <p className="text-sm text-destructive mt-2">
                Cancellation reason: {order.cancellationReason}
              </p>
            )}
            {order.failureReason && (
              <p className="text-sm text-destructive mt-2">
                Delivery failure reason: {order.failureReason}
              </p>
            )}
          </Card>

          {/* 7-Stage Lifecycle */}
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-6">Delivery Lifecycle</h2>
            {order.status === 'cancelled' || order.status === 'failed' ? (
              <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-sm font-medium">
                Order ended with status: {order.status.toUpperCase()}
              </div>
            ) : (
              <div className="space-y-3">
                {DELIVERY_STAGES.map((stage, idx) => {
                  const completed = idx <= currentStage
                  return (
                    <div key={stage.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            completed
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {completed ? '✓' : idx + 1}
                        </div>
                        {idx < DELIVERY_STAGES.length - 1 && (
                          <div
                            className={`w-0.5 h-6 mt-1 ${
                              idx < currentStage ? 'bg-primary' : 'bg-muted'
                            }`}
                          />
                        )}
                      </div>
                      <div className="pt-0.5">
                        <p
                          className={`text-sm font-medium ${
                            completed ? 'text-foreground' : 'text-muted-foreground'
                          }`}
                        >
                          {stage.name}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {order.trackingNumber && (
              <div className="mt-6 p-4 bg-muted rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Tracking Number</p>
                  <p className="font-mono font-bold">{order.trackingNumber}</p>
                </div>
                {order.deliveryAgentName && (
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Assigned Agent</p>
                    <p className="text-sm font-medium">{order.deliveryAgentName}</p>
                  </div>
                )}
              </div>
            )}

            {showActiveOTP && (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/40 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-xs text-muted-foreground mb-1">
                  Share this 6-digit OTP with your delivery agent to confirm receipt
                </p>
                <div className="flex items-center gap-2">
                  <p className="font-mono font-bold text-2xl text-green-600 dark:text-green-400">
                    {order.otp}
                  </p>
                  <button
                    onClick={handleCopyOTP}
                    className="p-2 hover:bg-green-100 dark:hover:bg-green-900 rounded transition"
                  >
                    {copiedOTP ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-muted-foreground" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Delivery Address</h2>
            <div className="p-4 bg-muted rounded-lg text-sm">
              <p className="font-medium mb-1">{order.deliveryAddress.label}</p>
              <p className="text-muted-foreground">{order.deliveryAddress.street}</p>
              <p className="text-muted-foreground">
                {order.deliveryAddress.city}, {order.deliveryAddress.state}{' '}
                {order.deliveryAddress.zipCode}
              </p>
              <p className="text-muted-foreground">{order.deliveryAddress.country}</p>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 pb-4 border-b last:border-b-0 last:pb-0"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <p className="font-medium">{item.productName}</p>
                    {item.variantName && (
                      <p className="text-xs text-muted-foreground">{item.variantName}</p>
                    )}
                    <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                    <p className="text-sm font-medium mt-1">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div>
          <Card className="p-6 sticky top-20 space-y-4">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <div className="space-y-2 text-sm border-b pb-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>
                  $
                  {(
                    order.subtotal ?? Math.max(0, order.total - (order.deliveryFee ?? 0))
                  ).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>${(order.deliveryFee ?? 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment</span>
                <span className="capitalize">
                  {(order.paymentMethod || 'card').replace(/_/g, ' ')}
                </span>
              </div>
            </div>

            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">${order.total.toFixed(2)}</span>
            </div>

            <div className="space-y-2 pt-2">
              <Button className="w-full" variant="outline" onClick={handleDownloadInvoice}>
                <Download className="w-4 h-4 mr-2" />
                Download Invoice
              </Button>
              {canCancel && (
                <Button
                  className="w-full"
                  variant="destructive"
                  onClick={handleCancelOrder}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Cancel Order
                </Button>
              )}
              <Button
                className="w-full"
                variant="ghost"
                onClick={() => navigate('/support')}
              >
                Report Issue / Complaint
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
