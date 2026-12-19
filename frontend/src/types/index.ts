export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'seller'
  | 'customer'
  | 'delivery_agent'
  | 'support_agent'

export type BusinessCategory =
  | 'Restaurant'
  | 'Cafe'
  | 'FoodVendor'
  | 'Grocery'
  | 'Electronics'
  | 'Shoes'
  | 'Clothing'
  | 'Beauty'
  | 'Hardware'
  | 'Pharmacy'
  | 'Other'

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'failed'

export type PaymentMethod = 'cash_on_delivery' | 'telebirr' | 'cbe_birr' | 'card'

export type PaymentStatus = 'pending' | 'verified' | 'completed' | 'failed' | 'refunded'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: UserRole
  status?: 'active' | 'suspended' | 'banned'
  avatar?: string
  createdAt: string
}

export interface BusinessDocument {
  id: string
  type: 'trade_license' | 'tin_certificate' | 'pharmacy_license' | 'national_id'
  fileName: string
  status: 'pending' | 'verified' | 'rejected'
  uploadedAt: string
}

export interface Business {
  businessId: string
  sellerId?: string
  name: string
  category: BusinessCategory
  description: string
  logo?: string
  images?: string[]
  address: string
  city?: string
  phone: string
  email?: string
  operatingHours: { open: string; close: string }
  deliveryAvailable: boolean
  deliveryFee: number
  minOrderAmount: number
  rating: number
  reviewCount: number
  isOpen: boolean
  verificationStatus?: 'pending' | 'verified' | 'rejected' | 'suspended'
  badges: string[]
  cuisineType?: string[]
  documents?: BusinessDocument[]
}

export interface ProductVariant {
  id: string
  sku: string
  name: string
  price: number
  stock: number
  attributes: Record<string, string>
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  images: string[]
  category: string
  subcategory?: string
  sellerId: string
  sellerName: string
  stock: number
  lowStockThreshold?: number
  rating: number
  reviewCount: number
  tags: string[]
  status: 'active' | 'inactive' | 'pending' | 'rejected' | 'archived'
  isVisible?: boolean
  requiresPrescription?: boolean
  availableFrom?: string
  availableUntil?: string
  variants?: ProductVariant[]
  businessId: string
  businessName: string
  businessCategory: BusinessCategory
  categorySpecificMeta?: Record<string, unknown>
  deliveryFee: number
  isVegetarian?: boolean
  spiceLevel?: 0 | 1 | 2 | 3
  prepTime?: number
  deliveryTime?: number
  restaurantId?: string
  createdAt?: string
}

export interface Restaurant {
  id: string
  name: string
  cuisineType: string[]
  rating: number
  reviewCount: number
  deliveryTime: number
  deliveryFee: number
  minimumOrder: number
  imageUrl: string
  logoUrl: string
  badges: Array<'Popular' | 'New' | 'Offers' | 'Top Rated'>
  isOpen: boolean
  tags: string[]
  description: string
}

export interface Category {
  id: string
  name: string
  icon: string
  productCount: number
  parentId?: string
  isActive?: boolean
}

export interface OrderItem {
  productId: string
  productName: string
  variantName?: string
  quantity: number
  price: number
  image: string
}

export interface Order {
  id: string
  checkoutReference?: string
  customerId: string
  customerName?: string
  sellerId: string
  businessId?: string
  businessName?: string
  items: OrderItem[]
  subtotal?: number
  deliveryFee?: number
  platformFeeShare?: number
  total: number
  paymentMethod?: PaymentMethod
  paymentStatus?: PaymentStatus
  status: OrderStatus
  deliveryAddress: Address
  deliveryAgentId?: string
  deliveryAgentName?: string
  trackingNumber?: string
  otp?: string
  cancellationReason?: string
  failureReason?: string
  createdAt: string
  updatedAt: string
}

export interface ParentCheckout {
  id: string
  checkoutReference: string
  idempotencyKey: string
  customerId: string
  orderIds: string[]
  subtotal: number
  deliveryFeesTotal: number
  platformFee: number
  discount: number
  grandTotal: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  createdAt: string
}

export interface CartItem {
  product: Product
  quantity: number
  variantId?: string
  variantName?: string
  businessId: string
  businessName: string
  businessCategory: BusinessCategory
}

export interface Cart {
  items: CartItem[]
}

export interface Seller {
  id: string
  userId: string
  businessId?: string
  businessName: string
  businessCategory?: BusinessCategory
  description: string
  logo?: string
  address?: string
  phone?: string
  email?: string
  operatingHours?: { open: string; close: string }
  deliveryAvailable?: boolean
  rating: number
  productCount: number
  orderCount: number
  revenue: number
  status: 'active' | 'suspended' | 'banned'
  verificationStatus: 'pending' | 'verified' | 'rejected'
  documents?: BusinessDocument[]
  createdAt: string
}

export interface DeliveryAgent {
  id: string
  userId: string
  name: string
  phone: string
  vehicle: string
  plateNumber?: string
  verificationStatus?: 'pending' | 'verified' | 'rejected'
  status: 'available' | 'busy' | 'offline'
  assignedOrders: number
  earnings: number
}

export interface DeliveryAssignment {
  id: string
  orderId: string
  deliveryAgentId?: string
  checkoutReference?: string
  businessName: string
  pickupAddress: string
  customerName: string
  customerPhone: string
  deliveryAddress: string
  itemCount: number
  deliveryFee: number
  orderTotal: number
  paymentMethod: PaymentMethod
  status: 'pending_acceptance' | 'accepted' | 'rejected' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'failed'
  otp: string
  estimatedTime: string
  failureReason?: string
  assignedAt: string
}

export interface Review {
  id: string
  productId: string
  userId: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}

export interface Address {
  id: string
  userId: string
  label: string
  street: string
  city: string
  state: string
  zipCode: string
  country: string
  phone?: string
  isDefault: boolean
}

export interface SupportTicket {
  id: string
  userId: string
  userName?: string
  orderId?: string
  category?: string
  priority?: 'low' | 'medium' | 'high' | 'urgent'
  subject: string
  description: string
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  assignedAgentId?: string
  createdAt: string
  messages: TicketMessage[]
}

export interface TicketMessage {
  id: string
  ticketId: string
  userId: string
  senderName?: string
  senderRole?: UserRole
  message: string
  createdAt: string
}

export interface Coupon {
  id: string
  code: string
  discount: number
  type: 'fixed' | 'percentage'
  minOrder: number
  maxUses: number
  usedCount: number
  expiresAt: string
  isActive: boolean
}

export interface Transaction {
  id: string
  checkoutReference?: string
  orderId: string
  customerName?: string
  businessName?: string
  amount: number
  type: 'purchase' | 'refund' | 'commission' | 'payout'
  provider: PaymentMethod
  providerTxRef?: string
  verifiedViaCallback?: boolean
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  createdAt: string
}

export interface RefundRequest {
  id: string
  orderId: string
  transactionId: string
  customerName: string
  amount: number
  reason: string
  status: 'requested' | 'approved' | 'completed' | 'rejected'
  createdAt: string
}

export interface Payout {
  id: string
  sellerId: string
  businessName?: string
  amount: number
  commissionDeducted?: number
  method?: string
  referenceCode?: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  createdAt: string
}

export interface AppNotification {
  id: string
  userId: string
  type:
    | 'new_order'
    | 'order_accepted'
    | 'order_rejected'
    | 'payment_confirmed'
    | 'delivery_assigned'
    | 'delivery_update'
    | 'low_stock'
    | 'refund_update'
    | 'seller_verification'
  title: string
  message: string
  isRead: boolean
  link?: string
  createdAt: string
}

export interface AuditLog {
  id: string
  actorName: string
  actorRole: UserRole
  action: string
  entityType: string
  entityId: string
  details: string
  ipAddress: string
  createdAt: string
}

export interface PlatformSettings {
  platformName: string
  currency: 'ETB' | 'USD'
  defaultCommissionRate: number
  platformFeeRate: number
  minPlatformFee: number
  vatRate: number
  maxCodAmount: number
  enableTelebirr: boolean
  enableCbeBirr: boolean
  enableCod: boolean
  enableCard: boolean
  autoApproveSellers: boolean
  requireOtpForDelivery: boolean
}

export interface DashboardStats {
  totalRevenue: number
  totalOrders: number
  totalUsers: number
  totalSellers: number
}
