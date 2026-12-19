import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/EmptyState'
import { useToast } from '../../hooks/useToast'
import { useCart } from '../../hooks/useCart'
import { useMarketplace } from '../../context/MarketplaceContext'
import type { Product } from '../../types'
import { Trash2 } from 'lucide-react'

export function WishlistPage() {
  const navigate = useNavigate()
  const { addToast } = useToast()
  const { addItem } = useCart()
  const { products, wishlistIds, toggleWishlist } = useMarketplace()

  const wishlistedProducts = products.filter((p) => wishlistIds.includes(p.id))

  const handleRemove = (productId: string) => {
    toggleWishlist(productId)
    addToast('Removed from wishlist')
  }

  const handleAddToCart = (product: Product) => {
    addItem(product, 1)
    addToast(`Added ${product.name} to cart`)
  }

  if (wishlistedProducts.length === 0) {
    return (
      <EmptyState
        title="Wishlist is empty"
        message="Save items across any business to view them later."
        actionLabel="Start Shopping"
        onAction={() => navigate('/products')}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Wishlist ({wishlistedProducts.length})</h1>
        <Button onClick={() => navigate('/products')} variant="outline">
          Continue Shopping
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wishlistedProducts.map((product) => (
          <Card key={product.id} className="overflow-hidden hover:shadow-lg transition">
            <div className="relative">
              {product.images?.[0] && (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-48 object-cover cursor-pointer"
                  onClick={() => navigate(`/products/${product.id}`)}
                />
              )}
              <button
                onClick={() => handleRemove(product.id)}
                aria-label="Remove from wishlist"
                className="absolute top-2 right-2 p-2 bg-background/80 hover:bg-destructive/20 rounded-full transition"
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </button>
            </div>

            <div className="p-4">
              <p
                className="font-semibold line-clamp-2 cursor-pointer hover:text-primary"
                onClick={() => navigate(`/products/${product.id}`)}
              >
                {product.name}
              </p>
              <p className="text-xs text-muted-foreground mb-2">{product.businessName}</p>

              <div className="flex items-center justify-between my-2">
                <span className="text-lg font-bold text-primary">
                  ${product.price.toFixed(2)}
                </span>
                {product.stock < 10 && product.stock > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    Low Stock
                  </Badge>
                )}
                {product.stock === 0 && (
                  <Badge variant="destructive" className="text-xs">
                    Out of Stock
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                <span>⭐ {product.rating}</span>
                <span>({product.reviewCount})</span>
              </div>

              <Button
                onClick={() => handleAddToCart(product)}
                className="w-full"
                disabled={product.stock === 0}
              >
                Add to Cart
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
