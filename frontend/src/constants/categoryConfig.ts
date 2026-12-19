import type { BusinessCategory } from '../types'

export interface CategoryConfig {
  color: string
  bgColor: string
  emoji: string
  label: string
  description: string
}

export const BUSINESS_CATEGORY_CONFIG: Record<BusinessCategory, CategoryConfig> = {
  Restaurant: {
    color: '#f97316',
    bgColor: '#fed7aa',
    emoji: '🍽️',
    label: 'Restaurant',
    description: 'Full-service dining establishments',
  },
  Cafe: {
    color: '#f59e0b',
    bgColor: '#fef3c7',
    emoji: '☕',
    label: 'Cafe',
    description: 'Coffee shops and cafes',
  },
  FoodVendor: {
    color: '#eab308',
    bgColor: '#fef08a',
    emoji: '🛵',
    label: 'Food Vendor',
    description: 'Street food and quick bites',
  },
  Grocery: {
    color: '#22c55e',
    bgColor: '#dcfce7',
    emoji: '🛒',
    label: 'Grocery',
    description: 'Supermarkets and groceries',
  },
  Electronics: {
    color: '#3b82f6',
    bgColor: '#dbeafe',
    emoji: '📱',
    label: 'Electronics',
    description: 'Electronics and gadgets',
  },
  Shoes: {
    color: '#6366f1',
    bgColor: '#e0e7ff',
    emoji: '👟',
    label: 'Shoes',
    description: 'Footwear and shoes',
  },
  Clothing: {
    color: '#a855f7',
    bgColor: '#f3e8ff',
    emoji: '👕',
    label: 'Clothing',
    description: 'Apparel and fashion',
  },
  Beauty: {
    color: '#ec4899',
    bgColor: '#fce7f3',
    emoji: '💄',
    label: 'Beauty',
    description: 'Beauty and cosmetics',
  },
  Hardware: {
    color: '#6b7280',
    bgColor: '#f3f4f6',
    emoji: '🔨',
    label: 'Hardware',
    description: 'Tools and building supplies',
  },
  Pharmacy: {
    color: '#ef4444',
    bgColor: '#fee2e2',
    emoji: '💊',
    label: 'Pharmacy',
    description: 'Medications and healthcare',
  },
  Other: {
    color: '#64748b',
    bgColor: '#f1f5f9',
    emoji: '🏪',
    label: 'Other',
    description: 'Other categories',
  },
}
