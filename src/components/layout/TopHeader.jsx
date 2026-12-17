import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bell, Search, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { BRAND_INFO } from '../../data/catalog';

export default function TopHeader({
  title,
  subtitle,
  showBack = false,
  rightAction = null,
  transparent = false,
}) {
  const navigate = useNavigate();
  const { cartCount, unreadNotifications, cartIconRef, cartPulse } = useApp();

  return (
    <header
      className={`relative z-30 flex h-[56px] shrink-0 items-center justify-between px-4 ${
        transparent
          ? 'bg-transparent text-white'
          : 'bg-[#101C2B] text-white border-b border-white/8'
      }`}
    >
      {/* Left: Back button or Brand Logo */}
      <div className="flex min-w-0 items-center gap-2.5">
        {showBack ? (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/8 text-white transition hover:bg-white/16 active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/')}
            className="group flex items-center gap-2.5 text-left select-none"
          >
            <img
              src={BRAND_INFO.shieldEmblem}
              alt="Frontline Coins USA Shield Emblem"
              className="h-9 w-auto shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
            />
            <div className="flex flex-col leading-[1.12]">
              <span className="font-sans text-[14px] font-semibold tracking-[0.05em] text-white uppercase whitespace-nowrap">
                FRONTLINE COINS
              </span>
              <span className="mt-0.5 text-[10.5px] font-normal tracking-[0.015em] text-white/75 whitespace-nowrap">
                Law enforcement owned
              </span>
            </div>
          </button>
        )}

        {showBack && title && (
          <div className="min-w-0">
            <h1 className="truncate font-display text-[14px] font-bold tracking-tight text-white leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-[10.5px] font-medium text-[#C49A4A] leading-tight">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Right: Search, Notifications, Cart */}
      <div className="flex shrink-0 items-center gap-2">
        {rightAction}
        <button
          type="button"
          onClick={() => navigate('/search')}
          aria-label="Search coins"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/8 text-white/85 transition hover:bg-white/15 hover:text-white active:scale-95"
        >
          <Search className="h-[16px] w-[16px]" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/notifications')}
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/8 text-white/85 transition hover:bg-white/15 hover:text-white active:scale-95"
        >
          <Bell className="h-[16px] w-[16px]" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#C49A4A] ring-2 ring-[#101C2B]" />
          )}
        </button>

        <motion.button
          ref={cartIconRef}
          type="button"
          onClick={() => navigate('/cart')}
          animate={cartPulse ? { scale: [1, 1.24, 0.94, 1] } : { scale: 1 }}
          transition={{ duration: 0.4 }}
          aria-label={`Shopping cart with ${cartCount} items`}
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#C49A4A]/45 bg-[#C49A4A]/15 text-[#F4F2ED] transition hover:bg-[#C49A4A]/25 active:scale-95"
        >
          <ShoppingBag className="h-[16px] w-[16px] text-[#E4C27A]" />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#C49A4A] px-1 text-[9.5px] font-extrabold text-[#101C2B] shadow">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </motion.button>
      </div>
    </header>
  );
}
