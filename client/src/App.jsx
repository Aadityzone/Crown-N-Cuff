import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { NotificationProvider } from './context/NotificationContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import { applyPageSeo, STATIC_ROUTE_SEO } from './utils/seo';

// Core storefront pages (eagerly loaded)
import Home from './pages/Home';
import Shop from './pages/Shop';
import CategoryPage from './pages/CategoryPage';
import ProductDetails from './pages/ProductDetails';
import SearchResults from './pages/SearchResults';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';

// Lazy-loaded account, checkout, static & admin pages (code splitting)
const Checkout = lazy(() => import('./pages/Checkout'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));
const MyAccount = lazy(() => import('./pages/MyAccount'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const ContactUs = lazy(() => import('./pages/ContactUs'));
const FAQ = lazy(() => import('./pages/FAQ'));
const PrivacyPolicy = lazy(() => import('./pages/Privacy'));
const TermsConditions = lazy(() => import('./pages/TermsConditions'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));
const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy'));
const NotFound = lazy(() => import('./pages/NotFound'));

const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./admin/AdminProducts'));
const AdminOrders = lazy(() => import('./admin/AdminOrders'));
const AdminShipping = lazy(() => import('./admin/AdminShipping'));
const AdminCustomers = lazy(() => import('./admin/AdminCustomers'));
const AdminCoupons = lazy(() => import('./admin/AdminCoupons'));

const PageLoader = () => (
  <div className="min-h-[60vh] bg-black flex items-center justify-center">
    <div className="w-10 h-10 border-2 border-crimson border-t-transparent rounded-full animate-spin" />
  </div>
);

// Auto-Scroll to top on route navigation + dynamic SEO
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (pathname.startsWith('/products/')) {
      return;
    }

    const privatePrefixes = ['/admin', '/checkout', '/my-account', '/cart', '/wishlist', '/login', '/register', '/reset-password'];
    const isPrivate = privatePrefixes.some((prefix) => pathname.startsWith(prefix));
    const staticSeo = STATIC_ROUTE_SEO[pathname];

    if (staticSeo) {
      applyPageSeo({ ...staticSeo, canonicalPath: pathname, robots: 'index, follow' });
    } else if (isPrivate) {
      applyPageSeo({
        title: 'Crown & Cuff',
        description: 'Official Crown & Cuff online store.',
        canonicalPath: pathname,
        robots: 'noindex, nofollow'
      });
    } else if (pathname === '/search') {
      applyPageSeo({
        title: 'Search | Crown & Cuff',
        description: 'Search watches and sunglasses at Crown & Cuff.',
        canonicalPath: '/search',
        robots: 'noindex, follow'
      });
    }
  }, [pathname]);
  return null;
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <CartProvider>
            <WishlistProvider>
              <ScrollToTop />
              <div className="flex flex-col min-h-screen bg-black text-white selection:bg-crimson selection:text-white">
                <Navbar />
                <main className="flex-grow pt-20">
                  <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Public Customer Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/watches" element={<CategoryPage category="watches" />} />
                    <Route path="/sunglasses" element={<CategoryPage category="sunglasses" />} />
                    <Route path="/perfumes" element={<CategoryPage category="perfumes" />} />
                    <Route path="/products/:slug" element={<ProductDetails />} />
                    <Route path="/search" element={<SearchResults />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/wishlist" element={<Wishlist />} />

                    {/* Authentication Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/reset-password/:token" element={<ResetPassword />} />

                    {/* Static Info & Tracking Routes */}
                    <Route path="/track-order" element={<TrackOrder />} />
                    <Route path="/about-us" element={<AboutUs />} />
                    <Route path="/contact-us" element={<ContactUs />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/terms-conditions" element={<TermsConditions />} />
                    <Route path="/refund-policy" element={<RefundPolicy />} />
                    <Route path="/cancellation-refund-policy" element={<RefundPolicy />} />
                    <Route path="/shipping-policy" element={<ShippingPolicy />} />

                    {/* Checkout (supports both Guest & Logged-in customers) */}
                    <Route path="/checkout" element={<Checkout />} />

                    {/* Private Customer Routes */}
                    <Route path="/my-account" element={
                      <PrivateRoute>
                        <MyAccount />
                      </PrivateRoute>
                    } />

                    {/* Private Admin Dashboard Routes */}
                    <Route path="/admin" element={
                      <AdminRoute>
                        <AdminDashboard />
                      </AdminRoute>
                    } />
                    <Route path="/admin/products" element={
                      <AdminRoute>
                        <AdminProducts />
                      </AdminRoute>
                    } />
                    <Route path="/admin/orders" element={
                      <AdminRoute>
                        <AdminOrders />
                      </AdminRoute>
                    } />
                    <Route path="/admin/shipping" element={
                      <AdminRoute>
                        <AdminShipping />
                      </AdminRoute>
                    } />
                    <Route path="/admin/customers" element={
                      <AdminRoute>
                        <AdminCustomers />
                      </AdminRoute>
                    } />
                    <Route path="/admin/coupons" element={
                      <AdminRoute>
                        <AdminCoupons />
                      </AdminRoute>
                    } />

                    {/* Catch-all 404 Route */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                  </Suspense>
                </main>
                <Footer />
              </div>
            </WishlistProvider>
          </CartProvider>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
