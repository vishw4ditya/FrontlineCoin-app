import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import FlyingCoinOverlay from './components/cart/FlyingCoinOverlay';
import DevicePreview from './components/layout/DevicePreview';
import FloatingBottomNav from './components/navigation/FloatingBottomNav';
import { AppProvider, useApp } from './context/AppContext';

import CartPage from './pages/Cart/CartPage';
import CheckoutPage from './pages/Checkout/CheckoutPage';
import PaymentSuccessPage from './pages/Checkout/PaymentSuccessPage';
import CustomBuilderPage from './pages/CustomBuilder/CustomBuilderPage';
import CategoriesPage from './pages/Explore/CategoriesPage';
import ExplorePage from './pages/Explore/ExplorePage';
import HomePage from './pages/Home/HomePage';
import OnboardingPage from './pages/Onboarding/OnboardingPage';
import OrderDetailsPage from './pages/Orders/OrderDetailsPage';
import OrdersPage from './pages/Orders/OrdersPage';
import OrderTrackingPage from './pages/Orders/OrderTrackingPage';
import ProductDetailsPage from './pages/ProductDetails/ProductDetailsPage';
import Viewer3DPage from './pages/ProductDetails/Viewer3DPage';
import NotificationsPage from './pages/Profile/NotificationsPage';
import ProfilePage from './pages/Profile/ProfilePage';
import SettingsPage from './pages/Profile/SettingsPage';
import SearchPage from './pages/Search/SearchPage';
import SplashPage from './pages/Splash/SplashPage';
import SupportPage from './pages/Support/SupportPage';
import WishlistPage from './pages/Wishlist/WishlistPage';

const HIDE_BOTTOM_NAV_PREFIXES = [
  '/splash',
  '/onboarding',
  '/product/',
  '/viewer/',
  '/cart',
  '/checkout',
  '/order-success/',
];

function AppRoutes() {
  const location = useLocation();
  const navigate = useNavigate();
  const { hasSeenOnboarding } = useApp();

  // On very first visit at '/', play Splash -> Onboarding automatically
  useEffect(() => {
    const splashPlayed = sessionStorage.getItem('frontline_splash_done');
    if (location.pathname === '/' && !hasSeenOnboarding && !splashPlayed) {
      sessionStorage.setItem('frontline_splash_done', '1');
      navigate('/splash', { replace: true });
    }
  }, [location.pathname, hasSeenOnboarding, navigate]);

  const showBottomNav = !HIDE_BOTTOM_NAV_PREFIXES.some((prefix) =>
    location.pathname.startsWith(prefix)
  );
  const isLightStatus = location.pathname.startsWith('/product/');

  return (
    <DevicePreview statusDark={!isLightStatus}>
      <div className="relative flex h-full min-h-0 w-full flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0.72, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0.75 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="h-full min-h-0 w-full flex-1 overflow-hidden"
          >
            <Routes location={location}>
              <Route path="/splash" element={<SplashPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/" element={<HomePage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/explore/:categorySlug" element={<ExplorePage />} />
              <Route path="/product/:slug" element={<ProductDetailsPage />} />
              <Route path="/viewer/:slug" element={<Viewer3DPage />} />
              <Route path="/custom" element={<CustomBuilderPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-success/:orderId" element={<PaymentSuccessPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
              <Route path="/orders/:orderId/track" element={<OrderTrackingPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/support" element={<SupportPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>

        {showBottomNav && <FloatingBottomNav />}
        <FlyingCoinOverlay />
      </div>
    </DevicePreview>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
