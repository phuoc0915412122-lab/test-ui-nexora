import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { FEATURED_CAMPUSES, type FeaturedCampus } from '../../data/featuredCampuses';
import {
  ACTIVE_CAMPUS_COUNT,
  ACTIVE_PRIMARY_INSTITUTION_COUNT,
} from '../../utils/campusDirectoryEntries';

/** Rotation order: top-tier Hà Nội schools interleaved with the Cần Thơ campuses. */
const HERO_SLIDE_ORDER = ['BKA', 'TCT', 'KHA', 'DNC', 'NTH', 'YCT'];

const HERO_SLIDES: FeaturedCampus[] = HERO_SLIDE_ORDER.map((code) =>
  FEATURED_CAMPUSES.find((campus) => campus.code === code)
).filter((campus): campus is FeaturedCampus => Boolean(campus));

const SLIDE_INTERVAL_MS = 6500;

interface HeroUniversityBannerProps {
  onStartWizard?: () => void;
  onOpenSchools?: () => void;
  onSelectSchool?: (schoolCode: string) => void;
}

export const HeroUniversityBanner: React.FC<HeroUniversityBannerProps> = ({
  onStartWizard,
  onOpenSchools,
  onSelectSchool,
}) => {
  const { accentColor } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedCodes, setFailedCodes] = useState<Record<string, boolean>>({});
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [pageHidden, setPageHidden] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Do not rotate (and pile up exiting slides) while the tab is in the background.
  useEffect(() => {
    const onVisibility = () => setPageHidden(document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const totalSlides = HERO_SLIDES.length;
  const currentSlide = HERO_SLIDES[activeIdx] || HERO_SLIDES[0];

  const slideNumber = String(activeIdx + 1).padStart(2, '0');
  const totalLabel = String(totalSlides).padStart(2, '0');
  const isCanTho = currentSlide.city === 'Cần Thơ';
  const showPhoto = Boolean(currentSlide.image) && !failedCodes[currentSlide.code];

  const zoomOrigin = useMemo(
    () => (activeIdx % 2 === 0 ? 'object-center' : 'object-[60%_45%]'),
    [activeIdx]
  );

  useEffect(() => {
    if (prefersReducedMotion || paused || pageHidden || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % totalSlides);
      setCycle((prev) => prev + 1);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, paused, pageHidden, totalSlides, cycle]);

  const goTo = (idx: number) => {
    setActiveIdx(((idx % totalSlides) + totalSlides) % totalSlides);
    setCycle((prev) => prev + 1);
  };

  const setHover = (next: boolean) => {
    setPaused(next);
    if (!next) setCycle((prev) => prev + 1);
  };

  const entrance = prefersReducedMotion
    ? {}
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

  return (
    <section
      aria-label="NEXORA - Cổng tra cứu tuyển sinh đại học Việt Nam"
      className="nx-official-hero relative w-full rounded-none border-0 border-b-[3px] overflow-hidden"
      style={{
        backgroundColor: 'var(--nx-topbar-bg, #003B7A)',
        borderBottomColor: accentColor,
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStartX.current;
        touchStartX.current = null;
        if (start == null) return;
        const delta = (event.changedTouches[0]?.clientX ?? start) - start;
        if (Math.abs(delta) < 48) return;
        goTo(activeIdx + (delta < 0 ? 1 : -1));
      }}
    >
      <div className="relative w-full min-h-[380px] sm:min-h-[440px] lg:min-h-[500px] flex items-center">
        {/* Campus photographs: crossfade between slides, slow zoom while held */}
        <div className="absolute inset-0 overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.div
              key={currentSlide.code}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.9, ease: 'easeInOut' }}
            >
              {showPhoto ? (
                <motion.img
                  src={currentSlide.image as string}
                  alt={`Khuôn viên ${currentSlide.name}`}
                  loading="eager"
                  decoding="async"
                  onError={() =>
                    setFailedCodes((prev) => ({ ...prev, [currentSlide.code]: true }))
                  }
                  className={`absolute inset-0 w-full h-full object-cover ${zoomOrigin}`}
                  initial={{ scale: prefersReducedMotion ? 1 : 1.02 }}
                  animate={{ scale: prefersReducedMotion ? 1 : 1.1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : SLIDE_INTERVAL_MS / 1000 + 0.9,
                    ease: 'linear',
                  }}
                />
              ) : (
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center px-6"
                  style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
                >
                  <span className="font-mono text-4xl sm:text-5xl font-extrabold tracking-[0.18em] text-white/90">
                    {currentSlide.code}
                  </span>
                  <span className="text-sm font-bold text-white">{currentSlide.name}</span>
                  <span className="text-[11px] text-white/75">{currentSlide.city}</span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Centered Institutional Scrim for High Contrast */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, var(--nx-hero-scrim-start, rgba(0,32,72,0.88)) 0%, var(--nx-hero-scrim-mid, rgba(0,59,122,0.78)) 52%, rgba(15,23,42,0.88) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Centered FPTU-inspired Editorial Lockup (minimal copy, bold typography) */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col justify-between gap-8">
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <motion.div
              {...entrance}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/25 text-[11px] font-bold uppercase tracking-[0.16em] text-white"
            >
              <span
                className="w-2 h-2"
                style={{ backgroundColor: 'var(--nx-hero-highlight, #7DD3FC)' }}
                aria-hidden="true"
              />
              <span>TUYỂN SINH ĐẠI HỌC CHÍNH QUY {ACTIVE_SEASON_YEAR}</span>
            </motion.div>
            <motion.h1
              {...entrance}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white leading-[1.02]"
            >
              NEXORA{' '}
              <span style={{ color: 'var(--nx-hero-highlight, #7DD3FC)' }}>VIỆT NAM</span>
            </motion.h1>
            <div
              className="font-mono text-xs sm:text-sm font-extrabold tracking-[0.35em] select-none"
              style={{ color: 'var(--nx-hero-highlight, #7DD3FC)' }}
              aria-hidden="true"
            >
              /////////////////
            </div>
            <motion.p
              {...entrance}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="text-base sm:text-xl font-bold text-white/95 max-w-2xl mx-auto"
            >
              {ACTIVE_PRIMARY_INSTITUTION_COUNT} Trường &amp; Học viện · {ACTIVE_CAMPUS_COUNT} Cơ sở đào tạo · 34 Tỉnh/Thành · 350 Tổ hợp
            </motion.p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {onStartWizard && (
                <button
                  type="button"
                  onClick={onStartWizard}
                  className="inline-flex items-center gap-1.5 px-6 py-3 rounded-[2px] text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#0F172A] hover:opacity-95 cursor-pointer transition-opacity"
                  style={{ backgroundColor: 'var(--nx-hero-highlight, #7DD3FC)' }}
                >
                  <span>Bắt đầu Chẩn đoán 5 bước</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              {onOpenSchools && (
                <button
                  type="button"
                  onClick={onOpenSchools}
                  className="inline-flex items-center gap-1.5 px-6 py-3 rounded-[2px] border border-white/85 bg-black/30 hover:bg-white hover:text-brand-navy text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                >
                  <span>Danh bạ {ACTIVE_PRIMARY_INSTITUTION_COUNT} Trường &amp; Học viện</span>
                </button>
              )}
            </div>
          </div>

          {/* Slide progress + campus switcher */}
          <div className="space-y-2 pt-1">
            <div className="h-[2px] w-full bg-white/20 overflow-hidden" aria-hidden="true">
              <div
                key={`${currentSlide.code}-${cycle}`}
                className={`nx-hero-progress h-full bg-white ${paused ? 'nx-hero-progress-paused' : ''}`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/90">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
                <span className="nx-live-dot w-1.5 h-1.5 rounded-full bg-white shrink-0" aria-hidden="true" />
                <span className="font-mono font-semibold tabular-nums shrink-0">
                  {slideNumber}/{totalLabel}
                </span>

                <motion.button
                  key={currentSlide.code}
                  type="button"
                  onClick={() => onSelectSchool?.(currentSlide.code)}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: 'easeOut' }}
                  className="group inline-flex items-center gap-1.5 min-w-0 font-semibold hover:text-white cursor-pointer"
                  title={`Mở hồ sơ ${currentSlide.name}`}
                >
                  <span className="truncate">{currentSlide.shortName}</span>
                  <span className="hidden sm:inline text-white/70 shrink-0">
                    · {currentSlide.city}
                  </span>
                  <ArrowRight
                    className="w-3 h-3 shrink-0 opacity-70 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </motion.button>

                {isCanTho && (
                  <span
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] text-[10px] font-extrabold uppercase tracking-wide text-white shrink-0"
                    style={{ backgroundColor: accentColor }}
                  >
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    Cần Thơ
                  </span>
                )}

                {currentSlide.image && (
                  <span className="hidden md:inline text-[10px] text-white/60 truncate">
                    Ảnh: {currentSlide.imageCredit}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1" role="tablist" aria-label="Chọn ảnh khuôn viên">
                  {HERO_SLIDES.map((slide, idx) => {
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={slide.code}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Xem ảnh ${slide.shortName}`}
                        title={`${slide.shortName} · ${slide.city}`}
                        onClick={() => goTo(idx)}
                        className={`px-1.5 py-0.5 rounded-[2px] font-mono text-[10px] font-bold border cursor-pointer transition-all duration-300 ${
                          active
                            ? 'bg-white text-brand-navy border-white'
                            : 'bg-black/25 text-white/70 border-white/35 hover:text-white hover:bg-white/20'
                        }`}
                      >
                        {slide.code}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => goTo(activeIdx - 1)}
                  aria-label="Ảnh khuôn viên trước"
                  className="p-1.5 rounded-[2px] border border-white/35 bg-black/25 hover:bg-white/20 active:scale-95 text-white cursor-pointer transition-transform"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(activeIdx + 1)}
                  aria-label="Ảnh khuôn viên tiếp theo"
                  className="p-1.5 rounded-[2px] border border-white/35 bg-black/25 hover:bg-white/20 active:scale-95 text-white cursor-pointer transition-transform"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
