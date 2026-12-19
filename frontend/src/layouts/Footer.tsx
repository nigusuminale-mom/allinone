import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="font-bold text-lg mb-3">ALL-IN-ONE MARKETPLACE</h3>
            <p className="text-muted-foreground text-sm">
              One Platform. Every Business. Everything You Need. Connecting local restaurants,
              groceries, electronics, fashion, pharmacies, and retail stores with reliable delivery.
            </p>
          </div>
          <div>
            <h3 className="font-bold mb-3">Discover</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-muted-foreground hover:text-foreground">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/businesses" className="text-muted-foreground hover:text-foreground">
                  All Businesses
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-muted-foreground hover:text-foreground">
                  Browse Products
                </Link>
              </li>
              <li>
                <Link to="/support" className="text-muted-foreground hover:text-foreground">
                  Help & Support
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-3">Partner With Us</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/register?role=seller" className="text-muted-foreground hover:text-foreground">
                  Register Your Business
                </Link>
              </li>
              <li>
                <Link to="/seller/onboarding" className="text-muted-foreground hover:text-foreground">
                  Seller Onboarding
                </Link>
              </li>
              <li>
                <Link to="/register?role=delivery_agent" className="text-muted-foreground hover:text-foreground">
                  Become a Delivery Agent
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-3">Payments & Support</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Telebirr · CBE Birr · COD · Cards</li>
              <li>Email: support@allinone-market.com</li>
              <li>Addis Ababa, Ethiopia</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} ALL-IN-ONE MARKETPLACE. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/support" className="hover:text-foreground">
              Customer Protection
            </Link>
            <Link to="/businesses" className="hover:text-foreground">
              Verified Sellers
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
