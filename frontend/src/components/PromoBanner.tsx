import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

interface PromoBannerSlide {
  id: string
  title: string
  description: string
  discount: string
  ctaText: string
  to: string
  bgGradient: string
}

interface PromoBannerProps {
  slides?: PromoBannerSlide[]
}

const DEFAULT_SLIDES: PromoBannerSlide[] = [
  {
    id: '1',
    title: 'Telebirr & CBE Birr Checkout',
    description: 'Instant server-verified payments across all Addis Ababa stores',
    discount: 'ETHIO20',
    ctaText: 'Shop Deals',
    to: '/products?offer=true',
    bgGradient: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600',
  },
  {
    id: '2',
    title: 'Multi-Vendor Savings',
    description: 'Order food, groceries, electronics & pharmacy in one checkout',
    discount: 'Up to 30% OFF',
    ctaText: 'Explore Now',
    to: '/products?offer=true',
    bgGradient: 'bg-gradient-to-r from-emerald-600 to-teal-600',
  },
  {
    id: '3',
    title: 'Verified Ethiopian Businesses',
    description: 'Discover new local shops, roasteries & boutiques near you',
    discount: 'SELAM15',
    ctaText: 'Browse Shops',
    to: '/businesses',
    bgGradient: 'bg-gradient-to-r from-amber-600 to-orange-600',
  },
]

export default function PromoBanner({ slides = DEFAULT_SLIDES }: PromoBannerProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  const slide = slides[currentSlide]

  return (
    <div className="relative">
      <div
        className={`${slide.bgGradient} rounded-2xl px-8 py-10 md:px-14 md:py-14 text-white shadow-md transition-all`}
      >
        <div className="max-w-2xl space-y-3">
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
            {slide.discount}
          </span>
          <h2 className="text-2xl md:text-4xl font-bold">{slide.title}</h2>
          <p className="text-sm md:text-lg text-white/90">{slide.description}</p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate(slide.to)}
              className="bg-white text-slate-900 hover:bg-white/90 font-semibold py-2.5 px-6 rounded-lg text-sm shadow-sm transition-colors cursor-pointer"
            >
              {slide.ctaText}
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/85 hover:bg-background text-foreground rounded-full p-2 shadow transition-all cursor-pointer"
        aria-label="Previous promo"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/85 hover:bg-background text-foreground rounded-full p-2 shadow transition-all cursor-pointer"
        aria-label="Next promo"
      >
        <ChevronRight size={18} />
      </button>

      <div className="flex justify-center gap-2 mt-4">
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              index === currentSlide
                ? 'bg-primary w-6'
                : 'bg-muted-foreground/30 w-2 hover:bg-muted-foreground/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
