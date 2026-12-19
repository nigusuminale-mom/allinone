import { useNavigate } from 'react-router-dom'
import CategoryBrowser from '../../components/CategoryBrowser'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { useMarketplace } from '../../context/MarketplaceContext'

export function CategoriesPage() {
  const navigate = useNavigate()
  const { businesses, products } = useMarketplace()

  return (
    <div className="space-y-10">
      <CategoryBrowser
        variant="page"
        onCategorySelect={(category) => navigate(`/products?category=${category}`)}
      />

      <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-lg">
            {businesses.length} Verified Businesses · {products.length} Active Listings
          </h3>
          <p className="text-sm text-muted-foreground">
            Compare prices, ratings, and delivery options across every category in one cart.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/businesses')}>
            Explore Businesses
          </Button>
          <Button onClick={() => navigate('/products')}>Shop All Products</Button>
        </div>
      </Card>
    </div>
  )
}
