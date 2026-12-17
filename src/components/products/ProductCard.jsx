import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Box, Heart, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { PriceTag, RatingBadge } from '../common/UIPrimitives';

export default function ProductCard({ product, compact = false }) {
  const navigate = useNavigate();
  const { wishlistIds, toggleWishlist, addToCart } = useApp();
  const addBtnRef = useRef(null);
  const wished = wishlistIds.includes(product.id);

  const handleAdd = (e) => {
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(product, { qty: 1 }, addBtnRef.current);
  };

  const handleWish = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <motion.article
      whileTap={{ scale: 0.985 }}
      onClick={() => navigate(`/product/${product.slug}`)}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[22px] bg-white p-2.5 shadow-[0_8px_24px_rgba(16,28,43,0.06)] ring-1 ring-[#101C2B]/6 transition hover:shadow-[0_14px_30px_rgba(16,28,43,0.12)]"
    >
      {/* Image Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[16px] bg-[#101C2B]/5">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 flex items-center gap-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#101C2B]/85 px-2 py-0.5 text-[9.5px] font-bold tracking-wider text-[#E6C57B] uppercase backdrop-blur-md">
            <Box className="h-2.5 w-2.5" /> 3D
          </span>
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleWish}
          aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#101C2B] shadow-sm backdrop-blur-sm transition hover:scale-105"
        >
          <Heart
            className={`h-3.5 w-3.5 transition ${
              wished ? 'fill-[#C49A4A] text-[#C49A4A]' : 'text-[#252B33]/70'
            }`}
          />
        </button>

        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#101C2B]/60 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#101C2B] uppercase">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-2.5 flex flex-1 flex-col px-0.5">
        <div className="flex items-center justify-between gap-1">
          <span className="truncate text-[10px] font-semibold tracking-wider text-[#C49A4A] uppercase">
            {product.categoryLabel}
          </span>
          <RatingBadge rating={product.rating} />
        </div>

        <h3
          className={`mt-1 font-display font-bold leading-snug text-[#101C2B] line-clamp-2 ${
            compact ? 'text-[12px]' : 'text-[13px]'
          }`}
        >
          {product.name}
        </h3>

        <p className="mt-0.5 truncate text-[10.5px] text-[#252B33]/60">{product.size}</p>

        <div className="mt-auto flex items-center justify-between pt-2.5">
          <PriceTag price={product.price} className="text-[14.5px] text-[#101C2B]" />
          <button
            ref={addBtnRef}
            type="button"
            disabled={!product.inStock}
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101C2B] text-[#E6C57B] shadow-md transition hover:bg-[#19283A] active:scale-90 disabled:opacity-40"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
