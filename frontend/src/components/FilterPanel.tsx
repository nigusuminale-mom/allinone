import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

interface FilterPanelProps {
  onFilterChange?: (filters: FiltersState) => void
  isOpen?: boolean
}

export interface FiltersState {
  rating: number | null
  deliveryTime: string | null
  priceRange: [number, number]
  offersOnly: boolean
  vegOnly: boolean
  spiceLevel: number | null
  sortBy: string
}

export default function FilterPanel({ onFilterChange, isOpen = true }: FilterPanelProps) {
  const [filters, setFilters] = useState<FiltersState>({
    rating: null,
    deliveryTime: null,
    priceRange: [0, 50],
    offersOnly: false,
    vegOnly: false,
    spiceLevel: null,
    sortBy: 'relevance',
  })

  const handleFilterChange = (key: keyof FiltersState, value: any) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange?.(newFilters)
  }

  if (!isOpen) return null

  return (
    <div className="bg-white rounded-xl p-4 shadow-md space-y-4">
      {/* Sort */}
      <div>
        <label className="font-semibold text-sm text-gray-700 mb-2 block">
          Sort By
        </label>
        <select
          value={filters.sortBy}
          onChange={(e) => handleFilterChange('sortBy', e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-500"
        >
          <option value="relevance">Relevance</option>
          <option value="nearest">Nearest</option>
          <option value="fastest">Fastest Delivery</option>
          <option value="highest-rated">Highest Rated</option>
          <option value="popular">Popular</option>
          <option value="trending">Trending</option>
        </select>
      </div>

      {/* Rating Filter */}
      <div>
        <label className="font-semibold text-sm text-gray-700 mb-2 block">
          Rating
        </label>
        <div className="space-y-2">
          {[4.5, 4.0, 3.5].map((rating) => (
            <label key={rating} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.rating === rating}
                onChange={(e) =>
                  handleFilterChange('rating', e.target.checked ? rating : null)
                }
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-sm text-gray-700">
                {rating}★ & above
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Delivery Time Filter */}
      <div>
        <label className="font-semibold text-sm text-gray-700 mb-2 block">
          Delivery Time
        </label>
        <div className="space-y-2">
          {['under-20', 'under-30', 'under-45'].map((time) => (
            <label key={time} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.deliveryTime === time}
                onChange={(e) =>
                  handleFilterChange('deliveryTime', e.target.checked ? time : null)
                }
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-sm text-gray-700">
                {time === 'under-20'
                  ? 'Under 20 min'
                  : time === 'under-30'
                    ? 'Under 30 min'
                    : 'Under 45 min'}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="font-semibold text-sm text-gray-700 mb-2 block">
          Price Range: ${filters.priceRange[0]} - ${filters.priceRange[1]}
        </label>
        <input
          type="range"
          min="0"
          max="50"
          value={filters.priceRange[1]}
          onChange={(e) =>
            handleFilterChange('priceRange', [
              filters.priceRange[0],
              parseInt(e.target.value),
            ])
          }
          className="w-full"
        />
      </div>

      {/* Veg Only */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={filters.vegOnly}
          onChange={(e) => handleFilterChange('vegOnly', e.target.checked)}
          className="w-4 h-4 cursor-pointer"
        />
        <span className="text-sm font-medium text-gray-700">Vegetarian Only</span>
      </label>

      {/* Spice Level */}
      <div>
        <label className="font-semibold text-sm text-gray-700 mb-2 block">
          Spice Level
        </label>
        <div className="space-y-2">
          {[0, 1, 2, 3].map((level) => (
            <label key={level} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.spiceLevel === level}
                onChange={(e) =>
                  handleFilterChange('spiceLevel', e.target.checked ? level : null)
                }
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-sm text-gray-700">
                {level === 0
                  ? 'Mild'
                  : level === 1
                    ? 'Medium'
                    : level === 2
                      ? 'Spicy'
                      : 'Very Spicy'}{' '}
                {level > 0 && '🌶️'.repeat(level)}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Offers Only */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={filters.offersOnly}
          onChange={(e) => handleFilterChange('offersOnly', e.target.checked)}
          className="w-4 h-4 cursor-pointer"
        />
        <span className="text-sm font-medium text-gray-700">Offers Available</span>
      </label>

      {/* Reset Button */}
      <button
        onClick={() => {
          const resetFilters: FiltersState = {
            rating: null,
            deliveryTime: null,
            priceRange: [0, 50],
            offersOnly: false,
            vegOnly: false,
            spiceLevel: null,
            sortBy: 'relevance',
          }
          setFilters(resetFilters)
          onFilterChange?.(resetFilters)
        }}
        className="w-full text-primary-600 hover:bg-primary-50 font-semibold py-2 rounded-lg transition-colors text-sm border border-primary-200"
      >
        Reset Filters
      </button>
    </div>
  )
}
