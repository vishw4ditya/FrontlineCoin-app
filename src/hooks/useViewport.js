import { useEffect, useState } from 'react';

export function useViewport() {
  const getDeviceMode = () => {
    if (typeof window === 'undefined') return 'desktop';
    const w = window.innerWidth;
    if (w >= 1024) return 'desktop';
    if (w >= 768) return 'tablet';
    return 'mobile';
  };

  const [mode, setMode] = useState(getDeviceMode);

  useEffect(() => {
    const onResize = () => setMode(getDeviceMode());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  return {
    mode,
    isDesktop: mode === 'desktop',
    isTablet: mode === 'tablet',
    isMobile: mode === 'mobile',
  };
}
