import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react'
import type {
  Product,
  Business,
  Seller,
  Order,
  OrderStatus,
  ParentCheckout,
  PaymentMethod,
  Review,
  Address,
  SupportTicket,
  Coupon,
  Transaction,
  RefundRequest,
  Payout,
  DeliveryAgent,
  DeliveryAssignment,
  AppNotification,
  AuditLog,
  PlatformSettings,
  User,
  UserRole,
} from '../types'
import type { CartItem } from './CartContext'
import { useAuth } from '../hooks/useAuth'
import {
  MOCK_BUSINESSES,
  MOCK_BUSINESS_PRODUCTS,
  MOCK_SELLERS,
  MOCK_ORDERS,
  MOCK_REVIEWS,
  MOCK_ADDRESSES,
  MOCK_SUPPORT_TICKETS,
  MOCK_COUPONS,
  MOCK_TRANSACTIONS,
  MOCK_REFUNDS,
  MOCK_PAYOUTS,
  MOCK_DELIVERY_AGENTS,
  MOCK_DELIVERY_ASSIGNMENTS,
  MOCK_NOTIFICATIONS,
  MOCK_AUDIT_LOGS,
  MOCK_PLATFORM_SETTINGS,
  MOCK_USERS,
} from '../constants/mockData'

const STORE_KEY = 'all-in-one-marketplace-state-v2'

interface MarketplaceState {
  users: User[]
  businesses: Business[]
  products: Product[]
  sellers: Seller[]
  orders: Order[]
  checkouts: ParentCheckout[]
  reviews: Review[]
  addresses: Address[]
  wishlistIds: string[]
  tickets: SupportTicket[]
  coupons: Coupon[]
  transactions: Transaction[]
  refunds: RefundRequest[]
  payouts: Payout[]
  deliveryAgents: DeliveryAgent[]
  deliveryAssignments: DeliveryAssignment[]
  notifications: AppNotification[]
  auditLogs: AuditLog[]
  settings: PlatformSettings
}

const initialState: MarketplaceState = {
  users: MOCK_USERS,
  businesses: MOCK_BUSINESSES,
  products: MOCK_BUSINESS_PRODUCTS,
  sellers: MOCK_SELLERS,
  orders: MOCK_ORDERS,
  checkouts: [],
  reviews: MOCK_REVIEWS,
  addresses: MOCK_ADDRESSES,
  wishlistIds: ['pe1', 'pc1', 'p1'],
  tickets: MOCK_SUPPORT_TICKETS,
  coupons: MOCK_COUPONS,
  transactions: MOCK_TRANSACTIONS,
  refunds: MOCK_REFUNDS,
  payouts: MOCK_PAYOUTS,
  deliveryAgents: MOCK_DELIVERY_AGENTS,
  deliveryAssignments: MOCK_DELIVERY_ASSIGNMENTS,
  notifications: MOCK_NOTIFICATIONS,
  auditLogs: MOCK_AUDIT_LOGS,
  settings: MOCK_PLATFORM_SETTINGS,
}

interface PlaceMultiVendorOrderInput {
  customerId: string
  customerName: string
  items: CartItem[]
  address: Address
  paymentMethod: PaymentMethod
  couponCode?: string
  discount: number
  platformFee: number
  idempotencyKey: string
}

interface MarketplaceContextType extends MarketplaceState {
  // Customer actions
  placeMultiVendorOrder: (input: PlaceMultiVendorOrderInput) => ParentCheckout
  cancelOrder: (orderId: string, reason: string, actorName: string, actorRole: UserRole) => void
  addReview: (productId: string, userId: string, userName: string, rating: number, comment: string) => void
  toggleWishlist: (productId: string) => boolean
  addAddress: (address: Omit<Address, 'id'>) => Address
  updateAddress: (id: string, data: Partial<Address>) => void
  deleteAddress: (id: string) => void
  createTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'messages' | 'status'>) => SupportTicket
  addTicketMessage: (ticketId: string, userId: string, senderName: string, senderRole: UserRole, message: string) => void
  updateTicketStatus: (ticketId: string, status: SupportTicket['status'], actorName: string, actorRole: UserRole) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: (userId?: string) => void

  // Seller actions
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount'>) => Product
  updateProduct: (id: string, updates: Partial<Product>) => void
  deleteProduct: (id: string) => void
  updateOrderStatus: (orderId: string, status: OrderStatus, actorName: string, actorRole: UserRole, reason?: string) => void
  updateBusinessSettings: (businessId: string, updates: Partial<Business>) => void

  // Delivery actions
  setAgentAvailability: (agentId: string, status: DeliveryAgent['status']) => void
  respondToAssignment: (assignmentId: string, accept: boolean, agentName: string) => void
  transitionDeliveryStatus: (assignmentId: string, status: DeliveryAssignment['status'], failureReason?: string) => void
  verifyDeliveryOTP: (assignmentId: string, otp: string) => boolean

  // Admin & Super Admin actions
  updateUserStatus: (userId: string, status: 'active' | 'suspended' | 'banned', actorName: string, actorRole: UserRole) => void
  updateUserRole: (userId: string, role: UserRole, actorName: string, actorRole: UserRole) => void
  updateSellerVerification: (sellerId: string, verificationStatus: Seller['verificationStatus'], actorName: string, actorRole: UserRole) => void
  moderateProduct: (productId: string, status: Product['status'], actorName: string, actorRole: UserRole) => void
  createCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => void
  toggleCoupon: (couponId: string) => void
  processRefund: (refundId: string, status: RefundRequest['status'], actorName: string, actorRole: UserRole) => void
  requestRefund: (orderId: string, customerName: string, amount: number, reason: string) => void
  updateSettings: (updates: Partial<PlatformSettings>, actorName: string) => void
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined)

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth()
  const [wishlistVersion, setWishlistVersion] = useState(0)
  const [state, setState] = useState<MarketplaceState>(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY)
      if (saved) {
        return { ...initialState, ...JSON.parse(saved) }
      }
    } catch {
      // ignore invalid storage
    }
    return initialState
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota errors
    }
  }, [state])

  const visibleState = useMemo<MarketplaceState>(() => {
    const wishlistIds = user
      ? (() => {
          try {
            return JSON.parse(localStorage.getItem(`all-in-one-wishlist-${user.id}`) || '[]') as string[]
          } catch {
            return []
          }
        })()
      : []
    if (!user) {
      return {
        ...state,
        wishlistIds,
        users: [],
        sellers: [],
        orders: [],
        checkouts: [],
        addresses: [],
        tickets: [],
        transactions: [],
        refunds: [],
        payouts: [],
        deliveryAgents: [],
        deliveryAssignments: [],
        notifications: [],
        auditLogs: [],
      }
    }

    const isAdmin = user.role === 'admin' || user.role === 'super_admin'
    const ownedBusinessIds = new Set([
      ...state.businesses.filter((business) => business.sellerId === user.id).map((b) => b.businessId),
      ...state.sellers
        .filter((seller) => seller.userId === user.id)
        .map((seller) => seller.businessId)
        .filter((id): id is string => Boolean(id)),
    ])
    const ownedAgentIds = new Set(
      state.deliveryAgents.filter((agent) => agent.userId === user.id).map((agent) => agent.id)
    )
    const orders = isAdmin
      ? state.orders
      : user.role === 'customer'
        ? state.orders.filter((order) => order.customerId === user.id)
        : user.role === 'seller'
          ? state.orders.filter(
              (order) =>
                (order.businessId && ownedBusinessIds.has(order.businessId)) ||
                ownedBusinessIds.has(order.sellerId)
            )
          : user.role === 'delivery_agent'
            ? state.orders.filter((order) => order.deliveryAgentId && ownedAgentIds.has(order.deliveryAgentId))
            : []
    const visibleOrderIds = new Set(orders.map((order) => order.id))
    const visibleAssignmentIds = new Set(
      state.deliveryAssignments
        .filter((assignment) =>
          isAdmin ||
          (user.role === 'delivery_agent' && (
            (assignment.status === 'pending_acceptance' && !assignment.deliveryAgentId) ||
            Boolean(assignment.deliveryAgentId && ownedAgentIds.has(assignment.deliveryAgentId))
          ))
        )
        .map((assignment) => assignment.id)
    )

    return {
      ...state,
      wishlistIds,
      users: isAdmin ? state.users : [],
      sellers:
        user.role === 'seller'
          ? state.sellers.filter((seller) => seller.userId === user.id)
          : isAdmin
            ? state.sellers
            : [],
      orders,
      checkouts: isAdmin
        ? state.checkouts
        : user.role === 'customer'
          ? state.checkouts.filter((checkout) => checkout.customerId === user.id)
          : [],
      addresses: state.addresses.filter((address) => address.userId === user.id),
      tickets:
        isAdmin || user.role === 'support_agent'
          ? state.tickets
          : state.tickets.filter((ticket) => ticket.userId === user.id),
      transactions: isAdmin
        ? state.transactions
        : state.transactions.filter((transaction) => visibleOrderIds.has(transaction.orderId)),
      refunds: isAdmin
        ? state.refunds
        : state.refunds.filter((refund) => visibleOrderIds.has(refund.orderId)),
      payouts: isAdmin
        ? state.payouts
        : user.role === 'seller'
          ? state.payouts.filter((payout) => payout.sellerId === user.id)
          : [],
      deliveryAgents: isAdmin
        ? state.deliveryAgents
        : state.deliveryAgents.filter((agent) => agent.userId === user.id),
      deliveryAssignments: isAdmin
        ? state.deliveryAssignments
        : state.deliveryAssignments.filter((assignment) => visibleAssignmentIds.has(assignment.id)),
      notifications: state.notifications.filter((notification) => notification.userId === user.id),
      auditLogs: user.role === 'super_admin' ? state.auditLogs : [],
    }
  }, [state, user, wishlistVersion])

  const appendAudit = (
    logs: AuditLog[],
    actorName: string,
    actorRole: UserRole,
    action: string,
    entityType: string,
    entityId: string,
    details: string
  ): AuditLog[] => [
    {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      actorName,
      actorRole,
      action,
      entityType,
      entityId,
      details,
      ipAddress: '127.0.0.1',
      createdAt: new Date().toISOString(),
    },
    ...logs,
  ]

  const placeMultiVendorOrder = useCallback((input: PlaceMultiVendorOrderInput): ParentCheckout => {
    if (!user || user.role !== 'customer' || input.customerId !== user.id) {
      throw new Error('You can only place orders for your own customer account')
    }
    const existing = state.checkouts.find((c) => c.idempotencyKey === input.idempotencyKey)
    if (existing) return existing

    const now = new Date().toISOString()
    const checkoutRef = `CHK-${new Date().getFullYear()}-${String(state.checkouts.length + 101).padStart(4, '0')}`

    // Group items by businessId
    const byBusiness = new Map<string, CartItem[]>()
    input.items.forEach((item) => {
      const arr = byBusiness.get(item.businessId) || []
      arr.push(item)
      byBusiness.set(item.businessId, arr)
    })

    const createdOrders: Order[] = []
    const createdTransactions: Transaction[] = []
    const createdAssignments: DeliveryAssignment[] = []
    const createdNotifications: AppNotification[] = []

    const isOnlinePaid = input.paymentMethod !== 'cash_on_delivery'

    let totalSubtotal = 0
    let totalDelivery = 0

    byBusiness.forEach((bizItems, businessId) => {
      const subtotal = bizItems.reduce(
        (sum, i) => sum + (i.unitPrice ?? i.product.price) * i.quantity,
        0
      )
      const deliveryFee = bizItems[0]?.product.deliveryFee ?? 2.99
      totalSubtotal += subtotal
      totalDelivery += deliveryFee

      const orderId = `ORD-${Math.floor(10000 + Math.random() * 89999)}`
      const otp = String(Math.floor(100000 + Math.random() * 900000))
      const orderTotal = subtotal + deliveryFee

      const order: Order = {
        id: orderId,
        checkoutReference: checkoutRef,
        customerId: input.customerId,
        customerName: input.customerName,
        sellerId: businessId,
        businessId,
        businessName: bizItems[0]?.businessName || 'Marketplace Seller',
        items: bizItems.map((i) => ({
          productId: i.product.id,
          productName: i.product.name,
          variantName: i.variantName,
          quantity: i.quantity,
          price: i.unitPrice ?? i.product.price,
          image: i.product.images[0] || '',
        })),
        subtotal,
        deliveryFee,
        total: orderTotal,
        paymentMethod: input.paymentMethod,
        paymentStatus: isOnlinePaid ? 'verified' : 'pending',
        status: 'pending',
        deliveryAddress: input.address,
        trackingNumber: `TRK${Math.floor(100000000 + Math.random() * 899999999)}`,
        otp,
        createdAt: now,
        updatedAt: now,
      }
      createdOrders.push(order)

      createdTransactions.push({
        id: `TX-${Math.floor(10000 + Math.random() * 89999)}`,
        checkoutReference: checkoutRef,
        orderId,
        customerName: input.customerName,
        businessName: order.businessName,
        amount: orderTotal,
        type: 'purchase',
        provider: input.paymentMethod,
        providerTxRef: isOnlinePaid
          ? `${input.paymentMethod.toUpperCase()}-${Date.now()}`
          : undefined,
        verifiedViaCallback: isOnlinePaid,
        status: isOnlinePaid ? 'completed' : 'pending',
        createdAt: now,
      })

      const biz = state.businesses.find((b) => b.businessId === businessId)
      createdAssignments.push({
        id: `DEL-${Math.floor(1000 + Math.random() * 8999)}`,
        orderId,
        checkoutReference: checkoutRef,
        businessName: order.businessName || 'Seller',
        pickupAddress: biz?.address || 'Seller Pickup Point',
        customerName: input.customerName,
        customerPhone: input.address.phone || '+251-911-000001',
        deliveryAddress: `${input.address.street}, ${input.address.city}`,
        itemCount: bizItems.reduce((s, i) => s + i.quantity, 0),
        deliveryFee,
        orderTotal,
        paymentMethod: input.paymentMethod,
        status: 'pending_acceptance',
        otp,
        estimatedTime: '25 mins',
        assignedAt: now,
      })

      createdNotifications.push({
        id: `N-${Date.now()}-${orderId}`,
        userId: state.businesses.find((business) => business.businessId === businessId)?.sellerId || '',
        type: 'new_order',
        title: `New Order #${orderId}`,
        message: `${input.customerName} placed an order at ${order.businessName} ($${orderTotal.toFixed(2)}).`,
        isRead: false,
        link: '/seller/orders',
        createdAt: now,
      })
    })

    const checkout: ParentCheckout = {
      id: `chk-${Date.now()}`,
      checkoutReference: checkoutRef,
      idempotencyKey: input.idempotencyKey,
      customerId: input.customerId,
      orderIds: createdOrders.map((o) => o.id),
      subtotal: totalSubtotal,
      deliveryFeesTotal: totalDelivery,
      platformFee: input.platformFee,
      discount: input.discount,
      grandTotal: Math.max(0, totalSubtotal + totalDelivery + input.platformFee - input.discount),
      paymentMethod: input.paymentMethod,
      paymentStatus: isOnlinePaid ? 'verified' : 'pending',
      createdAt: now,
    }

    createdNotifications.push({
      id: `N-${Date.now()}-cust`,
      userId: input.customerId,
      type: isOnlinePaid ? 'payment_confirmed' : 'new_order',
      title: `Checkout ${checkoutRef} Confirmed`,
      message: `${createdOrders.length} seller order(s) created under reference ${checkoutRef}.`,
      isRead: false,
      link: '/orders',
      createdAt: now,
    })

    setState((prev) => ({
      ...prev,
      checkouts: [checkout, ...prev.checkouts],
      orders: [...createdOrders, ...prev.orders],
      transactions: [...createdTransactions, ...prev.transactions],
      deliveryAssignments: [...createdAssignments, ...prev.deliveryAssignments],
      notifications: [...createdNotifications, ...prev.notifications],
      coupons: input.couponCode
        ? prev.coupons.map((c) =>
            c.code === input.couponCode ? { ...c, usedCount: c.usedCount + 1 } : c
          )
        : prev.coupons,
      products: prev.products.map((p) => {
        const orderedQty = input.items
          .filter((i) => i.product.id === p.id)
          .reduce((sum, i) => sum + i.quantity, 0)
        return orderedQty > 0 ? { ...p, stock: Math.max(0, p.stock - orderedQty) } : p
      }),
    }))

    return checkout
  }, [state.checkouts, state.businesses, user])

  const cancelOrder = useCallback(
    (orderId: string, reason: string, actorName: string, actorRole: UserRole) => {
      const target = state.orders.find((order) => order.id === orderId)
      if (!user || user.role !== 'customer' || target?.customerId !== user.id || actorRole !== user.role) return
      const now = new Date().toISOString()
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'cancelled', cancellationReason: reason, updatedAt: now }
            : o
        ),
        notifications: [
          {
            id: `N-${Date.now()}`,
            userId: target.customerId,
            type: 'order_rejected',
            title: `Order #${orderId} Cancelled`,
            message: `Reason: ${reason}`,
            isRead: false,
            link: `/orders/${orderId}`,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(
          prev.auditLogs,
          actorName,
          actorRole,
          'ORDER_CANCELLED',
          'Order',
          orderId,
          `Order cancelled. Reason: ${reason}`
        ),
      }))
    },
    [state.orders, user]
  )

  const addReview = useCallback(
    (productId: string, userId: string, userName: string, rating: number, comment: string) => {
      if (!user || user.role !== 'customer' || userId !== user.id) return
      const review: Review = {
        id: `REV-${Date.now()}`,
        productId,
        userId,
        userName,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      }
      setState((prev) => {
        const nextReviews = [review, ...prev.reviews]
        const productReviews = nextReviews.filter((r) => r.productId === productId)
        const avg =
          productReviews.reduce((s, r) => s + r.rating, 0) / Math.max(1, productReviews.length)
        return {
          ...prev,
          reviews: nextReviews,
          products: prev.products.map((p) =>
            p.id === productId
              ? { ...p, rating: Number(avg.toFixed(1)), reviewCount: p.reviewCount + 1 }
              : p
          ),
        }
      })
    },
    [user]
  )

  const toggleWishlist = useCallback(
    (productId: string): boolean => {
      if (!user || user.role !== 'customer') return false
      let added = false
      const current = visibleState.wishlistIds
      const exists = current.includes(productId)
      added = !exists
      const next = exists ? current.filter((id) => id !== productId) : [...current, productId]
      try {
        localStorage.setItem(`all-in-one-wishlist-${user.id}`, JSON.stringify(next))
      } catch {
        // ignore storage quota errors
      }
      setWishlistVersion((version) => version + 1)
      return added
    },
    [user, visibleState.wishlistIds]
  )

  const addAddress = useCallback((address: Omit<Address, 'id'>): Address => {
    if (!user || user.role !== 'customer') throw new Error('Customer account required')
    const newAddr: Address = { ...address, userId: user.id, id: `ADDR-${Date.now()}` }
    setState((prev) => ({
      ...prev,
      addresses: [
        ...(address.isDefault
          ? prev.addresses.map((a) => a.userId === user.id ? { ...a, isDefault: false } : a)
          : prev.addresses),
        newAddr,
      ],
    }))
    return newAddr
  }, [user])

  const updateAddress = useCallback((id: string, data: Partial<Address>) => {
    if (!user || user.role !== 'customer') return
    if (data.userId && data.userId !== user.id) return
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => {
        if (a.id === id && a.userId === user.id) return { ...a, ...data, userId: user.id }
        return data.isDefault && a.userId === user.id ? { ...a, isDefault: false } : a
      }),
    }))
  }, [user])

  const deleteAddress = useCallback((id: string) => {
    if (!user || user.role !== 'customer') return
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((a) => a.id !== id || a.userId !== user.id),
    }))
  }, [user])

  const createTicket = useCallback(
    (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'messages' | 'status'>): SupportTicket => {
      if (!user || user.role !== 'customer' || ticket.userId !== user.id) throw new Error('Customer account required')
      const created: SupportTicket = {
        ...ticket,
        userId: user.id,
        id: `TKT-${Math.floor(100 + Math.random() * 900)}`,
        status: 'open',
        createdAt: new Date().toISOString(),
        messages: [],
      }
      setState((prev) => ({
        ...prev,
        tickets: [created, ...prev.tickets],
      }))
      return created
    },
    [user]
  )

  const addTicketMessage = useCallback(
    (ticketId: string, userId: string, senderName: string, senderRole: UserRole, message: string) => {
      const ticket = state.tickets.find((entry) => entry.id === ticketId)
      const canReply = user && (user.role === 'support_agent' || (user.role === 'customer' && ticket?.userId === user.id))
      if (!canReply || userId !== user.id || senderRole !== user.role) return
      const now = new Date().toISOString()
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: t.status === 'open' ? 'in_progress' : t.status,
                messages: [
                  ...t.messages,
                  {
                    id: `MSG-${Date.now()}`,
                    ticketId,
                    userId,
                    senderName,
                    senderRole,
                    message,
                    createdAt: now,
                  },
                ],
              }
            : t
        ),
      }))
    },
    [state.tickets, user]
  )

  const updateTicketStatus = useCallback(
    (ticketId: string, status: SupportTicket['status'], actorName: string, actorRole: UserRole) => {
      if (!user || !['support_agent', 'admin', 'super_admin'].includes(user.role) || actorRole !== user.role) return
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) => (t.id === ticketId ? { ...t, status } : t)),
        auditLogs: appendAudit(
          prev.auditLogs,
          actorName,
          actorRole,
          'TICKET_STATUS_UPDATED',
          'SupportTicket',
          ticketId,
          `Ticket status updated to ${status}`
        ),
      }))
    },
    [user]
  )

  const markNotificationRead = useCallback((id: string) => {
    if (!user) return
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id && n.userId === user.id ? { ...n, isRead: true } : n
      ),
    }))
  }, [user])

  const markAllNotificationsRead = useCallback((userId?: string) => {
    if (!user) return
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === user.id && (!userId || userId === user.id) ? { ...n, isRead: true } : n
      ),
    }))
  }, [user])

  const addProduct = useCallback(
    (product: Omit<Product, 'id' | 'rating' | 'reviewCount'>): Product => {
      const ownedBusiness = user && product.businessId && state.businesses.some(
        (business) => business.businessId === product.businessId && business.sellerId === user.id
      )
      if (!user || user.role !== 'seller' || !ownedBusiness) throw new Error('You can only add products to your own business')
      const created: Product = {
        ...product,
        sellerId: user.id,
        id: `prod-${Date.now()}`,
        rating: 0,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        products: [created, ...prev.products],
      }))
      return created
    },
    [state.businesses, user]
  )

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    if (!user || user.role !== 'seller') return
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id && state.businesses.some((business) => business.businessId === p.businessId && business.sellerId === user.id)
          ? { ...p, ...updates, sellerId: user.id }
          : p
      ),
    }))
  }, [state.businesses, user])

  const deleteProduct = useCallback((id: string) => {
    if (!user || user.role !== 'seller') return
    setState((prev) => ({
      ...prev,
      products: prev.products.filter(
        (p) => p.id !== id || !state.businesses.some((business) => business.businessId === p.businessId && business.sellerId === user.id)
      ),
    }))
  }, [state.businesses, user])

  const updateOrderStatus = useCallback(
    (
      orderId: string,
      status: OrderStatus,
      actorName: string,
      actorRole: UserRole,
      reason?: string
    ) => {
      if (!user || user.role !== 'seller' || actorRole !== user.role) return
      const now = new Date().toISOString()
      const target = state.orders.find((order) => order.id === orderId)
      if (
        !target ||
        !state.businesses.some((business) => business.businessId === target.businessId && business.sellerId === user.id) ||
        (status === 'cancelled' && reason === 'Rejected by seller' && target.sellerId !== user.id)
      ) return
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                failureReason: status === 'failed' ? reason : o.failureReason,
                cancellationReason: status === 'cancelled' ? reason : o.cancellationReason,
                updatedAt: now,
              }
            : o
        ),
        notifications: [
          {
            id: `N-${Date.now()}`,
            userId: target.customerId,
            type: 'delivery_update',
            title: `Order #${orderId} is ${status.replace(/_/g, ' ')}`,
            message: `Order status updated by ${actorName}.`,
            isRead: false,
            link: `/orders/${orderId}`,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(
          prev.auditLogs,
          actorName,
          actorRole,
          'ORDER_STATUS_CHANGED',
          'Order',
          orderId,
          `Order moved to ${status}${reason ? ` (${reason})` : ''}`
        ),
      }))
    },
    [state.orders, state.businesses, user]
  )

  const updateBusinessSettings = useCallback((businessId: string, updates: Partial<Business>) => {
    if (!user || user.role !== 'seller') return
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.businessId === businessId && b.sellerId === user.id
          ? { ...b, ...updates, businessId: b.businessId, sellerId: user.id }
          : b
      ),
    }))
  }, [user])

  const setAgentAvailability = useCallback((agentId: string, status: DeliveryAgent['status']) => {
    if (!user || user.role !== 'delivery_agent') return
    setState((prev) => ({
      ...prev,
      deliveryAgents: prev.deliveryAgents.map((a) =>
        a.id === agentId && a.userId === user.id ? { ...a, status } : a
      ),
    }))
  }, [user])

  const respondToAssignment = useCallback(
    (assignmentId: string, accept: boolean, agentName: string) => {
      if (!user || user.role !== 'delivery_agent') return
      const now = new Date().toISOString()
      setState((prev) => {
        const assignment = prev.deliveryAssignments.find((d) => d.id === assignmentId)
        if (!assignment || (assignment.status === 'pending_acceptance' && assignment.deliveryAgentId) || (assignment.deliveryAgentId && !prev.deliveryAgents.some(
          (agent) => agent.id === assignment.deliveryAgentId && agent.userId === user.id
        ))) return prev
        const currentAgent = prev.deliveryAgents.find((agent) => agent.userId === user.id)
        if (!currentAgent) return prev
        return {
          ...prev,
          deliveryAssignments: prev.deliveryAssignments.map((d) =>
            d.id === assignmentId
              ? { ...d, deliveryAgentId: currentAgent.id, status: accept ? 'accepted' : 'rejected' }
              : d
          ),
          orders: prev.orders.map((o) =>
            o.id === assignment.orderId
              ? {
                  ...o,
                  deliveryAgentId: currentAgent.id,
                  deliveryAgentName: accept ? agentName : o.deliveryAgentName,
                  updatedAt: now,
                }
              : o
          ),
        }
      })
    },
    [user]
  )

  const transitionDeliveryStatus = useCallback(
    (
      assignmentId: string,
      status: DeliveryAssignment['status'],
      failureReason?: string
    ) => {
      if (!user || user.role !== 'delivery_agent') return
      const now = new Date().toISOString()
      setState((prev) => {
        const target = prev.deliveryAssignments.find((d) => d.id === assignmentId)
        if (!target || !target.deliveryAgentId || !prev.deliveryAgents.some(
          (agent) => agent.id === target.deliveryAgentId && agent.userId === user.id
        )) return prev
        const orderStatusMap: Partial<Record<DeliveryAssignment['status'], OrderStatus>> = {
          picked_up: 'picked_up',
          out_for_delivery: 'out_for_delivery',
          delivered: 'delivered',
          failed: 'failed',
        }
        const mappedOrderStatus = orderStatusMap[status]
        return {
          ...prev,
          deliveryAssignments: prev.deliveryAssignments.map((d) =>
            d.id === assignmentId ? { ...d, status, failureReason } : d
          ),
          orders:
            target && mappedOrderStatus
              ? prev.orders.map((o) =>
                  o.id === target.orderId
                    ? { ...o, status: mappedOrderStatus, failureReason, updatedAt: now }
                    : o
                )
              : prev.orders,
        }
      })
    },
    [user]
  )

  const verifyDeliveryOTP = useCallback((assignmentId: string, otp: string): boolean => {
    if (!user || user.role !== 'delivery_agent') return false
    const assignment = state.deliveryAssignments.find((d) => d.id === assignmentId)
    if (!assignment || assignment.otp !== otp) return false
    const assignedOrder = state.orders.find((order) => order.id === assignment.orderId)
    if (!assignment.deliveryAgentId || !state.deliveryAgents.some(
      (agent) => agent.id === assignment.deliveryAgentId && agent.userId === user.id
    )) return false
    const now = new Date().toISOString()
    setState((prev) => ({
      ...prev,
      deliveryAssignments: prev.deliveryAssignments.map((d) =>
        d.id === assignmentId ? { ...d, status: 'delivered' } : d
      ),
      orders: prev.orders.map((o) =>
        o.id === assignment.orderId ? { ...o, status: 'delivered', paymentStatus: 'verified', updatedAt: now } : o
      ),
      auditLogs: appendAudit(
        prev.auditLogs,
        'Delivery Agent',
        'delivery_agent',
        'DELIVERY_OTP_VERIFIED',
        'Order',
        assignment.orderId,
        `Delivery confirmed via 6-digit OTP for assignment ${assignmentId}`
      ),
    }))
    return true
  }, [state.deliveryAssignments, state.orders, state.deliveryAgents, user])

  const updateUserStatus = useCallback(
    (
      userId: string,
      status: 'active' | 'suspended' | 'banned',
      actorName: string,
      actorRole: UserRole
    ) => {
      if (!user || !['admin', 'super_admin'].includes(user.role) || actorRole !== user.role) return
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, status } : u)),
        auditLogs: appendAudit(
          prev.auditLogs,
          actorName,
          actorRole,
          'USER_STATUS_UPDATED',
          'User',
          userId,
          `Changed user status to ${status}`
        ),
      }))
    },
    [user]
  )

  const updateUserRole = useCallback(
    (userId: string, role: UserRole, actorName: string, actorRole: UserRole) => {
      if (!user || user.role !== 'super_admin' || actorRole !== user.role) return
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
        auditLogs: appendAudit(
          prev.auditLogs,
          actorName,
          actorRole,
          'USER_ROLE_UPDATED',
          'User',
          userId,
          `Assigned role ${role}`
        ),
      }))
    },
    [user]
  )

  const updateSellerVerification = useCallback(
    (
      sellerId: string,
      verificationStatus: Seller['verificationStatus'],
      actorName: string,
      actorRole: UserRole
    ) => {
      if (!user || !['admin', 'super_admin'].includes(user.role) || actorRole !== user.role) return
      const now = new Date().toISOString()
      const targetSeller = state.sellers.find((seller) => seller.id === sellerId)
      setState((prev) => ({
        ...prev,
        sellers: prev.sellers.map((s) =>
          s.id === sellerId ? { ...s, verificationStatus } : s
        ),
        notifications: [
          {
            id: `N-${Date.now()}`,
            userId: targetSeller?.userId || '',
            type: 'seller_verification',
            title: `Seller Verification ${verificationStatus.toUpperCase()}`,
            message: `Your seller profile review status is now ${verificationStatus}.`,
            isRead: false,
            link: '/seller/dashboard',
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(
          prev.auditLogs,
          actorName,
          actorRole,
          'SELLER_VERIFICATION_UPDATED',
          'Seller',
          sellerId,
          `Seller verification set to ${verificationStatus}`
        ),
      }))
    },
    [state.sellers, user]
  )

  const moderateProduct = useCallback(
    (
      productId: string,
      status: Product['status'],
      actorName: string,
      actorRole: UserRole
    ) => {
      if (!user || !['admin', 'super_admin'].includes(user.role) || actorRole !== user.role) return
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, status } : p)),
        auditLogs: appendAudit(
          prev.auditLogs,
          actorName,
          actorRole,
          'PRODUCT_MODERATED',
          'Product',
          productId,
          `Product status changed to ${status}`
        ),
      }))
    },
    [user]
  )

  const createCoupon = useCallback((coupon: Omit<Coupon, 'id' | 'usedCount'>) => {
    if (!user || !['admin', 'super_admin'].includes(user.role)) return
    setState((prev) => ({
      ...prev,
      coupons: [
        { ...coupon, id: `CPN-${Date.now()}`, usedCount: 0 },
        ...prev.coupons,
      ],
    }))
  }, [user])

  const toggleCoupon = useCallback((couponId: string) => {
    if (!user || !['admin', 'super_admin'].includes(user.role)) return
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) =>
        c.id === couponId ? { ...c, isActive: !c.isActive } : c
      ),
    }))
  }, [user])

  const processRefund = useCallback(
    (
      refundId: string,
      status: RefundRequest['status'],
      actorName: string,
      actorRole: UserRole
    ) => {
      if (!user || !['admin', 'super_admin'].includes(user.role) || actorRole !== user.role) return
      const refund = state.refunds.find((entry) => entry.id === refundId)
      const order = refund && state.orders.find((entry) => entry.id === refund.orderId)
      if (!refund || !order) return
      const now = new Date().toISOString()
      setState((prev) => ({
        ...prev,
        refunds: prev.refunds.map((r) => (r.id === refundId ? { ...r, status } : r)),
        notifications: [
          {
            id: `N-${Date.now()}`,
            userId: order.customerId,
            type: 'refund_update',
            title: `Refund #${refundId} ${status}`,
            message: `Your refund request status was updated to ${status}.`,
            isRead: false,
            link: '/orders',
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(
          prev.auditLogs,
          actorName,
          actorRole,
          'REFUND_PROCESSED',
          'Refund',
          refundId,
          `Refund status updated to ${status}`
        ),
      }))
    },
    [state.refunds, state.orders, user]
  )

  const requestRefund = useCallback(
    (orderId: string, customerName: string, amount: number, reason: string) => {
      const order = state.orders.find((candidate) => candidate.id === orderId)
      if (!user || user.role !== 'customer' || order?.customerId !== user.id) return
      const refund: RefundRequest = {
        id: `REF-${Date.now()}`,
        orderId,
        transactionId: `TX-${orderId}`,
        customerName,
        amount,
        reason,
        status: 'requested',
        createdAt: new Date().toISOString(),
      }
      setState((prev) => ({
        ...prev,
        refunds: [refund, ...prev.refunds],
      }))
    },
    [state.orders, user]
  )

  const updateSettings = useCallback((updates: Partial<PlatformSettings>, actorName: string) => {
    if (!user || user.role !== 'super_admin') return
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
      auditLogs: appendAudit(
        prev.auditLogs,
        actorName,
        'super_admin',
        'PLATFORM_SETTINGS_UPDATED',
        'PlatformSettings',
        'global',
        `Updated platform settings: ${Object.keys(updates).join(', ')}`
      ),
    }))
  }, [user])

  return (
    <MarketplaceContext.Provider
      value={{
        ...visibleState,
        placeMultiVendorOrder,
        cancelOrder,
        addReview,
        toggleWishlist,
        addAddress,
        updateAddress,
        deleteAddress,
        createTicket,
        addTicketMessage,
        updateTicketStatus,
        markNotificationRead,
        markAllNotificationsRead,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        updateBusinessSettings,
        setAgentAvailability,
        respondToAssignment,
        transitionDeliveryStatus,
        verifyDeliveryOTP,
        updateUserStatus,
        updateUserRole,
        updateSellerVerification,
        moderateProduct,
        createCoupon,
        toggleCoupon,
        processRefund,
        requestRefund,
        updateSettings,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  )
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext)
  if (!ctx) throw new Error('useMarketplace must be used within MarketplaceProvider')
  return ctx
}
