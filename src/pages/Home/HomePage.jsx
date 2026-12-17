import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  ChevronRight,
  Hammer,
  PenTool,
  Quote,
  Star,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CoinViewer3D from '../../components/3d/CoinViewer3D';
import TopHeader from '../../components/layout/TopHeader';
import CategoryCard from '../../components/products/CategoryCard';
import ProductCard from '../../components/products/ProductCard';
import {
  BRAND_INFO,
  CATEGORIES,
  CRAFTSMANSHIP_STEPS,
  PRODUCTS,
  TESTIMONIALS,
} from '../../data/catalog';

const HERO_COIN_SLUG = 'us-armed-forces-coin';

export default function HomePage() {
  const navigate = useNavigate();

  const bestSellers = PRODUCTS.filter((p) => p.bestSeller).slice(0, 4);
  const recentlyAdded = PRODUCTS.filter((p) => p.recentlyAdded).slice(0, 4);
  const featuredCollections = CATEGORIES.slice(0, 3);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#101C2B]">
      <TopHeader />

      {/* Scrollable Body */}
      <div className="no-scrollbar flex-1 overflow-y-auto">
        {/* HERO SECTION — CENTERED COMPOSITION + STICKY LAYER FOR SHEET OVERLAP */}
        <section className="sticky top-0 z-0 overflow-hidden bg-gradient-to-b from-[#09121D] via-[#0E1A2A] to-[#08101A] px-4 pt-6 pb-7 text-center text-white">
          {/* Concentric thin orbital gold rings + warm radial spotlight */}
          <div
            className="pointer-events-none absolute top-[54%] left-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C49A4A]/18 @2xl:h-[420px] @2xl:w-[420px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-[54%] left-1/2 h-[430px] w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C49A4A]/10 @2xl:h-[540px] @2xl:w-[540px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-[62%] left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C49A4A]/22 blur-[70px]"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto flex max-w-[356px] flex-col items-center @2xl:max-w-[520px]">
            {/* Centered 2-Line Headline */}
            <h1 className="font-display text-[34px] font-extrabold leading-[1.05] tracking-tight text-white @2xl:text-[42px]">
              Honor Every
              <span className="block text-gold-metallic">Achievement.</span>
            </h1>

            {/* Centered Supporting Subtitle */}
            <p className="mt-2.5 max-w-[295px] text-[12px] leading-[1.45] text-white/75 @2xl:max-w-[380px] @2xl:text-[13px]">
              Premium challenge coins, military collectibles, and custom designs for those who serve.
            </p>

            {/* Two Centered Pill CTAs */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/explore')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F0D182] via-[#C49A4A] to-[#B08332] px-5 py-2.5 text-[12px] font-extrabold text-[#101C2B] shadow-[0_8px_24px_rgba(196,154,74,0.4),inset_0_1px_0_rgba(255,255,255,0.45)] transition hover:brightness-105 active:scale-95"
              >
                Explore Collection
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => navigate(`/product/${HERO_COIN_SLUG}`)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/22 bg-[#101C2B]/75 px-4 py-2.5 text-[12px] font-semibold text-white transition hover:border-[#C49A4A]/60 hover:bg-[#17263B] active:scale-95"
              >
                <Box className="h-3.5 w-3.5 text-white/85" />
                Inspect Coin
              </button>
            </div>

            {/* Centered Static 3D Coin — full circular rim unclipped, elevated in front of background */}
            <div
              className="relative mt-2 flex flex-col items-center justify-center"
              style={{ perspective: '900px' }}
            >
              {/* Luminous warm gold rim halo separating coin from dark navy background */}
              <div
                className="pointer-events-none absolute top-4 h-[196px] w-[196px] rounded-full bg-[radial-gradient(circle,rgba(236,204,126,0.34)_0%,rgba(196,154,74,0.12)_52%,transparent_74%)] blur-[14px] @2xl:h-[228px] @2xl:w-[228px]"
                aria-hidden="true"
              />

              <div
                className="relative z-20 h-[234px] w-[234px] drop-shadow-[0_18px_26px_rgba(2,5,10,0.92)] @2xl:h-[272px] @2xl:w-[272px]"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: 'translateZ(36px)',
                }}
              >
                <CoinViewer3D
                  frontImage="/images/coin-armed-forces.jpg"
                  backImage="/images/coin-us-army.jpg"
                  finishPreset="antique-gold"
                  edgeStyle="rope"
                  lightPreset="gold"
                  scale={0.86}
                  zoom={0.84}
                  initialRotation={[0.06, -0.18, 0]}
                  autoRotate={false}
                  interactive={false}
                  floating={false}
                  showShadows={false}
                />
              </div>

              {/* Circular Dark Pedestal with Thin Illuminated Gold Rim & Floor Glow */}
              <div className="relative z-10 -mt-10 flex flex-col items-center @2xl:-mt-12" aria-hidden="true">
                {/* Pedestal Top Ellipse + Contact Shadow */}
                <div className="relative h-[22px] w-[218px] rounded-[50%] bg-gradient-to-b from-[#2E3848] via-[#1C2432] to-[#0F1520] ring-1 ring-[#C49A4A]/35 @2xl:h-[26px] @2xl:w-[260px]">
                  <div className="absolute top-1/2 left-1/2 h-[10px] w-[132px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-black/85 blur-[3px] @2xl:w-[160px]" />
                </div>
                {/* Pedestal Cylinder Wall + Bottom Illuminated Gold Edge */}
                <div className="-mt-[11px] h-[22px] w-[218px] rounded-b-[50%] border-b-[2px] border-[#F0D284] bg-gradient-to-r from-[#080D15] via-[#1F2938] to-[#080D15] shadow-[0_8px_24px_rgba(196,154,74,0.5)] @2xl:-mt-[13px] @2xl:h-[26px] @2xl:w-[260px]" />
                {/* Subtle illuminated floor light flare */}
                <div className="-mt-1 h-[3px] w-[244px] rounded-full bg-gradient-to-r from-transparent via-[#F0D284]/80 to-transparent blur-[2px] @2xl:w-[288px]" />
              </div>
            </div>
          </div>
        </section>

        {/* WARM WHITE COLLECTIONS SHEET (Slides upward over the navy hero on scroll) */}
        <div className="relative z-20 -mt-3 rounded-t-[28px] bg-[#F4F2ED] px-4 pt-6 pb-28 text-[#101C2B] shadow-[0_-18px_45px_rgba(4,10,18,0.48)]">
          {/* Shop by Category */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold tracking-[0.16em] text-[#C49A4A] uppercase">
                Collections
              </span>
              <h2 className="font-display text-[17px] font-extrabold tracking-tight text-[#101C2B]">
                Shop by Category
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/categories')}
              className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#101C2B]/75 hover:text-[#101C2B]"
            >
              View All <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {CATEGORIES.slice(0, 2).map((cat) => (
              <CategoryCard key={cat.id} category={cat} variant="compact" />
            ))}
          </div>

          {/* Best Sellers */}
          <div className="mt-7 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold tracking-[0.16em] text-[#C49A4A] uppercase">
                Most Requested
              </span>
              <h2 className="font-display text-[17px] font-extrabold tracking-tight text-[#101C2B]">
                Best Sellers
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#101C2B]/75 hover:text-[#101C2B]"
            >
              Shop All <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 @2xl:grid-cols-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Custom Coin Builder Promotional Banner */}
          <motion.div
            whileTap={{ scale: 0.99 }}
            onClick={() => navigate('/custom')}
            className="relative mt-7 cursor-pointer overflow-hidden rounded-[24px] bg-[#101C2B] p-5 text-white shadow-[0_16px_34px_rgba(16,28,43,0.2)]"
          >
            <img
              src="/images/col-custom.jpg"
              alt="Custom CNC Challenge Coin Engraving"
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#101C2B] via-[#101C2B]/90 to-[#101C2B]/40" />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#C49A4A]/45 bg-[#C49A4A]/15 px-2.5 py-0.5 text-[9.5px] font-bold tracking-[0.16em] text-[#E8C97E] uppercase">
                <PenTool className="h-2.5 w-2.5" /> Live 3D Studio
              </span>
              <h3 className="mt-2.5 font-display text-[19px] font-extrabold leading-tight">
                Design Your Unit’s Custom Coin
              </h3>
              <p className="mt-1.5 max-w-[260px] text-[12px] leading-relaxed text-white/75">
                Choose shape, antique gold or silver plating, custom edge cuts, and preview in 3D with zero mold fees.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#C49A4A] px-4 py-2 text-[11.5px] font-extrabold text-[#101C2B]">
                Launch 3D Builder <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </div>
          </motion.div>

          {/* Featured Collections */}
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-[0.16em] text-[#C49A4A] uppercase">
                  Curated Series
                </span>
                <h2 className="font-display text-[17px] font-extrabold tracking-tight text-[#101C2B]">
                  Featured Collections
                </h2>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 @2xl:grid-cols-3">
              {featuredCollections.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          </div>

          {/* Recently Added */}
          <div className="mt-7 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold tracking-[0.16em] text-[#C49A4A] uppercase">
                New Releases
              </span>
              <h2 className="font-display text-[17px] font-extrabold tracking-tight text-[#101C2B]">
                Recently Added
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/explore?sort=newest')}
              className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#101C2B]/75"
            >
              View New <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 @2xl:grid-cols-4">
            {recentlyAdded.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>

          {/* Brand Craftsmanship Section */}
          <section className="mt-7 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-[#101C2B]/6">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101C2B] text-[#C49A4A]">
                <Hammer className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[9.5px] font-bold tracking-[0.15em] text-[#C49A4A] uppercase">
                  American Craftsmanship
                </span>
                <h2 className="font-display text-[15px] font-extrabold text-[#101C2B]">
                  The Frontline Minting Standard
                </h2>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              {CRAFTSMANSHIP_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-[16px] bg-[#F4F2ED] p-3 ring-1 ring-[#101C2B]/5"
                >
                  <span className="font-condensed text-[12px] font-bold tracking-wider text-[#C49A4A]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-0.5 font-display text-[12.5px] font-bold text-[#101C2B]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[11px] leading-snug text-[#252B33]/70">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3.5 flex items-center gap-2 rounded-[14px] bg-[#101C2B] px-3.5 py-2.5 text-white">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C49A4A]" />
              <span className="text-[11px] font-medium text-white/90">
                {BRAND_INFO.subTagline}
              </span>
            </div>
          </section>

          {/* Customer Testimonials */}
          <section className="mt-7">
            <span className="text-[10px] font-bold tracking-[0.16em] text-[#C49A4A] uppercase">
              Trusted Nationwide
            </span>
            <h2 className="font-display text-[17px] font-extrabold tracking-tight text-[#101C2B]">
              Client Testimonials
            </h2>
            <div className="no-scrollbar -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.id}
                  className="w-[265px] shrink-0 rounded-[20px] bg-white p-4 shadow-sm ring-1 ring-[#101C2B]/6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-[#C49A4A] text-[#C49A4A]" />
                      ))}
                    </div>
                    <Quote className="h-4 w-4 text-[#C49A4A]/45" />
                  </div>
                  <p className="mt-2.5 font-serif text-[12px] italic leading-relaxed text-[#252B33]">
                    “{t.quote}”
                  </p>
                  <div className="mt-3 border-t border-[#E5E7EB] pt-2">
                    <div className="font-display text-[12px] font-bold text-[#101C2B]">
                      {t.author}
                    </div>
                    <div className="text-[10.5px] text-[#252B33]/60">{t.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
