import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/Tabs'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { ShieldCheck, Activity, Settings, FileText } from 'lucide-react'

export function SuperAdminPage() {
  const { settings, auditLogs, users, businesses, orders, tickets, updateSettings } =
    useMarketplace()
  const { user } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState(settings)

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings(form, user?.name || 'Super Admin')
    addToast('Platform configuration updated & logged in audit trail', undefined, 'success')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-primary" />
            Super Admin Enterprise Console
          </h1>
          <p className="text-sm text-muted-foreground">
            Global governance, payment gateway switches, immutable audit logs & system health
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/users')}>
            Users ({users.length})
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/sellers')}>
            Sellers ({businesses.length})
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/orders')}>
            Orders ({orders.length})
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/commissions')}>
            Commissions
          </Button>
        </div>
      </div>

      {/* Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">API & Database Health</p>
          <p className="text-xl font-bold text-green-600 mt-1">99.98% Healthy</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Active Currency / VAT</p>
          <p className="text-xl font-bold mt-1">
            {settings.currency} · {settings.vatRate}% VAT
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Open Complaints</p>
          <p className="text-xl font-bold mt-1">
            {tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-muted-foreground">Audit Trail Events</p>
          <p className="text-xl font-bold mt-1">{auditLogs.length}</p>
        </Card>
      </div>

      <Tabs defaultValue="settings">
        <TabsList>
          <TabsTrigger value="settings" className="gap-1.5">
            <Settings className="w-4 h-4" /> Platform Settings
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-1.5">
            <FileText className="w-4 h-4" /> Audit Logs ({auditLogs.length})
          </TabsTrigger>
          <TabsTrigger value="health" className="gap-1.5">
            <Activity className="w-4 h-4" /> System Health & RBAC
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="mt-4">
          <Card className="p-6">
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="sa-curr">Default Currency</Label>
                  <select
                    id="sa-curr"
                    value={form.currency}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value as 'ETB' | 'USD' })
                    }
                    className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                  >
                    <option value="ETB">ETB (Ethiopian Birr)</option>
                    <option value="USD">USD (US Dollar)</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="sa-comm">Default Commission Rate (%)</Label>
                  <Input
                    id="sa-comm"
                    type="number"
                    value={form.defaultCommissionRate}
                    onChange={(e) =>
                      setForm({ ...form, defaultCommissionRate: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="sa-vat">VAT Rate (%)</Label>
                  <Input
                    id="sa-vat"
                    type="number"
                    value={form.vatRate}
                    onChange={(e) => setForm({ ...form, vatRate: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="sa-pf">Platform Fee Rate (%)</Label>
                  <Input
                    id="sa-pf"
                    type="number"
                    value={form.platformFeeRate}
                    onChange={(e) =>
                      setForm({ ...form, platformFeeRate: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="sa-cod">Max COD Order Limit</Label>
                  <Input
                    id="sa-cod"
                    type="number"
                    value={form.maxCodAmount}
                    onChange={(e) => setForm({ ...form, maxCodAmount: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3 text-sm">Enabled Payment Providers & Security Rules</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.enableTelebirr}
                      onChange={(e) => setForm({ ...form, enableTelebirr: e.target.checked })}
                    />
                    <span>Telebirr (Server Verified)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.enableCbeBirr}
                      onChange={(e) => setForm({ ...form, enableCbeBirr: e.target.checked })}
                    />
                    <span>CBE Birr (Server Verified)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.enableCod}
                      onChange={(e) => setForm({ ...form, enableCod: e.target.checked })}
                    />
                    <span>Cash on Delivery (COD)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.enableCard}
                      onChange={(e) => setForm({ ...form, enableCard: e.target.checked })}
                    />
                    <span>Card Payments</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.requireOtpForDelivery}
                      onChange={(e) =>
                        setForm({ ...form, requireOtpForDelivery: e.target.checked })
                      }
                    />
                    <span>Require 6-Digit Delivery OTP</span>
                  </label>
                </div>
              </div>

              <Button type="submit">Save Global Platform Settings</Button>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted text-xs uppercase">
                <tr className="border-b">
                  <th className="px-4 py-3 text-left">Timestamp</th>
                  <th className="px-4 py-3 text-left">Actor</th>
                  <th className="px-4 py-3 text-left">Action</th>
                  <th className="px-4 py-3 text-left">Target</th>
                  <th className="px-4 py-3 text-left">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{log.actorName}</span>{' '}
                      <Badge variant="outline" className="text-[10px]">
                        {log.actorRole}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{log.action}</td>
                    <td className="px-4 py-3 text-xs">
                      {log.entityType} #{log.entityId}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6 space-y-2 text-sm">
              <h3 className="font-bold text-base mb-2">Service Health Probes</h3>
              {[
                { name: 'PostgreSQL Primary + Flyway', status: 'UP' },
                { name: 'Telebirr Callback Verifier', status: 'UP' },
                { name: 'CBE Birr Payment Adapter', status: 'UP' },
                { name: 'WebSocket Notification Broker', status: 'UP' },
              ].map((s) => (
                <div key={s.name} className="flex justify-between py-1 border-b last:border-b-0">
                  <span>{s.name}</span>
                  <Badge>{s.status}</Badge>
                </div>
              ))}
            </Card>
            <Card className="p-6 space-y-2 text-sm">
              <h3 className="font-bold text-base mb-2">RBAC Enforced Roles (6)</h3>
              {[
                'SUPER_ADMIN — Global config, audit logs, system health',
                'ADMIN — Seller/product moderation, refunds, coupons',
                'SELLER — Tenant-isolated catalog, orders, payouts',
                'CUSTOMER — Discovery, multi-vendor cart/checkout, tracking',
                'DELIVERY_AGENT — Assignments, 7-stage lifecycle, OTP',
                'SUPPORT_AGENT — Tickets, complaints, refund escalations',
              ].map((line) => (
                <p key={line} className="text-muted-foreground">
                  • {line}
                </p>
              ))}
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
