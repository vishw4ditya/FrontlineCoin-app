import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Coins, Search, SlidersHorizontal, X } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BottomSheet, EmptyState, PrimaryButton, SkeletonCard } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import ProductCard from '../../components/products/ProductCard';
import { CATEGORIES, PRODUCTS } from '../../data/catalog';

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'rating', label: 'Top Rated' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'newest', label: 'Recently Added' },
];

export default function ExplorePage() {
  const { categorySlug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const selectedCategory = categorySlug || 'all';
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(30);
  const [filterOpen, setFilterOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCategoryChange = (slug) => {
    setLoading(true);
    if (slug === 'all') {
      navigate('/explore', { replace: true });
    } else {
      navigate(`/explore/${slug}`, { replace: true });
    }
    setTimeout(() => setLoading(false), 220);
  };

  const filteredProducts = useMemo(() => {
    let list = [...PRODUCTS];

    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.finish.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      );
    }

    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    list = list.filter((p) => p.price <= maxPrice);

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        list.sort((a, b) => Number(b.recentlyAdded) - Number(a.recentlyAdded));
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [selectedCategory, query, inStockOnly, maxPrice, sortBy]);

  const activeCategoryObj = CATEGORIES.find((c) => c.slug === selectedCategory);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader
        showBack={Boolean(categorySlug)}
        title={activeCategoryObj ? activeCategoryObj.title : 'Explore Coins'}
        subtitle={activeCategoryObj ? activeCategoryObj.eyebrow : undefined}
      />

      {/* Search & Controls Dark Header */}
      <div className="shrink-0 bg-[#101C2B] px-4 pt-2 pb-4 text-white">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/45" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search police, military, gold..."
              className="h-10 w-full rounded-full border border-white/12 bg-white/8 pr-8 pl-9 text-[12.5px] text-white placeholder:text-white/45 focus:border-[#C49A4A] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-white/55 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            aria-label="Filter and sort products"
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C49A4A]/40 bg-[#C49A4A]/15 text-[#E8C97E] transition hover:bg-[#C49A4A]/25"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {(inStockOnly || maxPrice < 30 || sortBy !== 'featured') && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#C49A4A]" />
            )}
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition ${
              selectedCategory === 'all'
                ? 'bg-[#C49A4A] text-[#101C2B] font-bold shadow'
                : 'border border-white/12 bg-white/6 text-white/75 hover:bg-white/12'
            }`}
          >
            All Coins
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition ${
                selectedCategory === cat.slug
                  ? 'bg-[#C49A4A] text-[#101C2B] font-bold shadow'
                  : 'border border-white/12 bg-white/6 text-white/75 hover:bg-white/12'
              }`}
            >
              {cat.title.replace(' Coins', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Warm White Product Grid Sheet */}
      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11.5px] font-semibold text-[#252B33]/65">
            Showing <strong className="text-[#101C2B]">{filteredProducts.length}</strong> coins
          </span>
          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#101C2B]"
          >
            <ArrowUpDown className="h-3 w-3 text-[#C49A4A]" />
            {SORT_OPTIONS.find((s) => s.id === sortBy)?.label}
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-3">
            {[1, 2, 3, 4].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon={Coins}
            title="No Matching Coins Found"
            description="Try clearing your filters or launch our Custom Coin Builder to mint your exact design."
            action={
              <PrimaryButton
                onClick={() => {
                  setQuery('');
                  setInStockOnly(false);
                  setMaxPrice(30);
                  handleCategoryChange('all');
                }}
              >
                Reset All Filters
              </PrimaryButton>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Filter & Sort Bottom Sheet */}
      <BottomSheet open={filterOpen} onClose={() => setFilterOpen(false)} title="Filter & Sort">
        <div className="space-y-5">
          <div>
            <label className="text-[11px] font-bold tracking-wider text-[#252B33]/60 uppercase">
              Sort Order
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
                    sortBy === opt.id
                      ? 'bg-[#101C2B] text-[#E6C57B]'
                      : 'bg-white text-[#252B33] ring-1 ring-[#101C2B]/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/60 uppercase">
                Maximum Price
              </label>
              <span className="font-display text-[13px] font-bold text-[#101C2B]">
                Up to ${maxPrice}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={30}
              step={1}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-2 w-full accent-[#C49A4A]"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-[16px] bg-white p-3.5 ring-1 ring-[#101C2B]/8">
            <span className="text-[13px] font-semibold text-[#101C2B]">
              In-Stock Ready to Ship Only
            </span>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-4 w-4 accent-[#C49A4A]"
            />
          </label>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setSortBy('featured');
                setMaxPrice(30);
                setInStockOnly(false);
              }}
              className="flex-1 rounded-full border border-[#101C2B]/15 bg-white py-3 text-[12.5px] font-bold text-[#101C2B]"
            >
              Reset
            </button>
            <PrimaryButton onClick={() => setFilterOpen(false)} className="flex-1">
              Apply ({filteredProducts.length})
            </PrimaryButton>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
