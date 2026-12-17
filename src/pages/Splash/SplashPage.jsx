import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { BRAND_INFO } from '../../data/catalog';

export default function SplashPage() {
  const navigate = useNavigate();
  const { hasSeenOnboarding } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(hasSeenOnboarding ? '/' : '/onboarding', { replace: true });
    }, 2000);
    return () => clearTimeout(timer);
  }, [hasSeenOnboarding, navigate]);

  return (
    <div
      onClick={() => navigate(hasSeenOnboarding ? '/' : '/onboarding', { replace: true })}
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden bg-[#101C2B] px-6 py-12 text-white select-none"
    >
      {/* Subtle rotating coin watermark in background */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 28, ease: 'linear' }}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C49A4A]/12 opacity-40"
      >
        <img
          src="/images/coin-armed-forces.jpg"
          alt=""
          className="h-full w-full rounded-full object-cover opacity-15 blur-[1px]"
        />
      </motion.div>

      {/* Gold ambient glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C49A4A]/20 blur-[90px]" />

      <div className="relative z-10 flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#E6C57B] uppercase backdrop-blur-md">
        <ShieldCheck className="h-3 w-3" />
        Verified U.S. Federal Vendor
      </div>

      {/* Center metallic shield emblem + shimmer */}
      <motion.div
        initial={{ scale: 0.84, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-[28px] border border-[#C49A4A]/45 bg-[#152437] p-4 shadow-[0_24px_50px_rgba(0,0,0,0.6),0_0_40px_rgba(196,154,74,0.22)]">
          <img
            src={BRAND_INFO.officialShieldLogo}
            alt="Frontline Coins USA"
            className="h-full w-full object-contain"
          />
          <div className="animate-shimmer pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        </div>

        <h1 className="mt-6 font-display text-[24px] font-extrabold tracking-[0.14em] text-white uppercase">
          FRONTLINE
        </h1>
        <p className="mt-0.5 font-condensed text-[14px] font-semibold tracking-[0.34em] text-gold-metallic uppercase">
          COINS USA
        </p>
        <p className="mt-3 text-[11.5px] font-medium text-white/60">
          Precision Custom Challenge Coins
        </p>
      </motion.div>

      {/* Loading progress indicator */}
      <div className="relative z-10 flex w-full max-w-[180px] flex-col items-center gap-2.5">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 1.8, ease: 'easeInOut' }}
            className="h-full w-full rounded-full bg-gradient-to-r from-[#C49A4A] via-[#F2D998] to-[#C49A4A]"
          />
        </div>
        <span className="text-[10px] font-medium tracking-widest text-white/40 uppercase">
          Initializing 3D Mint
        </span>
      </div>
    </div>
  );
}
