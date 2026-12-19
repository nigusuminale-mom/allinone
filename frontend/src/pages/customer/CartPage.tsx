import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { EmptyState } from '../../components/EmptyState'
import { BUSINESS_CATEGORY_CONFIG } from '../../constants/categoryConfig'
import { ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react'

export function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    cartTotal,
    deliveryFeesTotal,
    platformFee,
    clearCart,
    itemsByBusiness,
    removeBusinessItems,
  } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        description="Start shopping across restaurants, groceries, electronics, fashion, and pharmacies."
        action={
          <Link to="/products">
            <Button>Continue Shopping</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {Array.from(itemsByBusiness.entries()).map(([businessId, group]) => {
          const categoryConfig = BUSINESS_CATEGORY_CONFIG[group.businessCategory]

          return (
            <Card key={businessId}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{categoryConfig.emoji}</span>
                    <Link to={`/businesses/${businessId}`} className="hover:text-primary">
                      <CardTitle>{group.businessName}</CardTitle>
                    </Link>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => removeBusinessItems(businessId)}
                  >
                    Remove All
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {group.items.map((item) => {
                  const unitPrice = item.unitPrice ?? item.product.price
                  return (
                    <div
                      key={`${item.product.id}-${item.variantId || 'default'}`}
                      className="flex gap-4 p-4 border border-border rounded-lg"
                    >
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded"
                      />

                      <div className="flex-1">
                        <Link
                          to={`/products/${item.product.id}`}
                          className="font-semibold hover:text-primary"
                        >
                          {item.product.name}
                        </Link>
                        {item.variantName && (
                          <p className="text-xs text-muted-foreground">{item.variantName}</p>
                        )}
                        <p className="text-sm text-muted-foreground mb-2">
                          ${unitPrice.toFixed(2)}
                        </p>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1, item.variantId)
                            }
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) =>
                              updateQuantity(
                                item.product.id,
                                Number(e.target.value),
                                item.variantId
                              )
                            }
                            className="w-16 text-center"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1, item.variantId)
                            }
                          >
                            <Plus className="w-4 h-4" />
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="ml-auto text-destructive"
                            onClick={() => removeItem(item.product.id, item.variantId)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-semibold">
                          ${(unitPrice * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  )
                })}

                <div className="border-t border-border pt-4 mt-4 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Seller Subtotal:</span>
                    <span>${group.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold">
                    <span>Seller Delivery Fee:</span>
                    <span>${group.deliveryFee.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Items Subtotal ({itemsByBusiness.size}{' '}
                {itemsByBusiness.size === 1 ? 'seller' : 'sellers'}):
              </span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Delivery Fees:</span>
              <span>${deliveryFeesTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Platform Fee:</span>
              <span>${platformFee.toFixed(2)}</span>
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex justify-between font-bold text-lg">
                <span>Estimated Total:</span>
                <span>${(cartTotal + deliveryFeesTotal + platformFee).toFixed(2)}</span>
              </div>
            </div>

            <Button className="w-full" onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </Button>

            <Button variant="outline" className="w-full" onClick={() => navigate('/products')}>
              Continue Shopping
            </Button>

            <Button
              variant="ghost"
              className="w-full text-destructive"
              onClick={() => clearCart()}
            >
              Clear Cart
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
