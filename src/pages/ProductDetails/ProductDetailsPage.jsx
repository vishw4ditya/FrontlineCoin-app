import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Heart,
  Maximize2,
  Minus,
  MoveHorizontal,
  Plus,
  Rotate3D,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import RealisticProductCoin3D from '../../components/3d/RealisticProductCoin3D';
import { WEBSITE_METAL_PRESETS } from '../../components/3d/extrudedCoinBuilder';
import { useApp } from '../../context/AppContext';
import productAssets from '../../data/productAssets.json';
import { PRODUCTS } from '../../data/catalog';
import { formatCurrency } from '../../utils/format';

const FINISH_DOTS = ['antique-silver', 'antique-gold', 'black-nickel'];
const COIN_SIZES = ['1.75"', '2.00"', '2.25"', '2.50"'];
const STATIC_COUPONS = [
  { code: 'HONOR10', rate: 0.1, badge: '10% OFF', subtitle: 'Military Tribute' },
  { code: 'FRONTLINE15', rate: 0.15, badge: '15% OFF', subtitle: 'Unit Orders $45+' },
];

function resolveInitialSize(sizeLabel = '') {
  if (sizeLabel.includes('1.75')) return '1.75"';
  if (sizeLabel.includes('2.25')) return '2.25"';
  if (sizeLabel.includes('2.5')) return '2.50"';
  return '2.00"';
}

function resolveEdgeKey(label = '') {
  const s = label.toLowerCase();
  if (s.includes('rope')) return 'rope';
  if (s.includes('diamond') || s.includes('cross')) return 'diamond';
  if (s.includes('smooth') || s.includes('mirror')) return 'smooth';
  return 'reeded';
}

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];
  return <ProductDetailsInner key={product.id} product={product} />;
}

function ProductDetailsInner({ product }) {
  const navigate = useNavigate();
  const { addToCart, wishlistIds, toggleWishlist, couponCode, setCouponCode } = useApp();
  const wished = wishlistIds.includes(product.id);

  const modelConfig = useMemo(() => {
    const asset = productAssets[product.slug] || null;
    return {
      frontImage: asset?.front || product.frontImage,
      backImage: asset ? asset.back : product.backImage,
      hasOfficialReverse: asset ? asset.hasOfficialReverse : Boolean(product.backImage),
      outline: asset?.outline || null,
      thickness: asset?.thickness ?? 0.21,
      scale: asset?.scale ?? 1.58,
      bevelThickness: asset?.bevelThickness ?? 0.024,
      bevelSize: asset?.bevelSize ?? 0.022,
      edgeStyle: resolveEdgeKey(product.edgeStyle),
      defaultPreset: asset?.preset || product.presetFinish || 'antique-gold',
    };
  }, [product]);

  const [viewMode, setViewMode] = useState('3d'); // '3d' | 'front' | 'back' | 'edge' | 'gallery'
  const [finishPreset, setFinishPreset] = useState(modelConfig.defaultPreset);
  const [selectedSize, setSelectedSize] = useState(() => resolveInitialSize(product.size));
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0] || product.finish);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [qty, setQty] = useState(1);
  const [autoRotate, setAutoRotate] = useState(true);
  const addBtnRef = useRef(null);

  const hasReverseArtwork = modelConfig.hasOfficialReverse;
  const formattedQty = String(qty).padStart(2, '0');
  const activeCouponObj = STATIC_COUPONS.find(
    (c) => c.code === couponCode?.toUpperCase()
  );
  const discountRate = activeCouponObj?.rate || 0;
  const discountedUnitPrice = Number((product.price * (1 - discountRate)).toFixed(2));
  const totalForQty = discountedUnitPrice * qty;
  const combinedVariant = `${selectedSize} • ${selectedVariant}`;

  const handleApplyCoupon = (code) => {
    const isAlreadyApplied = couponCode?.toUpperCase() === code;
    if (isAlreadyApplied) {
      setCouponCode('');
      toast('Coupon removed', {
        id: 'product-coupon-toast',
        style: {
          background: '#101C2B',
          color: '#F4F2ED',
          border: '1px solid rgba(196,154,74,0.45)',
          fontSize: '12px',
          fontWeight: 600,
        },
      });
      return;
    }
    setCouponCode(code);
    toast.success(`Coupon ${code} applied!`, {
      id: 'product-coupon-toast',
      style: {
        background: '#101C2B',
        color: '#F4F2ED',
        border: '1px solid rgba(196,154,74,0.45)',
        fontSize: '12px',
        fontWeight: 600,
      },
      iconTheme: { primary: '#C49A4A', secondary: '#101C2B' },
    });
  };

  const handleAddToCart = () => {
    addToCart(product, { variant: combinedVariant, qty }, addBtnRef.current);
  };

  const handleBuyNow = () => {
    addToCart(product, { variant: combinedVariant, qty }, addBtnRef.current);
    setTimeout(() => navigate('/cart'), 350);
  };

  const cycle360View = () => {
    if (viewMode === 'gallery') {
      setViewMode('3d');
      setAutoRotate(true);
      return;
    }
    if (viewMode === '3d') {
      setAutoRotate((prev) => !prev);
    } else {
      setViewMode('3d');
      setAutoRotate(true);
    }
  };

  const viewCards = [
    {
      id: '3d',
      label: '3D Spin',
      thumb: product.image,
      badge: <Rotate3D className="h-3 w-3 text-[#C49A4A]" />,
    },
    {
      id: 'front',
      label: 'Front',
      thumb: modelConfig.frontImage,
    },
    {
      id: 'back',
      label: 'Back',
      thumb: modelConfig.backImage,
      isBlankBack: !hasReverseArtwork,
    },
    {
      id: 'edge',
      label: 'Edge',
      swatch: WEBSITE_METAL_PRESETS[finishPreset]?.swatch || '#C49A4A',
    },
    {
      id: 'gallery',
      label: 'Photos',
      thumb: product.gallery?.[0] || product.image,
      badge: <Camera className="h-3 w-3 text-[#C49A4A]" />,
    },
  ];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#EBE8E1] text-white">
      {/* Scrollable Page Wrapper: Sticky 3D Preview (z-10) + Overlapping Navy Sheet (z-20) */}
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {/* LAYER 2: STICKY 3D COIN PREVIEW STAGE (Remains behind Navy Info Panel on scroll) */}
        <section className="sticky top-0 z-10 bg-[#EBE8E1] px-4 pt-2 pb-6 text-[#101C2B]">
          {/* Top Floating Navigation Bar: Back | Finish Dots | Wishlist */}
          <div className="relative z-20 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Back"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#101C2B] shadow-[0_4px_14px_rgba(16,28,43,0.08)] transition hover:scale-105 active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            {/* Center 3 Metallic Finish Dots */}
            <div className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 backdrop-blur-sm">
              {FINISH_DOTS.map((key) => {
                const active = finishPreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFinishPreset(key)}
                    title={WEBSITE_METAL_PRESETS[key]?.label}
                    aria-label={WEBSITE_METAL_PRESETS[key]?.label}
                    className={`h-3 w-3 rounded-full transition ${
                      active
                        ? 'scale-125 ring-2 ring-[#101C2B] ring-offset-1'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ background: WEBSITE_METAL_PRESETS[key]?.swatch }}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#101C2B] shadow-[0_4px_14px_rgba(16,28,43,0.08)] transition hover:scale-105 active:scale-95"
            >
              <Heart
                className={`h-4 w-4 ${wished ? 'fill-[#C49A4A] text-[#C49A4A]' : 'text-[#101C2B]'}`}
              />
            </button>
          </div>

          {/* 3D Coin Showcase + Signature 360° Elliptical Floor Ring */}
          <div className="relative mx-auto mt-1 flex h-[248px] w-full max-w-[340px] items-center justify-center @2xl:h-[290px]">
            {viewMode === 'gallery' ? (
              <div className="relative flex h-full w-full items-center justify-center">
                <img
                  src={product.gallery[galleryIdx] || product.image}
                  alt={product.name}
                  className="max-h-[218px] w-auto rounded-[18px] object-contain drop-shadow-[0_16px_24px_rgba(16,28,43,0.18)]"
                />
                {product.gallery.length > 1 && (
                  <div className="absolute bottom-2 flex gap-1.5 rounded-full bg-[#101C2B]/80 px-2.5 py-1 backdrop-blur-sm">
                    {product.gallery.map((img, i) => (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setGalleryIdx(i)}
                        className={`h-2 w-2 rounded-full transition ${
                          i === galleryIdx ? 'w-5 bg-[#C49A4A]' : 'bg-white/45'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div
                  className="pointer-events-none absolute bottom-6 left-1/2 h-[54px] w-[268px] -translate-x-1/2 rounded-[50%] border border-white/90 shadow-[0_1px_12px_rgba(255,255,255,0.5)]"
                  aria-hidden="true"
                />

                <div className="relative z-10 h-[234px] w-full @2xl:h-[276px]">
                  <RealisticProductCoin3D
                    key={product.id}
                    frontImage={modelConfig.frontImage}
                    backImage={modelConfig.backImage}
                    outline={modelConfig.outline}
                    thickness={modelConfig.thickness}
                    scale={modelConfig.scale}
                    bevelThickness={modelConfig.bevelThickness}
                    bevelSize={modelConfig.bevelSize}
                    presetId={finishPreset}
                    edgeStyle={modelConfig.edgeStyle}
                    viewMode={viewMode}
                    zoom={zoom}
                    autoRotate={viewMode === '3d' && autoRotate}
                    fallbackImage={product.image}
                    alt={product.name}
                  />
                </div>

                <button
                  type="button"
                  onClick={cycle360View}
                  aria-label="Toggle 360° rotation"
                  className="absolute bottom-1.5 left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-white text-[#101C2B] shadow-[0_6px_18px_rgba(16,28,43,0.16)] ring-1 ring-black/5 transition hover:scale-105 active:scale-95"
                >
                  <MoveHorizontal className="h-4 w-4" />
                </button>
              </>
            )}

            {/* Zoom & Fullscreen 3D Controls */}
            <div className="absolute right-0 bottom-1.5 z-20 flex items-center gap-1 rounded-full bg-white/90 p-1 shadow-xs backdrop-blur-sm">
              {viewMode !== 'gallery' && (
                <>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
                    aria-label="Zoom out"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#101C2B] hover:bg-[#EBE8E1]"
                  >
                    <ZoomOut className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))))}
                    aria-label="Zoom in"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#101C2B] hover:bg-[#EBE8E1]"
                  >
                    <ZoomIn className="h-3 w-3" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => navigate(`/viewer/${product.slug}`)}
                aria-label="Open Fullscreen 3D Viewer"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#101C2B] text-[#E8C97E]"
              >
                <Maximize2 className="h-3 w-3" />
              </button>
            </div>

            {viewMode === 'edge' && (
              <span className="pointer-events-none absolute top-1 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#101C2B]/88 px-3 py-1 text-[10px] font-semibold text-white">
                {product.thickness} • {product.edgeStyle}
              </span>
            )}

            {viewMode === 'back' && !hasReverseArtwork && (
              <span className="pointer-events-none absolute top-1 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#101C2B]/90 px-3 py-1 text-[10px] font-semibold text-[#E8C97E]">
                Reverse art unavailable • Metallic blank
              </span>
            )}
          </div>
        </section>

        {/* LAYER 3: OVERLAPPING DARK NAVY PRODUCT PANEL (Slides upward over coin on scroll) */}
        <section className="pb-nav-safe relative z-20 -mt-3 rounded-t-[30px] border-t border-white/10 bg-[#101C2B] px-5 pt-5 text-white shadow-[0_-18px_42px_rgba(6,12,20,0.48)]">
          {/* Subtle drag indicator bar */}
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" aria-hidden="true" />

          {/* 5 Navy View Selector Thumbnail Cards (3D Spin, Front, Back, Edge, Photos) */}
          <div className="grid grid-cols-5 gap-2">
            {viewCards.map((card) => {
              const active = viewMode === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setViewMode(card.id);
                    if (card.id === '3d') setAutoRotate(true);
                  }}
                  className="flex flex-col items-center gap-1.5 text-center"
                >
                  <div
                    className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#192838] transition ${
                      active
                        ? 'bg-[#202F40] ring-2 ring-[#C49A4A] shadow-[0_4px_16px_rgba(196,154,74,0.28)]'
                        : 'ring-1 ring-white/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {card.swatch ? (
                      <div
                        className="h-full w-full"
                        style={{
                          background: `repeating-linear-gradient(90deg, rgba(255,255,255,0.25) 0 2px, transparent 2px 5px), ${card.swatch}`,
                        }}
                      />
                    ) : card.isBlankBack ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#202F40] text-[8.5px] font-bold tracking-wider text-[#C49A4A] uppercase">
                        Blank
                      </div>
                    ) : (
                      <img
                        src={card.thumb}
                        alt={card.label}
                        className="h-full w-full object-cover"
                      />
                    )}
                    {card.badge && (
                      <span className="absolute right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#101C2B]/90 ring-1 ring-white/15">
                        {card.badge}
                      </span>
                    )}
                    {active && (
                      <span
                        className="absolute top-1 left-1 h-1.5 w-1.5 rounded-full bg-[#C49A4A] shadow-[0_0_6px_#C49A4A]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-semibold transition ${
                      active ? 'font-bold text-[#E8C97E]' : 'text-[#AAB4C0]'
                    }`}
                  >
                    {card.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Product Title */}
          <h1 className="mt-4 font-display text-[20px] font-extrabold leading-tight tracking-tight text-white">
            {product.name}
          </h1>

          {/* Rating Row */}
          <div className="mt-1.5 flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < Math.round(product.rating || 5)
                      ? 'fill-[#C49A4A] text-[#C49A4A]'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>
            <span className="text-[12px] font-bold text-white">
              {product.rating ? product.rating.toFixed(1) : 'New'}
            </span>
            <span className="text-[11.5px] text-[#AAB4C0]">
              {product.rating ? `(${product.reviewCount} Reviews)` : '• Limited Edition'}
            </span>
          </div>

          {/* Price, Diameter & Stock Badge (reflects applied coupon live) */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display text-[24px] font-extrabold tracking-tight text-white">
                {formatCurrency(discountedUnitPrice)}
              </span>
              {discountRate > 0 && (
                <span className="font-display text-[13px] font-semibold text-[#AAB4C0] line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
              <span className="text-[11.5px] font-medium text-[#AAB4C0]">
                {selectedSize}
              </span>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-[#202F40] px-3 py-1 text-[10.5px] font-bold text-white">
              <span
                className={`h-2 w-2 rounded-full ${
                  product.inStock ? 'bg-emerald-400 shadow-[0_0_8px_#34D399]' : 'bg-rose-400'
                }`}
              />
              {product.inStock ? 'In Stock • 24h' : 'Sold Out'}
            </span>
          </div>

          {/* Available Coupons (2 square-ish cards side-by-side in one row) */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#AAB4C0] uppercase">
                <Tag className="h-3.5 w-3.5 text-[#C49A4A]" />
                Available Coupons
              </div>
              {activeCouponObj && (
                <span className="text-[10.5px] font-bold text-[#E8C97E]">
                  Saving {activeCouponObj.badge}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {STATIC_COUPONS.map((c) => {
                const isApplied = couponCode?.toUpperCase() === c.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleApplyCoupon(c.code)}
                    className={`flex min-h-[122px] flex-col justify-between rounded-[18px] border border-dashed bg-white p-3 text-left shadow-sm transition active:scale-[0.98] ${
                      isApplied
                        ? 'border-[#C49A4A] ring-2 ring-[#C49A4A]/55'
                        : 'border-[#C49A4A]/65 hover:border-[#C49A4A]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="rounded-full bg-[#101C2B] px-2 py-0.5 text-[9.5px] font-extrabold text-[#E8C97E]">
                        {c.badge}
                      </span>
                      <Tag className="h-3.5 w-3.5 text-[#C49A4A]" />
                    </div>

                    <div className="my-1.5">
                      <div className="font-mono text-[13px] font-extrabold tracking-wide text-[#101C2B]">
                        {c.code}
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] text-[#5A626E]">{c.subtitle}</p>
                    </div>

                    <div
                      className={`inline-flex w-full items-center justify-center gap-1 rounded-full py-1.5 text-[10.5px] font-bold transition ${
                        isApplied
                          ? 'bg-[#C49A4A] text-[#101C2B]'
                          : 'bg-[#101C2B] text-white'
                      }`}
                    >
                      {isApplied && <Check className="h-3 w-3 stroke-[2.5]" />}
                      {isApplied ? 'Applied' : 'Apply'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Select Available Coin Size (after coupons) */}
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wider text-[#AAB4C0] uppercase">
                Select Size
              </span>
              <span className="text-[11px] font-semibold text-[#C49A4A]">
                {selectedSize} Diameter
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {COIN_SIZES.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-[12px] py-2 font-display text-[12px] font-bold transition ${
                      active
                        ? 'bg-[#C49A4A] text-[#101C2B] shadow-[0_4px_12px_rgba(196,154,74,0.3)]'
                        : 'border border-white/10 bg-[#192838] text-white/85 hover:bg-[#202F40]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navy Quantity Selector */}
          <div className="mt-4 flex items-center justify-between rounded-full border border-white/10 bg-[#192838] px-4 py-2">
            <span className="text-[13px] font-semibold text-white">Quantity</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#202F40] text-[#E8C97E] transition hover:border-[#C49A4A]/60"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[22px] text-center font-display text-[13.5px] font-extrabold text-white">
                {formattedQty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#202F40] text-[#E8C97E] transition hover:border-[#C49A4A]/60"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Edition & Packaging Pills */}
          <div className="mt-5">
            <span className="text-[11px] font-bold tracking-wider text-[#AAB4C0] uppercase">
              Edition &amp; Finish ({WEBSITE_METAL_PRESETS[finishPreset]?.label})
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition ${
                    selectedVariant === variant
                      ? 'bg-[#C49A4A] text-[#101C2B] font-bold'
                      : 'border border-white/10 bg-[#192838] text-white/85 hover:bg-[#202F40]'
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>

          {/* Product Details Key-Value Card (White Card) */}
          <div className="mt-5 rounded-[20px] bg-white p-4 text-[#101C2B] shadow-sm ring-1 ring-black/5">
            <h2 className="font-display text-[13.5px] font-extrabold text-[#101C2B]">
              Product Details
            </h2>
            <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3.5">
              <div>
                <div className="text-[11px] font-medium text-[#5A626E]">Material</div>
                <div className="mt-0.5 font-display text-[12.5px] font-bold text-[#101C2B]">
                  Die-Struck Solid Brass
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#5A626E]">Primary Finish</div>
                <div className="mt-0.5 font-display text-[12.5px] font-bold text-[#101C2B]">
                  {WEBSITE_METAL_PRESETS[finishPreset]?.label || product.finish}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#5A626E]">Edge Style</div>
                <div className="mt-0.5 font-display text-[12.5px] font-bold text-[#101C2B]">
                  {product.edgeStyle}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#5A626E]">Thickness</div>
                <div className="mt-0.5 font-display text-[12.5px] font-bold text-[#101C2B]">
                  {product.thickness}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#5A626E]">Weight</div>
                <div className="mt-0.5 font-display text-[12.5px] font-bold text-[#101C2B]">
                  {product.weight}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#5A626E]">Category</div>
                <div className="mt-0.5 font-display text-[12.5px] font-bold text-[#101C2B]">
                  {product.categoryLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Craftsmanship Guarantee */}
          <div className="mt-4 flex items-center gap-2 rounded-[14px] border border-white/10 bg-[#192838] px-3.5 py-2.5 text-[11px] text-[#AAB4C0]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#C49A4A]" />
            Protected by Frontline Coins USA Lifetime Craftsmanship Guarantee.
          </div>

          {/* Verified Reviews */}
          {product.reviews && product.reviews.length > 0 && (
            <div className="mt-5">
              <h2 className="font-display text-[14px] font-bold text-white">
                Verified Reviews ({product.reviews.length})
              </h2>
              <div className="mt-2.5 space-y-2.5">
                {product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-[16px] bg-white p-3.5 text-[#101C2B] shadow-sm ring-1 ring-black/5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[12.5px] font-bold text-[#101C2B]">
                        {rev.author}
                      </span>
                      <span className="text-[10.5px] text-[#5A626E]">{rev.date}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-[#C49A4A] text-[#C49A4A]" />
                      ))}
                      <span className="ml-1 text-[10.5px] font-semibold text-[#9B7732]">
                        {rev.role}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-[#252B33]/80">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* LAYER 4: FIXED NAVY BOTTOM PURCHASE BAR */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex items-center gap-2.5 border-t border-white/10 bg-[#101C2B]/96 px-5 pt-3 pb-6 shadow-[0_-12px_28px_rgba(4,9,16,0.55)] backdrop-blur-xl">
        <button
          ref={addBtnRef}
          type="button"
          disabled={!product.inStock}
          onClick={handleAddToCart}
          className="flex h-[50px] flex-1 items-center justify-center gap-2 rounded-full border border-white/12 bg-[#202F40] text-[13px] font-bold text-white transition hover:border-[#C49A4A]/50 hover:bg-[#27384D] active:scale-[0.98] disabled:opacity-45"
        >
          <ShoppingBag className="h-4 w-4 text-[#C49A4A]" />
          Add to Cart
        </button>

        <button
          type="button"
          disabled={!product.inStock}
          onClick={handleBuyNow}
          className="flex h-[50px] flex-1 items-center justify-center rounded-full bg-gradient-to-r from-[#E6C57A] via-[#C49A4A] to-[#B08332] font-display text-[13px] font-extrabold text-[#101C2B] shadow-[0_10px_24px_rgba(196,154,74,0.35)] transition hover:brightness-105 active:scale-[0.98] disabled:opacity-45"
        >
          {product.inStock ? `Buy Now • ${formatCurrency(totalForQty)}` : 'Sold Out'}
        </button>
      </div>
    </div>
  );
}
