/**
 * 3-Layer Nepal Tricolor Wave Transition
 * Curved SVG divider using Crimson Red (#DC143C), Royal Blue (#003893), and Pure White (#FFFFFF).
 */
export default function NepalWaveDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`relative -mt-1 w-full overflow-hidden leading-none pointer-events-none select-none ${
        flip ? 'rotate-180' : ''
      }`}
    >
      <svg
        viewBox="0 0 1440 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="block h-[54px] w-full sm:h-[78px] md:h-[104px]"
      >
        {/* Layer 1: Royal Blue (#003893) Crest */}
        <path
          d="M0,48 C240,104 480,6 760,52 C1020,96 1240,18 1440,56 L1440,128 L0,128 Z"
          fill="#003893"
        />

        {/* Layer 2: Crimson Red (#DC143C) Sweep */}
        <path
          d="M0,74 C280,18 540,118 840,68 C1100,26 1280,98 1440,72 L1440,128 L0,128 Z"
          fill="#DC143C"
        />

        {/* Layer 3: Theme Surface Base */}
        <path
          d="M0,96 C260,124 520,56 800,98 C1080,136 1280,68 1440,98 L1440,128 L0,128 Z"
          fill="var(--color-surface)"
        />
      </svg>
    </div>
  );
}
