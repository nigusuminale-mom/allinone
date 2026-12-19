import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'

export function AdminProductsPage() {
  const { products, moderateProduct } = useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filtered = products.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false
    if (
      search.trim() &&
      !p.name.toLowerCase().includes(search.toLowerCase()) &&
      !p.businessName.toLowerCase().includes(search.toLowerCase())
    ) {
      return false
    }
    return true
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Product Moderation</h1>
        <p className="text-sm text-muted-foreground">
          Approve, reject, or deactivate marketplace listings across all business categories
        </p>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Search product or business..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-input bg-background rounded-md text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
          <option value="archived">Archived</option>
        </select>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Business</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.slice(0, 30).map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-xs">{p.businessName}</td>
                <td className="px-4 py-3 text-xs">{p.businessCategory}</td>
                <td className="px-4 py-3 font-semibold">${p.price.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        moderateProduct(
                          p.id,
                          'active',
                          user?.name || 'Admin',
                          user?.role || 'admin'
                        )
                        addToast(`Approved ${p.name}`)
                      }}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        moderateProduct(
                          p.id,
                          'rejected',
                          user?.name || 'Admin',
                          user?.role || 'admin'
                        )
                        addToast(`Rejected ${p.name}`)
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
