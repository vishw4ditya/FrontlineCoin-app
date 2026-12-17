import React, { useEffect, useRef } from 'react';
import { Toaster } from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { useViewport } from '../../hooks/useViewport';

function StatusBar({ dark = true }) {
  const textClass = dark ? 'text-white' : 'text-[#101C2B]';
  const fillClass = dark ? 'bg-white' : 'bg-[#101C2B]';
  const borderClass = dark ? 'border-white/55' : 'border-[#101C2B]/55';
  const bgClass = dark ? 'bg-transparent' : 'bg-[#EBE8E1]';

  return (
    <div
      className={`relative z-40 flex h-[44px] w-full shrink-0 items-center justify-between px-6 select-none ${bgClass} ${textClass}`}
      aria-hidden="true"
    >
      <span className="w-[46px] text-[13px] font-bold tracking-tight">9:41</span>

      {/* Dynamic Island */}
      <div className="flex h-[26px] w-[108px] items-center justify-between rounded-full bg-black px-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
        <span className="h-2 w-2 rounded-full bg-[#1C2533] ring-1 ring-white/10" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#0E1726] ring-1 ring-[#C49A4A]/35 flex items-center justify-center">
          <span className="h-1 w-1 rounded-full bg-[#2A4A7F]/80" />
        </span>
      </div>

      {/* Signal, Wifi, Battery */}
      <div className="flex w-[58px] items-center justify-end gap-1.5">
        <div className="flex items-end gap-[1.5px]">
          <span className={`h-[4px] w-[2px] rounded-[1px] ${fillClass}`} />
          <span className={`h-[6px] w-[2px] rounded-[1px] ${fillClass}`} />
          <span className={`h-[8px] w-[2px] rounded-[1px] ${fillClass}`} />
          <span className={`h-[10px] w-[2px] rounded-[1px] ${fillClass}`} />
        </div>
        <svg className="h-[11px] w-[13px]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 18.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm-4.24-3.18a6 6 0 018.48 0l1.42-1.42a8 8 0 00-11.32 0l1.42 1.42zm-3.54-3.54a11 11 0 0115.56 0l1.41-1.41a13 13 0 00-18.38 0l1.41 1.41z" />
        </svg>
        <div className="flex items-center gap-[1px]">
          <div className={`flex h-[10.5px] w-[20px] items-center rounded-[3px] border p-[1.5px] ${borderClass}`}>
            <div className={`h-full w-[86%] rounded-[1.5px] ${fillClass}`} />
          </div>
          <div className={`h-[4px] w-[1.5px] rounded-r-full ${fillClass} opacity-60`} />
        </div>
      </div>
    </div>
  );
}

export default function DevicePreview({ children, statusDark = true }) {
  const { isDesktop } = useViewport();
  const { appShellRef } = useApp();
  const frameRef = useRef(null);

  useEffect(() => {
    if (!isDesktop) return;
    const updateScale = () => {
      const targetHeight = frameRef.current?.offsetHeight || 868;
      const available = Math.min(0.92, (window.innerHeight - 32) / targetHeight);
      document.documentElement.style.setProperty('--frame-scale', Math.max(0.55, available).toFixed(4));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [isDesktop]);

  if (!isDesktop) {
    return (
      <div
        ref={appShellRef}
        style={{ height: 'var(--app-h, 100dvh)' }}
        className="@container relative flex w-full max-w-full min-h-0 flex-col overflow-hidden bg-[#101C2B] text-[#101C2B] select-text"
      >
        <Toaster
          position="top-center"
          containerStyle={{ position: 'absolute', top: 14, left: 12, right: 12 }}
          toastOptions={{
            style: {
              background: '#101C2B',
              color: '#F4F2ED',
              border: '1px solid rgba(196,154,74,0.45)',
              fontSize: '12px',
              fontWeight: 600,
              boxShadow: '0 14px 30px rgba(4,9,16,0.45)',
            },
            success: {
              iconTheme: { primary: '#C49A4A', secondary: '#101C2B' },
            },
          }}
        />
        {children}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[#08101A] bg-[radial-gradient(ellipse_at_50%_45%,_#15253A_0%,_#0A131E_55%,_#060C14_100%)] select-none">
      {/* Subtle Antique Gold ambient radial studio glow behind device */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden" aria-hidden="true">
        <div className="h-[640px] w-[640px] rounded-full bg-[#C49A4A]/12 blur-[150px]" />
      </div>

      {/* Physical iPhone 16 Pro Shell */}
      <div
        ref={frameRef}
        style={{ transform: 'scale(var(--frame-scale, 0.88))', transformOrigin: 'center' }}
        className="relative flex-none h-[868px] w-[414px] rounded-[50px] bg-gradient-to-b from-[#2A3340] via-[#121923] to-[#1D2530] p-[12px] shadow-[0_36px_100px_rgba(0,0,0,0.85),0_0_75px_rgba(196,154,74,0.14)] ring-1 ring-white/20"
      >
        {/* Outer metallic bevel highlight */}
        <div className="pointer-events-none absolute inset-[2px] rounded-[48px] ring-1 ring-inset ring-white/10" aria-hidden="true" />

        {/* Hardware Side Buttons */}
        <div className="absolute top-[116px] -left-[3px] h-7 w-[3px] rounded-l-sm bg-[#3A4350]" aria-hidden="true" />
        <div className="absolute top-[164px] -left-[3px] h-12 w-[3px] rounded-l-sm bg-[#3A4350]" aria-hidden="true" />
        <div className="absolute top-[224px] -left-[3px] h-12 w-[3px] rounded-l-sm bg-[#3A4350]" aria-hidden="true" />
        <div className="absolute top-[184px] -right-[3px] h-16 w-[3px] rounded-r-sm bg-[#3A4350]" aria-hidden="true" />

        {/* Inner iPhone Screen */}
        <div
          ref={appShellRef}
          className={`@container relative flex h-[844px] w-[390px] flex-col overflow-hidden rounded-[38px] text-[#101C2B] ring-1 ring-black/80 select-text ${
            statusDark ? 'bg-[#101C2B]' : 'bg-[#EBE8E1]'
          }`}
        >
          <StatusBar dark={statusDark} />
          <Toaster
            position="top-center"
            containerStyle={{ position: 'absolute', top: 52, left: 12, right: 12 }}
            toastOptions={{
              style: {
                background: '#101C2B',
                color: '#F4F2ED',
                border: '1px solid rgba(196,154,74,0.45)',
                fontSize: '12px',
                fontWeight: 600,
                boxShadow: '0 14px 30px rgba(4,9,16,0.45)',
              },
              success: {
                iconTheme: { primary: '#C49A4A', secondary: '#101C2B' },
              },
            }}
          />
          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            {children}
          </div>

          {/* Home Indicator */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-50 flex h-[18px] items-center justify-center">
            <div className="h-[4px] w-[124px] rounded-full bg-[#C49A4A]/45 backdrop-blur-sm" />
          </div>
        </div>
      </div>
    </div>
  );
}
