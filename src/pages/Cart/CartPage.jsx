import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { EmptyState, PrimaryButton, QuantitySelector } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';

const PROMO_CODES = {
  HONOR10: 0.1,
  FRONTLINE15: 0.15,
};

export default function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    couponCode,
    setCouponCode,
  } = useApp();

  const [promoInput, setPromoInput] = useState(couponCode || '');

  const discountRate = PROMO_CODES[couponCode?.toUpperCase()] || 0;
  const discountAmount = Number((cartSubtotal * discountRate).toFixed(2));
  const afterDiscount = Math.max(0, cartSubtotal - discountAmount);
  const shippingEstimate = afterDiscount === 0 ? 0 : afterDiscount >= 45 ? 0 : 5.95;
  const total = afterDiscount + shippingEstimate;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const clean = promoInput.trim().toUpperCase();
    if (!clean) return;
    if (PROMO_CODES[clean]) {
      setCouponCode(clean);
      toast.success(`Code ${clean} applied (${Math.round(PROMO_CODES[clean] * 100)}% off)!`);
    } else {
      toast.error('Try HONOR10 or FRONTLINE15');
    }
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title="Shopping Cart" subtitle={`${cart.length} line item(s)`} />

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5">
        {cart.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your Mint Bag is Empty"
            description="Explore our die-struck challenge coins or design a custom coin in the 3D Studio."
            action={
              <PrimaryButton onClick={() => navigate('/explore')}>
                Explore Coins
              </PrimaryButton>
            }
          />
        ) : (
          <div className="space-y-4">
            {/* Free shipping progress */}
            <div className="rounded-[18px] bg-white p-3.5 shadow-xs ring-1 ring-[#101C2B]/6">
              <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#101C2B]">
                <span>
                  {shippingEstimate === 0
                    ? 'Unlocked Free Insured U.S. Shipping'
                    : `Add ${formatCurrency(45 - afterDiscount)} more for Free Shipping`}
                </span>
                <span className="text-[#C49A4A]">$45+</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full rounded-full bg-[#C49A4A] transition-all duration-500"
                  style={{ width: `${Math.min(100, (afterDiscount / 45) * 100)}%` }}
                />
              </div>
            </div>

            {/* Cart Items */}
            <AnimatePresence initial={false}>
              {cart.map((item) => (
                <motion.div
                  key={item.uid}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  className="flex gap-3 rounded-[20px] bg-white p-3 shadow-xs ring-1 ring-[#101C2B]/6"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    onClick={() =>
                      navigate(item.slug === 'custom' ? '/custom' : `/product/${item.slug}`)
                    }
                    className="h-20 w-20 shrink-0 cursor-pointer rounded-[14px] bg-[#101C2B]/5 object-cover"
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-[13px] font-bold text-[#101C2B]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 truncate text-[11px] font-medium text-[#C49A4A]">
                          {item.variant}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.uid)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-full p-1 text-[#252B33]/40 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-display text-[14px] font-extrabold text-[#101C2B]">
                        {formatCurrency(item.price * item.qty)}
                      </span>
                      <QuantitySelector
                        value={item.qty}
                        onDecrease={() => updateCartQty(item.uid, -1)}
                        onIncrease={() => updateCartQty(item.uid, 1)}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Coupon Code */}
            <form
              onSubmit={handleApplyCoupon}
              className="flex items-center gap-2 rounded-[18px] bg-white p-2 pl-3.5 shadow-xs ring-1 ring-[#101C2B]/6"
            >
              <Tag className="h-4 w-4 shrink-0 text-[#C49A4A]" />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (try HONOR10)"
                className="min-w-0 flex-1 bg-transparent text-[12.5px] font-semibold text-[#101C2B] placeholder:font-normal placeholder:text-[#252B33]/45 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#101C2B] px-4 py-2 text-[11.5px] font-bold text-[#E8C97E]"
              >
                Apply
              </button>
            </form>

            {/* Price Breakdown */}
            <div className="rounded-[22px] bg-[#101C2B] p-4 text-white shadow-lg">
              <div className="space-y-2 text-[12.5px]">
                <div className="flex justify-between text-white/75">
                  <span>Subtotal</span>
                  <span className="font-semibold text-white">{formatCurrency(cartSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#6BD098]">
                    <span>Promo ({couponCode.toUpperCase()})</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/75">
                  <span>Estimated Shipping</span>
                  <span className="font-semibold text-white">
                    {shippingEstimate === 0 ? 'FREE' : formatCurrency(shippingEstimate)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/12 pt-2.5 text-[15px] font-extrabold">
                  <span>Estimated Total</span>
                  <span className="text-[#E8C97E]">{formatCurrency(total)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fixed Checkout CTA */}
      {cart.length > 0 && (
        <div className="absolute inset-x-0 bottom-0 z-30 border-t border-[#101C2B]/8 bg-white/95 px-4 pt-3 pb-6 backdrop-blur-md">
          <PrimaryButton onClick={() => navigate('/checkout')} className="w-full py-3.5">
            Proceed to Checkout • {formatCurrency(total)}
            <ArrowRight className="h-4 w-4" />
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
