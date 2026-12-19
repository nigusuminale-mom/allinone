import React, { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { Checkbox } from '../../components/ui/Checkbox'
import { EmptyState } from '../../components/EmptyState'
import { useToast } from '../../hooks/useToast'
import { useAuth } from '../../hooks/useAuth'
import { useMarketplace } from '../../context/MarketplaceContext'
import type { Address } from '../../types'
import { Trash2, Edit2, MapPin } from 'lucide-react'

export function AddressesPage() {
  const { addToast } = useToast()
  const { user } = useAuth()
  const { addresses, addAddress, updateAddress, deleteAddress } = useMarketplace()
  const userAddresses = addresses.filter((a) => a.userId === user?.id)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    label: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    isDefault: false,
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.label || !formData.street || !formData.city) {
      addToast('Please fill in all required fields', undefined, 'error')
      return
    }

    if (editingId) {
      updateAddress(editingId, formData)
      addToast('Address updated successfully', undefined, 'success')
      setEditingId(null)
    } else {
      addAddress({
        ...formData,
        userId: user?.id || '1',
      })
      addToast('Address added successfully', undefined, 'success')
      setIsAddingNew(false)
    }

    setFormData({
      label: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      isDefault: false,
    })
  }

  const handleDeleteAddress = (id: string) => {
    deleteAddress(id)
    addToast('Address deleted', undefined, 'success')
  }

  const handleEditAddress = (address: Address) => {
    setFormData({
      label: address.label,
      street: address.street,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      country: address.country,
      isDefault: address.isDefault,
    })
    setEditingId(address.id)
    setIsAddingNew(false)
  }

  const handleSetDefault = (id: string) => {
    updateAddress(id, { isDefault: true })
    addToast('Default address updated', undefined, 'success')
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">My Addresses</h1>
          {!isAddingNew && !editingId && (
            <Button onClick={() => setIsAddingNew(true)}>
              <MapPin className="w-4 h-4 mr-2" />
              Add New Address
            </Button>
          )}
        </div>

        {/* Add/Edit Form */}
        {(isAddingNew || editingId) && (
          <Card className="p-6 mb-8">
            <h2 className="text-lg font-bold mb-4">
              {editingId ? 'Edit Address' : 'Add New Address'}
            </h2>
            <form onSubmit={handleSaveAddress} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="label">Label (Home, Office, etc.)</Label>
                  <Input
                    id="label"
                    name="label"
                    placeholder="Home"
                    value={formData.label}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="col-span-2">
                  <Label htmlFor="street">Street Address</Label>
                  <Input
                    id="street"
                    name="street"
                    placeholder="123 Main Street"
                    value={formData.street}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="San Francisco"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    name="state"
                    placeholder="CA"
                    value={formData.state}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor="zipCode">Zip Code</Label>
                  <Input
                    id="zipCode"
                    name="zipCode"
                    placeholder="94105"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    name="country"
                    placeholder="USA"
                    value={formData.country}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleInputChange}
                />
                <Label htmlFor="isDefault" className="cursor-pointer">
                  Set as default address
                </Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit">
                  {editingId ? 'Update Address' : 'Add Address'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddingNew(false)
                    setEditingId(null)
                    setFormData({
                      label: '',
                      street: '',
                      city: '',
                      state: '',
                      zipCode: '',
                      country: '',
                      isDefault: false,
                    })
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Addresses List */}
        {userAddresses.length === 0 ? (
          <EmptyState
            title="No addresses saved"
            description="Add your first address to get started"
            actionLabel="Add Address"
            onAction={() => setIsAddingNew(true)}
          />
        ) : (
          <div className="grid gap-4">
            {userAddresses.map(address => (
              <Card key={address.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-lg">{address.label}</h3>
                      {address.isDefault && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-muted-foreground">{address.street}</p>
                    <p className="text-muted-foreground">
                      {address.city}, {address.state} {address.zipCode}
                    </p>
                    <p className="text-muted-foreground">{address.country}</p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditAddress(address)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteAddress(address.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                {!address.isDefault && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSetDefault(address.id)}
                  >
                    Set as Default
                  </Button>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
