import type {
  User,
  Product,
  Order,
  Seller,
  Review,
  Address,
  SupportTicket,
  Coupon,
  Category,
  Cart,
  DashboardStats,
  UserRole,
  OrderStatus,
} from '../types'
import {
  MOCK_USERS,
  MOCK_USERS_WITH_PASSWORD,
  MOCK_BUSINESS_PRODUCTS,
  MOCK_ORDERS,
  MOCK_SELLERS,
  MOCK_REVIEWS,
  MOCK_ADDRESSES,
  MOCK_SUPPORT_TICKETS,
  MOCK_COUPONS,
  MOCK_CATEGORIES,
  MOCK_TRANSACTIONS,
} from '../constants/mockData'
import { backendApi, clearStoredTokens, setStoredTokens } from './apiClient'

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'
const DELAY = 250

const delay = () => new Promise((resolve) => setTimeout(resolve, DELAY))

function resolvePrimaryRole(roles: string[]): UserRole {
  const priority: UserRole[] = [
    'super_admin',
    'admin',
    'seller',
    'delivery_agent',
    'support_agent',
    'customer',
  ]
  const normalized = new Set(roles.map((role) => role.toLowerCase()))
  return priority.find((role) => normalized.has(role)) || 'customer'
}

export const authApi = {
  async login(email: string, password: string): Promise<User> {
    if (!USE_MOCK_API) {
      const res = await backendApi.login(email, password)
      setStoredTokens(res.accessToken, res.refreshToken)
      const primaryRole = resolvePrimaryRole(res.user.roles)
      return {
        id: res.user.id,
        name: res.user.fullName,
        email: res.user.email,
        phone: res.user.phone,
        role: primaryRole,
        status: 'active',
        createdAt: new Date().toISOString(),
      }
    }
    await delay()
    const userWithPassword = MOCK_USERS_WITH_PASSWORD.find((u) => u.email === email)
    if (!userWithPassword || userWithPassword.password !== password) {
      throw new Error('Invalid email or password')
    }
    const { password: _password, ...user } = userWithPassword
    return user
  },

  async register(name: string, email: string, password: string, role: string): Promise<User> {
    if (!USE_MOCK_API) {
      const res = await backendApi.register(name, email, password, role)
      setStoredTokens(res.accessToken, res.refreshToken)
      const primaryRole = resolvePrimaryRole(res.user.roles)
      return {
        id: res.user.id,
        name: res.user.fullName,
        email: res.user.email,
        phone: res.user.phone,
        role: primaryRole,
        status: 'active',
        createdAt: new Date().toISOString(),
      }
    }
    await delay()
    return {
      id: String(MOCK_USERS.length + Date.now()),
      name,
      email,
      role: role as UserRole,
      status: 'active',
      createdAt: new Date().toISOString(),
    }
  },

  async logout(): Promise<void> {
    clearStoredTokens()
    await delay()
  },

  async forgotPassword(_email: string): Promise<void> {
    await delay()
  },
}

export const productsApi = {
  async getProducts(limit = 100, offset = 0): Promise<Product[]> {
    await delay()
    return MOCK_BUSINESS_PRODUCTS.slice(offset, offset + limit)
  },

  async getProductById(id: string): Promise<Product> {
    await delay()
    const product = MOCK_BUSINESS_PRODUCTS.find((p) => p.id === id)
    if (!product) throw new Error('Product not found')
    return product
  },

  async searchProducts(query: string): Promise<Product[]> {
    await delay()
    const q = query.toLowerCase()
    return MOCK_BUSINESS_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.businessName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  },

  async createProduct(data: Partial<Product>): Promise<Product> {
    await delay()
    return {
      id: String(Date.now()),
      name: data.name || '',
      description: data.description || '',
      price: data.price || 0,
      images: data.images || [],
      category: data.category || '',
      sellerId: data.sellerId || '',
      sellerName: data.sellerName || '',
      stock: data.stock || 0,
      rating: 0,
      reviewCount: 0,
      tags: data.tags || [],
      status: 'pending',
      businessId: data.businessId || '',
      businessName: data.businessName || '',
      businessCategory: data.businessCategory || 'Other',
      deliveryFee: data.deliveryFee ?? 2.99,
    }
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<Product> {
    await delay()
    const product = MOCK_BUSINESS_PRODUCTS.find((p) => p.id === id)
    if (!product) throw new Error('Product not found')
    return { ...product, ...data }
  },

  async deleteProduct(_id: string): Promise<void> {
    await delay()
  },
}

export const ordersApi = {
  async getOrders(): Promise<Order[]> {
    await delay()
    return MOCK_ORDERS
  },

  async getOrderById(id: string): Promise<Order> {
    await delay()
    const order = MOCK_ORDERS.find((o) => o.id === id)
    if (!order) throw new Error('Order not found')
    return order
  },

  async createOrder(data: Partial<Order>): Promise<Order> {
    await delay()
    return {
      id: `ORD-${Date.now()}`,
      customerId: data.customerId || '',
      sellerId: data.sellerId || '',
      items: data.items || [],
      total: data.total || 0,
      status: 'pending',
      deliveryAddress: data.deliveryAddress || MOCK_ADDRESSES[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    await delay()
    const order = MOCK_ORDERS.find((o) => o.id === id)
    if (!order) throw new Error('Order not found')
    return { ...order, status, updatedAt: new Date().toISOString() }
  },
}

export const sellersApi = {
  async getSellers(): Promise<Seller[]> {
    await delay()
    return MOCK_SELLERS
  },

  async getSellerById(id: string): Promise<Seller> {
    await delay()
    const seller = MOCK_SELLERS.find((s) => s.id === id)
    if (!seller) throw new Error('Seller not found')
    return seller
  },

  async approveSeller(id: string): Promise<Seller> {
    await delay()
    const seller = MOCK_SELLERS.find((s) => s.id === id)
    if (!seller) throw new Error('Seller not found')
    return { ...seller, verificationStatus: 'verified' }
  },
}

export const cartApi = {
  async getCart(): Promise<Cart> {
    await delay()
    return { items: [] }
  },

  async addToCart(productId: string, quantity: number): Promise<Cart> {
    await delay()
    const product = MOCK_BUSINESS_PRODUCTS.find((p) => p.id === productId)
    if (!product) throw new Error('Product not found')
    return {
      items: [
        {
          product,
          quantity,
          businessId: product.businessId,
          businessName: product.businessName,
          businessCategory: product.businessCategory,
        },
      ],
    }
  },

  async removeFromCart(_productId: string): Promise<Cart> {
    await delay()
    return { items: [] }
  },

  async updateQuantity(_productId: string, _quantity: number): Promise<Cart> {
    await delay()
    return { items: [] }
  },
}

export const reviewsApi = {
  async getReviews(productId: string): Promise<Review[]> {
    await delay()
    return MOCK_REVIEWS.filter((r) => r.productId === productId)
  },

  async createReview(data: Partial<Review>): Promise<Review> {
    await delay()
    return {
      id: String(Date.now()),
      productId: data.productId || '',
      userId: data.userId || '',
      userName: data.userName || '',
      rating: data.rating || 5,
      comment: data.comment || '',
      createdAt: new Date().toISOString(),
    }
  },
}

export const addressesApi = {
  async getAddresses(): Promise<Address[]> {
    await delay()
    return MOCK_ADDRESSES
  },

  async createAddress(data: Partial<Address>): Promise<Address> {
    await delay()
    return {
      id: String(Date.now()),
      userId: data.userId || '',
      label: data.label || '',
      street: data.street || '',
      city: data.city || '',
      state: data.state || '',
      zipCode: data.zipCode || '',
      country: data.country || '',
      isDefault: data.isDefault || false,
    }
  },

  async updateAddress(id: string, data: Partial<Address>): Promise<Address> {
    await delay()
    const address = MOCK_ADDRESSES.find((a) => a.id === id)
    if (!address) throw new Error('Address not found')
    return { ...address, ...data }
  },

  async deleteAddress(_id: string): Promise<void> {
    await delay()
  },
}

export const wishlistApi = {
  async getWishlist(): Promise<Product[]> {
    await delay()
    return MOCK_BUSINESS_PRODUCTS.slice(0, 5)
  },

  async addToWishlist(_productId: string): Promise<void> {
    await delay()
  },

  async removeFromWishlist(_productId: string): Promise<void> {
    await delay()
  },
}

export const supportApi = {
  async getTickets(): Promise<SupportTicket[]> {
    await delay()
    return MOCK_SUPPORT_TICKETS
  },

  async createTicket(data: Partial<SupportTicket>): Promise<SupportTicket> {
    await delay()
    return {
      id: String(Date.now()),
      userId: data.userId || '',
      subject: data.subject || '',
      description: data.description || '',
      status: 'open',
      createdAt: new Date().toISOString(),
      messages: [],
    }
  },
}

export const categoriesApi = {
  async getCategories(): Promise<Category[]> {
    await delay()
    return MOCK_CATEGORIES
  },
}

export const adminApi = {
  async getDashboardStats(): Promise<DashboardStats> {
    await delay()
    return {
      totalRevenue: 2500000,
      totalOrders: 15000,
      totalUsers: 50000,
      totalSellers: 1200,
    }
  },

  async getUsers(): Promise<User[]> {
    await delay()
    return MOCK_USERS
  },

  async getTransactions() {
    await delay()
    return MOCK_TRANSACTIONS
  },

  async getCoupons(): Promise<Coupon[]> {
    await delay()
    return MOCK_COUPONS
  },

  async createCoupon(data: Partial<Coupon>): Promise<Coupon> {
    await delay()
    return {
      id: String(Date.now()),
      code: data.code || '',
      discount: data.discount || 0,
      type: data.type || 'percentage',
      minOrder: data.minOrder || 0,
      maxUses: data.maxUses || 1000,
      usedCount: 0,
      expiresAt: data.expiresAt || new Date().toISOString(),
      isActive: true,
    }
  },
}

export const deliveryApi = {
  async getAssignments(): Promise<Order[]> {
    await delay()
    return MOCK_ORDERS.filter(
      (o) => o.status === 'ready_for_pickup' || o.status === 'out_for_delivery'
    )
  },

  async updateDeliveryStatus(orderId: string, status: OrderStatus): Promise<Order> {
    await delay()
    const order = MOCK_ORDERS.find((o) => o.id === orderId)
    if (!order) throw new Error('Order not found')
    return { ...order, status }
  },

  async getEarnings() {
    await delay()
    return { total: 5000, thisMonth: 2000, thisWeek: 500 }
  },
}
