import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const SALES_SERIES = {
  daily: [
    { label: '9 AM', sales: 320, commission: 32 },
    { label: '12 PM', sales: 890, commission: 89 },
    { label: '3 PM', sales: 640, commission: 64 },
    { label: '6 PM', sales: 1420, commission: 142 },
    { label: '9 PM', sales: 980, commission: 98 },
  ],
  weekly: [
    { label: 'Mon', sales: 2400, commission: 240 },
    { label: 'Tue', sales: 1950, commission: 195 },
    { label: 'Wed', sales: 3100, commission: 310 },
    { label: 'Thu', sales: 2800, commission: 280 },
    { label: 'Fri', sales: 4200, commission: 420 },
    { label: 'Sat', sales: 4950, commission: 495 },
    { label: 'Sun', sales: 3600, commission: 360 },
  ],
  monthly: [
    { label: 'Week 1', sales: 18400, commission: 1840 },
    { label: 'Week 2', sales: 22100, commission: 2210 },
    { label: 'Week 3', sales: 19800, commission: 1980 },
    { label: 'Week 4', sales: 26500, commission: 2650 },
  ],
}

export function SellerAnalyticsPage() {
  const { user } = useAuth()
  const { products, orders, settings, businesses, sellers } = useMarketplace()
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly')

  const ownedBusinessIds = new Set([
    ...businesses.filter((business) => business.sellerId === user?.id).map((business) => business.businessId),
    ...sellers.filter((seller) => seller.userId === user?.id).map((seller) => seller.businessId),
  ])
  const sellerProducts = products.filter((product) => ownedBusinessIds.has(product.businessId))
  const data = SALES_SERIES[period]
  const totalSales = data.reduce((s, d) => s + d.sales, 0)
  const totalCommission = data.reduce((s, d) => s + d.commission, 0)
  const bestSellers = [...sellerProducts].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 5)
  const lowStock = sellerProducts.filter((p) => p.stock <= (p.lowStockThreshold ?? 20))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Seller Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Daily, weekly & monthly sales, best sellers, low stock, and commission deductions
          </p>
        </div>
        <div className="flex gap-2">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize ${
                period === p ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Gross Sales ({period})</p>
          <p className="text-2xl font-bold mt-1">${totalSales.toLocaleString()}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">
            Commission Deducted ({settings.defaultCommissionRate}%)
          </p>
          <p className="text-2xl font-bold mt-1 text-amber-600">
            -${totalCommission.toLocaleString()}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Net Earnings</p>
          <p className="text-2xl font-bold mt-1 text-green-600">
            ${(totalSales - totalCommission).toLocaleString()}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Tracked Orders</p>
          <p className="text-2xl font-bold mt-1">{orders.length}</p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4 capitalize">{period} Sales & Commission Breakdown</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="sales" fill="#3b82f6" name="Gross Sales ($)" />
            <Bar dataKey="commission" fill="#f59e0b" name="Commission ($)" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Best-Selling Products</h2>
          <div className="space-y-3">
            {bestSellers.map((p) => (
              <div key={p.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-b-0">
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.businessName}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${p.price.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{p.reviewCount} orders/reviews</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Low-Stock Alerts ({lowStock.length})</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">All inventory levels are healthy.</p>
          ) : (
            <div className="space-y-3">
              {lowStock.slice(0, 6).map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-b-0">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.businessName}</p>
                  </div>
                  <Badge variant={p.stock === 0 ? 'destructive' : 'secondary'}>
                    {p.stock} left
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
