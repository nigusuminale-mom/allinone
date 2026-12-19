import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import type { Category } from '../types'

interface CategoryCarouselProps {
  categories: Category[]
  onCategorySelect?: (category: Category) => void
}

export default function CategoryCarousel({
  categories,
  onCategorySelect,
}: CategoryCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 300
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  return (
    <div className="relative">
      {/* Left Arrow */}
      <button
        onClick={() => scroll('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-md hover:shadow-lg hover:bg-gray-50 transition-all"
        aria-label="Scroll left"
      >
        <ChevronLeft size={20} className="text-gray-700" />
      </button>

      {/* Carousel Container */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide px-12"
      >
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategorySelect?.(category)}
            className="flex flex-col items-center gap-2 flex-shrink-0 group cursor-pointer transition-all duration-300 hover:scale-110"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-orange flex items-center justify-center text-2xl shadow-md group-hover:shadow-lg transition-shadow">
              {category.icon}
            </div>
            <span className="text-sm font-semibold text-gray-700 text-center w-16 line-clamp-2">
              {category.name}
            </span>
          </button>
        ))}
      </div>

      {/* Right Arrow */}
      <button
        onClick={() => scroll('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-md hover:shadow-lg hover:bg-gray-50 transition-all"
        aria-label="Scroll right"
      >
        <ChevronRight size={20} className="text-gray-700" />
      </button>
    </div>
  )
}
