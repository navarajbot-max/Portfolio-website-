import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  Facebook,
  Instagram,
  Layers,
  Sparkles,
  Youtube,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { PROFILE } from '../data/siteContent';
import { isLocalImageSrc, isSafeUrl } from '../lib/validation';

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

type OrbitItem =
  | {
      kind: 'icon';
      id: string;
      Icon: typeof Code2;
      positionClass: string;
      colorClass: string;
      duration: number;
      delay: number;
      amp: number;
    }
  | {
      kind: 'social';
      id: 'youtube' | 'instagram' | 'facebook';
      label: string;
      Icon: typeof Youtube;
      positionClass: string;
      colorClass: string;
      hoverClass: string;
      duration: number;
      delay: number;
      amp: number;
    };

const HERO_ORBIT_ITEMS: readonly OrbitItem[] = [
  {
    kind: 'icon',
    id: 'code',
    Icon: Code2,
    positionClass: 'left-[13%] top-[23%]',
    colorClass: 'text-[#003893] border-[#003893]/18',
    duration: 3.4,
    delay: 0,
    amp: 7,
  },
  {
    kind: 'social',
    id: 'youtube',
    label: 'YouTube',
    Icon: Youtube,
    positionClass: 'left-[50%] top-[4%]',
    colorClass: 'text-[#DC143C] border-[#DC143C]/28 shadow-[0_10px_24px_-12px_rgba(220,20,60,0.42)]',
    hoverClass:
      'hover:bg-[#DC143C] hover:border-[#DC143C] hover:text-white focus-visible:outline-[#DC143C]',
    duration: 3.9,
    delay: 0.25,
    amp: 6,
  },
  {
    kind: 'icon',
    id: 'sparkles',
    Icon: Sparkles,
    positionClass: 'left-[87%] top-[23%]',
    colorClass: 'text-[#DC143C] border-[#DC143C]/20',
    duration: 4.1,
    delay: 0.4,
    amp: 8,
  },
  {
    kind: 'social',
    id: 'instagram',
    label: 'Instagram',
    Icon: Instagram,
    positionClass: 'left-[94%] top-[64%]',
    colorClass: 'text-[#DC143C] border-[#DC143C]/28 shadow-[0_10px_24px_-12px_rgba(220,20,60,0.42)]',
    hoverClass:
      'hover:bg-[#DC143C] hover:border-[#DC143C] hover:text-white focus-visible:outline-[#DC143C]',
    duration: 3.6,
    delay: 0.5,
    amp: 7,
  },
  {
    kind: 'icon',
    id: 'layers',
    Icon: Layers,
    positionClass: 'left-[64%] top-[94%]',
    colorClass: 'text-[#003893] border-[#003893]/18',
    duration: 4.3,
    delay: 0.2,
    amp: 6,
  },
  {
    kind: 'social',
    id: 'facebook',
    label: 'Facebook',
    Icon: Facebook,
    positionClass: 'left-[23%] top-[87%]',
    colorClass: 'text-[#003893] border-[#003893]/28 shadow-[0_10px_24px_-12px_rgba(0,56,147,0.42)]',
    hoverClass:
      'hover:bg-[#003893] hover:border-[#003893] hover:text-white focus-visible:outline-[#003893]',
    duration: 4.0,
    delay: 0.65,
    amp: 7,
  },
  {
    kind: 'icon',
    id: 'zap',
    Icon: Zap,
    positionClass: 'left-[4%] top-[56%]',
    colorClass: 'text-[#003893] border-[#003893]/18',
    duration: 3.7,
    delay: 0.35,
    amp: 7,
  },
] as const;

function resolveSocialHref(raw: string | undefined, fallback: string): string {
  const candidate = (raw ?? '').trim();
  if (candidate && isSafeUrl(candidate)) return candidate;
  return fallback;
}

export default function Hero() {
  const { profile } = useSiteData();
  const prefersReduced = useReducedMotion();
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [profile.headshotSrc]);

  const hasValidLocalPortrait =
    Boolean(profile.headshotSrc) && isLocalImageSrc(profile.headshotSrc) && !imageError;

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative z-10 overflow-x-clip bg-transparent pt-14 pb-20 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32"
    >
      <div className="mx-auto max-w-[1200px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 Columns: Eyebrow, Deep Blue Headline, Short Bio & CTAs */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_SMOOTH }}
              className="font-mono text-xs font-semibold tracking-wide text-[#DC143C] sm:text-sm"
            >
              AI Software Engineer · Kathmandu, Nepal
            </motion.p>

            <motion.h1
              id="hero-title"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: EASE_SMOOTH }}
              className="mt-4 text-[clamp(2.35rem,5vw,4.15rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#003893]"
            >
              Building intelligent web systems with minimalist precision.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.14, ease: EASE_SMOOTH }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg"
            >
              I&apos;m <span className="font-semibold text-[#0F172A]">{profile.name}</span>, a
              full-stack web and applied AI systems engineer crafting fast, resilient digital
              products that turn complex ideas into calm, dependable experiences.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, delay: 0.22, ease: EASE_SMOOTH }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <motion.a
                href="#contact"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg bg-[#DC143C] px-7 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(220,20,60,0.52)] transition-colors hover:bg-[#B01030]"
              >
                Start a project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.a>

              <a
                href="#projects"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg border border-[#003893] bg-white px-6 text-sm font-semibold text-[#003893] transition-colors hover:bg-[#003893] hover:text-white"
              >
                View projects
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </motion.div>
          </div>

          {/* Right 5 Columns: Clean Uncluttered Avatar + Continuous Pulsing Halo + Floating Tech Badges */}
          <div className="order-1 flex flex-col items-start lg:order-2 lg:col-span-5 lg:items-center">
            <div className="relative mx-auto flex h-[270px] w-[270px] items-center justify-center sm:h-[320px] sm:w-[320px] lg:h-[360px] lg:w-[360px]">
              {/* Subtle Continuous Pulsing Halo Ring Behind Avatar */}
              <motion.div
                aria-hidden="true"
                initial={{ scale: 1, opacity: 0.42 }}
                animate={
                  prefersReduced
                    ? { scale: 1, opacity: 0.3 }
                    : {
                        scale: [0.96, 1.12, 0.96],
                        opacity: [0.45, 0.12, 0.45],
                      }
                }
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : {
                        duration: 3.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                }
                className="pointer-events-none absolute h-[200px] w-[200px] rounded-full border-2 border-[#003893]/25 bg-[#003893]/[0.03] sm:h-[240px] sm:w-[240px] lg:h-[260px] lg:w-[260px]"
              />

              {/* Secondary Gentle Crimson-Blue Outer Pulse */}
              <motion.div
                aria-hidden="true"
                initial={{ scale: 1, opacity: 0.25 }}
                animate={
                  prefersReduced
                    ? { scale: 1, opacity: 0.18 }
                    : {
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.06, 0.3],
                      }
                }
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : {
                        duration: 4.8,
                        delay: 0.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                }
                className="pointer-events-none absolute h-[215px] w-[215px] rounded-full border border-[#DC143C]/22 sm:h-[258px] sm:w-[258px] lg:h-[282px] lg:w-[282px]"
              />

              {/* Soft Concentric Static Rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full border border-[#003893]/10 sm:inset-8"
              />

              {/* Floating Lucide Tech Icons & Interactive Social Links Orbiting the Avatar */}
              {HERO_ORBIT_ITEMS.map((item) => {
                const { id, Icon, positionClass, colorClass, duration, delay, amp } = item;

                if (item.kind === 'social') {
                  const rawUrl =
                    item.id === 'youtube'
                      ? profile.youtubeUrl
                      : item.id === 'instagram'
                        ? profile.instagramUrl
                        : profile.facebookUrl;
                  const href = resolveSocialHref(rawUrl, PROFILE.socials[item.id]);

                  return (
                    <div
                      key={id}
                      className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 ${positionClass}`}
                    >
                      <motion.a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        title={item.label}
                        initial={{ y: 0 }}
                        animate={prefersReduced ? { y: 0 } : { y: [-amp, amp, -amp] }}
                        whileHover={prefersReduced ? undefined : { scale: 1.14, y: -3 }}
                        whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : {
                                y: {
                                  duration,
                                  delay,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                },
                                scale: { type: 'spring', stiffness: 420, damping: 24 },
                              }
                        }
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border bg-white/95 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 will-change-transform sm:h-11 sm:w-11 ${colorClass} ${item.hoverClass}`}
                      >
                        <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
                      </motion.a>
                    </div>
                  );
                }

                return (
                  <div
                    key={id}
                    aria-hidden="true"
                    className={`pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 ${positionClass}`}
                  >
                    <motion.div
                      initial={{ y: 0 }}
                      animate={prefersReduced ? { y: 0 } : { y: [-amp, amp, -amp] }}
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : {
                              duration,
                              delay,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                      }
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border bg-white/95 shadow-[0_8px_20px_-12px_rgba(0,56,147,0.28)] will-change-transform sm:h-10 sm:w-10 ${colorClass}`}
                    >
                      <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
                    </motion.div>
                  </div>
                );
              })}

              {/* Ultra-Clean Circular Avatar (ZERO Reload / Camera / Upload Overlay Buttons) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.52, ease: EASE_SMOOTH }}
                className="relative z-20"
              >
                <span
                  data-ribbon-anchor="origin"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2"
                />

                <div
                  id="hero-avatar"
                  className="h-40 w-40 overflow-hidden rounded-full border-[3px] border-[#003893] bg-[#003893] shadow-[0_22px_50px_-18px_rgba(0,56,147,0.36)] ring-8 ring-white sm:h-48 sm:w-48 lg:h-52 lg:w-52"
                >
                  {hasValidLocalPortrait ? (
                    <img
                      src={profile.headshotSrc}
                      alt={`Portrait of ${profile.name}`}
                      width={416}
                      height={416}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      onError={() => setImageError(true)}
                      className="h-full w-full object-cover object-[50%_25%]"
                    />
                  ) : (
                    <div
                      role="img"
                      aria-label={`${profile.name} monogram`}
                      className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#003893] to-[#002769] font-mono text-4xl font-bold tracking-tight text-white lg:text-5xl"
                    >
                      {profile.initials}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
