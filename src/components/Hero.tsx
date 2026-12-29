import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Camera, RotateCcw } from 'lucide-react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import { processPortraitImageFile } from '../lib/imageUpload';
import { isLocalImageSrc } from '../lib/validation';

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const {
    profile,
    stats,
    isAdmin,
    hasLocalPortrait,
    updateLocalPortrait,
    resetLocalPortrait,
  } = useSiteData();
  const portraitInputRef = useRef<HTMLInputElement>(null);
  const [imageError, setImageError] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [portraitNotice, setPortraitNotice] = useState<string | null>(null);

  useEffect(() => {
    setImageError(false);
  }, [profile.headshotSrc]);

  const handleQuickPortraitUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isAdmin) return;
    setUploadingPortrait(true);
    setPortraitNotice(null);
    try {
      const dataUrl = await processPortraitImageFile(file);
      const saved = updateLocalPortrait(dataUrl);
      if (!saved) {
        setPortraitNotice('Browser storage is full. Please try a smaller image.');
      }
    } catch (err) {
      setPortraitNotice(
        err instanceof Error ? err.message : 'Could not upload the selected image.',
      );
    } finally {
      setUploadingPortrait(false);
    }
  };

  const hasValidLocalPortrait =
    Boolean(profile.headshotSrc) && isLocalImageSrc(profile.headshotSrc) && !imageError;

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative z-10 overflow-x-clip pt-12 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      <div className="mx-auto max-w-[1240px] pl-12 pr-5 sm:pl-14 sm:pr-6 lg:px-8">
        {/* Asymmetric Origin Composition: Avatar Node (Ribbon Origin) + Crisp Headline */}
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-14">
          {/* Mobile-First Avatar Origin Node (Left on Desktop? No — Right on Desktop, Top-Left on Mobile so ribbon flows right down) */}
          <div className="order-1 flex flex-col items-start lg:order-2 lg:col-span-5 lg:items-center">
            <div className="relative flex items-center gap-5 lg:flex-col lg:items-center lg:gap-6">
              {/* Outer Concentric Navy + White Origin Ring */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                className="relative shrink-0"
              >
                {/* Exact DOM Anchor where the Continuous Ribbon Starts */}
                <span
                  data-ribbon-anchor="origin"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2"
                />

                {/* Outer Architectural Deep Navy Halo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-full border border-white/18 bg-[#061B49]/45 sm:-inset-5"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-full border border-white/35"
                />

                {/* Main Avatar / Portrait Circle */}
                <div className="relative z-10 h-28 w-28 overflow-hidden rounded-full border-[3px] border-white bg-[#061B49] shadow-[0_24px_56px_-18px_rgba(4,14,38,0.72)] sm:h-36 sm:w-36 lg:h-48 lg:w-48">
                  {hasValidLocalPortrait ? (
                    <img
                      src={profile.headshotSrc}
                      alt={`Portrait of ${profile.name}`}
                      width={384}
                      height={384}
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
                      className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#061B49] via-[#0C2C70] to-[#041232] font-mono text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl"
                    >
                      {profile.initials}
                    </div>
                  )}
                </div>

                {/* Admin-Only Local File Upload & Revert Controls */}
                {isAdmin && (
                  <div className="absolute right-0 bottom-0 z-20 flex items-center gap-1.5">
                    <input
                      ref={portraitInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleQuickPortraitUpload(e)}
                      className="sr-only"
                      aria-label="Upload profile photo"
                    />
                    <button
                      type="button"
                      disabled={uploadingPortrait}
                      onClick={() => portraitInputRef.current?.click()}
                      title={hasLocalPortrait ? 'Replace profile photo' : 'Upload profile photo'}
                      aria-label={hasLocalPortrait ? 'Replace profile photo' : 'Upload profile photo'}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-[#061B49] text-white shadow transition-colors hover:bg-white hover:text-[#061B49] disabled:opacity-60 cursor-pointer"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                    </button>
                    {hasLocalPortrait && (
                      <button
                        type="button"
                        onClick={() => {
                          setPortraitNotice(null);
                          resetLocalPortrait();
                        }}
                        title="Remove uploaded photo"
                        aria-label="Remove uploaded photo"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-[#7A0B20] text-white shadow transition-colors hover:bg-white hover:text-[#061B49] cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}

                {/* Seam Node Dot Exiting Bottom of Avatar Ring */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 left-1/2 z-20 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-[#061B49] bg-white shadow-[0_0_16px_rgba(255,255,255,0.85)]"
                />
              </motion.div>

              {/* Quiet Identity Anchor Caption */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.12, ease: EASE_SMOOTH }}
                className="min-w-0 text-left lg:text-center"
              >
                <p className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  {profile.name}
                </p>
                <p className="mt-0.5 text-sm text-white/80">
                  AI Systems Engineer
                </p>
                <p className="mt-1 font-mono text-xs text-white/65 truncate">
                  {profile.email}
                </p>
                {portraitNotice && (
                  <p role="alert" className="mt-2 font-mono text-[11px] text-[#FFD6DE]">
                    {portraitNotice}
                  </p>
                )}
              </motion.div>
            </div>
          </div>

          {/* Left 7 Columns on Desktop: Editorial Headline & Single Primary Action */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: EASE_SMOOTH }}
              className="font-mono text-xs font-medium tracking-wide text-white/80 sm:text-sm"
            >
              Kathmandu, Nepal · Available Worldwide
            </motion.p>

            <motion.h1
              id="hero-title"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.06, ease: EASE_SMOOTH }}
              className="mt-4 text-[clamp(2.35rem,5.2vw,4.35rem)] font-bold leading-[1.06] tracking-[-0.035em] text-white"
            >
              One continuous thread from intent to intelligent software.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.14, ease: EASE_SMOOTH }}
              className="mt-6 max-w-xl text-base leading-relaxed text-white/84 sm:text-lg"
            >
              I am <span className="font-semibold text-white">Navaraj Bot</span>. Starting from
              the profile node here, follow the ribbon through the AI orchestration pipeline,
              technical capabilities, shipped systems, and experience behind every project I build.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22, ease: EASE_SMOOTH }}
              className="mt-9 flex flex-wrap items-center gap-6"
            >
              <motion.a
                href="#contact"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-[#061B49] shadow-[0_14px_34px_-12px_rgba(4,14,38,0.55)] transition-colors hover:bg-white/92"
              >
                Get in touch
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.a>

              <a
                href="#pathway"
                className="group inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-white/86 transition-colors hover:text-white"
              >
                Follow the ribbon
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          </div>
        </div>

        {/* Full-Width Unboxed Metrics Strip Along a Subtle Navy-White Hairline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.28, ease: EASE_SMOOTH }}
          className="mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/20 pt-8 sm:mt-20 lg:grid-cols-4"
        >
          {stats.slice(0, 4).map((stat, idx) => (
            <div key={`${stat.label}-${idx}`} className="min-w-0">
              <p className="font-mono text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white/95">
                {stat.label}
              </p>
              <p className="mt-0.5 text-xs text-white/70">
                {stat.detail}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
