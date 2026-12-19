import React, { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { TrendingUp, DollarSign, Percent, AlertCircle } from 'lucide-react'

interface CommissionRate {
  id: string
  category: string
  rate: number
  minOrder: number
  status: 'active' | 'draft'
}

interface CommissionReport {
  id: string
  orderId: string
  sellerName: string
  orderAmount: number
  commissionRate: number
  commissionAmount: number
  status: 'pending' | 'processed' | 'transferred'
  date: string
}

const mockCommissionRates: CommissionRate[] = [
  { id: '1', category: 'Electronics', rate: 8, minOrder: 500, status: 'active' },
  { id: '2', category: 'Clothing & Shoes', rate: 10, minOrder: 250, status: 'active' },
  { id: '3', category: 'Restaurants & Cafes', rate: 12, minOrder: 150, status: 'active' },
  { id: '4', category: 'Pharmacy', rate: 6, minOrder: 100, status: 'active' },
]

const mockCommissionReports: CommissionReport[] = [
  {
    id: '1',
    orderId: 'ORD-1001',
    sellerName: 'Addis TechZone',
    orderAmount: 149.99,
    commissionRate: 8,
    commissionAmount: 12.0,
    status: 'processed',
    date: '2025-01-20',
  },
  {
    id: '2',
    orderId: 'ORD-1002',
    sellerName: 'Habesha Style Street',
    orderAmount: 54.97,
    commissionRate: 10,
    commissionAmount: 5.5,
    status: 'processed',
    date: '2025-02-01',
  },
  {
    id: '3',
    orderId: 'ORD-1003',
    sellerName: 'Yod Abyssinia Kitchen',
    orderAmount: 15.98,
    commissionRate: 12,
    commissionAmount: 1.92,
    status: 'pending',
    date: '2025-02-02',
  },
  {
    id: '4',
    orderId: 'ORD-1004',
    sellerName: 'Gishen Care Pharmacy',
    orderAmount: 21.97,
    commissionRate: 6,
    commissionAmount: 1.32,
    status: 'pending',
    date: '2025-02-03',
  },
]

export function AdminCommissionsPage() {
  const [activeTab, setActiveTab] = useState<'rates' | 'reports'>('rates')
  const [editingRate, setEditingRate] = useState<CommissionRate | null>(null)
  const [newRate, setNewRate] = useState({ category: '', rate: 0, minOrder: 0 })

  const totalCommission = mockCommissionReports
    .filter((r) => r.status === 'processed')
    .reduce((sum, r) => sum + r.commissionAmount, 0)
  const pendingCommission = mockCommissionReports
    .filter((r) => r.status === 'pending')
    .reduce((sum, r) => sum + r.commissionAmount, 0)
  const avgCommissionRate =
    (mockCommissionRates.filter((r) => r.status === 'active').reduce((sum, r) => sum + r.rate, 0) /
      mockCommissionRates.filter((r) => r.status === 'active').length) ||
    0

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Commission Management</h1>
          <p className="text-muted-foreground">Configure commission rates and track commission reports</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Commission</p>
                <p className="text-2xl font-bold">${totalCommission.toFixed(2)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending Commission</p>
                <p className="text-2xl font-bold">${pendingCommission.toFixed(2)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Avg Commission Rate</p>
                <p className="text-2xl font-bold">{avgCommissionRate.toFixed(1)}%</p>
              </div>
              <Percent className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b">
          <button
            onClick={() => setActiveTab('rates')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'rates'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground'
            }`}
          >
            Commission Rates
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'reports'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground'
            }`}
          >
            Commission Reports
          </button>
        </div>

        {/* Commission Rates Tab */}
        {activeTab === 'rates' && (
          <div>
            {/* Add New Rate */}
            <Card className="p-6 mb-8">
              <h2 className="font-bold mb-4">Add New Commission Rate</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    placeholder="Category name"
                    value={newRate.category}
                    onChange={(e) => setNewRate({ ...newRate, category: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="rate">Commission Rate (%)</Label>
                  <Input
                    id="rate"
                    type="number"
                    placeholder="0"
                    value={newRate.rate}
                    onChange={(e) => setNewRate({ ...newRate, rate: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="minOrder">Min Order ($)</Label>
                  <Input
                    id="minOrder"
                    type="number"
                    placeholder="0"
                    value={newRate.minOrder}
                    onChange={(e) => setNewRate({ ...newRate, minOrder: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      if (newRate.category && newRate.rate > 0) {
                        setNewRate({ category: '', rate: 0, minOrder: 0 })
                      }
                    }}
                  >
                    Add Rate
                  </Button>
                </div>
              </div>
            </Card>

            {/* Rates Table */}
            <Card className="overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr className="border-b">
                    <th className="px-6 py-3 text-left text-sm font-semibold">Category</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Rate</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Min Order</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {mockCommissionRates.map((rate) => (
                    <tr key={rate.id} className="hover:bg-muted/50">
                      <td className="px-6 py-4 font-medium">{rate.category}</td>
                      <td className="px-6 py-4">{rate.rate}%</td>
                      <td className="px-6 py-4">${rate.minOrder.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <Badge
                          className={
                            rate.status === 'active'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }
                        >
                          {rate.status.charAt(0).toUpperCase() + rate.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingRate(rate)}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* Commission Reports Tab */}
        {activeTab === 'reports' && (
          <Card className="overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted">
                <tr className="border-b">
                  <th className="px-6 py-3 text-left text-sm font-semibold">Order ID</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Seller</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Order Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Rate</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Commission</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {mockCommissionReports.map((report) => (
                  <tr key={report.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 font-mono text-sm">{report.orderId}</td>
                    <td className="px-6 py-4">{report.sellerName}</td>
                    <td className="px-6 py-4">${report.orderAmount.toFixed(2)}</td>
                    <td className="px-6 py-4">{report.commissionRate}%</td>
                    <td className="px-6 py-4 font-semibold">${report.commissionAmount.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <Badge
                        className={
                          report.status === 'processed'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : report.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        }
                      >
                        {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm">{report.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </div>
  )
}
