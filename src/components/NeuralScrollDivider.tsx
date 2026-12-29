import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

interface NeuralScrollDividerProps {
  /** Subtle directional variation between sections */
  flip?: boolean;
}

/**
 * Fluid scroll-driven architectural divider echoing the angular elegance
 * of the Nepal flag in Deep Blue and translucent White glass planes.
 * Strokes draw and planes glide in depth strictly via compositor transforms.
 */
export default function NeuralScrollDivider({ flip = false }: NeuralScrollDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const drawProgress = useTransform(scrollYProgress, [0.08, 0.72], [0, 1]);
  const layerAX = useTransform(scrollYProgress, [0, 1], flip ? [26, -26] : [-26, 26]);
  const layerBX = useTransform(scrollYProgress, [0, 1], flip ? [-18, 18] : [18, -18]);
  const layerOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.35, 0.95, 0.45]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative h-14 w-full overflow-x-clip overflow-y-hidden sm:h-20"
    >
      <motion.svg
        viewBox="0 0 1440 120"
        fill="none"
        preserveAspectRatio="none"
        style={{ opacity: layerOpacity }}
        className="h-full w-full"
      >
        {/* Translucent Deep Blue Fluid Plane */}
        <motion.path
          style={{ x: layerAX }}
          d={
            flip
              ? 'M-40,78 C320,18 680,112 1080,44 C1260,16 1380,46 1480,30 L1480,120 L-40,120 Z'
              : 'M-40,42 C340,104 720,12 1100,76 C1260,102 1380,62 1480,74 L1480,120 L-40,120 Z'
          }
          fill="rgba(6, 27, 73, 0.42)"
        />

        {/* Frosted White Subtle Glass Horizon Plane */}
        <motion.path
          style={{ x: layerBX }}
          d={
            flip
              ? 'M-40,92 C360,40 760,118 1120,60 C1280,36 1390,72 1480,58 L1480,120 L-40,120 Z'
              : 'M-40,66 C320,114 760,34 1120,90 C1280,112 1390,78 1480,88 L1480,120 L-40,120 Z'
          }
          fill="rgba(255, 255, 255, 0.06)"
        />

        {/* Scroll-Drawn Crisp White Architectural Conduit Line */}
        <motion.path
          style={{ pathLength: drawProgress }}
          d={
            flip
              ? 'M0,74 C320,16 680,108 1080,42 C1260,14 1380,44 1440,30'
              : 'M0,40 C340,102 720,10 1100,74 C1260,100 1380,60 1440,72'
          }
          stroke="rgba(255, 255, 255, 0.48)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </motion.svg>
    </div>
  );
}
