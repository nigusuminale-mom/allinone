import React, { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useToast } from '../../hooks/useToast'

export function AdminCouponsPage() {
  const { coupons, createCoupon, toggleCoupon } = useMarketplace()
  const { addToast } = useToast()

  const [form, setForm] = useState({
    code: '',
    discount: 15,
    type: 'percentage' as 'percentage' | 'fixed',
    minOrder: 25,
    maxUses: 500,
    expiresAt: '2026-12-31',
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.code.trim() || form.discount <= 0) {
      addToast('Enter a valid coupon code and positive discount', undefined, 'error')
      return
    }
    createCoupon({
      code: form.code.trim().toUpperCase(),
      discount: form.discount,
      type: form.type,
      minOrder: form.minOrder,
      maxUses: form.maxUses,
      expiresAt: form.expiresAt,
      isActive: true,
    })
    setForm({ ...form, code: '' })
    addToast('Promotion coupon created', undefined, 'success')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Promotions & Coupons Management</h1>
        <p className="text-sm text-muted-foreground">
          Create marketplace-wide discount codes and manage active campaigns
        </p>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Create New Coupon</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div>
            <Label htmlFor="cp-code">Code</Label>
            <Input
              id="cp-code"
              placeholder="ETHIO20"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              required
            />
          </div>
          <div>
            <Label htmlFor="cp-type">Type</Label>
            <select
              id="cp-type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as 'percentage' | 'fixed' })}
              className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed ($)</option>
            </select>
          </div>
          <div>
            <Label htmlFor="cp-disc">Discount</Label>
            <Input
              id="cp-disc"
              type="number"
              value={form.discount}
              onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })}
              required
            />
          </div>
          <div>
            <Label htmlFor="cp-min">Min Order ($)</Label>
            <Input
              id="cp-min"
              type="number"
              value={form.minOrder}
              onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label htmlFor="cp-exp">Expires</Label>
            <Input
              id="cp-exp"
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </div>
          <Button type="submit">Create Coupon</Button>
        </form>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Code</th>
              <th className="px-4 py-3 text-left">Discount</th>
              <th className="px-4 py-3 text-left">Min Order</th>
              <th className="px-4 py-3 text-left">Usage</th>
              <th className="px-4 py-3 text-left">Expires</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Toggle</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono font-bold">{c.code}</td>
                <td className="px-4 py-3">
                  {c.type === 'percentage' ? `${c.discount}%` : `$${c.discount.toFixed(2)}`}
                </td>
                <td className="px-4 py-3">${c.minOrder}</td>
                <td className="px-4 py-3">
                  {c.usedCount} / {c.maxUses}
                </td>
                <td className="px-4 py-3 text-xs">{c.expiresAt}</td>
                <td className="px-4 py-3">
                  <Badge variant={c.isActive ? 'default' : 'secondary'}>
                    {c.isActive ? 'Active' : 'Paused'}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      toggleCoupon(c.id)
                      addToast(`Coupon ${c.code} ${c.isActive ? 'paused' : 'activated'}`)
                    }}
                  >
                    {c.isActive ? 'Pause' : 'Activate'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
