import { useParams, useNavigate } from 'react-router-dom'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useCart } from '../../hooks/useCart'
import { useToast } from '../../hooks/useToast'
import { ProductCard } from '../../components/ProductCard'
import { EmptyState } from '../../components/EmptyState'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { MapPin, Phone, Clock, Star, Truck } from 'lucide-react'
import { BUSINESS_CATEGORY_CONFIG } from '../../constants/categoryConfig'

export function BusinessDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { businesses, products } = useMarketplace()
  const { addItem } = useCart()
  const { addToast } = useToast()

  const business = businesses.find((b) => b.businessId === id)
  if (!business) {
    return (
      <EmptyState
        title="Business not found"
        message="This storefront could not be found."
        actionLabel="Browse Businesses"
        onAction={() => navigate('/businesses')}
      />
    )
  }

  const businessProducts = products.filter(
    (p) => p.businessId === business.businessId && p.status === 'active'
  )
  const config = BUSINESS_CATEGORY_CONFIG[business.category]

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate('/businesses')}
        className="text-primary hover:underline text-sm font-medium"
      >
        ← Back to Businesses
      </button>

      <Card className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <img
            src={business.logo || business.images?.[0] || 'https://picsum.photos/seed/shop/200/200'}
            alt={business.name}
            className="w-24 h-24 rounded-xl object-cover border border-border"
          />
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold">{business.name}</h1>
              <Badge variant="secondary">
                {config.emoji} {config.label}
              </Badge>
              <Badge variant={business.isOpen ? 'default' : 'destructive'}>
                {business.isOpen ? 'Open Now' : 'Closed'}
              </Badge>
            </div>
            <p className="text-muted-foreground">{business.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm pt-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4 text-primary" />
                <span>{business.address}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4 text-primary" />
                <span>{business.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary" />
                <span>
                  {business.operatingHours.open} – {business.operatingHours.close}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Truck className="w-4 h-4 text-primary" />
                <span>
                  {business.deliveryAvailable
                    ? `Delivery $${business.deliveryFee.toFixed(2)} (Min $${business.minOrderAmount})`
                    : 'Pickup Only'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{business.rating}</span>
              <span className="text-xs text-muted-foreground">
                ({business.reviewCount} reviews)
              </span>
            </div>
          </div>
        </div>
      </Card>

      <div>
        <h2 className="text-2xl font-bold mb-4">
          Products from {business.name} ({businessProducts.length})
        </h2>
        {businessProducts.length === 0 ? (
          <EmptyState title="No active products" message="This business has no listed items yet." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {businessProducts.map((product) => (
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
        )}
      </div>
    </div>
  )
}
