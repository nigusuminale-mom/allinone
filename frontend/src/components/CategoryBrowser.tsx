import type { ComponentType } from 'react'
import { useNavigate } from 'react-router-dom'
import type { BusinessCategory } from '../types'
import { BUSINESS_CATEGORY_CONFIG } from '../constants/categoryConfig'
import { useMarketplace } from '../context/MarketplaceContext'
import {
  UtensilsCrossed,
  Coffee,
  Flame,
  ShoppingBasket,
  Smartphone,
  Footprints,
  Shirt,
  Sparkles,
  Wrench,
  Pill,
  Store,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react'

interface CategoryBrowserProps {
  onCategorySelect: (category: BusinessCategory) => void
  selectedCategory?: BusinessCategory
  variant?: 'page' | 'popover'
  onClose?: () => void
}

const categories: BusinessCategory[] = [
  'Restaurant',
  'Cafe',
  'FoodVendor',
  'Grocery',
  'Electronics',
  'Shoes',
  'Clothing',
  'Beauty',
  'Hardware',
  'Pharmacy',
  'Other',
]

export const CATEGORY_ICONS: Record<BusinessCategory, ComponentType<{ className?: string }>> = {
  Restaurant: UtensilsCrossed,
  Cafe: Coffee,
  FoodVendor: Flame,
  Grocery: ShoppingBasket,
  Electronics: Smartphone,
  Shoes: Footprints,
  Clothing: Shirt,
  Beauty: Sparkles,
  Hardware: Wrench,
  Pharmacy: Pill,
  Other: Store,
}

export default function CategoryBrowser({
  onCategorySelect,
  selectedCategory,
  variant = 'page',
  onClose,
}: CategoryBrowserProps) {
  const navigate = useNavigate()
  const { products, businesses } = useMarketplace()

  if (variant === 'popover') {
    return (
      <div className="w-[340px] sm:w-[440px] rounded-2xl border border-border bg-card text-card-foreground shadow-2xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <div>
            <h3 className="font-bold text-sm">Browse by Category</h3>
            <p className="text-[11px] text-muted-foreground">
              Jump to any marketplace vertical
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose?.()
              navigate('/categories')
            }}
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            <span>All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 max-h-[360px] overflow-y-auto pr-1">
          {categories.map((category) => {
            const config = BUSINESS_CATEGORY_CONFIG[category]
            const Icon = CATEGORY_ICONS[category] || Store
            const isSelected = selectedCategory === category
            const itemCount = products.filter(
              (p) => p.businessCategory === category && p.status === 'active'
            ).length

            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  onCategorySelect(category)
                  onClose?.()
                }}
                className={`group flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                  isSelected
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-background hover:border-primary/40 hover:bg-muted/50'
                }`}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${config.color}1A`,
                    color: config.color,
                  }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold truncate group-hover:text-primary">
                    {config.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{itemCount} items</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">
            Marketplace Verticals
          </span>
          <h2 className="text-3xl font-bold tracking-tight mt-0.5">Browse by Category</h2>
          <p className="text-sm text-muted-foreground">
            Explore verified independent businesses and products across every sector
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline self-start sm:self-auto"
        >
          <span>Browse All Products</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((category) => {
          const config = BUSINESS_CATEGORY_CONFIG[category]
          const Icon = CATEGORY_ICONS[category] || Store
          const isSelected = selectedCategory === category
          const itemCount = products.filter(
            (p) => p.businessCategory === category && p.status === 'active'
          ).length
          const shopCount = businesses.filter((b) => b.category === category).length

          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategorySelect(category)}
              className={`group relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                isSelected
                  ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm'
                  : 'border-border bg-card hover:border-primary/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-5">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                  style={{
                    backgroundColor: `${config.color}1A`,
                    color: config.color,
                  }}
                >
                  <Icon className="w-6 h-6" />
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  {itemCount} items · {shopCount} shops
                  <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-0.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-primary" />
                </span>
              </div>

              <div>
                <h3 className="font-semibold text-base text-card-foreground group-hover:text-primary transition-colors">
                  {config.label}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {config.description}
                </p>
              </div>

              <div
                className="mt-4 h-0.5 w-10 rounded-full opacity-60 group-hover:w-full group-hover:opacity-100 transition-all duration-300"
                style={{ backgroundColor: config.color }}
              />
            </button>
          )
        })}
      </div>
    </section>
  )
}
