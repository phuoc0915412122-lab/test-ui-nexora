import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';

interface CampusHeroSlide {
  code: string;
  label: string;
  location: string;
  url: string;
}

const VERIFIED_HERO_CAMPUS_SLIDES: readonly CampusHeroSlide[] = [
  {
    code: 'DHI',
    label: 'Đại học Huế',
    location: 'TP. Huế',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Hu%E1%BA%BF_University_%28cropped%29.jpg/1280px-Hu%E1%BA%BF_University_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  },
  {
    code: 'NHH',
    label: 'Học viện Ngân hàng',
    location: 'TP. Hà Nội',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/To%C3%A0n_c%E1%BA%A3nh_H%E1%BB%8Dc_vi%E1%BB%87n_Ng%C3%A2n_h%C3%A0ng.jpg/1280px-To%C3%A0n_c%E1%BA%A3nh_H%E1%BB%8Dc_vi%E1%BB%87n_Ng%C3%A2n_h%C3%A0ng.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  },
  {
    code: 'KSA',
    label: 'ĐH Kinh tế TP.HCM — UEH Smart Library',
    location: 'TP. Hồ Chí Minh',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/UEH_University_Smart_Library.jpg/1280px-UEH_University_Smart_Library.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  },
  {
    code: 'BKA',
    label: 'ĐH Bách khoa Hà Nội — Giảng đường D5',
    location: 'TP. Hà Nội',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/D5_%C4%90%E1%BA%A1i_h%E1%BB%8Dc_b%C3%A1ch_khoa_H%C3%A0_N%E1%BB%99i.jpg/1280px-D5_%C4%90%E1%BA%A1i_h%E1%BB%8Dc_b%C3%A1ch_khoa_H%C3%A0_N%E1%BB%99i.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  },
];

interface HeroUniversityBannerProps {
  onStartWizard?: () => void;
  onOpenSchools?: () => void;
}

export const HeroUniversityBanner: React.FC<HeroUniversityBannerProps> = ({
  onStartWizard,
  onOpenSchools,
}) => {
  const { accentColor } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (prefersReducedMotion || VERIFIED_HERO_CAMPUS_SLIDES.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % VERIFIED_HERO_CAMPUS_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const currentSlide = VERIFIED_HERO_CAMPUS_SLIDES[activeIdx] || VERIFIED_HERO_CAMPUS_SLIDES[0];
  const slideNumber = String(activeIdx + 1).padStart(2, '0');
  const totalSlides = String(VERIFIED_HERO_CAMPUS_SLIDES.length).padStart(2, '0');

  return (
    <section
      aria-label="NEXORA - Cổng tra cứu tuyển sinh đại học Việt Nam"
      className="nx-official-hero relative w-full rounded-none border-0 border-b-[3px] overflow-hidden"
      style={{
        backgroundColor: 'var(--nx-topbar-bg, #003B7A)',
        borderBottomColor: accentColor,
      }}
    >
      {/* Active Real Campus Photograph (eager-loaded with solid navy fallback on network failure) */}
      <div className="relative w-full min-h-[270px] sm:min-h-[330px] lg:min-h-[360px] flex items-center">
        {!failedSlides[activeIdx] && (
          <img
            src={currentSlide.url}
            alt={`Khuôn viên ${currentSlide.label}`}
            loading="eager"
            decoding="async"
            onError={() => setFailedSlides((prev) => ({ ...prev, [activeIdx]: true }))}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}

        {/* Directional Institutional Scrim (re-themes dynamically with --nx-hero-scrim-*) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, var(--nx-hero-scrim-start, rgba(0,32,72,0.92)) 0%, var(--nx-hero-scrim-mid, rgba(0,59,122,0.74)) 48%, var(--nx-hero-scrim-end, rgba(0,74,153,0.32)) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Left-Aligned Editorial Lockup aligned to 1280px max-w-7xl grid */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/85">
              Hệ thống dữ liệu đối soát tuyển sinh đại học {ACTIVE_SEASON_YEAR}
            </div>
            <h1 className="font-extrabold text-3xl sm:text-5xl tracking-[0.12em] text-white leading-none">
              NEXORA
            </h1>
            <div className="h-[3px] w-24 bg-white" aria-hidden="true" />
            <p className="text-sm sm:text-base font-medium text-white/95 leading-relaxed max-w-xl">
              Cổng Tra Cứu Tuyển Sinh Đại Học &amp; Chương Trình Đào Tạo Việt Nam — 300 trường ĐH, 350 tổ hợp GDPT 2018 và 36 công thức chuẩn Bộ GD&amp;ĐT.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              {onStartWizard && (
                <button
                  type="button"
                  onClick={onStartWizard}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] text-xs font-bold text-white bg-brand hover:opacity-95 cursor-pointer transition-opacity"
                  style={{ backgroundColor: accentColor }}
                >
                  <span>Bắt đầu Chẩn đoán 4 bước</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {onOpenSchools && (
                <button
                  type="button"
                  onClick={onOpenSchools}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] border border-white/80 bg-black/25 hover:bg-white hover:text-brand-navy text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  <span>Danh bạ 300 Trường ĐH</span>
                </button>
              )}
            </div>
          </div>

          {/* Minimal Slide Indicator & Manual Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/20 text-[11px] text-white/90">
            <div className="font-mono font-semibold tabular-nums">
              {slideNumber}/{totalSlides} · {currentSlide.label} ({currentSlide.location})
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setActiveIdx(
                    (prev) =>
                      (prev - 1 + VERIFIED_HERO_CAMPUS_SLIDES.length) %
                      VERIFIED_HERO_CAMPUS_SLIDES.length
                  )
                }
                aria-label="Ảnh khuôn viên trước"
                className="p-1.5 rounded-[2px] border border-white/35 bg-black/25 hover:bg-white/20 text-white cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIdx((prev) => (prev + 1) % VERIFIED_HERO_CAMPUS_SLIDES.length)
                }
                aria-label="Ảnh khuôn viên tiếp theo"
                className="p-1.5 rounded-[2px] border border-white/35 bg-black/25 hover:bg-white/20 text-white cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
