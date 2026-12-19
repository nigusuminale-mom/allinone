import { Star, MapPin, Clock, TrendingUp } from 'lucide-react'
import type { Restaurant } from '../types'

interface RestaurantCardProps {
  restaurant: Restaurant
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 hover:-translate-y-1">
      {/* Banner Image */}
      <div className="relative h-40 bg-gray-200 overflow-hidden group">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {restaurant.badges.map((badge) => (
            <span
              key={badge}
              className="bg-primary-500 text-white text-xs font-semibold px-2 py-1 rounded-full"
            >
              {badge}
            </span>
          ))}
        </div>
        {/* Open Status */}
        <div className="absolute bottom-2 right-2">
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              restaurant.isOpen
                ? 'bg-secondary-500 text-white'
                : 'bg-gray-500 text-white'
            }`}
          >
            {restaurant.isOpen ? 'Open' : 'Closed'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-bold text-lg text-gray-900">{restaurant.name}</h3>
            <p className="text-xs text-gray-600 line-clamp-1">
              {restaurant.cuisineType.join(', ')}
            </p>
          </div>
          {/* Logo */}
          {restaurant.logoUrl && (
            <img
              src={restaurant.logoUrl}
              alt={restaurant.name}
              className="w-10 h-10 rounded-full"
            />
          )}
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <Star size={16} className="fill-accent-500 text-accent-500" />
          <span className="font-semibold text-sm text-gray-900">
            {restaurant.rating}
          </span>
          <span className="text-xs text-gray-600">
            ({restaurant.reviewCount})
          </span>
        </div>

        {/* Meta Info */}
        <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
          <div className="flex items-center gap-1 text-gray-600">
            <Clock size={14} />
            <span>{restaurant.deliveryTime} min</span>
          </div>
          <div className="text-gray-600">
            <span className="font-semibold text-primary-500">
              ${restaurant.deliveryFee.toFixed(2)}
            </span>
          </div>
          <div className="text-gray-600">
            <span className="font-semibold">Min ${restaurant.minimumOrder}</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {restaurant.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* CTA */}
        <button className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 rounded-lg transition-colors">
          View Menu
        </button>
      </div>
    </div>
  )
}
