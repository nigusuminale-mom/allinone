import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { Card, CardContent } from './ui/Card'
import { Button } from './ui/Button'
import { Badge } from './ui/Badge'
import { Star, ShoppingCart } from 'lucide-react'
import { BUSINESS_CATEGORY_CONFIG } from '../constants/categoryConfig'

interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const categoryConfig = BUSINESS_CATEGORY_CONFIG[product.businessCategory]

  const renderCategorySpecificMeta = () => {
    if (!product.categorySpecificMeta) return null

    const meta = product.categorySpecificMeta as Record<string, unknown>

    switch (product.businessCategory) {
      case 'Clothing':
      case 'Shoes': {
        const sizes = meta.sizes as string[] | undefined
        const colors = meta.colors as string[] | undefined
        return (
          <div className="text-xs text-muted-foreground mt-1">
            {sizes && <div>Sizes: {sizes.join(', ')}</div>}
            {colors && <div>Colors: {colors.join(', ')}</div>}
          </div>
        )
      }
      case 'Electronics':
      case 'Hardware': {
        const specs = meta.specs as string | undefined
        return (
          <div className="text-xs text-muted-foreground mt-1">
            {specs && <div>Specs: {specs}</div>}
          </div>
        )
      }
      case 'Grocery': {
        const weight = meta.weight as string | undefined
        const freshness = meta.freshness as string | undefined
        return (
          <div className="text-xs text-muted-foreground mt-1">
            {weight && <div>Weight: {weight}</div>}
            {freshness && <div>Freshness: {freshness}</div>}
          </div>
        )
      }
      case 'Pharmacy':
      case 'Beauty': {
        const dosage = meta.dosage as string | undefined
        return (
          <div className="text-xs text-muted-foreground mt-1">
            {dosage && <div>{product.businessCategory === 'Pharmacy' ? 'Dosage' : 'Size'}: {dosage}</div>}
          </div>
        )
      }
      default:
        return null
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
      <div className="relative">
        <Link to={`/products/${product.id}`}>
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-48 object-cover hover:opacity-95 transition-opacity"
          />
        </Link>
        {product.stock < 20 && product.stock > 0 && (
          <Badge className="absolute top-2 right-2" variant="secondary">
            Low Stock
          </Badge>
        )}
        {product.stock === 0 && (
          <Badge className="absolute top-2 right-2" variant="destructive">
            Out of Stock
          </Badge>
        )}
        {product.originalPrice && product.originalPrice > product.price && (
          <Badge className="absolute top-2 left-2 bg-red-600 text-white">
            -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
          </Badge>
        )}
        <div
          className="absolute bottom-2 left-2 rounded-full px-2 py-1 flex items-center gap-1 text-xs font-semibold"
          style={{ backgroundColor: categoryConfig.bgColor, color: categoryConfig.color }}
        >
          <span>{categoryConfig.emoji}</span>
          <span>{categoryConfig.label}</span>
        </div>
      </div>

      <CardContent className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <Link to={`/products/${product.id}`} className="hover:text-primary">
            <h3 className="font-semibold truncate mb-1">{product.name}</h3>
          </Link>

          <Link
            to={`/businesses/${product.businessId}`}
            className="text-xs text-muted-foreground hover:text-primary hover:underline block mb-1"
          >
            {product.businessName}
          </Link>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{product.description}</p>

          {product.isVegetarian !== undefined && (
            <div className="flex items-center gap-2 mb-2">
              {product.isVegetarian ? (
                <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 px-2 py-0.5 rounded">
                  Veg
                </span>
              ) : (
                <span className="text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 px-2 py-0.5 rounded">
                  Non-veg
                </span>
              )}
              {product.spiceLevel !== undefined && product.spiceLevel > 0 && (
                <span className="text-xs">{'🌶️'.repeat(product.spiceLevel)}</span>
              )}
            </div>
          )}

          {renderCategorySpecificMeta()}
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{product.rating}</span>
              <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
            </div>
            <span className="text-xs text-muted-foreground">
              Delivery ${product.deliveryFee.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-between mb-3">
            <div>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs line-through text-muted-foreground mr-1.5">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
              <span className="text-lg font-bold">${product.price.toFixed(2)}</span>
            </div>
          </div>

          <Button
            className="w-full"
            disabled={product.stock === 0}
            onClick={() => onAddToCart?.(product)}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
