import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'

export function DeliveryEarningsPage() {
  const { deliveryAgents, deliveryAssignments } = useMarketplace()
  const agent = deliveryAgents[0]
  const completed = deliveryAssignments.filter((d) => d.status === 'delivered')
  const sessionEarnings = completed.reduce((sum, d) => sum + d.deliveryFee, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Delivery Earnings & History</h1>
        <p className="text-sm text-muted-foreground">
          Track completed deliveries, fees earned, and payout settlement history
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <p className="text-xs text-muted-foreground">Cumulative Earnings</p>
          <p className="text-3xl font-bold mt-1 text-green-600">
            ${((agent?.earnings || 0) + sessionEarnings).toFixed(2)}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-xs text-muted-foreground">Completed Deliveries (Session)</p>
          <p className="text-3xl font-bold mt-1">{completed.length}</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs text-muted-foreground">Session Delivery Fees</p>
          <p className="text-3xl font-bold mt-1">${sessionEarnings.toFixed(2)}</p>
        </Card>
      </div>

      <Card className="overflow-x-auto">
        <div className="p-4 border-b font-semibold">Delivery History</div>
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Delivery ID</th>
              <th className="px-4 py-3 text-left">Order</th>
              <th className="px-4 py-3 text-left">Business</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Payment</th>
              <th className="px-4 py-3 text-left">Fee Earned</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {deliveryAssignments.map((d) => (
              <tr key={d.id}>
                <td className="px-4 py-3 font-mono text-xs">{d.id}</td>
                <td className="px-4 py-3 font-mono text-xs">{d.orderId}</td>
                <td className="px-4 py-3">{d.businessName}</td>
                <td className="px-4 py-3">{d.customerName}</td>
                <td className="px-4 py-3 capitalize">{d.paymentMethod.replace(/_/g, ' ')}</td>
                <td className="px-4 py-3 font-semibold">${d.deliveryFee.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={d.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
