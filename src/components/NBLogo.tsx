import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';

interface NBLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP: Record<NonNullable<NBLogoProps['size']>, string> = {
  sm: 'h-9 w-9',
  md: 'h-10 w-10',
  lg: 'h-14 w-14',
};

const EASE_DRAW = [0.22, 1, 0.36, 1] as const;

/**
 * Animated monogram SVG logo featuring intertwined geometric letters "N" and "B"
 * woven with crisp over/under strokes in Nepal Royal Blue, Crimson Red, and White.
 */
export default function NBLogo({ size = 'md', className = '' }: NBLogoProps) {
  const prefersReduced = useReducedMotion();
  const gradId = useId();

  const drawTransition = (delay: number, duration = 0.65) =>
    prefersReduced
      ? { duration: 0 }
      : {
          pathLength: { duration, delay, ease: EASE_DRAW },
          opacity: { duration: 0.25, delay, ease: 'easeOut' as const },
        };

  return (
    <motion.span
      aria-hidden="true"
      initial={prefersReduced ? false : { opacity: 0, scale: 0.86, rotate: -6 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      whileHover={prefersReduced ? undefined : { scale: 1.07 }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.48, ease: EASE_DRAW }}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#003893] shadow-[0_6px_18px_-8px_rgba(0,56,147,0.65)] ${SIZE_MAP[size]} ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Subtle inner royal-to-navy depth gradient */}
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0E4BB5" />
            <stop offset="100%" stopColor="#071B3B" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="64" height="64" rx="14" fill={`url(#${gradId})`} />

        {/* Animated Crimson Outer Crest Rim */}
        <motion.rect
          x="2.5"
          y="2.5"
          width="59"
          height="59"
          rx="12"
          stroke="#DC143C"
          strokeWidth="2.6"
          initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition(0, 0.72)}
        />

        {/* Layer 1: N — Left Stem & Diagonal (under-pass at x=28) */}
        <motion.path
          d="M14 46 L14 18 L34 46"
          stroke="#FFFFFF"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition(0.14, 0.68)}
        />

        {/* Layer 2: B — Knockout gap around spine where it weaves over N's diagonal */}
        <motion.path
          d="M28 18 L28 46"
          stroke="#0A2E6E"
          strokeWidth="9.2"
          strokeLinecap="round"
          initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition(0.28, 0.5)}
        />

        {/* Layer 3: B — Crimson Spine + Both Bowls (upper bowl goes under N's right stem) */}
        <motion.path
          d="M28 18 L28 46 M28 18 H40.5 C47.5 18 47.5 32 40.5 32 H28 M28 32 H42 C49.5 32 49.5 46 42 46 H28"
          stroke="#FF2C55"
          strokeWidth="4.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition(0.3, 0.75)}
        />

        {/* Layer 4: Knockout where N's right stem weaves OVER B's upper bowl */}
        <motion.path
          d="M34 14.5 L34 36.5"
          stroke="#0A2E6E"
          strokeWidth="9.2"
          strokeLinecap="round"
          initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition(0.46, 0.35)}
        />

        {/* Layer 5: N — Right Stem (white over-pass through middle bar) */}
        <motion.path
          d="M34 46 L34 18"
          stroke="#FFFFFF"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition(0.48, 0.45)}
        />

        {/* Layer 6: B — Lower bar over-pass segment creating the true woven knot */}
        <motion.path
          d="M30.5 46 H41.5"
          stroke="#FF2C55"
          strokeWidth="4.9"
          strokeLinecap="round"
          initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition(0.64, 0.28)}
        />
      </svg>
    </motion.span>
  );
}
