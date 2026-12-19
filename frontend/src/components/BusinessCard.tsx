import type { Business } from '../types'
import { BUSINESS_CATEGORY_CONFIG } from '../constants/categoryConfig'

interface BusinessCardProps {
  business: Business
  onClick?: () => void
}

export default function BusinessCard({ business, onClick }: BusinessCardProps) {
  const categoryConfig = BUSINESS_CATEGORY_CONFIG[business.category]

  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-card text-card-foreground border border-border rounded-xl shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-200 overflow-hidden text-left w-full flex flex-col"
    >
      {/* Image Section */}
      <div className="relative h-44 w-full overflow-hidden bg-muted">
        <img
          src={business.images?.[0] || `https://picsum.photos/seed/${business.name}/400/300`}
          alt={business.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
        />

        {/* Category Badge */}
        <div
          className="absolute top-2.5 right-2.5 rounded-full px-2.5 py-1 flex items-center gap-1 shadow-sm text-xs font-semibold"
          style={{ backgroundColor: categoryConfig.bgColor, color: categoryConfig.color }}
        >
          <span>{categoryConfig.emoji}</span>
          <span>{categoryConfig.label}</span>
        </div>

        {/* Open/Closed Badge */}
        <div className="absolute top-2.5 left-2.5">
          {business.isOpen ? (
            <span className="bg-green-600 text-white text-xs px-2.5 py-1 rounded-full font-semibold shadow-sm">
              Open Now
            </span>
          ) : (
            <span className="bg-destructive text-destructive-foreground text-xs px-2.5 py-1 rounded-full font-semibold shadow-sm">
              Closed
            </span>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col justify-between w-full">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-bold text-base line-clamp-1">{business.name}</h3>
            {business.logo && (
              <img
                src={business.logo}
                alt={business.name}
                className="w-9 h-9 rounded-full object-cover border border-border shrink-0"
              />
            )}
          </div>

          <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
            {business.description}
          </p>

          <div className="flex items-center gap-1.5 mb-3 text-sm">
            <span className="text-yellow-400">★</span>
            <span className="font-semibold">{business.rating}</span>
            <span className="text-xs text-muted-foreground">
              ({business.reviewCount} reviews)
            </span>
          </div>
        </div>

        <div>
          <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
            <div className="bg-muted/60 rounded-lg px-2.5 py-1.5">
              <div className="text-muted-foreground">Delivery</div>
              <div className="font-semibold">${business.deliveryFee.toFixed(2)}</div>
            </div>
            <div className="bg-muted/60 rounded-lg px-2.5 py-1.5">
              <div className="text-muted-foreground">Min Order</div>
              <div className="font-semibold">${business.minOrderAmount}</div>
            </div>
          </div>

          <div
            className="w-full py-2 rounded-lg font-semibold text-xs text-center text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: categoryConfig.color }}
          >
            Visit Storefront
          </div>
        </div>
      </div>
    </button>
  )
}
