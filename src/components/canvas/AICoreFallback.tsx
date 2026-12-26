/**
 * Lightweight geometric SVG fallback displayed while AICoreCanvas3D
 * lazy-loads, when WebGL is unavailable, or under prefers-reduced-motion.
 */
export default function AICoreFallback({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full opacity-90" fill="none">
        <ellipse
          cx="60"
          cy="60"
          rx="46"
          ry="20"
          transform="rotate(-24 60 60)"
          stroke="#DC143C"
          strokeWidth="2"
        />
        <ellipse
          cx="60"
          cy="60"
          rx="48"
          ry="18"
          transform="rotate(36 60 60)"
          stroke="#66A3FF"
          strokeWidth="1.6"
        />
        <polygon
          points="60,26 89,43 89,77 60,94 31,77 31,43"
          stroke="#E2E8F0"
          strokeWidth="1.6"
          fill="rgba(11,29,58,0.45)"
        />
        <polygon points="60,46 72,60 60,74 48,60" fill="#DC143C" />
      </svg>
    </div>
  );
}
