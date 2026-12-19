import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Input } from '../../components/ui/Input'
import { Label } from '../../components/ui/Label'
import { EmptyState } from '../../components/EmptyState'
import { StarRating } from '../../components/StarRating'
import { StatusBadge } from '../../components/StatusBadge'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { useMarketplace } from '../../context/MarketplaceContext'
import { Heart, Share2, ShoppingCart, Store, Truck, ShieldAlert } from 'lucide-react'

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { user, isAuthenticated } = useAuth()
  const { addToast } = useToast()
  const { products, reviews, wishlistIds, toggleWishlist, addReview } = useMarketplace()

  const product = products.find((p) => p.id === id)
  const productReviews = reviews.filter((r) => r.productId === id)

  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    product?.variants?.[0]?.id
  )
  const [quantity, setQuantity] = useState(1)
  const [imageIndex, setImageIndex] = useState(0)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')

  if (!product) {
    return (
      <EmptyState
        title="Product not found"
        message="This product doesn't exist or has been removed."
        actionLabel="Browse Products"
        onAction={() => navigate('/products')}
      />
    )
  }

  const activeVariant = product.variants?.find((v) => v.id === selectedVariantId)
  const effectivePrice = activeVariant ? activeVariant.price : product.price
  const effectiveStock = activeVariant ? activeVariant.stock : product.stock
  const isWishlisted = wishlistIds.includes(product.id)

  const averageRating =
    productReviews.length > 0
      ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1)
      : product.rating.toFixed(1)

  const handleAddToCart = () => {
    if (quantity > effectiveStock) {
      addToast('Not enough stock available', undefined, 'error')
      return
    }
    addItem(
      product,
      quantity,
      activeVariant
        ? { id: activeVariant.id, name: activeVariant.name, price: activeVariant.price }
        : undefined
    )
    addToast(`Added ${quantity} × ${product.name} to cart`, undefined, 'success')
    setQuantity(1)
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      addToast('Product link copied to clipboard!')
    } catch {
      addToast('Share URL ready in browser address bar')
    }
  }

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated || !user) {
      addToast('Please sign in to submit a review', undefined, 'error')
      navigate('/login')
      return
    }
    if (reviewComment.trim().length < 5) {
      addToast('Review comment must be at least 5 characters', undefined, 'error')
      return
    }
    addReview(product.id, user.id, user.name, reviewRating, reviewComment.trim())
    setReviewComment('')
    setReviewRating(5)
    addToast('Thank you! Your review has been published.', undefined, 'success')
  }

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate('/products')}
        className="text-primary hover:underline text-sm font-medium"
      >
        ← Back to Products
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="bg-muted rounded-lg overflow-hidden mb-4 h-96 flex items-center justify-center">
            {product.images?.[imageIndex] ? (
              <img
                src={product.images[imageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-muted-foreground">No image available</div>
            )}
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((image, idx) => (
                <button
                  key={idx}
                  onClick={() => setImageIndex(idx)}
                  className={`w-16 h-16 rounded-md overflow-hidden border-2 ${
                    imageIndex === idx
                      ? 'border-primary'
                      : 'border-muted hover:border-primary/50'
                  }`}
                >
                  <img src={image} alt={`${product.name} ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">{product.businessCategory}</Badge>
              <StatusBadge status={product.status} />
            </div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <StarRating rating={parseFloat(averageRating)} readonly />
                <span className="text-sm text-muted-foreground">
                  {averageRating} ({productReviews.length || product.reviewCount} reviews)
                </span>
              </div>
              {effectiveStock > 0 && effectiveStock < 10 && (
                <Badge variant="secondary">Only {effectiveStock} left</Badge>
              )}
              {effectiveStock === 0 && <Badge variant="destructive">Out of Stock</Badge>}
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-primary">${effectivePrice.toFixed(2)}</span>
            {product.originalPrice && product.originalPrice > effectivePrice && (
              <span className="text-lg line-through text-muted-foreground">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          {product.requiresPrescription && (
            <div className="p-3 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Regulated Pharmacy Item — subject to applicable pharmacy verification rules.</span>
            </div>
          )}

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div>
              <Label className="block mb-2">Select Variant</Label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`px-3 py-2 rounded-lg border text-xs font-medium transition ${
                      selectedVariantId === variant.id
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:bg-muted'
                    }`}
                  >
                    {variant.name} (${variant.price.toFixed(2)})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Seller / Delivery Card */}
          <div className="p-4 bg-muted/60 rounded-lg border border-border space-y-1.5 text-sm">
            <div className="flex items-center gap-2 font-medium">
              <Store className="w-4 h-4 text-primary" />
              <span>Sold by:</span>
              <Link
                to={`/businesses/${product.businessId}`}
                className="text-primary hover:underline"
              >
                {product.businessName}
              </Link>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Truck className="w-4 h-4" />
              <span>Business Delivery Fee: ${product.deliveryFee.toFixed(2)}</span>
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div>
            <Label htmlFor="quantity" className="block mb-2">
              Quantity
            </Label>
            <div className="flex gap-2">
              <Input
                id="quantity"
                type="number"
                min="1"
                max={Math.max(1, effectiveStock)}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(effectiveStock || 1, parseInt(e.target.value) || 1)))
                }
                className="w-20"
                disabled={effectiveStock === 0}
              />
              <Button
                onClick={handleAddToCart}
                disabled={effectiveStock === 0}
                size="lg"
                className="flex-1"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {effectiveStock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant={isWishlisted ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => {
                const added = toggleWishlist(product.id)
                addToast(added ? 'Added to wishlist' : 'Removed from wishlist')
              }}
            >
              <Heart className="w-4 h-4 mr-2" fill={isWishlisted ? 'currentColor' : 'none'} />
              {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
            </Button>
            <Button variant="outline" className="flex-1" onClick={handleShare}>
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <Card className="p-6 space-y-6">
        <h2 className="text-2xl font-bold">Customer Reviews</h2>

        {productReviews.length === 0 ? (
          <EmptyState title="No reviews yet" message="Be the first to review this product." />
        ) : (
          <div className="space-y-4">
            {productReviews.map((review) => (
              <div key={review.id} className="pb-4 border-b last:border-b-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium">{review.userName}</p>
                    <StarRating rating={review.rating} readonly />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">{review.comment}</p>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmitReview} className="pt-4 border-t space-y-4">
          <h3 className="font-semibold">Write a Review</h3>
          <div>
            <Label className="block mb-1.5 text-sm">Your Rating</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`text-xl ${
                    star <= reviewRating ? 'text-yellow-400' : 'text-muted-foreground/40'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label htmlFor="review-comment">Comment</Label>
            <textarea
              id="review-comment"
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience with this product..."
              className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
              required
            />
          </div>
          <Button type="submit">Submit Review</Button>
        </form>
      </Card>
    </div>
  )
}
