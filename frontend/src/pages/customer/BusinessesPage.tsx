import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMarketplace } from '../../context/MarketplaceContext'
import BusinessCard from '../../components/BusinessCard'
import { Input } from '../../components/ui/Input'
import { Card } from '../../components/ui/Card'
import { BUSINESS_CATEGORY_CONFIG } from '../../constants/categoryConfig'
import type { BusinessCategory } from '../../types'

export function BusinessesPage() {
  const { businesses } = useMarketplace()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [onlyOpen, setOnlyOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return businesses.filter((b) => {
      if (category !== 'all' && b.category !== category) return false
      if (onlyOpen && !b.isOpen) return false
      if (
        q &&
        !b.name.toLowerCase().includes(q) &&
        !b.description.toLowerCase().includes(q) &&
        !b.address.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [businesses, search, category, onlyOpen])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Explore Businesses & Stores</h1>
        <p className="text-muted-foreground text-sm">
          Discover verified restaurants, cafes, supermarkets, electronics, fashion, hardware, and
          pharmacies.
        </p>
      </div>

      <Card className="p-4 flex flex-col md:flex-row gap-4 items-center">
        <Input
          placeholder="Search shop name, location, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 border border-input bg-background rounded-md text-sm w-full md:w-56"
        >
          <option value="all">All Categories</option>
          {(Object.keys(BUSINESS_CATEGORY_CONFIG) as BusinessCategory[]).map((cat) => (
            <option key={cat} value={cat}>
              {BUSINESS_CATEGORY_CONFIG[cat].emoji} {BUSINESS_CATEGORY_CONFIG[cat].label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm whitespace-nowrap cursor-pointer">
          <input
            type="checkbox"
            checked={onlyOpen}
            onChange={(e) => setOnlyOpen(e.target.checked)}
          />
          <span>Open Now</span>
        </label>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((business) => (
          <BusinessCard
            key={business.businessId}
            business={business}
            onClick={() => navigate(`/businesses/${business.businessId}`)}
          />
        ))}
      </div>
    </div>
  )
}
