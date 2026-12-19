import { z } from 'zod'

const ALL_ROLES = [
  'customer',
  'seller',
  'delivery_agent',
  'support_agent',
  'admin',
  'super_admin',
] as const

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(ALL_ROLES),
})

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    role: z.enum(['customer', 'seller', 'delivery_agent']),
    termsAccepted: z.boolean().refine((val) => val === true, {
      message: 'You must accept the terms and conditions',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

// Product Schemas
export const productSchema = z.object({
  name: z.string().min(3, 'Product name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be positive'),
  originalPrice: z.number().nonnegative().optional(),
  category: z.string().min(1, 'Category is required'),
  subcategory: z.string().optional(),
  stock: z.number().int().nonnegative('Stock must be non-negative'),
  tags: z.array(z.string()).optional(),
})

// Address Schemas
export const addressSchema = z.object({
  label: z.string().min(1, 'Address label is required'),
  street: z.string().min(3, 'Street / Sub-city address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'Region / State is required'),
  zipCode: z.string().min(3, 'Postal / Woreda code is required'),
  country: z.string().min(2, 'Country is required'),
  isDefault: z.boolean().optional(),
})

// Checkout Schemas
export const checkoutSchema = z.object({
  addressId: z.string().min(1, 'Address is required'),
  paymentMethod: z.enum(['cash_on_delivery', 'telebirr', 'cbe_birr', 'card']),
  promoCode: z.string().optional(),
})

// Review Schemas
export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, 'Review must be at least 5 characters').max(500),
})

// Support Ticket Schemas
export const supportTicketSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  subject: z.string().min(5, 'Subject is required'),
  description: z.string().min(10, 'Description is required'),
})

// Seller Profile Schemas
export const sellerProfileSchema = z.object({
  businessName: z.string().min(3, 'Business name is required'),
  description: z.string().min(10, 'Description is required'),
  businessPhone: z.string().regex(/^\+?[0-9\s-]{8,18}$/, 'Invalid phone number'),
  businessEmail: z.string().email('Invalid email address'),
})

export const sellerOnboardingSchema = z.object({
  businessName: z.string().min(3, 'Business name is required'),
  businessCategory: z.enum([
    'Restaurant',
    'Cafe',
    'FoodVendor',
    'Grocery',
    'Electronics',
    'Shoes',
    'Clothing',
    'Beauty',
    'Hardware',
    'Pharmacy',
    'Other',
  ]),
  description: z.string().min(10, 'Description is required'),
  physicalAddress: z.string().min(5, 'Physical address is required'),
  operatingHours: z.string().min(3, 'Operating hours are required'),
  deliveryAvailable: z.boolean(),
  businessPhone: z.string().regex(/^\+?[0-9\s-]{8,18}$/, 'Invalid phone number'),
  businessEmail: z.string().email('Invalid email address'),
  bankAccountName: z.string().min(3, 'Account holder name is required'),
  bankAccountNumber: z.string().min(8, 'Invalid bank account / Telebirr merchant ID'),
  bankNameOrSwift: z.string().min(2, 'Bank name or SWIFT code is required'),
  tinNumber: z.string().min(5, 'TIN / Business Registration number is required'),
  documentType: z.enum(['trade_license', 'tin_certificate', 'pharmacy_license', 'national_id']),
})

// Coupon Schema
export const couponSchema = z.object({
  code: z.string().min(3, 'Code must be at least 3 characters').toUpperCase(),
  discount: z.number().positive('Discount must be positive'),
  type: z.enum(['percentage', 'fixed']),
  minOrder: z.number().nonnegative('Minimum order must be non-negative').optional(),
  maxUses: z.number().positive('Max uses must be positive').optional(),
  expiresAt: z.string().min(4, 'Expiration date is required'),
})

// Profile Update Schema
export const profileUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^\+?[0-9\s-]{8,18}$/, 'Invalid phone number'),
  avatar: z.string().url().optional(),
})

// Delivery OTP Schema
export const deliveryOTPSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits'),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type ProductFormData = z.infer<typeof productSchema>
export type AddressFormData = z.infer<typeof addressSchema>
export type CheckoutFormData = z.infer<typeof checkoutSchema>
export type ReviewFormData = z.infer<typeof reviewSchema>
export type SellerOnboardingFormData = z.infer<typeof sellerOnboardingSchema>
export type CouponFormData = z.infer<typeof couponSchema>
export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>
export type DeliveryOTPFormData = z.infer<typeof deliveryOTPSchema>
