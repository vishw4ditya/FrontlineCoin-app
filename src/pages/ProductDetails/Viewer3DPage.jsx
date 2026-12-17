import React, { useMemo, useState } from 'react';
import { ArrowLeft, Pause, Play, RotateCcw, Sun } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import RealisticProductCoin3D from '../../components/3d/RealisticProductCoin3D';
import { WEBSITE_METAL_PRESETS } from '../../components/3d/extrudedCoinBuilder';
import productAssets from '../../data/productAssets.json';
import { PRODUCTS } from '../../data/catalog';

function resolveEdgeKey(label = '') {
  const s = label.toLowerCase();
  if (s.includes('rope')) return 'rope';
  if (s.includes('diamond') || s.includes('cross')) return 'diamond';
  if (s.includes('smooth') || s.includes('mirror')) return 'smooth';
  return 'reeded';
}

export default function Viewer3DPage() {
  const { slug } = useParams();
  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];
  return <Viewer3DInner key={product.id} product={product} />;
}

function Viewer3DInner({ product }) {
  const navigate = useNavigate();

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

  const [viewMode, setViewMode] = useState('3d');
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoom, setZoom] = useState(1.05);
  const [finishPreset, setFinishPreset] = useState(modelConfig.defaultPreset);
  const [lightPreset, setLightPreset] = useState('studio');

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#08101A] via-[#101C2B] to-[#0A131E] text-white">
      <header className="relative z-20 flex h-[56px] shrink-0 items-center justify-between px-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="text-center">
          <div className="font-display text-[13px] font-bold">3D Inspection Chamber</div>
          <div className="text-[10.5px] text-[#C49A4A]">{product.name}</div>
        </div>
        <button
          type="button"
          onClick={() => {
            setViewMode('3d');
            setZoom(1.05);
            setAutoRotate(true);
          }}
          aria-label="Reset view"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </header>

      {/* Full 3D Viewport */}
      <div className="relative min-h-0 flex-1">
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C49A4A]/15 blur-[90px]" />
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
          autoRotate={autoRotate}
          lightPreset={lightPreset}
          fallbackImage={product.image}
          alt={product.name}
        />
      </div>

      {/* Studio Controls Panel */}
      <div className="relative z-20 rounded-t-[26px] border-t border-white/12 bg-[#121E2E]/95 px-4 pt-4 pb-7 backdrop-blur-xl">
        {/* Side & Spin Row */}
        <div className="flex items-center gap-1.5">
          {[
            { id: '3d', label: '3D Spin' },
            { id: 'front', label: 'Front' },
            { id: 'back', label: 'Back' },
            { id: 'edge', label: 'Edge' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`flex-1 rounded-full py-2 text-[11px] font-bold transition ${
                viewMode === tab.id
                  ? 'bg-[#C49A4A] text-[#101C2B]'
                  : 'bg-white/8 text-white/75 hover:bg-white/14'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setViewMode('3d');
              setAutoRotate((r) => !r);
            }}
            aria-label="Toggle auto rotate"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#E8C97E]"
          >
            {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        </div>

        {/* Zoom Slider */}
        <div className="mt-3.5 flex items-center gap-3">
          <span className="text-[11px] font-semibold text-white/65">Zoom</span>
          <input
            type="range"
            min={0.75}
            max={1.75}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="flex-1 accent-[#C49A4A]"
          />
          <span className="w-10 text-right text-[11px] font-bold text-[#E8C97E]">
            {zoom.toFixed(1)}x
          </span>
        </div>

        {/* Lighting & Finish Switchers */}
        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Sun className="h-3.5 w-3.5 text-[#C49A4A]" />
            {['studio', 'gold', 'tactical'].map((lp) => (
              <button
                key={lp}
                type="button"
                onClick={() => setLightPreset(lp)}
                className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold capitalize ${
                  lightPreset === lp ? 'bg-white text-[#101C2B]' : 'bg-white/8 text-white/65'
                }`}
              >
                {lp}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {['antique-silver', 'antique-gold', 'black-nickel'].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFinishPreset(key)}
                className={`h-6 w-6 rounded-full p-0.5 ${
                  finishPreset === key ? 'ring-2 ring-[#C49A4A]' : 'opacity-65'
                }`}
              >
                <span
                  className="block h-full w-full rounded-full"
                  style={{ background: WEBSITE_METAL_PRESETS[key].swatch }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
