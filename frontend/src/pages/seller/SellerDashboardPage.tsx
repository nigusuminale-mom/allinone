import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Package, ShoppingCart, Star, AlertTriangle } from 'lucide-react'

const chartData = [
  { name: 'Mon', revenue: 4000, orders: 24 },
  { name: 'Tue', revenue: 3000, orders: 18 },
  { name: 'Wed', revenue: 5000, orders: 32 },
  { name: 'Thu', revenue: 4500, orders: 28 },
  { name: 'Fri', revenue: 6000, orders: 35 },
  { name: 'Sat', revenue: 7000, orders: 42 },
  { name: 'Sun', revenue: 5500, orders: 30 },
]

export function SellerDashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { orders, products, businesses, sellers } = useMarketplace()
  const ownedBusinessIds = new Set([
    ...businesses.filter((business) => business.sellerId === user?.id).map((business) => business.businessId),
    ...sellers.filter((seller) => seller.userId === user?.id).map((seller) => seller.businessId),
  ])
  const sellerProducts = products.filter((product) => ownedBusinessIds.has(product.businessId))

  const lowStockCount = sellerProducts.filter((p) => p.stock <= (p.lowStockThreshold ?? 15)).length
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0)

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Manage your storefront, inventory, orders, analytics & payouts
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/seller/onboarding')}>
            Onboarding / KYC
          </Button>
          <Button onClick={() => navigate('/seller/products')}>Manage Products</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Order Volume</p>
              <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
              <p className="text-xs text-green-600 mt-1">+12% from last month</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600 opacity-30" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Active Orders</p>
              <p className="text-2xl font-bold">{orders.length}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {orders.filter((o) => o.status === 'pending').length} pending acceptance
              </p>
            </div>
            <ShoppingCart className="w-8 h-8 text-blue-600 opacity-30" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Catalog Products</p>
                <p className="text-2xl font-bold">{sellerProducts.length}</p>
              <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> {lowStockCount} low stock
              </p>
            </div>
            <Package className="w-8 h-8 text-purple-600 opacity-30" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Store Rating</p>
              <p className="text-2xl font-bold">4.8</p>
              <p className="text-xs text-muted-foreground mt-1">Verified Merchant</p>
            </div>
            <Star className="w-8 h-8 text-yellow-500 opacity-40" />
          </div>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-6">Revenue This Week</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenue" fill="#3b82f6" name="Revenue ($)" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Recent Customer Orders</h2>
            <div className="space-y-3">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  onClick={() => navigate('/seller/orders')}
                  className="flex items-center justify-between p-3 hover:bg-muted rounded-lg cursor-pointer transition border border-border"
                >
                  <div>
                    <p className="font-medium">
                      Order #{order.id} · {order.businessName || 'Store'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {order.customerName || 'Customer'} · {order.items.length} item(s)
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="font-semibold">${order.total.toFixed(2)}</p>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => navigate('/seller/orders')}
            >
              View All Orders
            </Button>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => navigate('/seller/products')}
              >
                Manage & Add Products
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => navigate('/seller/orders')}
              >
                Order Fulfillment Queue
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => navigate('/seller/analytics')}
              >
                Sales & Commission Analytics
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => navigate('/seller/payouts')}
              >
                Payouts & Settlement History
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => navigate('/seller/settings')}
              >
                Business Profile & Hours
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
