import React from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Users, Store, TrendingUp, DollarSign, ArrowRight, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const chartData = [
  { date: 'Jan 1', orders: 240, revenue: 2400 },
  { date: 'Jan 2', orders: 221, revenue: 2210 },
  { date: 'Jan 3', orders: 229, revenue: 2290 },
  { date: 'Jan 4', orders: 200, revenue: 2000 },
  { date: 'Jan 5', orders: 320, revenue: 3200 },
  { date: 'Jan 6', orders: 390, revenue: 3900 },
  { date: 'Jan 7', orders: 480, revenue: 4800 },
]

interface RecentActivity {
  id: string
  type: 'order' | 'seller' | 'issue' | 'payment'
  description: string
  timestamp: string
  status?: string
}

const mockRecentActivity: RecentActivity[] = [
  {
    id: '1',
    type: 'seller',
    description: 'New seller registered: Bole TechZone Electronics',
    timestamp: '2 hours ago',
    status: 'pending_approval',
  },
  {
    id: '2',
    type: 'issue',
    description: 'Pharmacy license flagged for EFDA verification',
    timestamp: '5 hours ago',
    status: 'review',
  },
  {
    id: '3',
    type: 'order',
    description: '247 Addis Ababa & Adama orders completed today',
    timestamp: '1 hour ago',
  },
  {
    id: '4',
    type: 'payment',
    description: 'Telebirr & CBE Birr settlements reconciled',
    timestamp: '30 minutes ago',
    status: 'processed',
  },
]

export function AdminDashboardPage() {
  const navigate = useNavigate()

  const stats = {
    totalUsers: 12547,
    activeSellers: 342,
    totalRevenue: 125430.5,
    pendingApprovals: 8,
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform overview and management</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Users</p>
                <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
                <p className="text-xs text-green-600 mt-1">+127 this week</p>
              </div>
              <Users className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Active Sellers</p>
                <p className="text-2xl font-bold">{stats.activeSellers}</p>
                <p className="text-xs text-muted-foreground mt-1">Verified & approved</p>
              </div>
              <Store className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                <p className="text-2xl font-bold">${stats.totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</p>
                <p className="text-xs text-green-600 mt-1">+18% from last month</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-1">Pending Approvals</p>
                <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
                  {stats.pendingApprovals}
                </p>
                <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">Requires action</p>
              </div>
              <AlertCircle className="w-8 h-8 text-yellow-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Revenue Chart */}
        <Card className="p-6 mb-8">
          <h2 className="text-lg font-bold mb-6">Platform Revenue</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground) / 0.2)" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#3b82f6" name="Revenue ($)" />
              <Bar dataKey="orders" fill="#8b5cf6" name="Orders (#)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <Card>
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-lg font-bold">Recent Activity</h2>
                <Button size="sm" variant="ghost">
                  View All <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
              <div className="divide-y">
                {mockRecentActivity.map((activity) => (
                  <div key={activity.id} className="p-6 hover:bg-muted/50">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          activity.type === 'seller'
                            ? 'bg-purple-100 dark:bg-purple-900/30'
                            : activity.type === 'issue'
                              ? 'bg-red-100 dark:bg-red-900/30'
                              : activity.type === 'payment'
                                ? 'bg-green-100 dark:bg-green-900/30'
                                : 'bg-blue-100 dark:bg-blue-900/30'
                        }`}
                      >
                        {activity.type === 'seller' && <Store className="w-5 h-5 text-purple-600" />}
                        {activity.type === 'issue' && <AlertCircle className="w-5 h-5 text-red-600" />}
                        {activity.type === 'payment' && <DollarSign className="w-5 h-5 text-green-600" />}
                        {activity.type === 'order' && <TrendingUp className="w-5 h-5 text-blue-600" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold">{activity.description}</p>
                        <p className="text-sm text-muted-foreground mt-1">{activity.timestamp}</p>
                      </div>
                      {activity.status && (
                        <Badge
                          className={
                            activity.status === 'pending_approval'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              : activity.status === 'review'
                                ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                                : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          }
                        >
                          {activity.status.replace(/_/g, ' ')}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => navigate('/admin/sellers')}
                >
                  <Store className="w-4 h-4 mr-2" />
                  Approve Sellers
                  {stats.pendingApprovals > 0 && (
                    <Badge className="ml-auto">{stats.pendingApprovals}</Badge>
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => navigate('/admin/products')}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Review Products
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => navigate('/admin/commissions')}
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Commission Rates
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => navigate('/admin/transactions')}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Transactions
                </Button>
              </div>
            </Card>

            <Card className="p-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                <strong>Platform Health:</strong> All systems operational. Last sync 2 minutes ago.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
