import React, { useRef } from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, PrimaryButton } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { wishlistProducts, toggleWishlist, addToCart } = useApp();
  const btnRefs = useRef({});

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader
        title="Saved Wishlist"
        subtitle={`${wishlistProducts.length} saved coin(s)`}
      />

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5">
        {wishlistProducts.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your Vault Wishlist is Empty"
            description="Tap the heart icon on any challenge coin to bookmark it for your unit or collection."
            action={
              <PrimaryButton onClick={() => navigate('/explore')}>
                Browse Challenge Coins
              </PrimaryButton>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
            {wishlistProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => navigate(`/product/${product.slug}`)}
                className="flex cursor-pointer gap-3 rounded-[20px] bg-white p-3 shadow-xs ring-1 ring-[#101C2B]/6"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-22 w-22 shrink-0 rounded-[14px] object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold tracking-wider text-[#C49A4A] uppercase">
                        {product.categoryLabel}
                      </span>
                      <h3 className="truncate font-display text-[13.5px] font-bold text-[#101C2B]">
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-[#252B33]/60">{product.size}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      aria-label="Remove from wishlist"
                      className="rounded-full p-1.5 text-[#252B33]/40 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-display text-[15px] font-extrabold text-[#101C2B]">
                      {formatCurrency(product.price)}
                    </span>
                    <button
                      ref={(el) => (btnRefs.current[product.id] = el)}
                      type="button"
                      disabled={!product.inStock}
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product, { qty: 1 }, btnRefs.current[product.id]);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#101C2B] px-3.5 py-2 text-[11.5px] font-bold text-[#E8C97E] transition hover:bg-[#19283A] active:scale-95 disabled:opacity-40"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {product.inStock ? 'Add to Cart' : 'Sold Out'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
