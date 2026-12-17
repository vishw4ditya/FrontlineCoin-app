import React, { useMemo, useRef, useState } from 'react';
import { Check, Coins, ShieldCheck, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import CoinViewer3D from '../../components/3d/CoinViewer3D';
import { METAL_PRESETS } from '../../components/3d/CoinTextures';
import { PrimaryButton } from '../../components/common/UIPrimitives';
import TopHeader from '../../components/layout/TopHeader';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/format';

const SHAPES = [
  { id: 'round', label: 'Round', surcharge: 0 },
  { id: 'shield', label: 'Shield', surcharge: 1.4 },
  { id: 'hexagon', label: 'Hexagon', surcharge: 1.1 },
  { id: 'dogtag', label: 'Dog Tag', surcharge: 1.2 },
];

const SIZES = [
  { id: '1.75"', label: '1.75"', base: 6.2 },
  { id: '2.0"', label: '2.00"', base: 7.4 },
  { id: '2.25"', label: '2.25"', base: 8.9 },
  { id: '2.5"', label: '2.50"', base: 10.6 },
  { id: '3.0"', label: '3.00"', base: 13.8 },
];

const FINISHES = [
  { id: 'antique', label: 'Antique Relief' },
  { id: 'polished', label: 'Mirror Polish' },
  { id: 'satin', label: 'Brushed Satin' },
  { id: 'sandblasted', label: 'Sandblasted' },
];

const EDGES = [
  { id: 'reeded', label: 'Reeded Edge', surcharge: 0 },
  { id: 'smooth', label: 'Smooth Bevel', surcharge: 0 },
  { id: 'rope', label: 'Rope-Cut Edge', surcharge: 0.75 },
  { id: 'diamond', label: 'Diamond Cross-Cut', surcharge: 0.9 },
];

const ARTWORKS = [
  { id: 'shield', label: 'Dept. Shield' },
  { id: 'eagle', label: 'Heraldic Eagle' },
  { id: 'maltese', label: 'Maltese Cross' },
  { id: 'flag', label: 'U.S. Flag' },
  { id: 'star', label: 'Honor Star' },
];

const ENAMEL_COLORS = [
  { id: '#101C2B', label: 'Navy' },
  { id: '#0E1116', label: 'Obsidian' },
  { id: '#7F1D1D', label: 'Crimson' },
  { id: '#1E3A8A', label: 'Thin Blue' },
  { id: '#14532D', label: 'Tactical Green' },
];

const QTY_TIERS = [
  { qty: 25, discount: 0 },
  { qty: 50, discount: 0.12 },
  { qty: 100, discount: 0.24 },
  { qty: 250, discount: 0.34 },
  { qty: 500, discount: 0.42 },
];

export default function CustomBuilderPage() {
  const navigate = useNavigate();
  const { addToCart } = useApp();
  const addBtnRef = useRef(null);

  const [stepTab, setStepTab] = useState('metal'); // 'metal' | 'artwork' | 'order'
  const [targetSide, setTargetSide] = useState('free');

  const [shape, setShape] = useState('round');
  const [size, setSize] = useState('2.0"');
  const [finish, setFinish] = useState('antique');
  const [plating, setPlating] = useState('antique-gold');
  const [edgeStyle, setEdgeStyle] = useState('rope');
  const [enamelColor, setEnamelColor] = useState('#101C2B');
  const [frontArt, setFrontArt] = useState('shield');
  const [backArt, setBackArt] = useState('eagle');
  const [topText, setTopText] = useState('METRO TACTICAL UNIT');
  const [bottomText, setBottomText] = useState('HONOR • COURAGE • PRIDE');
  const [uploadedImgEl, setUploadedImgEl] = useState(null);
  const [uploadedName, setUploadedName] = useState('');
  const [qty, setQty] = useState(50);
  const [notes, setNotes] = useState('');

  const customConfig = useMemo(
    () => ({
      plating,
      finish,
      enamelColor,
      topText,
      bottomText,
      artwork: targetSide === 'back' ? backArt : frontArt,
      uploadedImage: uploadedImgEl,
    }),
    [plating, finish, enamelColor, topText, bottomText, frontArt, backArt, targetSide, uploadedImgEl]
  );

  const pricing = useMemo(() => {
    const sizeObj = SIZES.find((s) => s.id === size) || SIZES[1];
    const shapeObj = SHAPES.find((s) => s.id === shape) || SHAPES[0];
    const edgeObj = EDGES.find((e) => e.id === edgeStyle) || EDGES[0];
    const tier = QTY_TIERS.find((t) => t.qty === qty) || QTY_TIERS[1];

    const rawUnit = sizeObj.base + shapeObj.surcharge + edgeObj.surcharge;
    const unitPrice = Number((rawUnit * (1 - tier.discount)).toFixed(2));
    const total = Number((unitPrice * qty).toFixed(2));
    return { unitPrice, total, discountPct: Math.round(tier.discount * 100) };
  }, [size, shape, edgeStyle, qty]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setUploadedImgEl(img);
        setUploadedName(file.name);
        toast.success('Custom artwork applied to 3D coin!');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomToCart = () => {
    const summaryLabel = `${size} ${SHAPES.find((s) => s.id === shape)?.label} • ${
      METAL_PRESETS[plating]?.label
    } • ${EDGES.find((e) => e.id === edgeStyle)?.label}`;

    addToCart(
      {
        id: `custom-${Date.now()}`,
        slug: 'custom',
        name: `Custom Coin (${topText.trim() || 'Bespoke Mint'})`,
        price: pricing.unitPrice,
        image: '/images/col-custom.jpg',
        variants: [summaryLabel],
      },
      {
        qty,
        variant: summaryLabel,
        isCustom: true,
        customUid: `custom-${shape}-${size}-${plating}-${edgeStyle}-${topText}`,
        customSpecs: {
          shape,
          size,
          finish,
          plating,
          edgeStyle,
          frontArt,
          backArt,
          topText,
          bottomText,
          notes,
        },
      },
      addBtnRef.current
    );
  };

  const handleRequestProof = () => {
    toast.success('Official 2-sided proof request queued! Zero mold fee locked.', {
      duration: 3500,
    });
    navigate('/support');
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#101C2B] text-white">
      <TopHeader showBack title="Custom Coin Studio" subtitle="Zero Mold Fees • Live 3D" />

      {/* Pinned Live 3D Coin Stage */}
      <div className="relative h-[220px] shrink-0 overflow-hidden bg-gradient-to-b from-[#0E1826] to-[#132236] px-4">
        <div className="bg-blueprint-grid pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C49A4A]/20 blur-[55px]" />

        <CoinViewer3D
          shape={shape}
          finishPreset={plating}
          edgeStyle={edgeStyle}
          scale={0.98}
          targetSide={targetSide}
          autoRotate={targetSide === 'free'}
          floating={false}
          showShadows={false}
          customConfig={customConfig}
        />

        {/* Quick 3D controls */}
        <div className="absolute top-2.5 left-4 flex items-center gap-1.5">
          {['free', 'front', 'back'].map((side) => (
            <button
              key={side}
              type="button"
              onClick={() => setTargetSide(side)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize backdrop-blur-md transition ${
                targetSide === side
                  ? 'bg-[#C49A4A] text-[#101C2B]'
                  : 'border border-white/15 bg-[#101C2B]/70 text-white/80'
              }`}
            >
              {side === 'free' ? '360°' : side}
            </button>
          ))}
        </div>

        <div className="absolute top-2.5 right-4 rounded-full border border-[#C49A4A]/40 bg-[#101C2B]/80 px-2.5 py-1 text-[10px] font-bold text-[#E8C97E] backdrop-blur-md">
          Est. {formatCurrency(pricing.unitPrice)} / ea
        </div>
      </div>

      {/* Builder Controls Warm White Sheet */}
      <div className="no-scrollbar pb-nav-safe min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-[#F4F2ED] px-4 pt-4 text-[#101C2B]">
        {/* 3 Step Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-full bg-white p-1 shadow-xs ring-1 ring-[#101C2B]/6">
          {[
            { id: 'metal', label: '1. Metal & Shape' },
            { id: 'artwork', label: '2. Art & Text' },
            { id: 'order', label: '3. Qty & Summary' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStepTab(tab.id)}
              className={`rounded-full py-2 text-[11px] font-bold transition ${
                stepTab === tab.id
                  ? 'bg-[#101C2B] text-[#E8C97E] shadow'
                  : 'text-[#252B33]/65 hover:text-[#101C2B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {stepTab === 'metal' && (
          <div className="mt-4 space-y-4">
            {/* Coin Shape */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Coin Shape
              </label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setShape(s.id)}
                    className={`rounded-[14px] py-2.5 text-[11.5px] font-bold transition ${
                      shape === s.id
                        ? 'bg-[#101C2B] text-[#E8C97E] shadow'
                        : 'bg-white text-[#101C2B] ring-1 ring-[#101C2B]/8'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Coin Size */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Diameter Size
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSize(s.id)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition ${
                      size === s.id
                        ? 'bg-[#C49A4A] text-[#101C2B]'
                        : 'bg-white text-[#101C2B] ring-1 ring-[#101C2B]/10'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Plating Color */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                  Plating Color
                </label>
                <span className="text-[11.5px] font-bold text-[#9B7732]">
                  {METAL_PRESETS[plating]?.label}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                {Object.entries(METAL_PRESETS).map(([key, val]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPlating(key)}
                    title={val.label}
                    className={`h-10 w-10 rounded-full p-0.5 transition ${
                      plating === key ? 'ring-2 ring-[#101C2B] scale-110' : 'opacity-80'
                    }`}
                  >
                    <span
                      className="block h-full w-full rounded-full shadow-inner"
                      style={{ background: val.swatch }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Metal Finish */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Surface Finish
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {FINISHES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFinish(f.id)}
                    className={`rounded-[14px] px-3 py-2.5 text-left text-[12px] font-bold transition ${
                      finish === f.id
                        ? 'bg-[#101C2B] text-white'
                        : 'bg-white text-[#101C2B] ring-1 ring-[#101C2B]/8'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Edge Style */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Edge Cut Style
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {EDGES.map((edge) => (
                  <button
                    key={edge.id}
                    type="button"
                    onClick={() => setEdgeStyle(edge.id)}
                    className={`flex items-center justify-between rounded-[14px] px-3 py-2.5 text-[12px] font-bold transition ${
                      edgeStyle === edge.id
                        ? 'bg-[#101C2B] text-[#E8C97E]'
                        : 'bg-white text-[#101C2B] ring-1 ring-[#101C2B]/8'
                    }`}
                  >
                    <span>{edge.label}</span>
                    {edge.surcharge > 0 && (
                      <span className="text-[10px] opacity-75">+${edge.surcharge.toFixed(2)}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <PrimaryButton onClick={() => setStepTab('artwork')} className="w-full">
              Next: Artwork & Custom Text →
            </PrimaryButton>
          </div>
        )}

        {stepTab === 'artwork' && (
          <div className="mt-4 space-y-4">
            {/* Custom Text */}
            <div className="space-y-2.5 rounded-[18px] bg-white p-3.5 ring-1 ring-[#101C2B]/6">
              <div>
                <label className="text-[10.5px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                  Top Rim Engraving
                </label>
                <input
                  type="text"
                  maxLength={26}
                  value={topText}
                  onChange={(e) => setTopText(e.target.value)}
                  placeholder="UNIT OR DEPARTMENT NAME"
                  className="mt-1 h-10 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED] px-3 text-[12.5px] font-bold text-[#101C2B] focus:border-[#C49A4A] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10.5px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                  Bottom Motto Engraving
                </label>
                <input
                  type="text"
                  maxLength={26}
                  value={bottomText}
                  onChange={(e) => setBottomText(e.target.value)}
                  placeholder="HONOR • SERVICE • PRIDE"
                  className="mt-1 h-10 w-full rounded-[12px] border border-[#E5E7EB] bg-[#F4F2ED] px-3 text-[12.5px] font-bold text-[#101C2B] focus:border-[#C49A4A] focus:outline-none"
                />
              </div>
            </div>

            {/* Enamel Color */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Outer Ring Enamel Color
              </label>
              <div className="mt-2 flex items-center gap-2.5">
                {ENAMEL_COLORS.map((ec) => (
                  <button
                    key={ec.id}
                    type="button"
                    onClick={() => setEnamelColor(ec.id)}
                    title={ec.label}
                    className={`h-8 w-8 rounded-full border-2 transition ${
                      enamelColor === ec.id ? 'border-[#C49A4A] scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: ec.id }}
                  />
                ))}
              </div>
            </div>

            {/* Front Artwork Crest */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Front Emblem Artwork
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ARTWORKS.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      setUploadedImgEl(null);
                      setUploadedName('');
                      setFrontArt(art.id);
                      setTargetSide('front');
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition ${
                      frontArt === art.id && !uploadedImgEl
                        ? 'bg-[#101C2B] text-[#E8C97E]'
                        : 'bg-white text-[#101C2B] ring-1 ring-[#101C2B]/10'
                    }`}
                  >
                    {art.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Back Artwork Crest */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Back Side Emblem
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ARTWORKS.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      setBackArt(art.id);
                      setTargetSide('back');
                    }}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      backArt === art.id
                        ? 'bg-[#C49A4A] text-[#101C2B]'
                        : 'bg-white text-[#101C2B] ring-1 ring-[#101C2B]/10'
                    }`}
                  >
                    {art.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Custom Crest / Patch */}
            <label className="flex cursor-pointer items-center justify-between rounded-[18px] border border-dashed border-[#C49A4A] bg-white p-3.5 transition hover:bg-[#FAF7F0]">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#101C2B] text-[#E8C97E]">
                  <Upload className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[12.5px] font-bold text-[#101C2B]">
                    {uploadedName ? `Uploaded: ${uploadedName}` : 'Upload Custom Patch / Logo'}
                  </div>
                  <div className="text-[10.5px] text-[#252B33]/60">
                    PNG, JPG or SVG • Previews live on 3D coin
                  </div>
                </div>
              </div>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            <PrimaryButton onClick={() => setStepTab('order')} className="w-full">
              Next: Quantity & Pricing →
            </PrimaryButton>
          </div>
        )}

        {stepTab === 'order' && (
          <div className="mt-4 space-y-4">
            {/* Quantity Tiers */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Select Batch Quantity (Volume Savings)
              </label>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {QTY_TIERS.map((t) => (
                  <button
                    key={t.qty}
                    type="button"
                    onClick={() => setQty(t.qty)}
                    className={`flex flex-col items-center rounded-[14px] py-2 text-center transition ${
                      qty === t.qty
                        ? 'bg-[#101C2B] text-[#E8C97E] shadow'
                        : 'bg-white text-[#101C2B] ring-1 ring-[#101C2B]/8'
                    }`}
                  >
                    <span className="font-display text-[13px] font-extrabold">{t.qty}</span>
                    <span className="text-[9px] font-semibold opacity-75">
                      {t.discount > 0 ? `-${Math.round(t.discount * 100)}%` : 'Base'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Special Instructions */}
            <div>
              <label className="text-[11px] font-bold tracking-wider text-[#252B33]/65 uppercase">
                Special Minting Instructions
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Sequential edge numbering, ceremony deadline, Pantone matching..."
                className="mt-1.5 w-full rounded-[14px] border border-[#E5E7EB] bg-white p-3 text-[12px] text-[#101C2B] focus:border-[#C49A4A] focus:outline-none"
              />
            </div>

            {/* Clear Customization Summary Card */}
            <div className="rounded-[22px] bg-[#101C2B] p-4 text-white shadow-lg">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="flex items-center gap-1.5 font-display text-[13.5px] font-bold text-[#E8C97E]">
                  <Coins className="h-4 w-4" /> Custom Build Summary
                </span>
                <span className="rounded-full bg-[#16A34A]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#6BD098]">
                  $0 Mold Fee
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-y-2 text-[11.5px]">
                <dt className="text-white/55">Shape & Size</dt>
                <dd className="text-right font-semibold capitalize">
                  {shape} • {size}
                </dd>
                <dt className="text-white/55">Plating & Finish</dt>
                <dd className="text-right font-semibold capitalize">
                  {METAL_PRESETS[plating]?.label} ({finish})
                </dd>
                <dt className="text-white/55">Edge Cut</dt>
                <dd className="text-right font-semibold capitalize">{edgeStyle}</dd>
                <dt className="text-white/55">Quantity</dt>
                <dd className="text-right font-semibold">
                  {qty} Coins {pricing.discountPct > 0 ? `(${pricing.discountPct}% off)` : ''}
                </dd>
                <dt className="text-white/55">Unit Estimate</dt>
                <dd className="text-right font-bold text-[#E8C97E]">
                  {formatCurrency(pricing.unitPrice)} / coin
                </dd>
              </dl>

              <div className="mt-3 flex items-center justify-between border-t border-white/12 pt-3">
                <span className="text-[12px] font-semibold text-white/80">Estimated Total</span>
                <span className="font-display text-[20px] font-extrabold text-white">
                  {formatCurrency(pricing.total)}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] text-white/65">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C49A4A]" />
                Includes unlimited free artwork proof revisions before production.
              </div>
            </div>

            <div className="space-y-2.5">
              <PrimaryButton
                ref={addBtnRef}
                onClick={handleAddCustomToCart}
                className="w-full py-3.5"
              >
                <Check className="h-4 w-4" /> Add {qty} Custom Coins to Cart
              </PrimaryButton>
              <button
                type="button"
                onClick={handleRequestProof}
                className="w-full rounded-full border border-[#101C2B]/15 bg-white py-3 text-[12.5px] font-bold text-[#101C2B] transition hover:bg-white/80"
              >
                Request Free Official 2-Sided Proof First
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
