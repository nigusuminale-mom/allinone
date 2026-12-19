import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/Tabs'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'

export function AdminTransactionsPage() {
  const { transactions, refunds, processRefund } = useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Transactions & Refund Management</h1>
        <p className="text-sm text-muted-foreground">
          Monitor Telebirr, CBE Birr, COD & Card payment verifications and process refunds
        </p>
      </div>

      <Tabs defaultValue="transactions">
        <TabsList>
          <TabsTrigger value="transactions">
            Payment Transactions ({transactions.length})
          </TabsTrigger>
          <TabsTrigger value="refunds">Refund Queue ({refunds.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="mt-4">
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted text-xs uppercase">
                <tr className="border-b">
                  <th className="px-4 py-3 text-left">Transaction</th>
                  <th className="px-4 py-3 text-left">Order / Checkout</th>
                  <th className="px-4 py-3 text-left">Provider</th>
                  <th className="px-4 py-3 text-left">Callback Verified</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-mono text-xs">{t.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs">{t.orderId}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {t.checkoutReference || '-'}
                      </p>
                    </td>
                    <td className="px-4 py-3 capitalize">{t.provider.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3">
                      <Badge variant={t.verifiedViaCallback ? 'default' : 'secondary'}>
                        {t.verifiedViaCallback ? 'Server Verified' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-semibold">${t.amount.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        <TabsContent value="refunds" className="mt-4">
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted text-xs uppercase">
                <tr className="border-b">
                  <th className="px-4 py-3 text-left">Refund ID</th>
                  <th className="px-4 py-3 text-left">Order</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Reason</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {refunds.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-mono text-xs">{r.id}</td>
                    <td className="px-4 py-3 font-mono text-xs">{r.orderId}</td>
                    <td className="px-4 py-3">{r.customerName}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{r.reason}</td>
                    <td className="px-4 py-3 font-semibold">${r.amount.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3">
                      {r.status === 'requested' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              processRefund(
                                r.id,
                                'completed',
                                user?.name || 'Admin',
                                user?.role || 'admin'
                              )
                              addToast(`Refund ${r.id} approved & completed`)
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              processRefund(
                                r.id,
                                'rejected',
                                user?.name || 'Admin',
                                user?.role || 'admin'
                              )
                              addToast(`Refund ${r.id} rejected`)
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
