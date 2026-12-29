import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useRef } from 'react';

/**
 * Full-document continuous ribbon spine driven strictly by scroll progress.
 * Replaces heavy stacked glass cards with an uninterrupted Nepal Flag inspired
 * curve (Deep Navy secondary ribbon + Pure White illuminated primary signal)
 * that scales seamlessly from 390px mobile to 1440px desktop.
 */
export default function RibbonSpine() {
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.4,
    restDelta: 0.001,
  });

  const primaryDraw = useTransform(smoothProgress, [0, 1], [0.04, 1]);
  const secondaryDraw = useTransform(smoothProgress, [0, 1], [0.08, 1]);
  const highlightOpacity = useTransform(smoothProgress, [0, 0.12, 0.9, 1], [0.65, 1, 1, 0.85]);

  // Subtle depth counter-glide along X/Y using compositor-only transforms
  const navyShiftY = useTransform(smoothProgress, [0, 1], [-18, 28]);

  const desktopPrimaryPath =
    'M 1040 40 C 1280 280, 1260 560, 720 760 C 200 960, 220 1320, 720 1560 C 1220 1800, 1240 2180, 720 2420 C 220 2660, 200 3040, 720 3300 C 1180 3540, 1180 3840, 720 4120';
  const desktopSecondaryPath =
    'M 980 20 C 1340 290, 1180 620, 700 810 C 140 1020, 290 1380, 750 1600 C 1290 1840, 1170 2230, 690 2470 C 160 2720, 270 3090, 750 3350 C 1240 3600, 1120 3900, 720 4160';

  const mobilePrimaryPath =
    'M 22 40 C 58 320, 8 680, 26 1060 C 48 1480, 6 1860, 24 2280 C 46 2700, 10 3100, 26 3520 C 40 3840, 20 4020, 22 4160';
  const mobileSecondaryPath =
    'M 14 20 C 44 360, 4 720, 34 1120 C 58 1520, 12 1920, 32 2340 C 54 2740, 16 3160, 34 3580 C 48 3880, 26 4040, 18 4180';

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Desktop Continuous Sinuous Ribbon Spine */}
      <svg
        viewBox="0 0 1440 4200"
        fill="none"
        preserveAspectRatio="none"
        className="hidden h-full w-full md:block"
      >
        <defs>
          <linearGradient id="ribbonNavyBand" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#061B49" stopOpacity="0.18" />
            <stop offset="28%" stopColor="#061B49" stopOpacity="0.52" />
            <stop offset="68%" stopColor="#0C2C70" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#061B49" stopOpacity="0.62" />
          </linearGradient>
          <linearGradient id="ribbonWhiteSignal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="80%" stopColor="#DCE8FF" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Broad Subtle Deep Navy Base Track */}
        <path
          d={desktopSecondaryPath}
          stroke="rgba(6, 27, 73, 0.28)"
          strokeWidth="36"
          strokeLinecap="round"
        />

        {/* Secondary Deep Navy Flowing Ribbon */}
        <motion.path
          d={desktopSecondaryPath}
          stroke="url(#ribbonNavyBand)"
          strokeWidth="12"
          strokeLinecap="round"
          style={{ pathLength: secondaryDraw, y: navyShiftY }}
        />

        {/* Primary Pure White Scroll-Illuminated Guide Track */}
        <path
          d={desktopPrimaryPath}
          stroke="rgba(255, 255, 255, 0.14)"
          strokeWidth="2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Primary Pure White Scroll-Driven Signal Ribbon */}
        <motion.path
          d={desktopPrimaryPath}
          stroke="url(#ribbonWhiteSignal)"
          strokeWidth="2.6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ pathLength: primaryDraw, opacity: highlightOpacity }}
        />
      </svg>

      {/* Mobile Seamless Side-Gutter Ribbon (never obscures copy at 390px) */}
      <svg
        viewBox="0 0 80 4200"
        fill="none"
        preserveAspectRatio="none"
        className="block h-full w-20 md:hidden"
      >
        <path
          d={mobileSecondaryPath}
          stroke="rgba(6, 27, 73, 0.34)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <motion.path
          d={mobileSecondaryPath}
          stroke="rgba(6, 27, 73, 0.65)"
          strokeWidth="4"
          strokeLinecap="round"
          style={{ pathLength: secondaryDraw }}
        />
        <path
          d={mobilePrimaryPath}
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <motion.path
          d={mobilePrimaryPath}
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ pathLength: primaryDraw, opacity: highlightOpacity }}
        />
      </svg>
    </div>
  );
}
