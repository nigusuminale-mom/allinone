import React, { Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'

// Providers
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ThemeProvider } from './context/ThemeContext'
import { MarketplaceProvider } from './context/MarketplaceContext'

// Layouts
import { RootLayout } from './layouts/RootLayout'
import { CustomerLayout } from './layouts/CustomerLayout'

// Components
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import { ErrorBoundary } from './components/ErrorBoundary'
import { LoadingSpinner } from './components/LoadingSpinner'

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'

// Eager Customer Discovery Pages
import { HomePage } from './pages/customer/HomePage'
import { ProductsPage } from './pages/customer/ProductsPage'

// Lazy Customer Pages
const CategoriesPage = React.lazy(() =>
  import('./pages/customer/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
)
const BusinessesPage = React.lazy(() =>
  import('./pages/customer/BusinessesPage').then((m) => ({ default: m.BusinessesPage }))
)
const BusinessDetailPage = React.lazy(() =>
  import('./pages/customer/BusinessDetailPage').then((m) => ({
    default: m.BusinessDetailPage,
  }))
)
const ProductDetailPage = React.lazy(() =>
  import('./pages/customer/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
)
const CartPage = React.lazy(() =>
  import('./pages/customer/CartPage').then((m) => ({ default: m.CartPage }))
)
const CheckoutPage = React.lazy(() =>
  import('./pages/customer/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
)
const OrdersPage = React.lazy(() =>
  import('./pages/customer/OrdersPage').then((m) => ({ default: m.OrdersPage }))
)
const OrderDetailPage = React.lazy(() =>
  import('./pages/customer/OrderDetailPage').then((m) => ({
    default: m.OrderDetailPage,
  }))
)
const ProfilePage = React.lazy(() =>
  import('./pages/customer/ProfilePage').then((m) => ({ default: m.ProfilePage }))
)
const AddressesPage = React.lazy(() =>
  import('./pages/customer/AddressesPage').then((m) => ({ default: m.AddressesPage }))
)
const WishlistPage = React.lazy(() =>
  import('./pages/customer/WishlistPage').then((m) => ({ default: m.WishlistPage }))
)
const SupportPage = React.lazy(() =>
  import('./pages/customer/SupportPage').then((m) => ({ default: m.SupportPage }))
)
const NotificationsPage = React.lazy(() =>
  import('./pages/customer/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
)

// Lazy Seller Pages
const SellerDashboardPage = React.lazy(() =>
  import('./pages/seller/SellerDashboardPage').then((m) => ({
    default: m.SellerDashboardPage,
  }))
)
const SellerProductsPage = React.lazy(() =>
  import('./pages/seller/SellerProductsPage').then((m) => ({
    default: m.SellerProductsPage,
  }))
)
const SellerOrdersPage = React.lazy(() =>
  import('./pages/seller/SellerOrdersPage').then((m) => ({ default: m.SellerOrdersPage }))
)
const SellerAnalyticsPage = React.lazy(() =>
  import('./pages/seller/SellerAnalyticsPage').then((m) => ({
    default: m.SellerAnalyticsPage,
  }))
)
const SellerSettingsPage = React.lazy(() =>
  import('./pages/seller/SellerSettingsPage').then((m) => ({
    default: m.SellerSettingsPage,
  }))
)
const SellerOnboardingPage = React.lazy(() =>
  import('./pages/seller/SellerOnboardingPage').then((m) => ({
    default: m.SellerOnboardingPage,
  }))
)
const SellerPayoutsPage = React.lazy(() =>
  import('./pages/seller/SellerPayoutsPage').then((m) => ({ default: m.SellerPayoutsPage }))
)

// Lazy Admin & Super Admin Pages
const AdminDashboardPage = React.lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
)
const AdminUsersPage = React.lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
)
const AdminSellersPage = React.lazy(() =>
  import('./pages/admin/AdminSellersPage').then((m) => ({ default: m.AdminSellersPage }))
)
const AdminProductsPage = React.lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({
    default: m.AdminProductsPage,
  }))
)
const AdminOrdersPage = React.lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
)
const AdminTransactionsPage = React.lazy(() =>
  import('./pages/admin/AdminTransactionsPage').then((m) => ({
    default: m.AdminTransactionsPage,
  }))
)
const AdminCouponsPage = React.lazy(() =>
  import('./pages/admin/AdminCouponsPage').then((m) => ({ default: m.AdminCouponsPage }))
)
const AdminCommissionsPage = React.lazy(() =>
  import('./pages/admin/AdminCommissionsPage').then((m) => ({
    default: m.AdminCommissionsPage,
  }))
)
const SuperAdminPage = React.lazy(() =>
  import('./pages/admin/SuperAdminPage').then((m) => ({ default: m.SuperAdminPage }))
)

// Lazy Support Agent Page
const SupportAgentPage = React.lazy(() =>
  import('./pages/support/SupportAgentPage').then((m) => ({ default: m.SupportAgentPage }))
)

// Lazy Delivery Pages
const DeliveryDashboardPage = React.lazy(() =>
  import('./pages/delivery/DeliveryDashboardPage').then((m) => ({
    default: m.DeliveryDashboardPage,
  }))
)
const DeliveryAssignmentsPage = React.lazy(() =>
  import('./pages/delivery/DeliveryAssignmentsPage').then((m) => ({
    default: m.DeliveryAssignmentsPage,
  }))
)
const DeliveryEarningsPage = React.lazy(() =>
  import('./pages/delivery/DeliveryEarningsPage').then((m) => ({
    default: m.DeliveryEarningsPage,
  }))
)
const DeliveryActivePage = React.lazy(() =>
  import('./pages/delivery/DeliveryActivePage').then((m) => ({
    default: m.DeliveryActivePage,
  }))
)
const DeliveryOTPPage = React.lazy(() =>
  import('./pages/delivery/DeliveryOTPPage').then((m) => ({ default: m.DeliveryOTPPage }))
)

import { NotFoundPage } from './pages/NotFoundPage'

const queryClient = new QueryClient()
const PageLoader = () => <LoadingSpinner />

function DashboardRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />

  const dashboardByRole = {
    customer: '/orders',
    seller: '/seller/dashboard',
    delivery_agent: '/delivery/dashboard',
    support_agent: '/support-agent/dashboard',
    admin: '/admin/dashboard',
    super_admin: '/super-admin/dashboard',
  } as const

  return <Navigate to={dashboardByRole[user.role]} replace />
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <MarketplaceProvider>
            <CartProvider>
              <ErrorBoundary>
                <RootLayout>
                  <Router>
                    <Routes>
                      {/* Auth Routes */}
                      <Route
                        path="/dashboard"
                        element={
                          <ProtectedRoute>
                            <DashboardRedirect />
                          </ProtectedRoute>
                        }
                      />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                      {/* Public Discovery & Cart */}
                      <Route
                        path="/"
                        element={
                          <CustomerLayout>
                            <HomePage />
                          </CustomerLayout>
                        }
                      />
                      <Route
                        path="/categories"
                        element={
                          <Suspense fallback={<PageLoader />}>
                            <CustomerLayout>
                              <CategoriesPage />
                            </CustomerLayout>
                          </Suspense>
                        }
                      />
                      <Route
                        path="/businesses"
                        element={
                          <Suspense fallback={<PageLoader />}>
                            <CustomerLayout>
                              <BusinessesPage />
                            </CustomerLayout>
                          </Suspense>
                        }
                      />
                      <Route
                        path="/businesses/:id"
                        element={
                          <Suspense fallback={<PageLoader />}>
                            <CustomerLayout>
                              <BusinessDetailPage />
                            </CustomerLayout>
                          </Suspense>
                        }
                      />
                      <Route
                        path="/products"
                        element={
                          <CustomerLayout>
                            <ProductsPage />
                          </CustomerLayout>
                        }
                      />
                      <Route
                        path="/products/:id"
                        element={
                          <Suspense fallback={<PageLoader />}>
                            <CustomerLayout>
                              <ProductDetailPage />
                            </CustomerLayout>
                          </Suspense>
                        }
                      />
                      <Route
                        path="/cart"
                        element={
                          <Suspense fallback={<PageLoader />}>
                            <CustomerLayout>
                              <CartPage />
                            </CustomerLayout>
                          </Suspense>
                        }
                      />

                      {/* Protected Customer Routes */}
                      <Route
                        path="/checkout"
                        element={
                          <ProtectedRoute roles={['customer']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <CheckoutPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/orders"
                        element={
                          <ProtectedRoute roles={['customer']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <OrdersPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/orders/:id"
                        element={
                          <ProtectedRoute roles={['customer']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <OrderDetailPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/profile"
                        element={
                          <ProtectedRoute>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <ProfilePage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/addresses"
                        element={
                          <ProtectedRoute roles={['customer']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AddressesPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/wishlist"
                        element={
                          <ProtectedRoute roles={['customer']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <WishlistPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support"
                        element={
                          <ProtectedRoute roles={['customer']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SupportPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/notifications"
                        element={
                          <ProtectedRoute>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <NotificationsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />

                      {/* Seller Routes */}
                      <Route
                        path="/seller/dashboard"
                        element={
                          <ProtectedRoute roles={['seller']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SellerDashboardPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/seller/products"
                        element={
                          <ProtectedRoute roles={['seller']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SellerProductsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/seller/orders"
                        element={
                          <ProtectedRoute roles={['seller']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SellerOrdersPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/seller/analytics"
                        element={
                          <ProtectedRoute roles={['seller']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SellerAnalyticsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/seller/settings"
                        element={
                          <ProtectedRoute roles={['seller']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SellerSettingsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/seller/onboarding"
                        element={
                          <ProtectedRoute roles={['seller']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SellerOnboardingPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/seller/payouts"
                        element={
                          <ProtectedRoute roles={['seller']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SellerPayoutsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />

                      {/* Admin & Super Admin Routes */}
                      <Route
                        path="/super-admin/dashboard"
                        element={
                          <ProtectedRoute roles={['super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SuperAdminPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/dashboard"
                        element={
                          <ProtectedRoute roles={['admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AdminDashboardPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/users"
                        element={
                          <ProtectedRoute roles={['admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AdminUsersPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/sellers"
                        element={
                          <ProtectedRoute roles={['admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AdminSellersPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/products"
                        element={
                          <ProtectedRoute roles={['admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AdminProductsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/orders"
                        element={
                          <ProtectedRoute roles={['admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AdminOrdersPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/transactions"
                        element={
                          <ProtectedRoute roles={['admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AdminTransactionsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/coupons"
                        element={
                          <ProtectedRoute roles={['admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AdminCouponsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/commissions"
                        element={
                          <ProtectedRoute roles={['admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <AdminCommissionsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />

                      {/* Support Agent Routes */}
                      <Route
                        path="/support-agent/dashboard"
                        element={
                          <ProtectedRoute roles={['support_agent', 'admin', 'super_admin']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <SupportAgentPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />

                      {/* Delivery Routes */}
                      <Route
                        path="/delivery/dashboard"
                        element={
                          <ProtectedRoute roles={['delivery_agent']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <DeliveryDashboardPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/delivery/assignments"
                        element={
                          <ProtectedRoute roles={['delivery_agent']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <DeliveryAssignmentsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/delivery/earnings"
                        element={
                          <ProtectedRoute roles={['delivery_agent']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <DeliveryEarningsPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/delivery/active"
                        element={
                          <ProtectedRoute roles={['delivery_agent']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <DeliveryActivePage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/delivery/otp"
                        element={
                          <ProtectedRoute roles={['delivery_agent']}>
                            <Suspense fallback={<PageLoader />}>
                              <CustomerLayout>
                                <DeliveryOTPPage />
                              </CustomerLayout>
                            </Suspense>
                          </ProtectedRoute>
                        }
                      />

                      {/* 404 */}
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </Router>
                </RootLayout>
              </ErrorBoundary>
            </CartProvider>
          </MarketplaceProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
