import { motion } from 'framer-motion';

interface WaveDividerProps {
  /** Background color of the section directly above the wave */
  fromColor: string;
  /** Fill color of the section directly below the wave */
  toColor: string;
  /** Include the subtle #DC143C crimson accent curve stroke */
  accent?: boolean;
  /** Flip curve horizontally for organic alternation */
  flip?: boolean;
  /** Wave height variant */
  heightClass?: string;
}

export default function WaveDivider({
  fromColor,
  toColor,
  accent = false,
  flip = false,
  heightClass = 'h-12 sm:h-16 md:h-20 lg:h-24',
}: WaveDividerProps) {
  const wavePath =
    'M0,56 C240,118 480,8 720,58 C960,108 1200,18 1440,62 L1440,120 L0,120 Z';
  const strokePath =
    'M0,56 C240,118 480,8 720,58 C960,108 1200,18 1440,62';

  return (
    <div
      aria-hidden="true"
      className="relative -my-px w-full overflow-hidden leading-none select-none"
      style={{ backgroundColor: fromColor }}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className={`block w-full ${heightClass} ${flip ? '-scale-x-100' : ''}`}
      >
        <path d={wavePath} fill={toColor} />
        {accent && (
          <motion.path
            d={strokePath}
            fill="none"
            stroke="#DC143C"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0, opacity: 0.4 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>
    </div>
  );
}
