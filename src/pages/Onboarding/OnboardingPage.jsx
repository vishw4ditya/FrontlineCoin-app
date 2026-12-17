import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Award, ShieldCheck, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CoinViewer3D from '../../components/3d/CoinViewer3D';
import { useApp } from '../../context/AppContext';
import { BRAND_INFO } from '../../data/catalog';

const SLIDES = [
  {
    headline: 'Crafted to Honor.\nDesigned to Last.',
    body: 'Luxury die-struck military, law enforcement, and custom challenge coins forged in solid brass with unmatched metallic detail.',
    coinFront: '/images/coin-armed-forces.jpg',
    coinBack: '/images/coin-us-army.jpg',
    finish: 'antique-gold',
    badgeTop: '4.9 ★ Rated Mint',
    badgeBottom: '2.25" Solid Brass',
  },
  {
    headline: 'Inspect Every\nEngraved Detail.',
    body: 'Rotate coins 360 degrees in studio lighting, flip between obverse and reverse sides, and explore authentic antique finishes.',
    coinFront: '/images/live/product-2254-0.jpg',
    coinBack: '/images/live/product-2254-1.jpg',
    finish: 'dual-tone',
    badgeTop: '360° Interactive 3D',
    badgeBottom: '4.0 mm Heavy Gauge',
  },
  {
    headline: 'Free Design.\nZero Mold Fees.',
    body: 'Build your unit’s bespoke challenge coin in our live 3D studio with unlimited complimentary artwork revisions.',
    coinFront: '/images/coin-firefighter.jpg',
    coinBack: '/images/coin-honor-service.jpg',
    finish: 'antique-gold',
    badgeTop: '$0 Setup & Mold Fee',
    badgeBottom: 'Free Custom Proofs',
  },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { setHasSeenOnboarding } = useApp();

  const slide = SLIDES[step];

  const handleFinish = () => {
    setHasSeenOnboarding(true);
    navigate('/', { replace: true });
  };

  return (
    <div className="no-scrollbar relative flex h-full w-full flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#0E1A2A] via-[#101C2B] to-[#0A121D] text-white">
      {/* Top-right architectural blueprint grid inspired by reference */}
      <div
        className="bg-blueprint-grid pointer-events-none absolute top-0 right-0 h-60 w-60 opacity-75 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)]"
        aria-hidden="true"
      />

      {/* Skip button */}
      <div className="relative z-20 flex items-center justify-between px-5 pt-3">
        <span className="text-[10px] font-bold tracking-[0.2em] text-[#C49A4A] uppercase">
          Est. Maryland • USA
        </span>
        <button
          type="button"
          onClick={handleFinish}
          className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-[11px] font-semibold text-white/75 transition hover:bg-white/12 hover:text-white"
        >
          Skip
        </button>
      </div>

      {/* Center 3D Coin Showcase with orbital ring & floating pills */}
      <div className="relative flex flex-1 items-center justify-center px-4">
        {/* Orbital rings */}
        <div
          className="pointer-events-none absolute h-[290px] w-[290px] rounded-full border border-white/8"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute h-[230px] w-[230px] rounded-full border border-[#C49A4A]/20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute h-44 w-44 rounded-full bg-[#C49A4A]/18 blur-[65px]"
          aria-hidden="true"
        />

        {/* Interactive 3D Coin */}
        <div className="relative z-10 h-[280px] w-full max-w-[300px]">
          <CoinViewer3D
            frontImage={slide.coinFront}
            backImage={slide.coinBack}
            finishPreset={slide.finish}
            scale={1.08}
            autoRotate
            floating
            showShadows={false}
          />
        </div>

        {/* Floating glassmorphic detail badges matching center reference iPhone */}
        <motion.div
          key={`b1-${step}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-none absolute top-7 right-6 z-20 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#162334]/85 px-3 py-1.5 text-[11px] font-semibold text-[#F4F2ED] shadow-lg backdrop-blur-md"
        >
          <Star className="h-3 w-3 fill-[#C49A4A] text-[#C49A4A]" />
          {slide.badgeTop}
        </motion.div>

        <motion.div
          key={`b2-${step}`}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-none absolute bottom-8 left-6 z-20 flex items-center gap-1.5 rounded-full border border-[#C49A4A]/35 bg-[#162334]/85 px-3 py-1.5 text-[11px] font-semibold text-[#E8C97E] shadow-lg backdrop-blur-md"
        >
          <Award className="h-3 w-3" />
          {slide.badgeBottom}
        </motion.div>
      </div>

      {/* Bottom Copy & CTA Block (matching center reference hierarchy) */}
      <div className="relative z-20 px-6 pb-8">
        {/* Brand Badge Pill */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 backdrop-blur-md">
          <img
            src={BRAND_INFO.officialShieldLogo}
            alt=""
            className="h-4 w-4 object-contain"
          />
          <span className="font-display text-[11px] font-bold tracking-wider text-[#F4F2ED]">
            Frontline Coins USA
          </span>
          <ShieldCheck className="h-3.5 w-3.5 text-[#C49A4A]" />
        </div>

        <motion.h1
          key={`h-${step}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="whitespace-pre-line font-display text-[29px] font-extrabold leading-[1.12] tracking-tight text-white"
        >
          {slide.headline}
        </motion.h1>

        <motion.p
          key={`p-${step}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2.5 text-[13px] leading-relaxed text-white/68"
        >
          {slide.body}
        </motion.p>

        {/* Minimal indicators */}
        <div className="mt-5 flex items-center gap-2">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === step ? 'w-7 bg-[#C49A4A]' : 'w-2 bg-white/25'
              }`}
            />
          ))}
        </div>

        {/* Get Started / Next Pill CTA */}
        <div className="mt-5 flex items-center gap-3">
          {step < SLIDES.length - 1 ? (
            <>
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-[#F4F2ED] px-6 font-display text-[14px] font-bold text-[#101C2B] shadow-[0_14px_30px_rgba(0,0,0,0.4)] transition hover:bg-white active:scale-[0.98]"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex h-[52px] items-center justify-center rounded-full border border-[#C49A4A]/45 bg-[#C49A4A]/15 px-5 text-[13px] font-bold text-[#E6C57B] transition hover:bg-[#C49A4A]/25"
              >
                Shop Now
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F4F2ED] via-[#FFFFFF] to-[#EAE2CE] px-6 font-display text-[14px] font-extrabold text-[#101C2B] shadow-[0_14px_30px_rgba(196,154,74,0.3)] transition active:scale-[0.98]"
            >
              Get Started
              <ArrowRight className="h-4 w-4 text-[#9B7732]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
