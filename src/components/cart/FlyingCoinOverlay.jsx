import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';

const PARTICLE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export default function FlyingCoinOverlay() {
  const { flyingCoins } = useApp();

  return (
    <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {flyingCoins.map((coin) => {
          const midX = (coin.startX + coin.endX) / 2 - 22;
          const midY = Math.min(coin.startY, coin.endY) - 65;

          return (
            <React.Fragment key={coin.id}>
              {/* Burst gold particles at launch */}
              {PARTICLE_ANGLES.map((deg, idx) => {
                const rad = (deg * Math.PI) / 180;
                const dx = Math.cos(rad) * (22 + (idx % 2) * 10);
                const dy = Math.sin(rad) * (22 + (idx % 2) * 10);
                return (
                  <motion.span
                    key={`${coin.id}-p-${deg}`}
                    initial={{
                      x: coin.startX - 3,
                      y: coin.startY - 3,
                      scale: 1,
                      opacity: 1,
                    }}
                    animate={{
                      x: coin.startX + dx,
                      y: coin.startY + dy,
                      scale: 0,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.48, ease: 'easeOut' }}
                    className="absolute h-1.5 w-1.5 rounded-full bg-[#E8C97E] shadow-[0_0_8px_#C49A4A]"
                  />
                );
              })}

              {/* Parabolic 3D rotating coin */}
              <motion.div
                initial={{
                  x: coin.startX - 22,
                  y: coin.startY - 22,
                  scale: 1,
                  rotateY: 0,
                  rotateZ: 0,
                  opacity: 1,
                }}
                animate={{
                  x: [coin.startX - 22, midX, coin.endX - 14],
                  y: [coin.startY - 22, midY, coin.endY - 14],
                  scale: [1, 1.15, 0.32],
                  rotateY: [0, 360, 720],
                  rotateZ: [0, -18, 12],
                  opacity: [1, 1, 0.25],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                className="absolute h-11 w-11 rounded-full border-2 border-[#E5C170] bg-[#101C2B] p-0.5 shadow-[0_10px_25px_rgba(196,154,74,0.65)]"
                style={{ perspective: 400 }}
              >
                <img
                  src={coin.imageSrc}
                  alt=""
                  className="h-full w-full rounded-full object-cover"
                />
              </motion.div>
            </React.Fragment>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
