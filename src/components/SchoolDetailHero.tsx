import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  Bookmark,
  Building2,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitCompare,
  GraduationCap,
  MapPin,
  Pause,
  Play,
  Share2,
} from 'lucide-react';
import { MajorPixelReveal } from './MajorPixelReveal';
import { ExpandableText } from './ExpandableText';
import { type CampusProfileEntry } from '../data/campusNetworkCatalog';
import {
  buildCampusFallbackSvgDataUri,
  buildFallbackSlides,
  loadSchoolPhotoGallery,
  type SchoolPhotoSlide,
} from '../services/schoolPhotoGalleryService';
import { ACTIVE_SEASON_YEAR } from '../config/systemVersion';

export const CAROUSEL_AUTO_ADVANCE_MS = 3000;

export interface SchoolDetailHeroProps {
  school: {
    code?: string;
    institution_code?: string;
    official_name?: string;
    name?: string;
    schoolName?: string;
    verified_province_city?: string;
    detailed_address_and_history?: string;
    primary_sector?: string;
    ownership_type?: string;
    institution_status?: string;
    cutoff_2026_summary?: string;
    cutoff_2025_summary?: string;
    official_scheme_or_cutoff_url?: string;
  };
  campusFocus?: CampusProfileEntry | null;
  majorCount: number;
  uniqueCombinations: string[];
  cutoffSummary?: string;
  tuitionSummary: string;
  quotaSummary?: string;
  scholarshipSummary?: string;
  dormSummary?: string;
  fitStatusLabel?: string;
  fitBadgeTone?: 'safe' | 'match' | 'dream' | 'neutral';
  isSaved: boolean;
  onToggleSave: () => void;
  onOpenCalculator: () => void;
  onCompareSchool: () => void;
  isLight?: boolean;
  sectorLabel?: string;
  statusLabel?: string;
}

const SOURCE_LABELS: Record<SchoolPhotoSlide['sourceType'], string> = {
  wikimedia: 'Wikimedia Commons',
  official_edu: 'Cổng trường .edu.vn',
  curated_campus: 'Tư liệu ĐH Việt Nam',
  svg_fallback: 'Thẻ tư liệu số',
};

export const SchoolDetailHero: React.FC<SchoolDetailHeroProps> = ({
  school,
  campusFocus,
  majorCount,
  uniqueCombinations,
  cutoffSummary,
  tuitionSummary,
  quotaSummary,
  scholarshipSummary,
  dormSummary,
  fitStatusLabel,
  fitBadgeTone = 'neutral',
  isSaved,
  onToggleSave,
  onOpenCalculator,
  onCompareSchool,
  isLight = false,
  sectorLabel,
  statusLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const resolvedCode = String(school.code || school.institution_code || 'UNIV').toUpperCase();
  const fullName = campusFocus
    ? campusFocus.displayName
    : school.official_name || school.name || school.schoolName || resolvedCode;
  const baseOfficialName = school.official_name || school.name || school.schoolName || resolvedCode;
  const ribbonCode = campusFocus ? campusFocus.branchBadge : resolvedCode;
  const displayProvince = campusFocus?.province || school.verified_province_city || 'Việt Nam';
  const displayAddress = campusFocus?.address || school.detailed_address_and_history || '';
  const ownershipText = school.ownership_type || 'Đại học chính quy';
  const resolvedCutoff =
    cutoffSummary || school.cutoff_2026_summary || school.cutoff_2025_summary || 'Theo đề án trường';

  const [slides, setSlides] = useState<SchoolPhotoSlide[]>(() =>
    buildFallbackSlides(ribbonCode, fullName, displayProvince, isLight)
  );
  const [slidesLoading, setSlidesLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState<Record<number, boolean>>({});
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isFocusPaused, setIsFocusPaused] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [interactionTick, setInteractionTick] = useState(0);
  const [copiedShare, setCopiedShare] = useState(false);

  // Tải kho 10 ảnh theo mã trường & phân hiệu (giữ thẻ SVG dự phòng tức thì khi chờ/lỗi mạng)
  useEffect(() => {
    let alive = true;
    setSlidesLoading(true);
    setActiveIndex(0);
    setLoadedSlides({});
    setFailedSlides({});
    setSlides(buildFallbackSlides(ribbonCode, fullName, displayProvince, isLight));

    loadSchoolPhotoGallery(resolvedCode, campusFocus?.campusId, fullName, displayProvince)
      .then((loaded) => {
        if (!alive) return;
        setSlides(loaded);
        setSlidesLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setSlides(buildFallbackSlides(ribbonCode, fullName, displayProvince, isLight));
        setSlidesLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [resolvedCode, campusFocus?.campusId]);

  // Tạm dừng xoay vòng khi ẩn tab
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Preload ảnh kế tiếp để chuyển slide mượt
  useEffect(() => {
    if (slides.length <= 1 || typeof Image === 'undefined') return;
    const nextIdx = (activeIndex + 1) % slides.length;
    const nextSlide = slides[nextIdx];
    if (nextSlide && nextSlide.url && !nextSlide.url.startsWith('data:')) {
      const img = new Image();
      img.src = nextSlide.url;
    }
  }, [activeIndex, slides]);

  const isPaused =
    Boolean(prefersReducedMotion) ||
    isHoverPaused ||
    isFocusPaused ||
    isManualPaused ||
    isTabHidden ||
    slides.length <= 1;

  // Tự động chuyển slide mỗi 3000ms
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, CAROUSEL_AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length, interactionTick]);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      setActiveIndex(((nextIndex % slides.length) + slides.length) % slides.length);
      setInteractionTick((t) => t + 1);
    },
    [slides.length]
  );

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}#/truong/${encodeURIComponent(resolvedCode)}${campusFocus?.campusId ? `?campus=${encodeURIComponent(campusFocus.campusId)}` : ''}`
        : '';
    try {
      if (navigator.share) {
        await navigator.share({ title: fullName, url: shareUrl });
        return;
      }
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      // ignore clipboard/share cancellation
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 1800);
  };

  const currentSlide = slides[activeIndex] || slides[0];
  const fallbackSvgUri = useMemo(
    () =>
      buildCampusFallbackSvgDataUri(
        ribbonCode,
        fullName,
        displayProvince,
        currentSlide?.caption || '',
        activeIndex,
        isLight
      ),
    [ribbonCode, fullName, displayProvince, currentSlide?.caption, activeIndex, isLight]
  );
  const remoteImgUrl =
    !slidesLoading &&
    currentSlide?.url &&
    !currentSlide.url.startsWith('data:') &&
    !failedSlides[activeIndex]
      ? currentSlide.url
      : null;

  // Timeout fallback: nếu ảnh ngoài phản hồi chậm > 3.5s, chuyển mượt sang thẻ SVG dự phòng
  useEffect(() => {
    if (!remoteImgUrl || loadedSlides[activeIndex] || failedSlides[activeIndex]) return;
    const timer = window.setTimeout(() => {
      setFailedSlides((prev) => (prev[activeIndex] ? prev : { ...prev, [activeIndex]: true }));
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [remoteImgUrl, activeIndex, loadedSlides, failedSlides]);

  const fitToneClass =
    fitBadgeTone === 'safe'
      ? 'text-emerald-300 border-emerald-500/40 bg-emerald-950/35'
      : fitBadgeTone === 'match'
        ? 'text-cyan-300 border-cyan-500/40 bg-cyan-950/35'
        : fitBadgeTone === 'dream'
          ? 'text-amber-300 border-amber-500/40 bg-amber-950/35'
          : 'text-slate-200 border-slate-700 bg-[#171B28]';

  const summaryItems = useMemo(
    () => [
      { label: 'Học phí/năm', value: tuitionSummary },
      { label: 'Điểm chuẩn 2026', value: resolvedCutoff },
      { label: 'Chỉ tiêu', value: quotaSummary || 'Theo đề án 2027' },
      { label: 'Học bổng', value: scholarshipSummary || 'Khuyến học / Tài năng' },
      { label: 'Ký túc xá', value: dormSummary || 'KTX & Nội trú' },
    ],
    [tuitionSummary, resolvedCutoff, quotaSummary, scholarshipSummary, dormSummary]
  );

  return (
    <section aria-label={`Hồ sơ ${fullName}`} className="space-y-4">
      {/* Tiêu đề lớn phía trên + badge inline + nút chia sẻ/lưu nhanh */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold font-sans text-white tracking-tight leading-snug">
              {fullName}
            </h1>
            <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-mono font-bold uppercase tracking-wider shrink-0">
              {ownershipText} · Tuyển sinh {ACTIVE_SEASON_YEAR}
            </span>
          </div>
          {statusLabel && (
            <p className="text-xs font-mono text-slate-300">{statusLabel}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleShare}
            title="Chia sẻ / Sao chép liên kết trường"
            className="h-9 px-3 rounded-lg border border-[#383a4c] bg-[#161925] hover:border-cyan-400 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {copiedShare ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <span>{copiedShare ? 'Đã sao chép' : 'Chia sẻ'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSave}
            title={isSaved ? 'Bỏ lưu trường' : 'Lưu trường vào quan tâm'}
            className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              isSaved
                ? 'border-amber-400/70 bg-amber-950/35 text-amber-200'
                : 'border-[#383a4c] bg-[#161925] hover:border-[#C6F135] text-slate-200'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>{isSaved ? 'Đã lưu' : 'Lưu trường'}</span>
          </button>
          {school.official_scheme_or_cutoff_url && (
            <a
              href={school.official_scheme_or_cutoff_url}
              target="_blank"
              rel="noreferrer"
              className="h-9 px-3 rounded-lg border border-[#383a4c] bg-[#161925] hover:border-blue-400 text-xs font-semibold text-blue-300 inline-flex items-center gap-1.5"
            >
              <span className="hidden sm:inline">Đề án 2026</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Thẻ Hero 2 cột (bao ngoài bởi hiệu ứng sóng pixel) */}
      <MajorPixelReveal
        revealKey={`hero-${resolvedCode}-${campusFocus?.campusId || 'MAIN'}`}
        cardIndex={0}
        variant="hero"
        className="rounded-2xl border border-[#2a2d3c] bg-[#12141c] shadow-xl"
      >
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row gap-5 items-stretch">
          {/* CỘT TRÁI (~30%): CAROUSEL 10 ẢNH XOAY VÒNG MỖI 3 GIÂY */}
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label={`Bộ ảnh ${fullName}`}
            tabIndex={0}
            onMouseEnter={() => setIsHoverPaused(true)}
            onMouseLeave={() => setIsHoverPaused(false)}
            onFocusCapture={() => setIsFocusPaused(true)}
            onBlurCapture={() => setIsFocusPaused(false)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goToSlide(activeIndex - 1);
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                goToSlide(activeIndex + 1);
              }
            }}
            className="relative w-full lg:w-[310px] xl:w-[330px] shrink-0 rounded-xl overflow-hidden border border-[#2d3448] aspect-[4/3] lg:aspect-auto lg:h-[360px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            style={{ backgroundColor: isLight ? '#F1F5F9' : '#0D1119' }}
          >
            <img
              src={fallbackSvgUri}
              alt={currentSlide?.caption || fullName}
              className="w-full h-full object-cover select-none"
            />
            {remoteImgUrl && (
              <img
                key={`${resolvedCode}-${activeIndex}-${remoteImgUrl}`}
                ref={(el) => {
                  if (el && el.complete && el.naturalWidth > 0 && !loadedSlides[activeIndex]) {
                    setLoadedSlides((prev) => (prev[activeIndex] ? prev : { ...prev, [activeIndex]: true }));
                  } else if (el && el.complete && el.naturalWidth === 0 && !failedSlides[activeIndex]) {
                    setFailedSlides((prev) => (prev[activeIndex] ? prev : { ...prev, [activeIndex]: true }));
                  }
                }}
                src={remoteImgUrl}
                alt={currentSlide?.caption || fullName}
                loading="eager"
                onLoad={() => setLoadedSlides((prev) => ({ ...prev, [activeIndex]: true }))}
                onError={() => setFailedSlides((prev) => ({ ...prev, [activeIndex]: true }))}
                className={`absolute inset-0 w-full h-full object-cover select-none transition-opacity duration-300 ${
                  loadedSlides[activeIndex] ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}

            {/* Dải băng mã trường / phân hiệu góc trên trái (không chịu invert Light Mode) */}
            <div
              className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-md font-mono text-[11px] font-extrabold tracking-wider shadow-md"
              style={{ backgroundColor: '#1D4ED8', color: '#FFFFFF', border: '1px solid rgba(147,197,253,0.45)' }}
            >
              {ribbonCode}
            </div>

            {/* Bộ đếm 1/10 + nút Tạm dừng/Phát góc trên phải */}
            <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsManualPaused((p) => !p)}
                aria-label={isManualPaused ? 'Tiếp tục xoay vòng ảnh' : 'Tạm dừng xoay vòng ảnh'}
                className="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: 'rgba(7, 8, 11, 0.84)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <span
                className="px-2 py-1 rounded-md font-mono text-[11px] font-bold"
                style={{ backgroundColor: 'rgba(7, 8, 11, 0.84)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                {activeIndex + 1}/{slides.length}
              </span>
            </div>

            {/* Nút điều hướng < / > */}
            <button
              type="button"
              onClick={() => goToSlide(activeIndex - 1)}
              aria-label="Ảnh trước"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
              style={{ backgroundColor: 'rgba(7, 8, 11, 0.82)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.22)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => goToSlide(activeIndex + 1)}
              aria-label="Ảnh tiếp theo"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
              style={{ backgroundColor: 'rgba(7, 8, 11, 0.82)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.22)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Thanh chú thích đáy ảnh + chấm chỉ báo */}
            <div
              className="absolute inset-x-0 bottom-0 z-10 p-3 space-y-2"
              style={{
                background: 'linear-gradient(to top, rgba(7, 8, 11, 0.94) 0%, rgba(7, 8, 11, 0.78) 68%, transparent 100%)',
                color: '#FFFFFF',
              }}
            >
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold leading-snug line-clamp-2" style={{ color: '#F8FAFC' }}>
                  {currentSlide?.caption || fullName}
                </p>
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono" style={{ color: '#CBD5E1' }}>
                  <span>
                    {remoteImgUrl && loadedSlides[activeIndex]
                      ? SOURCE_LABELS[currentSlide?.sourceType || 'curated_campus']
                      : SOURCE_LABELS.svg_fallback}
                  </span>
                  <span>{isPaused ? 'Đã tạm dừng' : 'Tự chuyển 3s'}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Chọn ảnh">
                {slides.map((slide, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={`${slide.aspect}-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Ảnh ${idx + 1} trên ${slides.length}`}
                      onClick={() => goToSlide(idx)}
                      className="h-1.5 rounded-full transition-all cursor-pointer"
                      style={{
                        width: active ? '18px' : '6px',
                        backgroundColor: active ? '#38BDF8' : 'rgba(255, 255, 255, 0.45)',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* CỘT PHẢI (~70%): THÔNG TIN THU GỌN + HỘP TÓM TẮT NHANH */}
          <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              {/* Dòng trên cùng + Ô nổi SỐ NGÀNH */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-blue-600/20 border border-blue-500/40 text-blue-300 font-mono text-xs font-bold">
                      Mã trường: {resolvedCode}
                    </span>
                    {campusFocus && (
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold">
                        Cơ sở: {campusFocus.shortBranchLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 font-sans">
                    <strong className="text-white">Đơn vị chủ quản:</strong> {baseOfficialName}
                  </p>
                </div>

                {/* Stat box SỐ NGÀNH giống góc trên phải ảnh mẫu */}
                <div className="shrink-0 rounded-xl border border-slate-700 bg-[#181C28] px-3.5 py-2 text-center min-w-[92px]">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Số ngành
                  </div>
                  <div className="text-xl font-extrabold font-mono text-cyan-300 leading-tight mt-0.5">
                    {majorCount > 0 ? majorCount : 'Đề án'}
                  </div>
                </div>
              </div>

              {/* Metadata ngắn gọn */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs font-sans">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="inline text-slate-400 font-medium">Địa điểm: </dt>
                    <dd className="inline text-slate-100 font-semibold">{displayProvince}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <dt className="inline text-slate-400 font-medium">Loại hình: </dt>
                    <dd className="inline text-slate-100 font-semibold">{ownershipText}</dd>
                  </div>
                </div>
                {sectorLabel && (
                  <div className="flex items-start gap-2 sm:col-span-2">
                    <GraduationCap className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <dt className="inline text-slate-400 font-medium">Khối ngành thế mạnh: </dt>
                      <dd className="inline text-slate-100 font-semibold">{sectorLabel}</dd>
                    </div>
                  </div>
                )}
                {displayAddress && (
                  <div className="text-slate-300 sm:col-span-2 leading-relaxed">
                    <span className="text-slate-400 font-medium block mb-0.5">Địa chỉ / Giới thiệu:</span>
                    <ExpandableText
                      text={displayAddress}
                      maxLines={2}
                      charThreshold={115}
                      className="text-xs text-slate-300 leading-relaxed"
                    />
                  </div>
                )}
              </dl>

              {/* Hàng pill tổ hợp xét tuyển */}
              {uniqueCombinations.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-mono font-bold text-slate-400 mr-1">
                    Tổ hợp chính:
                  </span>
                  {uniqueCombinations.slice(0, 8).map((combo) => (
                    <span
                      key={combo}
                      className="px-2 py-0.5 rounded-md border border-blue-500/35 bg-[#1B2336] text-blue-200 font-mono text-[11px] font-bold"
                    >
                      {combo}
                    </span>
                  ))}
                  {uniqueCombinations.length > 8 && (
                    <span className="px-2 py-0.5 rounded-md border border-slate-700 bg-[#181C28] text-slate-300 font-mono text-[11px]">
                      +{uniqueCombinations.length - 8} tổ hợp
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Hộp tóm tắt nhanh 5 mục giống khu thẻ quà tặng dưới ảnh mẫu */}
            <div className="rounded-xl border border-slate-800 bg-[#161A26] p-3 space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
                Thông tin nhanh tuyển sinh {ACTIVE_SEASON_YEAR}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {summaryItems.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-slate-800 bg-[#121622] px-2.5 py-2 space-y-0.5"
                  >
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] font-bold text-slate-100 leading-snug line-clamp-2">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Thanh KPI 4 cột ngay dưới thẻ Hero */}
        <div className="border-t border-[#222536] px-4 sm:px-5 py-3.5 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-[#161925] px-3.5 py-2.5">
            <div className="text-[11px] font-mono text-slate-400">Tổng số ngành / PTXT</div>
            <div className="text-base sm:text-lg font-extrabold font-mono text-white mt-0.5">
              {majorCount > 0 ? `${majorCount} bản ghi` : 'Theo đề án'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#161925] px-3.5 py-2.5">
            <div className="text-[11px] font-mono text-slate-400">Điểm chuẩn tham chiếu</div>
            <div className="text-base sm:text-lg font-extrabold font-mono text-cyan-300 mt-0.5 truncate">
              {resolvedCutoff}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#161925] px-3.5 py-2.5">
            <div className="text-[11px] font-mono text-slate-400">Học phí dự kiến</div>
            <div className="text-sm sm:text-base font-extrabold font-sans text-emerald-300 mt-0.5 line-clamp-1">
              {tuitionSummary}
            </div>
          </div>
          <div className={`rounded-xl border px-3.5 py-2.5 ${fitToneClass}`}>
            <div className="text-[11px] font-mono opacity-80">Mức độ phù hợp</div>
            <div className="text-sm sm:text-base font-extrabold font-sans mt-0.5 truncate">
              {fitStatusLabel || 'Chưa nhập điểm hồ sơ'}
            </div>
          </div>
        </div>

        {/* Thanh 3 nút hành động ngang */}
        <div className="border-t border-[#222536] px-4 sm:px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={onOpenCalculator}
            className="min-h-10 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
          >
            <Calculator className="w-4 h-4 shrink-0" />
            <span>Tính điểm vào trường này</span>
          </button>
          <button
            type="button"
            onClick={onCompareSchool}
            className="min-h-10 px-4 py-2.5 rounded-xl border border-cyan-500/45 bg-cyan-950/35 hover:bg-cyan-900/45 text-cyan-200 font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <GitCompare className="w-4 h-4 shrink-0" />
            <span>So sánh trường</span>
          </button>
          <button
            type="button"
            onClick={onToggleSave}
            className={`min-h-10 px-4 py-2.5 rounded-xl border font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              isSaved
                ? 'border-amber-400/70 bg-amber-950/35 text-amber-200 hover:bg-amber-900/45'
                : 'border-[#383a4c] bg-[#181a26] hover:border-[#C6F135] text-slate-200'
            }`}
          >
            <Bookmark className={`w-4 h-4 shrink-0 ${isSaved ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>{isSaved ? 'Đã đánh dấu / Lưu trường' : 'Đánh dấu / Lưu trường'}</span>
          </button>
        </div>
      </MajorPixelReveal>
    </section>
  );
};
