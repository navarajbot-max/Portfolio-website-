import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import type { StatItem } from '../data/siteContent';

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

interface ParsedStat {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
}

function parseStatValue(raw: string): ParsedStat | null {
  const trimmed = String(raw || '').trim();
  const match = trimmed.match(/^([^\d.-]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const num = Number(match[2]);
  if (!Number.isFinite(num)) return null;
  const decimalPart = match[2].split('.')[1] ?? '';
  return {
    prefix: match[1] ?? '',
    target: num,
    decimals: Math.min(decimalPart.length, 2),
    suffix: match[3] ?? '',
  };
}

function AnimatedCounter({ stat, active }: { stat: StatItem; active: boolean }) {
  const prefersReduced = useReducedMotion();
  const parsed = parseStatValue(stat.value);
  const [displayValue, setDisplayValue] = useState<string>(
    parsed ? `${parsed.prefix}${(0).toFixed(parsed.decimals)}${parsed.suffix}` : stat.value,
  );

  useEffect(() => {
    if (!parsed || prefersReduced) {
      setDisplayValue(stat.value);
      return;
    }
    if (!active) return;

    const durationMs = 1200;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const t = Math.min(1, Number.isFinite(elapsed / durationMs) ? elapsed / durationMs : 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = parsed.target * eased;
      const safeCurrent = Number.isFinite(current) ? current : parsed.target;
      setDisplayValue(`${parsed.prefix}${safeCurrent.toFixed(parsed.decimals)}${parsed.suffix}`);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplayValue(stat.value);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, parsed, prefersReduced, stat.value]);

  return (
    <span className="font-mono text-4xl font-bold tracking-tight text-[#003893] tabular-nums sm:text-[2.75rem]">
      {displayValue}
    </span>
  );
}

/**
 * 2x2 Key Outcomes / Stats Grid with alternating Crimson Red and Deep Blue
 * thin top accent borders and scroll-triggered once-only count-up numbers.
 */
export default function AnimatedStatsSection() {
  const { stats } = useSiteData();
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.25 });

  return (
    <section
      id="stats"
      ref={sectionRef}
      aria-labelledby="stats-heading"
      className="relative z-10 overflow-x-clip border-t border-[#003893]/10 bg-[#F8FAFC]/60 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        <div className="relative mb-10 flex flex-col gap-3 sm:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <span
            data-ribbon-anchor="stats"
            data-scroll-anchor="stats"
            aria-hidden="true"
            className="pointer-events-none absolute top-3 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:top-1/2 lg:-left-10 lg:-translate-y-1/2"
          />

          <div>
            <p className="font-mono text-xs font-semibold tracking-wide text-[#DC143C]">
              Key Outcomes
            </p>
            <h2
              id="stats-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-[#003893] sm:text-3xl"
            >
              Measured reliability in production.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#475569]">
            Focused on dependable uptime, snappy edge latency, and enduring client trust.
          </p>
        </div>

        {/* 2x2 Responsive Grid with Alternating Crimson Red & Deep Blue Top Accents */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
          {stats.slice(0, 4).map((stat, idx) => {
            const isCrimson = idx % 2 === 0;
            return (
              <motion.div
                key={`${stat.label}-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.44, delay: idx * 0.06, ease: EASE_SMOOTH }}
                className="relative overflow-hidden rounded-xl border border-[#003893]/14 bg-white p-7 shadow-[0_10px_28px_-20px_rgba(0,56,147,0.22)] transition-colors hover:border-[#003893]/32 sm:p-8"
              >
                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[3px] ${
                    isCrimson ? 'bg-[#DC143C]' : 'bg-[#003893]'
                  }`}
                />

                <AnimatedCounter stat={stat} active={isInView} />

                <p className="mt-3 text-base font-bold text-[#0F172A]">
                  {stat.label}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                  {stat.detail}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
