import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CategoryCard({ category, variant = 'card' }) {
  const navigate = useNavigate();

  if (variant === 'compact') {
    return (
      <motion.button
        whileTap={{ scale: 0.96 }}
        type="button"
        onClick={() => navigate(`/explore/${category.slug}`)}
        className="group relative flex w-full flex-col overflow-hidden rounded-[20px] bg-[#101C2B] p-2.5 text-left shadow-md ring-1 ring-white/10"
      >
        <div className="relative h-[96px] w-full overflow-hidden rounded-[14px]">
          <img
            src={category.image}
            alt={category.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101C2B]/80 via-transparent to-transparent" />
        </div>
        <span className="mt-2 text-[9px] font-bold tracking-[0.14em] text-[#C49A4A] uppercase">
          {category.eyebrow}
        </span>
        <span className="mt-0.5 truncate font-display text-[12px] font-bold text-white">
          {category.title}
        </span>
      </motion.button>
    );
  }

  return (
    <motion.button
      whileTap={{ scale: 0.985 }}
      type="button"
      onClick={() => navigate(`/explore/${category.slug}`)}
      className="group relative flex h-[116px] w-full overflow-hidden rounded-[22px] bg-[#101C2B] text-left shadow-[0_12px_28px_rgba(16,28,43,0.16)] ring-1 ring-white/10"
    >
      <img
        src={category.image}
        alt={category.title}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0C1624] via-[#0C1624]/85 to-transparent" />
      <div className="relative z-10 flex w-full items-center justify-between p-4">
        <div className="max-w-[75%]">
          <span className="inline-block rounded-full border border-[#C49A4A]/40 bg-[#C49A4A]/15 px-2.5 py-0.5 text-[9.5px] font-bold tracking-[0.15em] text-[#E6C57B] uppercase">
            {category.eyebrow}
          </span>
          <h3 className="mt-2 font-display text-[17px] font-extrabold tracking-tight text-white">
            {category.title}
          </h3>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#E6C57B] backdrop-blur-md transition group-hover:bg-[#C49A4A] group-hover:text-[#101C2B]">
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </div>
    </motion.button>
  );
}
