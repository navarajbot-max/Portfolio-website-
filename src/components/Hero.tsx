import { motion, useScroll, useTransform } from 'framer-motion';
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
  const sectionRef = useRef<HTMLElement>(null);
  const portraitInputRef = useRef<HTMLInputElement>(null);
  const [imageError, setImageError] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [portraitNotice, setPortraitNotice] = useState<string | null>(null);

  useEffect(() => {
    setImageError(false);
  }, [profile.headshotSrc]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-driven depth, scale, and opacity separation across the 3 stacked glass plates
  const backPlaneY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const backPlaneScale = useTransform(scrollYProgress, [0, 1], [1, 0.91]);
  const backPlaneOpacity = useTransform(scrollYProgress, [0, 0.65, 1], [0.82, 0.96, 0.3]);

  const midPlaneY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const midPlaneX = useTransform(scrollYProgress, [0, 1], [0, -10]);
  const midPlaneScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const midPlaneOpacity = useTransform(scrollYProgress, [0, 0.7, 1], [0.92, 1, 0.48]);

  const frontPlaneY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const frontPlaneScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);
  const frontPlaneRotate = useTransform(scrollYProgress, [0, 1], [0, -2.5]);
  const conduitDraw = useTransform(scrollYProgress, [0, 0.65], [0.22, 1]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.42]);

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
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="relative overflow-x-clip pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
    >
      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-8">
        {/* Asymmetric Split Hero */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 Columns: Editorial Headline & Single Clear Contact Action */}
          <motion.div style={{ y: textY, opacity: textOpacity }} className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_SMOOTH }}
              className="font-mono text-xs font-medium tracking-wide text-white/80 sm:text-sm"
            >
              AI Systems Engineer · Kathmandu &amp; Global
            </motion.p>

            <motion.h1
              id="hero-title"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: EASE_SMOOTH }}
              className="mt-5 text-[clamp(2.35rem,5vw,4.35rem)] font-bold leading-[1.06] tracking-[-0.035em] text-white"
            >
              Intelligent systems, crafted with architectural depth.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14, ease: EASE_SMOOTH }}
              className="mt-6 max-w-xl text-base leading-relaxed text-white/84 sm:text-lg"
            >
              I am <span className="font-semibold text-white">Navaraj Bot</span>. Rather than
              writing traditional boilerplate by hand, I design and ship modern web
              platforms and AI-driven applications by orchestrating intelligent agents—focused
              on clarity, speed, and dependable execution.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.22, ease: EASE_SMOOTH }}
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
                href="#architecture"
                className="group inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-white/85 transition-colors hover:text-white"
              >
                Scroll the layers
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </motion.div>
          </motion.div>

          {/* Right 5 Columns: 3 Stacked Scroll-Reactive Frosted Glass Neural Planes */}
          <div className="relative mx-auto w-full max-w-[440px] lg:col-span-5 lg:max-w-none">
            <div className="relative min-h-[380px] sm:min-h-[430px] lg:min-h-[460px]">
              {/* Scroll-Drawn Vector Conduit Linking Stacked Glass Neural Plates */}
              <svg
                aria-hidden="true"
                viewBox="0 0 420 460"
                fill="none"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full"
              >
                <motion.path
                  d="M360 36 C395 110, 320 155, 210 190 C105 225, 45 270, 95 365"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  style={{ pathLength: conduitDraw }}
                />
                <motion.path
                  d="M72 48 C150 110, 275 130, 330 225 C375 300, 320 385, 225 425"
                  stroke="rgba(6,27,73,0.68)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  style={{ pathLength: conduitDraw }}
                />
                <motion.circle
                  cx="360"
                  cy="36"
                  r="4"
                  fill="#FFFFFF"
                  style={{ scale: conduitDraw, opacity: conduitDraw }}
                />
                <motion.circle
                  cx="210"
                  cy="190"
                  r="4.5"
                  fill="#061B49"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  style={{ scale: conduitDraw }}
                />
              </svg>

              {/* Back Plane: Deep Blue Data Architecture Layer */}
              <motion.div
                aria-hidden="true"
                style={{ y: backPlaneY, scale: backPlaneScale, opacity: backPlaneOpacity }}
                className="glass-blue-plane absolute top-0 right-0 left-6 z-[1] rounded-2xl p-5 will-change-transform sm:left-10"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-white/65">
                  <span>layer_03 · cloud_runtime</span>
                  <span>edge</span>
                </div>
                <pre className="mt-3 overflow-hidden font-mono text-[11px] leading-relaxed text-white/75">
{`deploy({
  region: "global-edge",
  cache:  "adaptive",
  uptime: "99.98%"
});`}
                </pre>
              </motion.div>

              {/* Middle Plane: Frosted Glass Neural Orchestration Layer */}
              <motion.div
                aria-hidden="true"
                style={{
                  y: midPlaneY,
                  x: midPlaneX,
                  scale: midPlaneScale,
                  opacity: midPlaneOpacity,
                }}
                className="glass-plane absolute top-20 right-4 left-2 z-[2] rounded-2xl p-5 will-change-transform sm:top-24 sm:right-6 sm:left-4"
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-white/80">
                  <span>layer_02 · agent_graph</span>
                  <span>rag + eval</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-1.5 font-mono text-[10px] text-white/90 sm:gap-2">
                  <div className="rounded-lg border border-white/15 bg-[#061B49]/45 px-2.5 py-2">
                    ingest
                  </div>
                  <div className="rounded-lg border border-white/15 bg-[#061B49]/45 px-2.5 py-2">
                    reason
                  </div>
                  <div className="rounded-lg border border-white/15 bg-white/12 px-2.5 py-2">
                    ship
                  </div>
                </div>
              </motion.div>

              {/* Front Plane: Identity & Local Portrait / Monogram Card */}
              <motion.div
                style={{ y: frontPlaneY, scale: frontPlaneScale, rotate: frontPlaneRotate }}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_SMOOTH }}
                className="glass-plane-strong absolute right-1 bottom-0 left-0 z-[3] rounded-2xl p-5 will-change-transform sm:right-10 sm:p-7"
              >
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-white/40 bg-[#061B49] shadow-lg sm:h-24 sm:w-24">
                      {hasValidLocalPortrait ? (
                        <img
                          src={profile.headshotSrc}
                          alt={`Portrait of ${profile.name}`}
                          width={192}
                          height={192}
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
                          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#061B49] to-[#0C2C70] font-mono text-2xl font-semibold text-white"
                        >
                          {profile.initials}
                        </div>
                      )}
                    </div>

                    {isAdmin && (
                      <div className="absolute -right-1 -bottom-1 flex items-center gap-1">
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
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-[#061B49] text-white shadow transition-colors hover:bg-white hover:text-[#061B49] disabled:opacity-60 cursor-pointer"
                        >
                          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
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
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-[#7A0B20] text-white shadow transition-colors hover:bg-white hover:text-[#061B49] cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-lg font-bold tracking-tight text-white truncate">
                      {profile.name}
                    </p>
                    <p className="mt-0.5 text-sm text-white/80">
                      AI Software Engineer
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-white/65 truncate">
                      {profile.email}
                    </p>
                  </div>
                </div>

                {portraitNotice && (
                  <p role="alert" className="mt-3 font-mono text-[11px] text-[#FFD6DE]">
                    {portraitNotice}
                  </p>
                )}

                <div className="mt-5 border-t border-white/15 pt-4 font-mono text-xs leading-relaxed text-white/85">
                  <div className="flex items-center justify-between text-white/65">
                    <span>layer_01 · interface</span>
                    <span>active</span>
                  </div>
                  <p className="mt-2 text-white">
                    Prompt-driven architecture translated into fast, responsive products.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Full-Width Key Metrics Strip Below Hero Split (Unboxed Hairlines + Tabular Numerals) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3, ease: EASE_SMOOTH }}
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
