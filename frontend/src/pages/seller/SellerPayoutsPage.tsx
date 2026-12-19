import React, { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { DollarSign, TrendingUp, Clock, CheckCircle } from 'lucide-react'
import { useMarketplace } from '../../context/MarketplaceContext'
import type { Payout } from '../../types'

function getStatusIcon(status: string) {
  switch (status) {
    case 'completed':
      return <CheckCircle className="w-4 h-4 text-green-600" />
    case 'processing':
      return <Clock className="w-4 h-4 text-blue-600" />
    case 'pending':
      return <Clock className="w-4 h-4 text-yellow-600" />
    case 'failed':
      return <TrendingUp className="w-4 h-4 text-red-600" />
    default:
      return null
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'processing':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'failed':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export function SellerPayoutsPage() {
  const { payouts } = useMarketplace()
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null)

  const totalEarnings = payouts
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0)
  const pendingAmount = payouts
    .filter((p) => p.status === 'pending' || p.status === 'processing')
    .reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Payouts</h1>
          <p className="text-muted-foreground">Track your earnings and payouts</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Earned</p>
                <p className="text-2xl font-bold">${totalEarnings.toFixed(2)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending/Processing</p>
                <p className="text-2xl font-bold">${pendingAmount.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground mt-1">{payouts.filter((p) => p.status !== 'completed' && p.status !== 'failed').length} payouts</p>
              </div>
              <Clock className="w-8 h-8 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Last Payout</p>
                <p className="text-2xl font-bold">
                  $
                  {payouts
                    .filter((p) => p.status === 'completed')
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]?.amount.toFixed(2) || '0.00'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {payouts
                    .filter((p) => p.status === 'completed')
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]?.createdAt.slice(0, 10) || 'N/A'}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Payout Settings */}
        <Card className="p-6 mb-8">
          <h2 className="text-lg font-bold mb-4">Payout Method</h2>
          <div className="flex items-start justify-between">
            <div>
              <p className="font-medium">Bank Account</p>
              <p className="text-sm text-muted-foreground">****1234</p>
              <p className="text-xs text-muted-foreground mt-1">HDFC Bank</p>
            </div>
            <Button variant="outline" size="sm">
              Change
            </Button>
          </div>
        </Card>

        {/* Payouts Table */}
        <Card className="overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted">
              <tr className="border-b">
                <th className="px-6 py-3 text-left text-sm font-semibold">Amount</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Method</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Transaction ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {payouts.map((payout) => (
                <tr key={payout.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 font-medium">${payout.amount.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(payout.status)}
                      <Badge className={getStatusColor(payout.status)}>
                        {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">{payout.createdAt.slice(0, 10)}</td>
                  <td className="px-6 py-4 text-sm">{payout.method || 'Not specified'}</td>
                  <td className="px-6 py-4 text-sm font-mono text-xs">
                    {payout.referenceCode || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPayout(payout)}
                    >
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Payout Detail Modal (Simple Card) */}
        {selectedPayout && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <div className="p-6 border-b flex justify-between items-center">
                <h3 className="font-bold">Payout Details</h3>
                <button
                  onClick={() => setSelectedPayout(null)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-semibold">${selectedPayout.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className={getStatusColor(selectedPayout.status)}>
                    {selectedPayout.status.charAt(0).toUpperCase() + selectedPayout.status.slice(1)}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-mono text-sm">{selectedPayout.createdAt.slice(0, 10)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Method:</span>
                  <span>{selectedPayout.method || 'Not specified'}</span>
                </div>
                {selectedPayout.referenceCode && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction ID:</span>
                    <span className="font-mono text-sm">{selectedPayout.referenceCode}</span>
                  </div>
                )}
              </div>
              <div className="p-6 border-t">
                <Button variant="outline" onClick={() => setSelectedPayout(null)} className="w-full">
                  Close
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
