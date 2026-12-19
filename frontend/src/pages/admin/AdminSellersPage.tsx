import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { Check, X } from 'lucide-react'

export function AdminSellersPage() {
  const { sellers, businesses, updateSellerVerification } = useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Seller & Business Verification</h1>
        <p className="text-sm text-muted-foreground">
          Review business registrations, regulatory documents, and approve or suspend sellers
        </p>
      </div>

      <Card className="overflow-x-auto">
        <div className="p-4 border-b font-semibold">Registered Sellers ({sellers.length})</div>
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Business</th>
              <th className="px-4 py-3 text-left">Products / Orders</th>
              <th className="px-4 py-3 text-left">Revenue</th>
              <th className="px-4 py-3 text-left">Verification</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sellers.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold">{s.businessName}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1">{s.description}</p>
                </td>
                <td className="px-4 py-3 text-xs">
                  {s.productCount} products · {s.orderCount} orders
                </td>
                <td className="px-4 py-3 font-semibold">${s.revenue.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={s.verificationStatus} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateSellerVerification(
                          s.id,
                          'verified',
                          user?.name || 'Admin',
                          user?.role || 'admin'
                        )
                        addToast(`Verified ${s.businessName}`)
                      }}
                    >
                      <Check className="w-4 h-4 mr-1" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        updateSellerVerification(
                          s.id,
                          'rejected',
                          user?.name || 'Admin',
                          user?.role || 'admin'
                        )
                        addToast(`Rejected ${s.businessName}`)
                      }}
                    >
                      <X className="w-4 h-4 mr-1" /> Reject
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Active Marketplace Storefronts ({businesses.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {businesses.map((b) => (
            <div key={b.businessId} className="p-4 border rounded-lg space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{b.name}</span>
                <StatusBadge status={b.verificationStatus || 'verified'} />
              </div>
              <p className="text-xs text-muted-foreground">
                {b.category} · {b.address}
              </p>
              <p className="text-xs text-muted-foreground">
                Delivery: {b.deliveryAvailable ? `$${b.deliveryFee.toFixed(2)}` : 'Pickup only'}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
