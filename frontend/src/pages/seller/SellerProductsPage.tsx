import React, { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Badge } from '../../components/ui/Badge'
import { StatusBadge } from '../../components/StatusBadge'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { BUSINESS_CATEGORY_CONFIG } from '../../constants/categoryConfig'
import type { BusinessCategory, Product } from '../../types'
import { Plus, Edit2, Archive, Trash2, Eye, EyeOff } from 'lucide-react'

export function SellerProductsPage() {
  const { user } = useAuth()
  const { products, businesses, addProduct, updateProduct, deleteProduct } = useMarketplace()
  const { addToast } = useToast()
  const ownedBusinesses = businesses.filter((business) => business.sellerId === user?.id)
  const ownedBusinessIds = new Set(ownedBusinesses.map((business) => business.businessId))

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    originalPrice: 0,
    category: 'General',
    subcategory: '',
    stock: 25,
    businessId: ownedBusinesses[0]?.businessId || '',
    imageUrl: 'https://picsum.photos/seed/newproduct/400/300',
    availableFrom: '08:00',
    availableUntil: '22:00',
  })

  const filtered = products.filter((p) => ownedBusinessIds.has(p.businessId)).filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => {
    setEditingId(null)
    setFormData({
      name: '',
      description: '',
      price: 19.99,
      originalPrice: 0,
      category: 'General',
      subcategory: '',
      stock: 25,
      businessId: ownedBusinesses[0]?.businessId || '',
      imageUrl: 'https://picsum.photos/seed/newproduct/400/300',
      availableFrom: '08:00',
      availableUntil: '22:00',
    })
    setShowForm(true)
  }

  const openEdit = (p: Product) => {
    setEditingId(p.id)
    setFormData({
      name: p.name,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice || 0,
      category: p.category,
      subcategory: p.subcategory || '',
      stock: p.stock,
      businessId: p.businessId,
      imageUrl: p.images[0] || '',
      availableFrom: p.availableFrom || '08:00',
      availableUntil: p.availableUntil || '22:00',
    })
    setShowForm(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim() || formData.price <= 0) {
      addToast('Please provide a valid product name and positive price', undefined, 'error')
      return
    }
    const biz = ownedBusinesses.find((b) => b.businessId === formData.businessId)

    if (editingId) {
      updateProduct(editingId, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: formData.price,
        originalPrice: formData.originalPrice > formData.price ? formData.originalPrice : undefined,
        category: formData.category,
        subcategory: formData.subcategory || undefined,
        stock: formData.stock,
        images: [formData.imageUrl || 'https://picsum.photos/seed/product/400/300'],
        availableFrom: formData.availableFrom,
        availableUntil: formData.availableUntil,
      })
      addToast('Product updated', undefined, 'success')
    } else {
      addProduct({
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: formData.price,
        originalPrice: formData.originalPrice > formData.price ? formData.originalPrice : undefined,
        images: [formData.imageUrl || 'https://picsum.photos/seed/product/400/300'],
        category: formData.category,
        subcategory: formData.subcategory || undefined,
        sellerId: user?.id || '',
        sellerName: biz?.name || 'Seller Store',
        stock: formData.stock,
        tags: [formData.category],
        status: 'active',
        isVisible: true,
        businessId: biz?.businessId || '',
        businessName: biz?.name || 'Seller Store',
        businessCategory: (biz?.category || 'Other') as BusinessCategory,
        deliveryFee: biz?.deliveryFee ?? 2.99,
        availableFrom: formData.availableFrom,
        availableUntil: formData.availableUntil,
      })
      addToast('Product created and published', undefined, 'success')
    }
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Product & Inventory Management</h1>
          <p className="text-sm text-muted-foreground">
            Create, edit, archive, toggle visibility, and monitor low-stock inventory
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Add New Product
        </Button>
      </div>

      {showForm && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h2>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sp-name">Product Name</Label>
              <Input
                id="sp-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="sp-biz">Business / Storefront</Label>
              <select
                id="sp-biz"
                value={formData.businessId}
                onChange={(e) => setFormData({ ...formData, businessId: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                {ownedBusinesses.map((b) => (
                  <option key={b.businessId} value={b.businessId}>
                    {b.name} ({BUSINESS_CATEGORY_CONFIG[b.category].label})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="sp-cat">Category</Label>
              <Input
                id="sp-cat"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="sp-subcat">Subcategory</Label>
              <Input
                id="sp-subcat"
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                placeholder="Optional subcategory"
              />
            </div>
            <div>
              <Label htmlFor="sp-price">Selling Price ($)</Label>
              <Input
                id="sp-price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                required
              />
            </div>
            <div>
              <Label htmlFor="sp-orig">Original / Compare-at Price ($)</Label>
              <Input
                id="sp-orig"
                type="number"
                step="0.01"
                value={formData.originalPrice}
                onChange={(e) =>
                  setFormData({ ...formData, originalPrice: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label htmlFor="sp-stock">Available Stock</Label>
              <Input
                id="sp-stock"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                required
              />
            </div>
            <div>
              <Label htmlFor="sp-img">Primary Image URL</Label>
              <Input
                id="sp-img"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="sp-from">Available From (Schedule)</Label>
              <Input
                id="sp-from"
                type="time"
                value={formData.availableFrom}
                onChange={(e) => setFormData({ ...formData, availableFrom: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="sp-until">Available Until (Schedule)</Label>
              <Input
                id="sp-until"
                type="time"
                value={formData.availableUntil}
                onChange={(e) => setFormData({ ...formData, availableUntil: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="sp-desc">Description</Label>
              <textarea
                id="sp-desc"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                required
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button type="submit">{editingId ? 'Save Changes' : 'Create Product'}</Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-4">
        <Input
          placeholder="Search products by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Business</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Stock</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.slice(0, 25).map((p) => (
              <tr key={p.id} className="hover:bg-muted/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.category}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs">{p.businessName}</td>
                <td className="px-4 py-3 font-semibold">${p.price.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={p.stock <= 10 ? 'text-destructive font-semibold' : ''}>
                    {p.stock}
                  </span>
                  {p.stock <= 10 && (
                    <Badge variant="secondary" className="ml-2 text-[10px]">
                      Low
                    </Badge>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Edit"
                      onClick={() => openEdit(p)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Toggle visibility"
                      onClick={() => {
                        updateProduct(p.id, { isVisible: p.isVisible === false })
                        addToast(
                          p.isVisible === false ? 'Product is now visible' : 'Product hidden'
                        )
                      }}
                    >
                      {p.isVisible === false ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Archive"
                      onClick={() => {
                        updateProduct(p.id, { status: 'archived' })
                        addToast('Product archived')
                      }}
                    >
                      <Archive className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Delete"
                      onClick={() => {
                        deleteProduct(p.id)
                        addToast('Product deleted')
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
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
