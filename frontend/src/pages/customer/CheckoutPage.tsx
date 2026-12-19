import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/EmptyState'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { useMarketplace } from '../../context/MarketplaceContext'
import { BUSINESS_CATEGORY_CONFIG } from '../../constants/categoryConfig'
import type { PaymentMethod } from '../../types'
import { ShieldCheck } from 'lucide-react'

export function CheckoutPage() {
  const navigate = useNavigate()
  const { items, cartTotal, deliveryFeesTotal, platformFee, clearCart, itemsByBusiness } = useCart()
  const { user } = useAuth()
  const { addToast } = useToast()
  const { addresses, coupons, settings, placeMultiVendorOrder } = useMarketplace()

  const userAddresses = addresses.filter((a) => a.userId === user?.id)
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    userAddresses.find((a) => a.isDefault)?.id || userAddresses[0]?.id || ''
  )
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('telebirr')
  const [promoCode, setPromoCode] = useState('')
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | undefined>()
  const [discount, setDiscount] = useState(0)
  const [loading, setLoading] = useState(false)

  const idempotencyKey = useMemo(
    () => `idem-${user?.id || 'guest'}-${items.length}-${cartTotal.toFixed(2)}`,
    [user?.id, items.length, cartTotal]
  )

  const finalTotal = Math.max(0, cartTotal + deliveryFeesTotal + platformFee - discount)
  const selectedAddress = userAddresses.find((a) => a.id === selectedAddressId)

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase()
    const coupon = coupons.find((c) => c.code === code && c.isActive)
    if (!coupon) {
      addToast('Invalid or inactive promo code', undefined, 'error')
      return
    }
    if (cartTotal < coupon.minOrder) {
      addToast(`Minimum order $${coupon.minOrder} required for ${coupon.code}`, undefined, 'error')
      return
    }
    const discountAmount =
      coupon.type === 'percentage' ? (cartTotal * coupon.discount) / 100 : coupon.discount
    setDiscount(Math.min(cartTotal, discountAmount))
    setAppliedCouponCode(coupon.code)
    addToast(`Promo ${coupon.code} applied!`, undefined, 'success')
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      addToast('Please select a delivery address', undefined, 'error')
      return
    }

    setLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 450))
      const checkout = placeMultiVendorOrder({
        customerId: user?.id || '1',
        customerName: user?.name || 'Customer',
        items,
        address: selectedAddress,
        paymentMethod,
        couponCode: appliedCouponCode,
        discount,
        platformFee,
        idempotencyKey,
      })

      clearCart()
      addToast(
        `Checkout ${checkout.checkoutReference} created (${checkout.orderIds.length} seller order${
          checkout.orderIds.length > 1 ? 's' : ''
        })!`,
        undefined,
        'success'
      )
      navigate('/orders')
    } catch {
      addToast('Failed to place order. Please try again.', undefined, 'error')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Cart is empty"
        message="Add some items to your cart before checkout"
        actionLabel="Continue Shopping"
        onAction={() => navigate('/products')}
      />
    )
  }

  const allPaymentOptions: Array<{
    id: PaymentMethod
    title: string
    subtitle: string
    enabled: boolean
  }> = [
    {
      id: 'telebirr',
      title: 'Telebirr',
      subtitle: 'Server-verified Ethiopian mobile money callback',
      enabled: settings.enableTelebirr,
    },
    {
      id: 'cbe_birr',
      title: 'CBE Birr',
      subtitle: 'Commercial Bank of Ethiopia mobile payment verification',
      enabled: settings.enableCbeBirr,
    },
    {
      id: 'cash_on_delivery',
      title: 'Cash on Delivery (COD)',
      subtitle: 'Pay cash to the delivery agent upon OTP handoff',
      enabled: settings.enableCod,
    },
    {
      id: 'card',
      title: 'Debit / Credit Card',
      subtitle: 'Visa / Mastercard tokenized checkout',
      enabled: settings.enableCard,
    },
  ]
  const paymentOptions = allPaymentOptions.filter((o) => o.enabled)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Multi-Vendor Checkout</h1>
        <p className="text-sm text-muted-foreground">
          One unified checkout splits cleanly into {itemsByBusiness.size} independent seller{' '}
          {itemsByBusiness.size === 1 ? 'order' : 'orders'} under one reference.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Delivery Address</h2>
            <div className="space-y-3">
              {userAddresses.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No addresses saved. Please add a delivery address.
                </p>
              ) : (
                userAddresses.map((address) => (
                  <div
                    key={address.id}
                    className={`p-4 border rounded-lg cursor-pointer transition ${
                      selectedAddressId === address.id
                        ? 'border-primary bg-primary/5'
                        : 'hover:bg-muted'
                    }`}
                    onClick={() => setSelectedAddressId(address.id)}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === address.id}
                        onChange={() => setSelectedAddressId(address.id)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{address.label}</p>
                        <p className="text-sm text-muted-foreground">
                          {address.street}, {address.city}, {address.state} {address.zipCode}
                        </p>
                        <p className="text-xs text-muted-foreground">{address.country}</p>
                      </div>
                      {address.isDefault && <Badge variant="secondary">Default</Badge>}
                    </div>
                  </div>
                ))
              )}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => navigate('/addresses')}
            >
              Manage / Add Delivery Address
            </Button>
          </Card>

          {/* Payment Method */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Payment Method</h2>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <ShieldCheck className="w-4 h-4" />
                <span>Idempotent & Server-Verified</span>
              </div>
            </div>
            <div className="space-y-3">
              {paymentOptions.map((option) => (
                <div
                  key={option.id}
                  className={`p-4 border rounded-lg cursor-pointer transition ${
                    paymentMethod === option.id ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                  }`}
                  onClick={() => setPaymentMethod(option.id)}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === option.id}
                      onChange={() => setPaymentMethod(option.id)}
                    />
                    <div className="flex-1">
                      <p className="font-medium">{option.title}</p>
                      <p className="text-sm text-muted-foreground">{option.subtitle}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Promo Code */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Promotions & Coupons</h2>
            <div className="flex gap-2">
              <Input
                placeholder="Enter promo code (e.g., ETHIO20, SELAM15)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              />
              <Button onClick={handleApplyPromo} variant="outline">
                Apply
              </Button>
            </div>
            {discount > 0 && (
              <p className="text-sm text-green-600 mt-2">
                Coupon {appliedCouponCode} applied: -${discount.toFixed(2)}
              </p>
            )}
          </Card>
        </div>

        {/* Summary */}
        <div>
          <Card className="p-6 sticky top-20">
            <h2 className="text-xl font-bold mb-4">Parent Checkout Summary</h2>

            <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
              {Array.from(itemsByBusiness.entries()).map(([businessId, group]) => {
                const categoryConfig = BUSINESS_CATEGORY_CONFIG[group.businessCategory]
                return (
                  <div key={businessId} className="border rounded-lg p-3 bg-muted/40">
                    <div className="flex items-center gap-2 mb-2">
                      <span>{categoryConfig.emoji}</span>
                      <span className="font-semibold text-sm">{group.businessName}</span>
                    </div>
                    <div className="space-y-1 text-xs mb-2">
                      {group.items.map((item) => {
                        const unitPrice = item.unitPrice ?? item.product.price
                        return (
                          <div
                            key={`${item.product.id}-${item.variantId || 'default'}`}
                            className="flex justify-between"
                          >
                            <span className="text-muted-foreground">
                              {item.product.name} × {item.quantity}
                            </span>
                            <span>${(unitPrice * item.quantity).toFixed(2)}</span>
                          </div>
                        )
                      })}
                    </div>
                    <div className="border-t border-border pt-1.5 text-xs space-y-0.5">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Delivery Fee:</span>
                        <span>${group.deliveryFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Seller Order Total:</span>
                        <span>${(group.subtotal + group.deliveryFee).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Items Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Delivery Fees ({itemsByBusiness.size}{' '}
                  {itemsByBusiness.size === 1 ? 'seller' : 'sellers'})
                </span>
                <span>${deliveryFeesTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Platform Fee</span>
                <span>${platformFee.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-2 border-t">
                <span>Grand Total</span>
                <span className="text-primary">${finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={handlePlaceOrder}
              className="w-full mt-6"
              disabled={!selectedAddressId || loading}
            >
              {loading ? 'Processing Checkout...' : 'Confirm & Place Order'}
            </Button>

            <Button
              variant="outline"
              onClick={() => navigate('/cart')}
              className="w-full mt-2"
            >
              Back to Cart
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}
