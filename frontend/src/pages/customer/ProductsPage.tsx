import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../../components/ProductCard'
import { useCart } from '../../hooks/useCart'
import { useToast } from '../../hooks/useToast'
import { useMarketplace } from '../../context/MarketplaceContext'
import { Card, CardContent } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { BUSINESS_CATEGORY_CONFIG } from '../../constants/categoryConfig'
import type { BusinessCategory } from '../../types'

const PAGE_SIZE = 9

export function ProductsPage() {
  const { products, businesses } = useMarketplace()
  const { addItem } = useCart()
  const { addToast } = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'all'
  )
  const [selectedBusiness, setSelectedBusiness] = useState<string>(
    searchParams.get('business') || 'all'
  )
  const [onlyOffers, setOnlyOffers] = useState(searchParams.get('offer') === 'true')
  const [onlyInStock, setOnlyInStock] = useState(false)
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(500)
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'newest'>(
    (searchParams.get('sort') as 'popular' | 'price_asc' | 'price_desc' | 'newest') || 'popular'
  )
  const [page, setPage] = useState(1)

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '')
    setSelectedCategory(searchParams.get('category') || 'all')
    setSelectedBusiness(searchParams.get('business') || 'all')
    setOnlyOffers(searchParams.get('offer') === 'true')
    const s = searchParams.get('sort')
    if (s === 'popular' || s === 'price_asc' || s === 'price_desc' || s === 'newest') {
      setSortBy(s)
    }
    setPage(1)
  }, [searchParams])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = products.filter((p) => {
      if (p.status !== 'active' || p.isVisible === false) return false
      if (p.price < minPrice || p.price > maxPrice) return false
      if (onlyInStock && p.stock <= 0) return false
      if (onlyOffers && !(p.originalPrice && p.originalPrice > p.price)) return false
      if (
        selectedCategory !== 'all' &&
        p.businessCategory.toLowerCase() !== selectedCategory.toLowerCase() &&
        p.category.toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false
      }
      if (selectedBusiness !== 'all' && p.businessId !== selectedBusiness) return false
      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.businessName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        if (!matches) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price
      if (sortBy === 'price_desc') return b.price - a.price
      if (sortBy === 'newest') return (b.createdAt || b.id).localeCompare(a.createdAt || a.id)
      return b.rating * b.reviewCount - a.rating * a.reviewCount
    })
  }, [
    products,
    searchQuery,
    minPrice,
    maxPrice,
    onlyInStock,
    onlyOffers,
    selectedCategory,
    selectedBusiness,
    sortBy,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const paginatedProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleReset = () => {
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedBusiness('all')
    setOnlyOffers(false)
    setOnlyInStock(false)
    setMinPrice(0)
    setMaxPrice(500)
    setSortBy('popular')
    setPage(1)
    setSearchParams({})
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Filters Sidebar */}
      <Card className="h-fit">
        <CardContent className="p-6 space-y-5">
          <div>
            <h3 className="font-semibold mb-2 text-sm">Global Search</h3>
            <Input
              type="text"
              placeholder="Name, category, shop..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
            />
          </div>

          <div>
            <h3 className="font-semibold mb-2 text-sm">Business Category</h3>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value)
                setPage(1)
              }}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
            >
              <option value="all">All Categories</option>
              {(Object.keys(BUSINESS_CATEGORY_CONFIG) as BusinessCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {BUSINESS_CATEGORY_CONFIG[cat].emoji} {BUSINESS_CATEGORY_CONFIG[cat].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <h3 className="font-semibold mb-2 text-sm">Seller / Business</h3>
            <select
              value={selectedBusiness}
              onChange={(e) => {
                setSelectedBusiness(e.target.value)
                setPage(1)
              }}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
            >
              <option value="all">All Businesses</option>
              {businesses.map((b) => (
                <option key={b.businessId} value={b.businessId}>
                  {b.name} ({b.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <h3 className="font-semibold mb-2 text-sm">Price Range</h3>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-muted-foreground">Min: ${minPrice}</label>
                <Input
                  type="range"
                  min="0"
                  max="500"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(Number(e.target.value))
                    setPage(1)
                  }}
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Max: ${maxPrice}</label>
                <Input
                  type="range"
                  min="0"
                  max="500"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value))
                    setPage(1)
                  }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => {
                  setOnlyInStock(e.target.checked)
                  setPage(1)
                }}
              />
              <span>In stock only</span>
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={onlyOffers}
                onChange={(e) => {
                  setOnlyOffers(e.target.checked)
                  setPage(1)
                }}
              />
              <span>Special offers / discounts</span>
            </label>
          </div>

          <Button variant="outline" className="w-full" onClick={handleReset}>
            Reset Filters
          </Button>
        </CardContent>
      </Card>

      {/* Product Grid */}
      <div className="lg:col-span-3 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{filteredProducts.length}</span>{' '}
            products
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as typeof sortBy)
                setPage(1)
              }}
              className="px-3 py-1.5 border border-input bg-background rounded-md text-sm"
            >
              <option value="popular">Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {paginatedProducts.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No products matched your filters.</p>
            <Button variant="outline" onClick={handleReset}>
              Clear Filters
            </Button>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={(p) => {
                    addItem(p, 1)
                    addToast(`Added ${p.name} to cart`)
                  }}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground px-2">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
