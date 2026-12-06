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
  MapPin,
  Pause,
  Play,
  Share2,
} from 'lucide-react';
import { ExpandableText } from '../../ui/ExpandableText';
import type { CampusProfileEntry } from '../../data/campusNetworkCatalog';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import {
  buildCampusFallbackSvgDataUri,
  buildFallbackSlides,
  loadSchoolPhotoGallery,
  type SchoolPhotoSlide,
} from '../../services/schoolPhotoGalleryService';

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
    official_total_programs?: number;
    official_program_unit?: string;
    official_scheme_year?: number;
    official_thpt_combinations?: string[];
    official_scheme_or_cutoff_url?: string;
    url_type?: string;
  };
  campusFocus?: CampusProfileEntry | null;
  majorCount: number;
  programsTitle?: string;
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
  programsTitle,
  uniqueCombinations,
  cutoffSummary,
  tuitionSummary,
  quotaSummary,
  scholarshipSummary,
  dormSummary,
  isSaved,
  onToggleSave,
  onOpenCalculator,
  onCompareSchool,
  sectorLabel,
  statusLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const resolvedCode = String(school.code || school.institution_code || 'UNIV').toUpperCase();
  const fullName = campusFocus
    ? campusFocus.displayName
    : school.official_name || school.name || school.schoolName || resolvedCode;
  const ribbonCode = campusFocus ? campusFocus.branchBadge : resolvedCode;
  const displayProvince = campusFocus?.province || school.verified_province_city || 'Việt Nam';
  const displayAddress = campusFocus?.address || school.detailed_address_and_history || '';
  const resolvedCutoff =
    cutoffSummary || school.cutoff_2026_summary || school.cutoff_2025_summary || 'Theo đề án trường';

  const [slides, setSlides] = useState<SchoolPhotoSlide[]>(() =>
    buildFallbackSlides(ribbonCode, fullName, displayProvince, true)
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

  useEffect(() => {
    let alive = true;
    setSlidesLoading(true);
    setActiveIndex(0);
    setLoadedSlides({});
    setFailedSlides({});
    setSlides(buildFallbackSlides(ribbonCode, fullName, displayProvince, true));

    loadSchoolPhotoGallery(resolvedCode, campusFocus?.campusId, fullName, displayProvince)
      .then((loaded) => {
        if (!alive) return;
        setSlides(loaded);
        setSlidesLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setSlides(buildFallbackSlides(ribbonCode, fullName, displayProvince, true));
        setSlidesLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [resolvedCode, campusFocus?.campusId, ribbonCode, fullName, displayProvince]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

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
    } catch {}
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
        true
      ),
    [ribbonCode, fullName, displayProvince, currentSlide?.caption, activeIndex]
  );

  const remoteImgUrl =
    !slidesLoading &&
    currentSlide?.url &&
    !currentSlide.url.startsWith('data:') &&
    !failedSlides[activeIndex]
      ? currentSlide.url
      : null;

  useEffect(() => {
    if (!remoteImgUrl || loadedSlides[activeIndex] || failedSlides[activeIndex]) return;
    const timer = window.setTimeout(() => {
      setFailedSlides((prev) => (prev[activeIndex] ? prev : { ...prev, [activeIndex]: true }));
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [remoteImgUrl, activeIndex, loadedSlides, failedSlides]);

  return (
    <section
      aria-label={`Hồ sơ ${fullName}`}
      className="rounded-[2px] border border-[#B8C4D0] bg-white overflow-hidden text-xs text-[#0F172A]"
    >
      {/* Top Institutional Blue Identity Strip */}
      <div
        className="px-4 sm:px-6 py-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-[2px] bg-white text-brand-deep font-mono font-extrabold text-xs">
              {ribbonCode}
            </span>
            {sectorLabel && (
              <span className="px-2 py-0.5 rounded-[2px] bg-white/15 border border-white/30 text-[11px] font-semibold">
                {sectorLabel}
              </span>
            )}
            {statusLabel && (
              <span className="text-[11px] text-white/85 font-medium">{statusLabel}</span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold leading-snug">{fullName}</h1>
          <div className="flex items-start gap-1.5 text-[11px] text-white/85">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {displayProvince}
              {displayAddress ? ` · ${displayAddress}` : ''}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] font-bold text-xs cursor-pointer border ${
              isSaved
                ? 'bg-white text-brand-deep border-white'
                : 'bg-white/15 text-white border-white/35 hover:bg-white/25'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSaved ? 'Đã lưu' : 'Lưu trường'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] bg-white/15 hover:bg-white/25 text-white border border-white/35 font-bold text-xs cursor-pointer"
          >
            {copiedShare ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedShare ? 'Đã chép link' : 'Chia sẻ'}</span>
          </button>
        </div>
      </div>

      {/* 2-Column Body: Carousel Left + KPIs & Actions Right */}
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: 10-Photo 3000ms Carousel */}
        <div
          className="lg:col-span-5 space-y-2"
          onMouseEnter={() => setIsHoverPaused(true)}
          onMouseLeave={() => setIsHoverPaused(false)}
          onFocus={() => setIsFocusPaused(true)}
          onBlur={() => setIsFocusPaused(false)}
        >
          <div className="relative aspect-[16/10] w-full rounded-[2px] overflow-hidden border border-[#B8C4D0] bg-surface-tint">
            <img
              src={fallbackSvgUri}
              alt={currentSlide?.caption || fullName}
              className="w-full h-full object-cover"
            />
            {remoteImgUrl && (
              <img
                src={remoteImgUrl}
                alt={currentSlide?.caption || fullName}
                onLoad={() => setLoadedSlides((prev) => ({ ...prev, [activeIndex]: true }))}
                onError={() => setFailedSlides((prev) => ({ ...prev, [activeIndex]: true }))}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                  loadedSlides[activeIndex] ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}

            {/* Controls Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-2 bg-brand-navy/90 text-white flex items-center justify-between gap-2 text-[11px]">
              <div className="truncate font-medium">
                {activeIndex + 1}/{slides.length} · {currentSlide?.caption || fullName}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => goToSlide(activeIndex - 1)}
                  aria-label="Ảnh trước"
                  className="p-1 rounded hover:bg-white/20 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsManualPaused((p) => !p)}
                  aria-label={isManualPaused ? 'Tiếp tục trình chiếu ảnh' : 'Tạm dừng trình chiếu ảnh'}
                  className="p-1 rounded hover:bg-white/20 cursor-pointer"
                >
                  {isManualPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => goToSlide(activeIndex + 1)}
                  aria-label="Ảnh tiếp theo"
                  className="p-1 rounded hover:bg-white/20 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#475569]">
            <span>Nguồn ảnh: {SOURCE_LABELS[currentSlide?.sourceType || 'svg_fallback']}</span>
            <div className="flex gap-1">
              {slides.slice(0, 10).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Xem ảnh ${idx + 1}`}
                  className={`w-2 h-2 rounded-full cursor-pointer ${
                    idx === activeIndex ? 'bg-brand' : 'bg-[#CBD5E1]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: 4 KPIs + Summaries + 3 Primary Actions */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-hairline rounded-[2px] divide-y sm:divide-y-0 sm:divide-x divide-hairline bg-white">
            <div className="p-3 bg-surface-tint">
              <div className="text-[10px] font-bold uppercase text-[#475569]">Ngành &amp; CTĐT</div>
              <div className="text-base font-extrabold text-brand-deep font-mono mt-0.5 tabular-nums">
                {programsTitle ||
                  (school.official_total_programs
                    ? `${school.official_total_programs} ${school.official_program_unit || 'ngành'}`
                    : majorCount > 0
                      ? `${majorCount} ngành lập bảng`
                      : 'Chưa niêm yết')}
              </div>
              {quotaSummary && <div className="text-[10px] text-[#475569] mt-0.5">{quotaSummary}</div>}
            </div>
            <div className="p-3">
              <div className="text-[10px] font-bold uppercase text-[#475569]">Tổ hợp xét</div>
              <div className="text-base font-extrabold text-brand-deep font-mono mt-0.5 tabular-nums">
                {uniqueCombinations.length > 0 ? `${uniqueCombinations.length} tổ hợp` : 'Chưa niêm yết'}
              </div>
              <div className="text-[10px] text-[#475569] mt-0.5 leading-snug" title={uniqueCombinations.join(', ')}>
                {uniqueCombinations.length === 0
                  ? 'Xem trường tiếp nhận'
                  : uniqueCombinations.length <= 8
                    ? uniqueCombinations.join(', ')
                    : `${uniqueCombinations.slice(0, 6).join(', ')} +${uniqueCombinations.length - 6}`}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[10px] font-bold uppercase text-[#475569]">Học phí năm</div>
              <div className="text-xs font-extrabold text-[#0F172A] mt-0.5 leading-snug">
                {tuitionSummary}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[10px] font-bold uppercase text-[#475569]">Ký túc xá / HB</div>
              <div className="text-[11px] font-bold text-[#0F172A] mt-0.5 line-clamp-2">
                {dormSummary || scholarshipSummary || 'Ký túc xá & nội trú'}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-[2px] bg-[#F8FAFC] border border-hairline space-y-1.5">
            <div className="text-[11px] font-bold uppercase text-brand-deep">
              Điểm chuẩn &amp; Ngưỡng tham chiếu công bố
            </div>
            <ExpandableText
              text={resolvedCutoff}
              maxLines={2}
              charThreshold={140}
              className="text-xs text-[#0F172A] leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCalculator}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] bg-brand text-white font-bold text-xs cursor-pointer"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span>Tính điểm vào {ribbonCode}</span>
            </button>
            <button
              type="button"
              onClick={onCompareSchool}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold text-xs cursor-pointer"
            >
              <GitCompare className="w-4 h-4" aria-hidden="true" />
              <span>So sánh trường</span>
            </button>
            {(() => {
              const effectiveUrl = campusFocus?.officialUrl || school.official_scheme_or_cutoff_url;
              if (!effectiveUrl) return null;
              const linkMeta = classifyAdmissionsLink(effectiveUrl, school.url_type);
              return (
                <a
                  href={effectiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold text-xs"
                >
                  <Building2 className="w-4 h-4 text-brand" aria-hidden="true" />
                  <span>{linkMeta.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              );
            })()}
          </div>
        </div>
      </div>
    </section>
  );
};
