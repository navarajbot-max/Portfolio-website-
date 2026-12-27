import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Camera, RotateCcw } from 'lucide-react';
import { type ChangeEvent, type CSSProperties, lazy, Suspense, useEffect, useRef, useState } from 'react';
import himalayanRangeHero from '../assets/images/himalayan_range_hero_1798274390946.jpg';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { processPortraitImageFile } from '../lib/imageUpload';
import { isLocalImageSrc } from '../lib/validation';
import AICoreFallback from './canvas/AICoreFallback';
import CanvasErrorBoundary from './canvas/CanvasErrorBoundary';
import NepalWaveDivider from './NepalWaveDivider';
import RhododendronCluster from './RhododendronCluster';

const HeroCanvas3D = lazy(() => import('./canvas/HeroCanvas3D'));
const AICoreCanvas3D = lazy(() => import('./canvas/AICoreCanvas3D'));

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

const BREEZE_PETALS = [
  { top: '10%', size: 18, duration: '15s', delay: '-2s', color: '#DC143C', tip: '#FDA4AF' },
  { top: '16%', size: 14, duration: '19s', delay: '-9s', color: '#E11D48', tip: '#FB7185' },
  { top: '21%', size: 22, duration: '17s', delay: '-5s', color: '#C71236', tip: '#FB7185' },
  { top: '27%', size: 12, duration: '21s', delay: '-13s', color: '#F43F5E', tip: '#FFE4E6' },
  { top: '13%', size: 15, duration: '23s', delay: '-16s', color: '#DC143C', tip: '#FB7185' },
  { top: '32%', size: 16, duration: '18s', delay: '-4s', color: '#B01030', tip: '#F43F5E' },
  { top: '24%', size: 19, duration: '20s', delay: '-11s', color: '#E11D48', tip: '#FDA4AF' },
  { top: '38%', size: 13, duration: '22s', delay: '-7s', color: '#DC143C', tip: '#FB7185' },
  { top: '8%', size: 14, duration: '24s', delay: '-18s', color: '#F43F5E', tip: '#FECDD3' },
  { top: '44%', size: 17, duration: '19s', delay: '-14s', color: '#C71236', tip: '#FB7185' },
  { top: '19%', size: 11, duration: '16s', delay: '-1s', color: '#DC143C', tip: '#FFE4E6' },
  { top: '35%', size: 15, duration: '25s', delay: '-20s', color: '#E11D48', tip: '#FDA4AF' },
] as const;

export default function Hero() {
  const { currentCode } = useLanguage();
  const {
    profile,
    isAdmin,
    hasLocalPortrait,
    updateLocalPortrait,
    resetLocalPortrait,
  } = useSiteData();
  const heroRef = useRef<HTMLElement>(null);
  const portraitInputRef = useRef<HTMLInputElement>(null);
  const [imageError, setImageError] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [portraitNotice, setPortraitNotice] = useState<string | null>(null);

  const isNepali = currentCode === 'ne';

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
        setPortraitNotice(
          isNepali
            ? 'ब्राउजर भण्डारण भरिएको छ। सानो आकारको फोटो छान्नुहोस्।'
            : 'Browser storage is full. Please try a smaller image.',
        );
      }
    } catch (err) {
      setPortraitNotice(
        err instanceof Error
          ? err.message
          : isNepali
            ? 'फोटो अपलोड गर्न सकिएन।'
            : 'Could not upload the selected image.',
      );
    } finally {
      setUploadingPortrait(false);
    }
  };

  const hasValidLocalPortrait =
    Boolean(profile.headshotSrc) && isLocalImageSrc(profile.headshotSrc) && !imageError;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Subtle Himalayan mountain backdrop & foreground shadow parallax (compositor-only transform)
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const foregroundY = useTransform(scrollYProgress, [0, 1], [0, 72]);

  const eyebrow = isNepali
    ? 'सफ्टवेयर र एआई सिस्टम्स इन्जिनियर'
    : 'SOFTWARE & AI SYSTEMS ENGINEER';

  const headline = isNepali
    ? 'वास्तविक संसारका लागि बौद्धिक प्रणालीहरू निर्माण गर्दै'
    : 'Building Intelligent Systems for the Real World';

  const subtitle = isNepali
    ? 'आधुनिक वेब प्लेटफर्म, स्केलेबल ब्याकेन्ड आर्किटेक्चर र व्यावहारिक एआई सफ्टवेयरहरू डिजाइन तथा निर्माण गर्दै—गुणस्तर, गति र विश्वसनीयतामा केन्द्रित।'
    : 'Crafting scalable web platforms, reliable cloud architectures, and practical intelligent applications designed to solve real-world engineering challenges.';

  const ctaLabel = isNepali ? 'परियोजनाहरू हेर्नुहोस्' : 'View Projects';
  const secondaryLabel = isNepali ? 'सम्पर्क गर्नुहोस्' : 'Get in Touch';

  return (
    <div className="relative">
      <section
        id="top"
        ref={heroRef}
        aria-labelledby="hero-title"
        className="hero-himalaya-bg relative overflow-hidden pt-12 pb-28 text-white sm:pt-16 sm:pb-36 lg:pt-20 lg:pb-44"
      >
        {/* Photorealistic Himalayan Mountain Range Backdrop (Blue-Hour Twilight Parallax) */}
        <motion.div
          aria-hidden="true"
          style={{ y: photoY }}
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <img
            src={himalayanRangeHero}
            alt=""
            width={1600}
            height={900}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="h-[112%] w-full -translate-y-[4%] object-cover object-[50%_70%] scale-[1.03]"
          />
        </motion.div>

        {/* Seamless Directional Navy Gradient Scrim (Preserves Peak Clarity & Text Contrast) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#0B1D3A]/78 via-[#0B1D3A]/34 to-[#0B1D3A]/32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-[#0B1D3A]/72 via-[#0B1D3A]/28 to-transparent"
        />

        {/* Lazy-Loaded Non-Blocking Atmospheric 3D Overlay (Aurora, Snow Motes, Neural Nodes & Petals) */}
        <CanvasErrorBoundary
          fallback={<div aria-hidden="true" className="hero-webgl-fallback pointer-events-none absolute inset-0 z-[1] opacity-45" />}
        >
          <Suspense
            fallback={<div aria-hidden="true" className="hero-webgl-fallback pointer-events-none absolute inset-0 z-[1] opacity-45" />}
          >
            <HeroCanvas3D className="z-[1]" />
          </Suspense>
        </CanvasErrorBoundary>

        {/* Continuous Seamless Looping Alpine Clouds */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          {[
            {
              top: '5%',
              width: 'w-64 sm:w-80 lg:w-96',
              duration: '68s',
              delay: '-14s',
              opacity: 0.2,
              blur: 'blur-[2px]',
              fill: '#E2EFFF',
              d: 'M36 74H284C308 74 324 61 324 44C324 27 308 15 288 18C276 4 256 0 238 9C220 -2 190 5 180 23C164 16 142 22 134 38C118 29 94 36 88 51C66 47 46 58 36 74Z',
            },
            {
              top: '15%',
              width: 'w-52 sm:w-72 lg:w-80',
              duration: '52s',
              delay: '-38s',
              opacity: 0.16,
              blur: 'blur-[3px]',
              fill: '#C8DFF8',
              d: 'M26 64H244C262 64 276 52 276 38C276 23 260 12 242 15C232 4 210 1 196 12C180 2 154 8 146 25C128 20 106 28 98 44C76 40 46 46 26 64Z',
            },
            {
              top: '28%',
              width: 'w-72 sm:w-96 lg:w-[28rem]',
              duration: '82s',
              delay: '-52s',
              opacity: 0.14,
              blur: 'blur-[5px]',
              fill: '#DCEBFF',
              d: 'M18 76H306C328 76 340 64 334 50C328 36 308 28 288 32C274 14 246 8 224 20C202 8 170 16 158 36C136 28 108 36 96 52C68 48 38 58 18 76Z',
            },
            {
              top: '40%',
              width: 'w-56 sm:w-80 lg:w-96',
              duration: '60s',
              delay: '-8s',
              opacity: 0.13,
              blur: 'blur-[4px]',
              fill: '#BBD6F2',
              d: 'M22 68H268C290 68 304 56 300 42C296 28 278 18 258 22C246 8 222 4 204 16C184 6 158 14 148 30C128 24 104 32 94 46C68 44 40 52 22 68Z',
            },
            {
              top: '50%',
              width: 'w-64 sm:w-96 lg:w-[30rem]',
              duration: '92s',
              delay: '-66s',
              opacity: 0.15,
              blur: 'blur-[6px]',
              fill: '#E8F2FF',
              d: 'M14 78H318C336 78 346 66 340 54C332 42 310 34 288 38C272 22 240 16 218 28C194 18 164 26 150 42C126 36 96 44 82 58C56 54 30 62 14 78Z',
            },
          ].map((cloud, idx) => (
            <svg
              key={idx}
              viewBox="0 0 350 86"
              fill="none"
              style={
                {
                  top: cloud.top,
                  left: 0,
                  '--cloud-duration': cloud.duration,
                  '--cloud-delay': cloud.delay,
                  '--cloud-opacity': String(cloud.opacity),
                } as CSSProperties
              }
              className={`cloud-loop-drift absolute ${cloud.width} ${cloud.blur}`}
            >
              <path d={cloud.d} fill={cloud.fill} />
            </svg>
          ))}
        </div>

        {/* Drifting Crimson Rhododendron Petals Caught in Gentle Alpine Breeze */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[4] overflow-hidden">
          {BREEZE_PETALS.map((petal, idx) => (
            <svg
              key={idx}
              viewBox="0 0 28 24"
              fill="none"
              style={
                {
                  top: petal.top,
                  left: 0,
                  width: `${petal.size}px`,
                  height: `${petal.size}px`,
                  '--petal-duration': petal.duration,
                  '--petal-delay': petal.delay,
                } as CSSProperties
              }
              className="breeze-petal absolute drop-shadow-[0_2px_6px_rgba(220,20,60,0.45)]"
            >
              <path
                d="M14 22C6 18 1 11 4 5C7 0 13 3 14 7C15 3 21 0 24 5C27 11 22 18 14 22Z"
                fill={petal.color}
              />
              <path
                d="M14 7C12 11 10 15 9 18C11.5 19.5 13 20.8 14 21.5C15.5 19.8 18 17 19.5 13C20.5 9.5 18 4.5 14 7Z"
                fill={petal.tip}
                fillOpacity="0.45"
              />
            </svg>
          ))}
        </div>

        {/* Floating Realistic Crimson Rhododendron Overlays (Bottom Corners above mountains) */}
        <RhododendronCluster
          variant="bottom-left"
          size="lg"
          className="absolute -left-12 -bottom-2 z-20 opacity-95 sm:-left-14 sm:bottom-2"
        />
        <RhododendronCluster
          variant="bottom-right"
          size="md"
          className="absolute -right-10 bottom-0 z-20 opacity-90 sm:-right-12 sm:bottom-4"
        />

        {/* Main Hero Content Split */}
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Title, Subtitle & Primary Crimson Button */}
            <div className="lg:col-span-6">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_SMOOTH }}
                className="text-xs font-semibold tracking-wider text-[#FFD5DC] uppercase sm:text-sm"
              >
                {eyebrow}
              </motion.p>

              <motion.h1
                id="hero-title"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_SMOOTH }}
                className="mt-4 text-[clamp(2.25rem,4.3vw,3.55rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-white"
              >
                {headline}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: EASE_SMOOTH }}
                className="mt-5 max-w-xl text-base leading-relaxed text-slate-100 sm:text-lg"
              >
                {subtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.24, ease: EASE_SMOOTH }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <motion.a
                  href="#projects"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#DC143C] px-7 py-3 text-sm font-bold tracking-wide text-white shadow-lg transition-colors hover:bg-[#B01030]"
                >
                  {ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.a>

                <a
                  href="#contact"
                  className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-white/40 bg-white/12 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/22"
                >
                  {secondaryLabel}
                </a>
              </motion.div>
            </div>

            {/* Right Column: Circular Developer Portrait with Interactive 3D AI Core Accent */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_SMOOTH }}
              className="relative mt-6 lg:col-span-6 lg:mt-0"
            >
              <div className="relative mx-auto flex max-w-md flex-col items-center lg:max-w-lg">
                <div className="relative z-10">
                  {/* Interactive Floating 3D AI Core Accent overlapping upper-right edge (Drag to Rotate) */}
                  <CanvasErrorBoundary
                    fallback={
                      <AICoreFallback className="absolute top-0 left-full z-20 h-24 w-24 -translate-x-3/4 -translate-y-1/4 sm:h-32 sm:w-32 sm:-translate-x-2/3 sm:-translate-y-1/4 lg:h-36 lg:w-36" />
                    }
                  >
                    <Suspense
                      fallback={
                        <AICoreFallback className="absolute top-0 left-full z-20 h-24 w-24 -translate-x-3/4 -translate-y-1/4 sm:h-32 sm:w-32 sm:-translate-x-2/3 sm:-translate-y-1/4 lg:h-36 lg:w-36" />
                      }
                    >
                      <AICoreCanvas3D className="absolute top-0 left-full z-20 h-24 w-24 -translate-x-3/4 -translate-y-1/4 sm:h-32 sm:w-32 sm:-translate-x-2/3 sm:-translate-y-1/4 lg:h-36 lg:w-36" />
                    </Suspense>
                  </CanvasErrorBoundary>

                  <div
                    aria-hidden="true"
                    className="hero-halo pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-tr from-[#DC143C]/30 via-transparent to-[#003893]/40 blur-2xl"
                  />
                  <div className="relative aspect-square w-64 overflow-hidden rounded-full border-4 border-white/30 bg-gradient-to-br from-[#0F274A] to-[#003893]/60 shadow-[0_24px_56px_-18px_rgba(7,20,41,0.78)] ring-2 ring-[#DC143C]/65 sm:w-72 lg:w-80">
                    {hasValidLocalPortrait ? (
                      <img
                        src={profile.headshotSrc}
                        alt={`Portrait of ${profile.name}, ${profile.role}`}
                        width={640}
                        height={640}
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                        onError={() => setImageError(true)}
                        className="h-full w-full rounded-full object-cover object-[50%_28%] transition-transform duration-700 hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label={`${profile.name}, ${profile.role}`}
                        className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#0B1D3A] to-[#003893] px-6 text-center"
                      >
                        <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#DC143C]/80 bg-white/10 font-mono text-2xl font-bold text-white shadow-lg">
                          {profile.initials}
                        </span>
                        <span className="mt-4 text-lg font-extrabold text-white">
                          {profile.name}
                        </span>
                        <span className="mt-1 text-xs text-slate-200">
                          {profile.role}
                        </span>
                      </div>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="absolute bottom-2 right-2 z-20 flex items-center gap-1.5">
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
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-[#003893] text-white shadow-lg transition-colors hover:bg-[#DC143C] disabled:opacity-60 cursor-pointer"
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
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-[#0B1D3A]/90 text-white shadow-lg transition-colors hover:bg-[#DC143C] cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {portraitNotice && (
                  <p role="alert" className="relative z-10 mt-3 max-w-xs text-center text-xs font-medium text-[#FFD5DC]">
                    {portraitNotice}
                  </p>
                )}

                {/* Clean Developer Summary Strip Below Circular Photo */}
                <div className="relative z-10 mt-6 w-full max-w-sm rounded-2xl border border-white/15 bg-[#0B1D3A]/92 px-5 py-4 text-center shadow-[0_18px_38px_-16px_rgba(7,20,41,0.72)] sm:px-6">
                  <p className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                    {isNepali ? 'नवराज बोट' : profile.name}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold tracking-wider text-[#FFD5DC] uppercase">
                    {isNepali ? 'एआई सफ्टवेयर इन्जिनियर' : profile.role}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-slate-300">
                    {isNepali
                      ? '+२ उत्तीर्ण · कम्प्युटर एप्लिकेसनमा डिप्लोमा'
                      : profile.education}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Subtle Foreground Shadow Ridge Anchoring Realistic Peaks into Wave Divider */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[110px] sm:h-[140px]"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1D3A]/90 via-[#0B1D3A]/40 to-transparent" />
          <motion.svg
            style={{ y: foregroundY }}
            viewBox="0 0 1440 140"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-[72%] w-full"
          >
            <path
              d="M0,78 Q220,28 450,82 T900,58 T1300,88 L1440,66 L1440,140 L0,140 Z"
              fill="#0B1D3A"
              fillOpacity="0.62"
            />
          </motion.svg>
        </div>
      </section>

      {/* 3-Layer Nepal Tricolor Wave Transition (#003893, #DC143C, #FFFFFF) */}
      <div className="relative z-10 -mt-[54px] sm:-mt-[78px] md:-mt-[102px]">
        <NepalWaveDivider />
      </div>
    </div>
  );
}
