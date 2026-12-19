import { X, ShoppingBag, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useContext } from 'react'
import { CartContext } from '../context/CartContext'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const navigate = useNavigate()
  const cartContext = useContext(CartContext)

  if (!cartContext) {
    return null
  }

  const {
    items,
    removeItem,
    updateQuantity,
    cartTotal,
    deliveryFeesTotal,
    platformFee,
  } = cartContext

  const total = cartTotal + deliveryFeesTotal + platformFee

  const handleCheckout = () => {
    onClose()
    navigate('/checkout')
  }

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed right-0 top-0 h-full w-full max-w-sm bg-card text-card-foreground border-l border-border shadow-xl transition-transform duration-300 z-50 flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-bold">Your Multi-Vendor Cart</h2>
          <button
            onClick={onClose}
            aria-label="Close cart"
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <ShoppingBag size={48} className="text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Your cart is empty</h3>
            <p className="text-muted-foreground mb-6 text-sm">
              Discover restaurants, groceries, electronics, fashion, and more.
            </p>
            <button
              onClick={() => {
                onClose()
                navigate('/products')
              }}
              className="bg-primary text-primary-foreground hover:opacity-90 font-semibold py-2 px-6 rounded-lg transition-opacity"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.map((item) => {
                const unitPrice = item.unitPrice ?? item.product.price
                return (
                  <div
                    key={`${item.product.id}-${item.variantId || 'default'}`}
                    className="flex gap-3 p-3 bg-muted/50 rounded-lg border border-border"
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-16 h-16 object-cover rounded"
                    />

                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm line-clamp-1">
                        {item.product.name}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {item.businessName}
                        {item.variantName ? ` · ${item.variantName}` : ''}
                      </p>
                      <p className="text-xs text-muted-foreground mb-2">
                        ${unitPrice.toFixed(2)} each
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1, item.variantId)
                          }
                          className="px-2 py-0.5 bg-background border border-border rounded hover:bg-muted text-xs"
                        >
                          −
                        </button>
                        <span className="text-xs font-semibold w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1, item.variantId)
                          }
                          className="px-2 py-0.5 bg-background border border-border rounded hover:bg-muted text-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-sm mb-2">
                        ${(unitPrice * item.quantity).toFixed(2)}
                      </p>
                      <button
                        onClick={() => removeItem(item.product.id, item.variantId)}
                        className="text-xs text-destructive hover:underline font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="border-t border-border p-4 space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Fees</span>
                  <span>${deliveryFeesTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Platform Fee</span>
                  <span>${platformFee.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t border-border pt-3 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-primary text-primary-foreground hover:opacity-90 font-bold py-3 rounded-lg transition-opacity flex items-center justify-center gap-2"
              >
                Proceed to Checkout
                <ArrowRight size={18} />
              </button>
              <button
                onClick={() => {
                  onClose()
                  navigate('/cart')
                }}
                className="w-full bg-muted hover:bg-muted/80 font-semibold py-2 rounded-lg transition-colors text-sm"
              >
                View Full Cart
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
