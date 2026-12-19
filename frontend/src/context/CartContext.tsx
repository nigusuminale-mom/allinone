import React, { createContext, useState, useCallback, useMemo, useEffect, useRef } from 'react'
import type { Product, BusinessCategory } from '../types'
import { useAuth } from '../hooks/useAuth'

export interface CartItem {
  product: Product
  quantity: number
  variantId?: string
  variantName?: string
  unitPrice?: number
  businessId: string
  businessName: string
  businessCategory: BusinessCategory
}

interface CartItemsByBusiness {
  businessName: string
  businessCategory: BusinessCategory
  deliveryFee: number
  items: CartItem[]
  subtotal: number
}

interface CartContextType {
  items: CartItem[]
  itemsByBusiness: Map<string, CartItemsByBusiness>
  addItem: (product: Product, quantity: number, variant?: { id: string; name: string; price: number }) => void
  removeItem: (productId: string, variantId?: string) => void
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void
  clearCart: () => void
  removeBusinessItems: (businessId: string) => void
  cartCount: number
  cartTotal: number
  deliveryFeesTotal: number
  platformFee: number
}

const CART_STORAGE_KEY = 'all-in-one-cart'
const PLATFORM_FEE_RATE = 0.05
const MIN_PLATFORM_FEE = 10

export const CartContext = createContext<CartContextType | undefined>(undefined)

const itemMatches = (item: CartItem, productId: string, variantId?: string) =>
  item.product.id === productId && (variantId ? item.variantId === variantId : !item.variantId)

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth()
  const cartStorageKey = `${CART_STORAGE_KEY}-${user?.id || 'guest'}`
  const skipNextPersist = useRef(false)
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(`${CART_STORAGE_KEY}-${user?.id || 'guest'}`)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      const stored = localStorage.getItem(cartStorageKey)
      skipNextPersist.current = true
      setItems(stored ? JSON.parse(stored) : [])
    } catch {
      skipNextPersist.current = true
      setItems([])
    }
  }, [cartStorageKey])

  useEffect(() => {
    if (skipNextPersist.current) {
      skipNextPersist.current = false
      return
    }
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(items))
    } catch (error) {
      console.error('Failed to persist cart to localStorage:', error)
    }
  }, [items, cartStorageKey])

  const addItem = useCallback(
    (product: Product, quantity: number, variant?: { id: string; name: string; price: number }) => {
      setItems((prev) => {
        const existing = prev.find((item) => itemMatches(item, product.id, variant?.id))
        if (existing) {
          return prev.map((item) =>
            itemMatches(item, product.id, variant?.id)
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        }
        return [
          ...prev,
          {
            product,
            quantity,
            variantId: variant?.id,
            variantName: variant?.name,
            unitPrice: variant?.price ?? product.price,
            businessId: product.businessId,
            businessName: product.businessName,
            businessCategory: product.businessCategory,
          },
        ]
      })
    },
    []
  )

  const removeItem = useCallback((productId: string, variantId?: string) => {
    setItems((prev) => prev.filter((item) => !itemMatches(item, productId, variantId)))
  }, [])

  const updateQuantity = useCallback(
    (productId: string, quantity: number, variantId?: string) => {
      if (quantity <= 0) {
        removeItem(productId, variantId)
        return
      }
      setItems((prev) =>
        prev.map((item) =>
          itemMatches(item, productId, variantId) ? { ...item, quantity } : item
        )
      )
    },
    [removeItem]
  )

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const removeBusinessItems = useCallback((businessId: string) => {
    setItems((prev) => prev.filter((item) => item.businessId !== businessId))
  }, [])

  const cartCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])

  const cartTotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.unitPrice ?? item.product.price) * item.quantity,
        0
      ),
    [items]
  )

  const itemsByBusiness = useMemo(() => {
    const grouped = new Map<string, CartItemsByBusiness>()

    items.forEach((item) => {
      const key = item.businessId
      if (!grouped.has(key)) {
        grouped.set(key, {
          businessName: item.businessName,
          businessCategory: item.businessCategory,
          deliveryFee: item.product.deliveryFee,
          items: [],
          subtotal: 0,
        })
      }

      const group = grouped.get(key)!
      group.items.push(item)
      group.subtotal += (item.unitPrice ?? item.product.price) * item.quantity
    })

    return grouped
  }, [items])

  const deliveryFeesTotal = useMemo(() => {
    return Array.from(itemsByBusiness.values()).reduce((sum, group) => sum + group.deliveryFee, 0)
  }, [itemsByBusiness])

  const platformFee = useMemo(() => {
    if (cartTotal <= 0) return 0
    return Math.max(cartTotal * PLATFORM_FEE_RATE, MIN_PLATFORM_FEE)
  }, [cartTotal])

  const value: CartContextType = {
    items,
    itemsByBusiness,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    removeBusinessItems,
    cartCount,
    cartTotal,
    deliveryFeesTotal,
    platformFee,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
