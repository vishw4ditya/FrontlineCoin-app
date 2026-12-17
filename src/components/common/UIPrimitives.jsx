import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Star, X } from 'lucide-react';
import { formatCurrency } from '../../utils/format';

export function PrimaryButton({
  children,
  onClick,
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#D6B164] via-[#C49A4A] to-[#B08535] px-5 py-3 text-[13px] font-bold tracking-wide text-[#101C2B] shadow-[0_10px_24px_rgba(196,154,74,0.3)] transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  className = '',
  disabled = false,
  type = 'button',
  dark = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[13px] font-semibold transition active:scale-[0.98] disabled:opacity-50 ${
        dark
          ? 'border border-white/15 bg-white/8 text-white hover:bg-white/14'
          : 'border border-[#101C2B]/15 bg-white text-[#101C2B] hover:bg-[#F4F2ED]'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function RatingBadge({ rating = 5, count = null, light = false }) {
  if (!rating) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
        light ? 'text-white/85' : 'text-[#252B33]'
      }`}
    >
      <Star className="h-3.5 w-3.5 fill-[#C49A4A] text-[#C49A4A]" />
      <span>{Number(rating).toFixed(1)}</span>
      {count ? <span className="opacity-60">({count})</span> : null}
    </span>
  );
}

export function PriceTag({ price, className = '' }) {
  return (
    <span className={`font-display font-bold tracking-tight ${className}`}>
      {formatCurrency(price)}
    </span>
  );
}

export function QuantitySelector({ value, onDecrease, onIncrease, dark = false }) {
  return (
    <div
      className={`inline-flex items-center rounded-full border p-0.5 ${
        dark
          ? 'border-white/15 bg-[#162232] text-white'
          : 'border-[#E5E7EB] bg-[#F4F2ED] text-[#101C2B]'
      }`}
    >
      <button
        type="button"
        onClick={onDecrease}
        aria-label="Decrease quantity"
        className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
          dark ? 'hover:bg-white/10' : 'hover:bg-white'
        }`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[26px] text-center text-[12.5px] font-bold">{value}</span>
      <button
        type="button"
        onClick={onIncrease}
        aria-label="Increase quantity"
        className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
          dark ? 'hover:bg-white/10' : 'hover:bg-white'
        }`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-[20px] bg-white p-3 shadow-sm ring-1 ring-black/5">
      <div className="aspect-square w-full rounded-[14px] bg-[#E5E7EB]" />
      <div className="mt-3 h-3 w-1/2 rounded bg-[#E5E7EB]" />
      <div className="mt-2 h-4 w-5/6 rounded bg-[#E5E7EB]" />
      <div className="mt-3 flex items-center justify-between">
        <div className="h-4 w-14 rounded bg-[#E5E7EB]" />
        <div className="h-7 w-7 rounded-full bg-[#E5E7EB]" />
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#101C2B]/8 text-[#C49A4A]">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-display text-[17px] font-bold text-[#101C2B]">{title}</h3>
      <p className="mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-[#252B33]/70">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function BottomSheet({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#08101A]/70 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="relative z-10 max-h-[82%] w-full overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-5 pt-3 pb-8 text-[#101C2B] shadow-2xl"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#101C2B]/20" />
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-[16px] font-bold">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101C2B]/8 text-[#101C2B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
