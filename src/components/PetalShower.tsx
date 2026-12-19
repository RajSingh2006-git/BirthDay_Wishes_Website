import React, { useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface PetalShowerProps {
  burstKey: number;
  variant?: 'drift' | 'celebration';
}

interface PetalSpec {
  id: number;
  startX: number;
  driftX: number;
  size: number;
  duration: number;
  delay: number;
  rotateStart: number;
  rotateEnd: number;
  color: string;
  isConfetti: boolean;
}

const PETAL_COLORS = [
  '#F4DDE2',
  '#EBC5CE',
  '#D9A5B0',
  '#FAF0E6',
  '#C98F9B',
  '#DFC592',
];

export const PetalShower: React.FC<PetalShowerProps> = ({
  burstKey,
  variant = 'drift',
}) => {
  const prefersReduced = useReducedMotion();

  const petals = useMemo<PetalSpec[]>(() => {
    if (burstKey === 0) return [];
    const count = variant === 'celebration' ? 32 : 22;
    return Array.from({ length: count }, (_, i) => {
      const spread = (i / count) * 100;
      const jitter = ((i * 37) % 13) - 6;
      const isConfetti = variant === 'celebration' && i % 4 === 0;
      return {
        id: i,
        startX: Math.max(4, Math.min(96, spread + jitter)),
        driftX: ((i * 53) % 140) - 70,
        size: isConfetti ? 7 + (i % 5) : 13 + (i % 10),
        duration: (variant === 'celebration' ? 3.2 : 4.0) + (i % 5) * 0.45,
        delay: (i % 9) * 0.14,
        rotateStart: (i * 41) % 360,
        rotateEnd: ((i * 41) % 360) + (i % 2 === 0 ? 280 : -240),
        color: PETAL_COLORS[i % PETAL_COLORS.length],
        isConfetti,
      };
    });
  }, [burstKey, variant]);

  if (prefersReduced || burstKey === 0) return null;

  return (
    <div
      key={burstKey}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      <AnimatePresence>
        {petals.map((petal) => (
          <motion.div
            key={`${burstKey}-${petal.id}`}
            initial={{
              opacity: 0,
              y: variant === 'celebration' ? '15vh' : '-8vh',
              x: `${petal.startX}vw`,
              rotate: petal.rotateStart,
              scale: 0.7,
            }}
            animate={{
              opacity: [0, 0.9, 0.85, 0],
              y: '108vh',
              x: `calc(${petal.startX}vw + ${petal.driftX}px)`,
              rotate: petal.rotateEnd,
              scale: 1,
            }}
            transition={{
              duration: petal.duration,
              delay: petal.delay,
              ease: [0.22, 0.61, 0.36, 1],
            }}
            style={{ position: 'absolute', top: 0, left: 0 }}
          >
            {petal.isConfetti ? (
              <span
                className="block rounded-[1px]"
                style={{
                  width: `${petal.size}px`,
                  height: `${petal.size * 0.55}px`,
                  backgroundColor: petal.color,
                }}
              />
            ) : (
              <svg
                width={petal.size}
                height={petal.size * 1.25}
                viewBox="0 0 24 30"
                fill="none"
              >
                <path
                  d="M12 2C6 7 2 14 4 21C5.5 26 9 28 12 28C15 28 18.5 26 20 21C22 14 18 7 12 2Z"
                  fill={petal.color}
                  fillOpacity="0.88"
                />
                <path
                  d="M12 4C11 11 11 18 12 26"
                  stroke="#FFFFFF"
                  strokeOpacity="0.35"
                  strokeWidth="0.7"
                />
              </svg>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
