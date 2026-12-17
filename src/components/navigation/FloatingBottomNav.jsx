import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Heart, Home, PenTool, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

const TABS = [
  { key: 'home', label: 'Home', path: '/', icon: Home },
  { key: 'explore', label: 'Explore', path: '/explore', icon: Compass },
  { key: 'custom', label: 'Custom', path: '/custom', icon: PenTool },
  { key: 'wishlist', label: 'Wishlist', path: '/wishlist', icon: Heart },
  { key: 'profile', label: 'Profile', path: '/profile', icon: User },
];

// Radial coordinates for the 4 surrounding options: Top, Right, Bottom, Left
const RADIAL_SLOTS = [
  { slot: 'top', x: 0, y: -68 },
  { slot: 'right', x: 68, y: 0 },
  { slot: 'bottom', x: 0, y: 68 },
  { slot: 'left', x: -68, y: 0 },
];

function getActiveTab(pathname) {
  if (pathname === '/') return TABS[0];
  if (pathname.startsWith('/explore') || pathname.startsWith('/categories')) return TABS[1];
  if (pathname.startsWith('/custom')) return TABS[2];
  if (pathname.startsWith('/wishlist')) return TABS[3];
  if (
    pathname.startsWith('/profile') ||
    pathname.startsWith('/orders') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/support')
  ) {
    return TABS[4];
  }
  return TABS[0];
}

export default function FloatingBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { wishlistIds } = useApp();
  const containerRef = useRef(null);

  const [openForPath, setOpenForPath] = useState(null);
  const [hoveredKey, setHoveredKey] = useState(null);

  const isOpen = openForPath === location.pathname;
  const activeTab = getActiveTab(location.pathname);
  const otherTabs = TABS.filter((tab) => tab.key !== activeTab.key);

  const closeMenu = () => {
    setOpenForPath(null);
    setHoveredKey(null);
  };

  const openMenu = () => {
    setOpenForPath(location.pathname);
  };

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        closeMenu();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeMenu();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const supportsFineHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const handleCenterMouseEnter = () => {
    if (supportsFineHover()) {
      openMenu();
    }
  };

  const handleWrapperMouseLeave = () => {
    if (supportsFineHover()) {
      closeMenu();
    }
  };

  const handleCenterClick = () => {
    if (isOpen) closeMenu();
    else openMenu();
  };

  const handleNavigate = (path) => {
    closeMenu();
    navigate(path);
  };

  const ActiveIcon = activeTab.icon;

  return (
    <>
      {/* Subtle backdrop scrim covering exact inner screen when expanded */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeMenu}
            className="pointer-events-auto absolute inset-0 z-[35] bg-[#070E17]/40 backdrop-blur-[1.5px]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center">

      {/* Anchored radial assembly positioned safely above the iPhone home indicator */}
      <nav
        ref={containerRef}
        aria-label="Circular Radial Navigation"
        onMouseLeave={handleWrapperMouseLeave}
        className="pointer-events-none relative z-50 mb-6 flex items-center justify-center"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* Translates cleanly upward when expanded so Bottom sector never clips the bottom edge */}
        <motion.div
          animate={{ y: isOpen ? -72 : 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex h-[64px] w-[64px] items-center justify-center"
        >
          {/* Hover bridge covering the collapsed center spot while lifted so desktop hover never flickers */}
          {isOpen && (
            <div
              onMouseEnter={handleCenterMouseEnter}
              className="pointer-events-auto absolute top-full left-1/2 h-[74px] w-[84px] -translate-x-1/2"
              aria-hidden="true"
            />
          )}

          {/* Expanded Outer Mechanical Coin Wheel */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                role="menu"
                aria-label="Navigation wheel"
                initial={{ scale: 0.36, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.36, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto absolute h-[206px] w-[206px] rounded-full border-[1.5px] border-[#C49A4A]/75 bg-[#101C2B]/96 shadow-[0_22px_55px_rgba(4,9,16,0.78),0_0_32px_rgba(196,154,74,0.22)] backdrop-blur-xl"
              >
                {/* Thin inner metallic rim */}
                <div
                  className="pointer-events-none absolute inset-[5px] rounded-full border border-white/10"
                  aria-hidden="true"
                />

                {/* 4 Radial Sector Divider Lines (matching the hand-drawn 4-sector wheel) */}
                <svg
                  viewBox="0 0 206 206"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {/* Diagonal dividers at 45°, 135°, 225°, 315° from inner hub (r=34) to outer rim (r=100) */}
                  {[45, 135, 225, 315].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const x1 = 103 + Math.cos(rad) * 34;
                    const y1 = 103 + Math.sin(rad) * 34;
                    const x2 = 103 + Math.cos(rad) * 98;
                    const y2 = 103 + Math.sin(rad) * 98;
                    return (
                      <line
                        key={deg}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="rgba(196,154,74,0.28)"
                        strokeWidth="1"
                      />
                    );
                  })}
                </svg>

                {/* 4 Radial Option Buttons: Top, Right, Bottom, Left */}
                {otherTabs.map((tab, idx) => {
                  const Icon = tab.icon;
                  const slot = RADIAL_SLOTS[idx];
                  const isHovered = hoveredKey === tab.key;

                  return (
                    <motion.button
                      key={tab.key}
                      role="menuitem"
                      type="button"
                      onClick={() => handleNavigate(tab.path)}
                      onMouseEnter={() => setHoveredKey(tab.key)}
                      onMouseLeave={() => setHoveredKey(null)}
                      aria-label={tab.label}
                      initial={{ x: 0, y: 0, scale: 0.45, opacity: 0 }}
                      animate={{ x: slot.x, y: slot.y, scale: 1, opacity: 1 }}
                      exit={{ x: 0, y: 0, scale: 0.45, opacity: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: idx * 0.03,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{
                        left: '50%',
                        top: '50%',
                        marginLeft: '-25px',
                        marginTop: '-25px',
                      }}
                      className={`absolute flex h-[50px] w-[50px] flex-col items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A4A] ${
                        isHovered
                          ? 'border-[#C49A4A] bg-[#192838] text-[#E8C97E] shadow-[0_0_18px_rgba(196,154,74,0.35)]'
                          : 'border-white/12 bg-[#192838]/90 text-white hover:border-[#C49A4A]/80 hover:text-[#E8C97E]'
                      }`}
                    >
                      <span className="relative flex items-center justify-center">
                        <Icon className="h-[16px] w-[16px]" />
                        {tab.key === 'wishlist' && wishlistIds.length > 0 && (
                          <span className="absolute -top-1 -right-1.5 h-2 w-2 rounded-full bg-[#C49A4A] ring-2 ring-[#192838]" />
                        )}
                      </span>
                      <span className="mt-0.5 text-[8.5px] font-semibold tracking-wide text-[#AAB4C0]">
                        {tab.label}
                      </span>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Central Active Page Medallion Button (Only visible item in default state) */}
          <motion.button
            type="button"
            onClick={handleCenterClick}
            onMouseEnter={handleCenterMouseEnter}
            aria-label={`${activeTab.label} navigation menu`}
            aria-expanded={isOpen}
            aria-haspopup="menu"
            whileTap={{ scale: 0.94 }}
            className={`pointer-events-auto relative z-20 flex h-[64px] w-[64px] flex-col items-center justify-center rounded-full border-2 bg-gradient-to-b from-[#192838] to-[#101C2B] text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C97E] ${
              isOpen
                ? 'border-[#E8C97E] shadow-[0_0_26px_rgba(196,154,74,0.48),inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'border-[#C49A4A] shadow-[0_12px_30px_rgba(4,9,16,0.72),0_0_18px_rgba(196,154,74,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]'
            }`}
          >
            {/* Subtle concentric inner coin bezel */}
            <span
              className="pointer-events-none absolute inset-[3px] rounded-full border border-[#C49A4A]/35"
              aria-hidden="true"
            />
            <ActiveIcon className="relative z-10 h-[19px] w-[19px] text-[#E8C97E] stroke-[2.2]" />
            <span className="relative z-10 mt-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
              {activeTab.label}
            </span>
          </motion.button>
        </motion.div>
      </nav>
      </div>
    </>
  );
}
