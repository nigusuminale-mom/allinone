import { Star, Plus, Minus, Leaf } from 'lucide-react'
import { useState } from 'react'
import type { Product } from '../types'

interface FoodCardProps {
  food: Product
  onAddToCart?: (product: Product, quantity: number) => void
}

export default function FoodCard({ food, onAddToCart }: FoodCardProps) {
  const [quantity, setQuantity] = useState(0)

  const handleAdd = () => {
    setQuantity(quantity + 1)
  }

  const handleRemove = () => {
    if (quantity > 0) setQuantity(quantity - 1)
  }

  const handleAddToCart = () => {
    if (quantity > 0 && onAddToCart) {
      onAddToCart(food, quantity)
      setQuantity(0)
    }
  }

  const discountPercent = food.originalPrice
    ? Math.round(((food.originalPrice - food.price) / food.originalPrice) * 100)
    : 0

  const spiceIcons = Array.from({ length: food.spiceLevel || 0 }).map((_, i) => (
    <span key={i} className="text-xs">
      🌶️
    </span>
  ))

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 group">
      {/* Image Container */}
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        <img
          src={food.images[0]}
          alt={food.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Veg/Non-Veg Indicator */}
        <div className="absolute top-2 left-2">
          <div
            className={`w-6 h-6 rounded flex items-center justify-center border-2 ${
              food.isVegetarian
                ? 'bg-secondary-50 border-secondary-500'
                : 'bg-red-50 border-red-500'
            }`}
          >
            {food.isVegetarian ? (
              <Leaf size={12} className="text-secondary-600" />
            ) : (
              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </div>
        </div>

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            {discountPercent}% OFF
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3">
        <h3 className="font-bold text-sm text-gray-900 line-clamp-1">
          {food.name}
        </h3>
        <p className="text-xs text-gray-600 line-clamp-2 mb-2">
          {food.description}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <Star size={12} className="fill-accent-500 text-accent-500" />
          <span className="text-xs font-semibold text-gray-900">
            {food.rating}
          </span>
          <span className="text-xs text-gray-600">
            ({food.reviewCount})
          </span>
        </div>

        {/* Spice Level */}
        {food.spiceLevel && food.spiceLevel > 0 && (
          <div className="flex gap-1 mb-2">{spiceIcons}</div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold text-primary-600">
            ${food.price.toFixed(2)}
          </span>
          {food.originalPrice && (
            <span className="text-sm text-gray-500 line-through">
              ${food.originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        {/* Quantity Controls & Add Button */}
        {quantity === 0 ? (
          <button
            onClick={handleAdd}
            className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 rounded-lg transition-colors text-sm"
          >
            Add to Cart
          </button>
        ) : (
          <div className="flex items-center justify-between bg-primary-50 rounded-lg p-1">
            <button
              onClick={handleRemove}
              className="bg-primary-500 text-white p-1 rounded hover:bg-primary-600 transition-colors"
            >
              <Minus size={16} />
            </button>
            <span className="font-semibold text-sm">{quantity}</span>
            <button
              onClick={handleAdd}
              className="bg-primary-500 text-white p-1 rounded hover:bg-primary-600 transition-colors"
            >
              <Plus size={16} />
            </button>
            <button
              onClick={handleAddToCart}
              className="ml-auto text-primary-600 font-semibold text-xs hover:text-primary-700"
            >
              Add
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
