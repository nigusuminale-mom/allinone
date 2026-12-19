import React, { useState } from 'react'
import { Search, MapPin, ArrowRight, Sparkles, Tag, Clock, ShieldCheck, LayoutGrid } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import BusinessCard from '../../components/BusinessCard'
import { ProductCard } from '../../components/ProductCard'
import PromoBanner from '../../components/PromoBanner'
import { useMarketplace } from '../../context/MarketplaceContext'
import { useCart } from '../../hooks/useCart'
import { useToast } from '../../hooks/useToast'
import type { Product } from '../../types'

export function HomePage() {
  const { products, businesses } = useMarketplace()
  const { addItem } = useCart()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [selectedLocation, setSelectedLocation] = useState('Addis Ababa')
  const [heroSearch, setHeroSearch] = useState('')

  const activeProducts = products.filter((p) => p.status === 'active' && p.isVisible !== false)
  const popularProducts = [...activeProducts]
    .sort((a, b) => b.rating * b.reviewCount - a.rating * a.reviewCount)
    .slice(0, 8)
  const specialOffers = activeProducts
    .filter((p) => p.originalPrice && p.originalPrice > p.price)
    .slice(0, 4)
  const recentProducts = [...activeProducts].reverse().slice(0, 4)
  const recommendedShops = [...businesses]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4)

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (heroSearch.trim()) params.set('search', heroSearch.trim())
    if (selectedLocation) params.set('location', selectedLocation)
    navigate(`/products?${params.toString()}`)
  }

  const handleAddToCart = (product: Product) => {
    addItem(product, 1)
    addToast(`Added ${product.name} to cart`)
  }

  return (
    <div className="space-y-14">
      {/* HERO SECTION */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-primary/90 text-white px-6 py-16 md:py-20">
        {/* Top-Right Corner Browse by Category Page Trigger */}
        <button
          type="button"
          onClick={() => navigate('/categories')}
          className="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-xs font-semibold backdrop-blur transition-colors"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Browse by Category</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-medium backdrop-blur">
            <Sparkles className="w-3.5 h-3.5" />
            <span>One Platform. Every Business. Everything You Need.</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            ALL-IN-ONE MARKETPLACE
          </h1>

          <p className="text-base md:text-lg text-white/85 max-w-2xl mx-auto">
            Shop restaurants, cafes, supermarkets, electronics, fashion, shoes, beauty,
            hardware, and licensed pharmacies in one unified multi-vendor checkout.
          </p>

          <form
            onSubmit={handleHeroSearch}
            className="bg-background text-foreground rounded-full shadow-lg p-1.5 flex items-center gap-2 max-w-xl mx-auto"
          >
            <div className="flex items-center gap-1.5 pl-3 pr-2 border-r border-border">
              <MapPin size={16} className="text-primary shrink-0" />
              <select
                aria-label="Select location"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="border-none outline-none bg-transparent text-xs sm:text-sm font-medium"
              >
                <option value="Addis Ababa">Addis Ababa</option>
                <option value="Adama">Adama</option>
                <option value="Bahir Dar">Bahir Dar</option>
                <option value="Hawassa">Hawassa</option>
              </select>
            </div>
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Search products, businesses, categories..."
              className="flex-1 bg-transparent outline-none px-2 text-sm"
            />
            <button
              type="submit"
              aria-label="Search marketplace"
              className="bg-primary text-primary-foreground hover:opacity-90 px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-opacity"
            >
              <Search size={16} />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {[
              { label: '⚡ Special Offers', to: '/products?offer=true' },
              { label: '⭐ Top Rated', to: '/products?sort=popular' },
              { label: '🆕 New Arrivals', to: '/products?sort=newest' },
              { label: '📱 Electronics', to: '/products?category=Electronics' },
              { label: '💊 Pharmacies', to: '/products?category=Pharmacy' },
              { label: '🛒 Groceries', to: '/products?category=Grocery' },
            ].map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={() => navigate(pill.to)}
                className="bg-white/10 hover:bg-white/20 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors"
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST & SELLER CTA */}
      <section className="rounded-2xl border border-border bg-card p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2 text-primary font-semibold text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>Multi-Vendor Verification & OTP-Secured Delivery</span>
          </div>
          <h2 className="text-2xl font-bold">Grow Your Business on ALL-IN-ONE MARKETPLACE</h2>
          <p className="text-sm text-muted-foreground">
            Open your online storefront, manage multi-variant inventory, accept Telebirr, CBE Birr,
            and Cash on Delivery, and track payouts in real time.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/register?role=seller')}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold text-sm hover:opacity-90"
          >
            Become a Seller
          </button>
          <button
            onClick={() => navigate('/register?role=delivery_agent')}
            className="border border-border bg-background px-6 py-3 rounded-lg font-semibold text-sm hover:bg-muted"
          >
            Join as Delivery Agent
          </button>
        </div>
      </section>

      {/* FEATURED BUSINESSES */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Featured Businesses</h2>
            <p className="text-sm text-muted-foreground">
              Verified independent shops, restaurants, supermarkets & pharmacies
            </p>
          </div>
          <button
            onClick={() => navigate('/businesses')}
            className="text-primary hover:underline font-semibold text-sm flex items-center gap-1"
          >
            View All Shops <ArrowRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {businesses.slice(0, 8).map((business) => (
            <BusinessCard
              key={business.businessId}
              business={business}
              onClick={() => navigate(`/businesses/${business.businessId}`)}
            />
          ))}
        </div>
      </section>

      {/* SPECIAL OFFERS */}
      {specialOffers.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-red-500" />
              <h2 className="text-2xl font-bold">Special Offers</h2>
            </div>
            <button
              onClick={() => navigate('/products?offer=true')}
              className="text-primary hover:underline font-semibold text-sm flex items-center gap-1"
            >
              All Deals <ArrowRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {specialOffers.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        </section>
      )}

      {/* PROMO BANNER */}
      <section>
        <PromoBanner />
      </section>

      {/* POPULAR PRODUCTS */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Popular Products</h2>
            <p className="text-sm text-muted-foreground">Top-rated items across all categories</p>
          </div>
          <button
            onClick={() => navigate('/products?sort=popular')}
            className="text-primary hover:underline font-semibold text-sm flex items-center gap-1"
          >
            Explore All <ArrowRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
          ))}
        </div>
      </section>

      {/* RECENTLY ADDED PRODUCTS */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold">Recently Added Products</h2>
          </div>
          <button
            onClick={() => navigate('/products?sort=newest')}
            className="text-primary hover:underline font-semibold text-sm flex items-center gap-1"
          >
            View Newest <ArrowRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
          ))}
        </div>
      </section>

      {/* RECOMMENDED SHOPS */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Recommended Shops</h2>
            <p className="text-sm text-muted-foreground">Highest customer satisfaction</p>
          </div>
          <button
            onClick={() => navigate('/businesses')}
            className="text-primary hover:underline font-semibold text-sm flex items-center gap-1"
          >
            Browse Directory <ArrowRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendedShops.map((business) => (
            <BusinessCard
              key={business.businessId}
              business={business}
              onClick={() => navigate(`/businesses/${business.businessId}`)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
