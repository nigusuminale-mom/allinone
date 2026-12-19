import React, { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { BUSINESS_CATEGORY_CONFIG } from '../../constants/categoryConfig'
import type { BusinessCategory } from '../../types'

export function SellerSettingsPage() {
  const { user } = useAuth()
  const { businesses, updateBusinessSettings } = useMarketplace()
  const { addToast } = useToast()
  const primaryBiz = businesses.find((business) => business.sellerId === user?.id)

  const [form, setForm] = useState({
    name: primaryBiz?.name || '',
    category: primaryBiz?.category || ('Restaurant' as BusinessCategory),
    description: primaryBiz?.description || '',
    address: primaryBiz?.address || '',
    phone: primaryBiz?.phone || '',
    open: primaryBiz?.operatingHours.open || '08:00 AM',
    close: primaryBiz?.operatingHours.close || '10:00 PM',
    deliveryAvailable: primaryBiz?.deliveryAvailable ?? true,
    deliveryFee: primaryBiz?.deliveryFee ?? 2.99,
    isOpen: primaryBiz?.isOpen ?? true,
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!primaryBiz) return
    updateBusinessSettings(primaryBiz.businessId, {
      name: form.name,
      category: form.category,
      description: form.description,
      address: form.address,
      phone: form.phone,
      operatingHours: { open: form.open, close: form.close },
      deliveryAvailable: form.deliveryAvailable,
      deliveryFee: Number(form.deliveryFee),
      isOpen: form.isOpen,
    })
    addToast('Business settings saved', undefined, 'success')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Business Settings</h1>
          <p className="text-sm text-muted-foreground">
            Update storefront details, operating hours, delivery availability & verification status
          </p>
        </div>
        <Badge variant="default">
          Verification: {primaryBiz?.verificationStatus || 'verified'}
        </Badge>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bs-name">Business Name</Label>
              <Input
                id="bs-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="bs-cat">Business Type</Label>
              <select
                id="bs-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as BusinessCategory })}
                className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                {(Object.keys(BUSINESS_CATEGORY_CONFIG) as BusinessCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {BUSINESS_CATEGORY_CONFIG[cat].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="bs-phone">Contact Phone</Label>
              <Input
                id="bs-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="bs-fee">Delivery Fee ($)</Label>
              <Input
                id="bs-fee"
                type="number"
                step="0.01"
                value={form.deliveryFee}
                onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="bs-open">Opening Time</Label>
              <Input
                id="bs-open"
                value={form.open}
                onChange={(e) => setForm({ ...form, open: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="bs-close">Closing Time</Label>
              <Input
                id="bs-close"
                value={form.close}
                onChange={(e) => setForm({ ...form, close: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="bs-addr">Physical Address</Label>
            <Input
              id="bs-addr"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="bs-desc">Business Description</Label>
            <textarea
              id="bs-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.deliveryAvailable}
                onChange={(e) => setForm({ ...form, deliveryAvailable: e.target.checked })}
              />
              <span>Delivery Available</span>
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isOpen}
                onChange={(e) => setForm({ ...form, isOpen: e.target.checked })}
              />
              <span>Store Currently Open</span>
            </label>
          </div>

          <Button type="submit">Save Business Settings</Button>
        </form>
      </Card>
    </div>
  )
}
