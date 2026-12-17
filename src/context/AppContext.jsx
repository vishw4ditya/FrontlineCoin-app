import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  PRODUCTS,
} from '../data/catalog';

const AppContext = createContext(null);

const STORAGE_KEY = 'frontline_coins_app_v1';

const DEFAULT_PROFILE = {
  name: 'Capt. Jordan Brooks',
  email: 'j.brooks@frontlineunit.org',
  phone: '(443) 555-0194',
  unit: 'Metro Tactical Division',
  tier: 'Verified Hero Member',
  addresses: [
    {
      id: 'addr-1',
      label: 'Department HQ',
      recipient: 'Capt. Jordan Brooks',
      line1: '1400 Tactical Way, Suite 4B',
      city: 'Baltimore',
      state: 'MD',
      zip: '21201',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Home Residence',
      recipient: 'Jordan Brooks',
      line1: '812 Heritage Ridge Rd',
      city: 'Towson',
      state: 'MD',
      zip: '21204',
      isDefault: false,
    },
  ],
};

const DEFAULT_SETTINGS = {
  quality3d: 'high', // 'high' | 'balanced' | 'eco'
  autoRotate3d: true,
  orderAlerts: true,
  promoAlerts: true,
  hapticVisuals: true,
};

export function AppProvider({ children }) {
  const [savedState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(
    savedState?.hasSeenOnboarding ?? false
  );
  const [cart, setCart] = useState(
    savedState?.cart ?? [
      {
        uid: '2254::Antique Silver / Gold',
        productId: '2254',
        slug: 'saint-michael-police-protection-coin',
        name: 'Saint Michael Police Protection Coin',
        price: 15.0,
        variant: 'Antique Silver / Gold',
        image: '/images/live/product-2254-0.jpg',
        qty: 1,
      },
    ]
  );
  const [wishlistIds, setWishlistIds] = useState(
    savedState?.wishlistIds ?? ['2254', 'us-armed-forces-coin', 'firefighter-challenge-coin']
  );
  const [orders, setOrders] = useState(savedState?.orders ?? INITIAL_ORDERS);
  const [notifications, setNotifications] = useState(
    savedState?.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [profile, setProfile] = useState(savedState?.profile ?? DEFAULT_PROFILE);
  const [settings, setSettings] = useState(savedState?.settings ?? DEFAULT_SETTINGS);
  const [recentSearches, setRecentSearches] = useState(
    savedState?.recentSearches ?? ['Saint Michael', 'Thin Blue Line', 'Armed Forces']
  );
  const [couponCode, setCouponCode] = useState(savedState?.couponCode ?? '');

  // Refs for accurate 3D Flying Coin-to-Cart animation inside the app shell
  const appShellRef = useRef(null);
  const cartIconRef = useRef(null);
  const [flyingCoins, setFlyingCoins] = useState([]);
  const [cartPulse, setCartPulse] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          hasSeenOnboarding,
          cart,
          wishlistIds,
          orders,
          notifications,
          profile,
          settings,
          recentSearches,
          couponCode,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [
    hasSeenOnboarding,
    cart,
    wishlistIds,
    orders,
    notifications,
    profile,
    settings,
    recentSearches,
    couponCode,
  ]);

  const triggerCoinFly = useCallback((sourceElOrRect, imageSrc) => {
    const shell = appShellRef.current;
    const cartEl = cartIconRef.current;
    if (!shell || !cartEl) return;

    const shellRect = shell.getBoundingClientRect();
    const cartRect = cartEl.getBoundingClientRect();

    let srcRect = null;
    if (sourceElOrRect?.getBoundingClientRect) {
      srcRect = sourceElOrRect.getBoundingClientRect();
    } else if (sourceElOrRect && typeof sourceElOrRect.left === 'number') {
      srcRect = sourceElOrRect;
    }

    const scaleX = shellRect.width / (shell.offsetWidth || shellRect.width);
    const scaleY = shellRect.height / (shell.offsetHeight || shellRect.height);

    const startX = srcRect
      ? (srcRect.left + srcRect.width / 2 - shellRect.left) / scaleX
      : (shell.offsetWidth || 390) / 2;
    const startY = srcRect
      ? (srcRect.top + srcRect.height / 2 - shellRect.top) / scaleY
      : (shell.offsetHeight || 844) * 0.65;

    const endX = (cartRect.left + cartRect.width / 2 - shellRect.left) / scaleX;
    const endY = (cartRect.top + cartRect.height / 2 - shellRect.top) / scaleY;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setFlyingCoins((prev) => [
      ...prev,
      { id, startX, startY, endX, endY, imageSrc: imageSrc || '/images/coin-armed-forces.jpg' },
    ]);

    setTimeout(() => {
      setCartPulse(true);
      setTimeout(() => setCartPulse(false), 450);
    }, 560);

    setTimeout(() => {
      setFlyingCoins((prev) => prev.filter((item) => item.id !== id));
    }, 850);
  }, []);

  const addToCart = useCallback(
    (product, options = {}, sourceEl = null) => {
      const variant = options.variant || product.variants?.[0] || product.finish || 'Standard';
      const qty = Math.max(1, Number(options.qty || 1));
      const uid = options.customUid || `${product.id}::${variant}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.uid === uid);
        if (existing) {
          return prev.map((i) => (i.uid === uid ? { ...i, qty: i.qty + qty } : i));
        }
        return [
          ...prev,
          {
            uid,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: Number(product.price),
            variant,
            image: product.image,
            qty,
            isCustom: Boolean(options.isCustom),
            customSpecs: options.customSpecs || null,
          },
        ];
      });

      triggerCoinFly(sourceEl, product.image);

      toast.success(`${product.name} added to cart`, {
        id: `cart-${uid}`,
        style: {
          background: '#101C2B',
          color: '#F4F2ED',
          border: '1px solid rgba(196,154,74,0.45)',
          fontSize: '12px',
          fontWeight: 600,
        },
        iconTheme: { primary: '#C49A4A', secondary: '#101C2B' },
      });
    },
    [triggerCoinFly]
  );

  const updateCartQty = useCallback((uid, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.uid === uid ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((uid) => {
    setCart((prev) => prev.filter((item) => item.uid !== uid));
    toast('Item removed from cart', {
      style: { background: '#252B33', color: '#FFFFFF', fontSize: '12px' },
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode('');
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      toast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist', {
        icon: exists ? '✕' : '★',
        style: {
          background: '#101C2B',
          color: '#F4F2ED',
          border: '1px solid rgba(196,154,74,0.35)',
          fontSize: '12px',
        },
      });
      return next;
    });
  }, []);

  const addSearchTerm = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const placeDemoOrder = useCallback(
    ({ shippingAddress, deliveryMethod, paymentLabel, subtotal, discount, shipping, total }) => {
      const orderId = `FC-${Math.floor(10000 + Math.random() * 89999)}`;
      const newOrder = {
        id: orderId,
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        status: 'Order Confirmed (Demo)',
        paymentStatus: `${paymentLabel} (Demo Order)`,
        trackingNumber: `1Z999FC${Math.floor(100000000 + Math.random() * 899999999)}`,
        carrier: deliveryMethod.name,
        estimatedDelivery: deliveryMethod.eta,
        currentStage: 1,
        shippingAddress,
        items: cart.map((c) => ({ ...c })),
        subtotal,
        discount,
        shipping,
        total,
        isDemo: true,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          type: 'order',
          title: `Demo Order #${orderId} Placed`,
          body: `Your demonstration order (${cart.reduce((s, i) => s + i.qty, 0)} items) is now queued for simulated tracking.`,
          time: 'Just now',
          read: false,
          link: `/orders/${orderId}/track`,
        },
        ...prev,
      ]);
      clearCart();
      return newOrder;
    },
    [cart, clearCart]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setHasSeenOnboarding(false);
    setCart([]);
    setWishlistIds(['2254', 'us-armed-forces-coin', 'firefighter-challenge-coin']);
    setOrders(INITIAL_ORDERS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setProfile(DEFAULT_PROFILE);
    setSettings(DEFAULT_SETTINGS);
    toast.success('Demo session reset');
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const wishlistProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <AppContext.Provider
      value={{
        hasSeenOnboarding,
        setHasSeenOnboarding,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        couponCode,
        setCouponCode,
        wishlistIds,
        wishlistProducts,
        toggleWishlist,
        orders,
        placeDemoOrder,
        notifications,
        unreadNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        profile,
        setProfile,
        settings,
        setSettings,
        recentSearches,
        addSearchTerm,
        appShellRef,
        cartIconRef,
        flyingCoins,
        cartPulse,
        triggerCoinFly,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
