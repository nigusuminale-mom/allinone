// Auth routes
export const LOGIN = '/login'
export const REGISTER = '/register'
export const FORGOT_PASSWORD = '/forgot-password'
export const SELLER_REGISTER = '/register?role=seller'

// Customer & Discovery routes
export const HOME = '/'
export const CATEGORIES = '/categories'
export const PRODUCTS = '/products'
export const PRODUCT_DETAIL = '/products/:id'
export const BUSINESSES = '/businesses'
export const BUSINESS_DETAIL = '/businesses/:id'
export const CART = '/cart'
export const CHECKOUT = '/checkout'
export const ORDERS = '/orders'
export const ORDER_DETAIL = '/orders/:id'
export const PROFILE = '/profile'
export const ADDRESSES = '/addresses'
export const WISHLIST = '/wishlist'
export const SUPPORT = '/support'
export const NOTIFICATIONS = '/notifications'

// Seller routes
export const SELLER_DASHBOARD = '/seller/dashboard'
export const SELLER_PRODUCTS = '/seller/products'
export const SELLER_ORDERS = '/seller/orders'
export const SELLER_ANALYTICS = '/seller/analytics'
export const SELLER_SETTINGS = '/seller/settings'
export const SELLER_PAYOUTS = '/seller/payouts'
export const SELLER_ONBOARDING = '/seller/onboarding'

// Admin routes
export const ADMIN_DASHBOARD = '/admin/dashboard'
export const ADMIN_USERS = '/admin/users'
export const ADMIN_SELLERS = '/admin/sellers'
export const ADMIN_PRODUCTS = '/admin/products'
export const ADMIN_ORDERS = '/admin/orders'
export const ADMIN_TRANSACTIONS = '/admin/transactions'
export const ADMIN_COUPONS = '/admin/coupons'
export const ADMIN_COMMISSIONS = '/admin/commissions'

// Super Admin routes
export const SUPER_ADMIN_DASHBOARD = '/super-admin/dashboard'

// Support Agent routes
export const SUPPORT_AGENT_DASHBOARD = '/support-agent/dashboard'

// Delivery routes
export const DELIVERY_DASHBOARD = '/delivery/dashboard'
export const DELIVERY_ASSIGNMENTS = '/delivery/assignments'
export const DELIVERY_ACTIVE = '/delivery/active'
export const DELIVERY_OTP = '/delivery/otp'
export const DELIVERY_EARNINGS = '/delivery/earnings'

// 404
export const NOT_FOUND = '*'
