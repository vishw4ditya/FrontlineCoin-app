import React from 'react';
import TopHeader from '../../components/layout/TopHeader';
import CategoryCard from '../../components/products/CategoryCard';
import { CATEGORIES } from '../../data/catalog';

export default function CategoriesPage() {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader showBack title="Coin Categories" subtitle="7 Specialized Mint Series" />

      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-5">
        <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
          {CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </div>
    </div>
  );
}
