import React, { useMemo, useState } from 'react';
import { Clock, Search, TrendingUp, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TopHeader from '../../components/layout/TopHeader';
import ProductCard from '../../components/products/ProductCard';
import { useApp } from '../../context/AppContext';
import { PRODUCTS } from '../../data/catalog';

const TRENDING = ['Saint Michael', 'Armed Forces', 'Firefighter', 'Thin Blue Line', 'EMS'];

export default function SearchPage() {
  const navigate = useNavigate();
  const { recentSearches, addSearchTerm } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.finish.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelectTag = (term) => {
    setQuery(term);
    addSearchTerm(term);
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title="Search Mint Catalog" />

      <div className="shrink-0 px-4 pt-2 pb-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/45" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) addSearchTerm(query);
            }}
            placeholder="Search challenge coins, branches, finishes..."
            className="h-11 w-full rounded-full border border-[#C49A4A]/40 bg-white/10 pr-10 pl-10 text-[13px] text-white placeholder:text-white/45 focus:border-[#C49A4A] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-white/60 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5">
        {!query.trim() ? (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                <TrendingUp className="h-3.5 w-3.5 text-[#C49A4A]" /> Trending Searches
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {TRENDING.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleSelectTag(tag)}
                    className="rounded-full bg-white px-3.5 py-2 text-[12px] font-semibold text-[#101C2B] shadow-xs ring-1 ring-[#101C2B]/8 hover:ring-[#C49A4A]"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                  <Clock className="h-3.5 w-3.5 text-[#C49A4A]" /> Recent Searches
                </div>
                <div className="mt-2 space-y-1.5">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="flex w-full items-center justify-between rounded-[14px] bg-white px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#101C2B] ring-1 ring-[#101C2B]/5"
                    >
                      <span>{term}</span>
                      <span className="text-[11px] text-[#C49A4A]">Search →</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-[20px] bg-[#101C2B] p-4 text-white">
              <div className="font-display text-[14px] font-bold">Need a Custom Unit Coin?</div>
              <p className="mt-1 text-[11.5px] text-white/70">
                Design your own die-struck coin in 3D with free artwork revisions and zero mold fees.
              </p>
              <button
                type="button"
                onClick={() => navigate('/custom')}
                className="mt-3 rounded-full bg-[#C49A4A] px-4 py-2 text-[11.5px] font-extrabold text-[#101C2B]"
              >
                Open Custom Coin Builder
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-3 text-[12px] font-semibold text-[#252B33]/70">
              {results.length} result{results.length === 1 ? '' : 's'} for “{query}”
            </div>
            {results.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-3">
                {results.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <div className="rounded-[20px] bg-white p-6 text-center">
                <p className="font-display text-[15px] font-bold text-[#101C2B]">
                  No exact coin matched “{query}”
                </p>
                <p className="mt-1 text-[12px] text-[#252B33]/65">
                  Try searching "Saint Michael", "Military", or create a custom coin.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
