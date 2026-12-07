import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, MapPin, ShieldCheck } from 'lucide-react';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { AUDITED_FORMULAS_LIBRARY } from '../../data/admissionsAuditedEngine';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import { ADMISSIONS_TIMELINE_2027 } from '../../data/admissionsSchedule2026';
import { FEATURED_CAMPUSES } from '../../data/featuredCampuses';
import { CAREER_CATALOG, getSelectableMajorKey } from '../../services/careerCatalog';
import {
  ACTIVE_BRANCH_CODE_COUNT,
  ACTIVE_CAMPUS_COUNT,
  ACTIVE_PRIMARY_INSTITUTION_COUNT,
  EXTRA_SHARED_CODE_CAMPUS_COUNT,
} from '../../utils/campusDirectoryEntries';
import { resolveMajorSectorGroupLabel } from '../../utils/tuitionDurationHelper';
import { getMilestoneRealtimeBadge } from '../../utils/scheduleHelpers';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import type { ViewRoute } from '../../utils/router';
import { Reveal } from '../../ui/motion/Reveal';
import { CountUp } from '../../ui/motion/CountUp';
import { Marquee } from '../../ui/motion/Marquee';
import { ThreeCardShowcase, type ShowcaseCardItem } from '../../ui/ThreeCardShowcase';
import { AsymmetricTriBlock, type TriBlockItem } from '../../ui/AsymmetricTriBlock';
import { HeroUniversityBanner } from './HeroUniversityBanner';

interface HomePageProps {
  onNavigate: (route: ViewRoute, param?: string) => void;
  onSelectSchool: (schoolCode: string, campusId?: string) => void;
  onOpenAIChat: (query?: string) => void;
}

interface HomeCampusStripItem {
  key: string;
  code: string;
  campusId?: string;
  shortName: string;
  name: string;
  city: string;
  tag: string;
  image: string | null;
}

function formatDayMonthBlock(isoDate: string): { day: string; month: string } {
  const parts = String(isoDate || '').split('-');
  if (parts.length !== 3) return { day: '--', month: 'THG --' };
  return {
    day: parts[2],
    month: `THG ${parts[1]}`,
  };
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onSelectSchool }) => {
  const [expandedClusterKeys, setExpandedClusterKeys] = useState<Record<string, boolean>>({});
  const [activeCampusIndex, setActiveCampusIndex] = useState<number>(-1);
  const [showStatsMore, setShowStatsMore] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const totalCampusCount = ACTIVE_CAMPUS_COUNT;

  const featuredMilestones = useMemo(() => {
    const withStatus = ADMISSIONS_TIMELINE_2027.map((m) => ({
      milestone: m,
      badge: getMilestoneRealtimeBadge(m),
    }));
    const activeOrUpcoming = withStatus.filter((x) => x.badge.tone !== 'past');
    const source = activeOrUpcoming.length >= 6 ? activeOrUpcoming : withStatus;
    const critical = source.filter((x) => x.milestone.isCritical);
    if (critical.length >= 6) return critical.slice(0, 6);
    return source.slice(0, 6);
  }, []);

  const tickerSchools = useMemo(
    () => AUDITED_INSTITUTIONS_300.slice(0, 28).map((inst) => inst.official_name),
    []
  );

  // Group CAREER_CATALOG into top 9 balanced academic clusters (FPT-inspired simplified layout)
  const majorClusters = useMemo(() => {
    const grouped = new Map<string, typeof CAREER_CATALOG>();
    for (const major of CAREER_CATALOG) {
      const key = resolveMajorSectorGroupLabel(
        major.name,
        major.isOfficialCode ? major.codeTT09 : undefined,
        major.sector
      );
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(major);
    }
    return Array.from(grouped.entries())
      .map(([sectorName, items]) => ({
        sectorName,
        items: items.slice().sort((a, b) => b.programCount - a.programCount),
      }))
      .sort((a, b) => b.items.length - a.items.length);
  }, []);

  const showcaseCards: ShowcaseCardItem[] = useMemo(
    () => [
      {
        id: 'wizard-34',
        eyebrow: 'BƯỚC 01 · CỐ VẤN 5 BƯỚC',
        title: 'Chẩn đoán nguyện vọng 34 Tỉnh/Thành',
        description:
          'Lọc toàn quốc hoặc từng tỉnh sau sáp nhập, đối chiếu học bạ/THPT và ngân sách.',
        metricLabel: '34 Tỉnh/Thành mới',
        ctaLabel: 'Mở Chẩn đoán 5 bước',
        onClick: () => onNavigate('co-van'),
      },
      {
        id: 'tuition-full-course',
        eyebrow: 'BƯỚC 02 · HỌC PHÍ & HỌC BỔNG',
        title: `Học phí ${totalCampusCount} Cơ sở & Cả Niên Khóa`,
        description:
          'Bấm chọn từng trường để xem học phí từng khối ngành, cả khóa học và học bổng.',
        metricLabel: `${totalCampusCount} cơ sở đào tạo`,
        ctaLabel: 'Tra cứu Học phí & Học bổng',
        onClick: () => onNavigate('hoc-phi'),
      },
      {
        id: 'cutoffs-10-100',
        eyebrow: 'BƯỚC 03 · ĐIỂM CHUẨN LỊCH SỬ',
        title: 'Thang 30, 40, 100 & Thang 10',
        description:
          'Tra cứu chính xác theo tổ hợp, năm và phân hiệu từng trường.',
        metricLabel: `${AUDITED_MAJOR_METHOD_SCORING_DB.length.toLocaleString('vi-VN')} chương trình`,
        ctaLabel: 'Xem Bảng Điểm chuẩn',
        onClick: () => onNavigate('diem-chuan'),
      },
    ],
    [onNavigate, totalCampusCount]
  );

  const triBlockItems: [TriBlockItem, TriBlockItem, TriBlockItem] = useMemo(
    () => [
      {
        id: 'tri-lead-map',
        eyebrow: 'MẠNG LƯỚI ĐA CƠ SỞ TOÀN QUỐC',
        title: 'Phân tách độc lập từng phân hiệu FPT, CMC, KMA, RMU, NTH theo Tỉnh/Thành',
        description:
          'Từ Hà Nội, Quảng Ninh, Ninh Bình đến Đà Nẵng, Cần Thơ, Quy Nhơn và TP.HCM — xem đúng học phí ưu đãi vùng, địa chỉ và cổng tuyển sinh riêng của từng cơ sở.',
        image: '/images/campuses/bka-hust.jpg',
        imageAlt: 'Khuôn viên đại học kỹ thuật trọng điểm tại Việt Nam',
        ctaLabel: 'Mở Bản đồ 34 Tỉnh/Thành',
        onClick: () => onNavigate('ban-do'),
      },
      {
        id: 'tri-right-combos',
        eyebrow: 'CHUẨN GDPT 2018',
        title: `Đối chiếu ${VERIFIED_COMBINATIONS_219.length} tổ hợp môn & chứng chỉ IELTS / SAT`,
        description:
          `Tra cứu nhanh môn thi tự chọn lớp 12 phù hợp với ${AUDITED_FORMULAS_LIBRARY.length} công thức tính điểm chuẩn Bộ GD&ĐT và ngưỡng sàn NĐ 116.`,
        image: '/images/campuses/neu-building.jpg',
        imageAlt: 'Tòa nhà giảng đường đại học khối kinh tế',
        ctaLabel: 'Xem 350 Tổ hợp',
        onClick: () => onNavigate('to-hop'),
      },
      {
        id: 'tri-right-sources',
        eyebrow: 'DANH BẠ BỘ GD&ĐT & PHÁP QUY',
        title: 'Liên kết đối chiếu trực tiếp Cổng Bộ GD&ĐT & Đề án từng trường',
        description:
          'Minh bạch phân loại Đề án PDF, Cổng tuyển sinh hay Website trường cùng danh bạ cơ sở giáo dục chính thức của Bộ GD&ĐT.',
        image: '/images/campuses/ctu-campus.jpg',
        imageAlt: 'Khuôn viên Đại học Cần Thơ vùng ĐBSCL',
        ctaLabel: 'Xem Kho Pháp quy & Bộ GD&ĐT',
        onClick: () => onNavigate('nguon-du-lieu'),
      },
    ],
    [onNavigate]
  );

  const campusStrip: HomeCampusStripItem[] = useMemo(() => {
    const base: HomeCampusStripItem[] = FEATURED_CAMPUSES.map((c) => ({
      key: c.code,
      code: c.code,
      shortName: c.shortName,
      name: c.name,
      city: c.city,
      tag: c.tag,
      image: c.image,
    }));
    return [
      ...base,
      {
        key: 'FPT_CAN_THO',
        code: 'FPT',
        campusId: 'FPT_CAN_THO',
        shortName: 'FPT Cần Thơ',
        name: 'Trường Đại học FPT – Phân hiệu Cần Thơ',
        city: 'Cần Thơ',
        tag: 'Công nghệ · AI · Học phí ưu đãi vùng ĐBSCL',
        image: null,
      },
      {
        key: 'QSB',
        code: 'QSB',
        shortName: 'Bách khoa ĐHQG-HCM',
        name: 'Trường Đại học Bách khoa (ĐHQG-HCM)',
        city: 'TP. Hồ Chí Minh',
        tag: 'Kỹ thuật · Công nghệ trọng điểm phía Nam',
        image: null,
      },
    ];
  }, []);

  const toggleClusterExpand = (sectorName: string) => {
    setExpandedClusterKeys((prev) => ({
      ...prev,
      [sectorName]: !prev[sectorName],
    }));
  };

  return (
    <div className="w-full">
      {/* Band 1: Spacious Centered Editorial Hero */}
      <HeroUniversityBanner
        onStartWizard={() => onNavigate('co-van')}
        onOpenSchools={() => onNavigate('truong')}
        onSelectSchool={onSelectSchool}
      />

      {/* Band 2: Audited institution ticker */}
      <Reveal distance={10}>
        <section
          aria-label="Danh sách trường đại học đối soát"
          className="w-full bg-surface-tint border-b border-[#CBD5E1]"
        >
          <div className="flex items-stretch">
            <div className="shrink-0 flex items-center gap-1.5 px-3 sm:px-5 py-2.5 bg-brand-deep text-white text-[10px] font-extrabold uppercase tracking-[0.1em]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{ACTIVE_PRIMARY_INSTITUTION_COUNT} Trường &amp; Học viện đối soát</span>
              <span className="sm:hidden">{ACTIVE_PRIMARY_INSTITUTION_COUNT} Trường</span>
            </div>
            <Marquee items={tickerSchools} speedSeconds={56} className="flex-1 py-2.5 px-3" />
          </div>
        </section>
      </Reveal>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-16 sm:space-y-20">
        {/* Band 3: FPT-Style Centered Editorial Header + Minimal Stats Grid */}
        <section aria-labelledby="home-stats-heading" className="space-y-8">
          <Reveal>
            <div className="max-w-3xl mx-auto text-center space-y-2.5">
              <div
                className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: 'var(--nx-accent-secondary, #0369A1)' }}
              >
                DỮ LIỆU CHÍNH QUY {ACTIVE_SEASON_YEAR}
              </div>
              <h2
                id="home-stats-heading"
                className="text-2xl sm:text-4xl font-extrabold tracking-tight text-brand-deep uppercase leading-tight"
              >
                QUY MÔ HỆ THỐNG{' '}
                <span style={{ color: 'var(--nx-accent-secondary, #0369A1)' }}>ĐẠI HỌC VIỆT NAM</span>
              </h2>
              <div
                className="font-mono text-xs font-extrabold tracking-[0.3em]"
                style={{ color: 'var(--nx-accent-slash, #0B66B2)' }}
                aria-hidden="true"
              >
                /////////
              </div>
              <button
                type="button"
                onClick={() => setShowStatsMore((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline cursor-pointer"
              >
                <span>{showStatsMore ? 'Thu gọn chi tiết quy chuẩn' : 'Xem thêm căn cứ pháp lý'}</span>
                {showStatsMore ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {showStatsMore && (
                <div className="space-y-1.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
                  <p>
                    Chuẩn hóa theo Thông tư 06/2026/TT-BGDĐT, Thông tư 09/2022 &amp; TT 74/2026, Nghị định 238/2025/NĐ-CP và 34 Tỉnh/Thành NQ 202/2025/QH15.
                  </p>
                  <p className="text-xs text-[#334155]">
                    Cơ cấu dữ liệu: <strong>{ACTIVE_PRIMARY_INSTITUTION_COUNT}</strong> Trường &amp; Học viện chính quy (gồm trường/khoa thành viên ĐHQG &amp; Đại học Vùng) +{' '}
                    <strong>{ACTIVE_BRANCH_CODE_COUNT}</strong> phân hiệu có mã tuyển sinh riêng +{' '}
                    <strong>{EXTRA_SHARED_CODE_CAMPUS_COUNT}</strong> cơ sở/khu vực dùng chung mã ={' '}
                    <strong>{totalCampusCount} cơ sở đang tuyển sinh</strong> (không tính 2 mã cũ đã sáp nhập/trùng).
                  </p>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="grid grid-cols-1 lg:grid-cols-12 border border-hairline rounded-[2px] bg-white overflow-hidden">
              {/* Lead Stat Block */}
              <button
                type="button"
                onClick={() => onNavigate('truong')}
                className="lg:col-span-4 p-6 sm:p-8 bg-brand-deep text-white text-left flex flex-col justify-between gap-5 cursor-pointer hover:opacity-95 transition-opacity"
              >
                <div className="space-y-2">
                  <div
                    className="text-[11px] font-bold uppercase tracking-[0.14em]"
                    style={{ color: 'var(--nx-hero-highlight, #7DD3FC)' }}
                  >
                    DANH BẠ QUỐC GIA CHÍNH QUY
                  </div>
                  <div className="text-5xl sm:text-6xl font-extrabold tabular-nums">
                    <CountUp value={ACTIVE_PRIMARY_INSTITUTION_COUNT} />
                  </div>
                  <div className="text-base sm:text-lg font-extrabold text-white">
                    Trường &amp; Học viện · {totalCampusCount} Cơ sở
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider"
                  style={{ color: 'var(--nx-hero-subtle, #BAE6FD)' }}
                >
                  <span>Mở danh bạ {ACTIVE_PRIMARY_INSTITUTION_COUNT} Trường</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>

              {/* 4 Supporting Metric Blocks (large KPIs, concise labels) */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-hairline">
                <div className="divide-y divide-hairline">
                  <button
                    type="button"
                    onClick={() => onNavigate('diem-chuan')}
                    className="w-full p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="text-4xl sm:text-5xl font-extrabold text-brand-deep tabular-nums">
                      <CountUp value={AUDITED_MAJOR_METHOD_SCORING_DB.length} suffix="+" />
                    </div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-brand">
                      DỮ LIỆU NGÀNH XÉT TUYỂN
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('ban-do')}
                    className="w-full p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer space-y-1.5"
                  >
                    <div
                      className="text-4xl sm:text-5xl font-extrabold tabular-nums"
                      style={{ color: 'var(--nx-accent-secondary, #0369A1)' }}
                    >
                      <CountUp value={34} />
                    </div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-brand">
                      TỈNH/THÀNH MỚI (NQ 202/2025)
                    </div>
                  </button>
                </div>

                <div className="divide-y divide-hairline">
                  <button
                    type="button"
                    onClick={() => onNavigate('to-hop')}
                    className="w-full p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="text-4xl sm:text-5xl font-extrabold text-brand-deep tabular-nums">
                      <CountUp value={VERIFIED_COMBINATIONS_219.length} />
                    </div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-brand">
                      TỔ HỢP MÔN GDPT 2018
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('tinh-diem')}
                    className="w-full p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer space-y-1.5"
                  >
                    <div
                      className="text-4xl sm:text-5xl font-extrabold tabular-nums"
                      style={{ color: 'var(--nx-accent-slash, #0B66B2)' }}
                    >
                      <CountUp value={AUDITED_FORMULAS_LIBRARY.length} />
                    </div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-brand">
                      CÔNG THỨC QUY ĐỔI TT 06
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Band 4: Video 1 — 3-Card Focus Showcase */}
        <ThreeCardShowcase
          title="BA CÔNG CỤ TRỌNG TÂM DÀNH CHO THÍ SINH 2026–2027"
          subtitle="Thiết kế theo luồng ra quyết định thực tế: Chọn đúng tỉnh/vùng → Dự trù học phí cả khóa → Đối chiếu điểm chuẩn đa thang điểm."
          cards={showcaseCards}
        />

        {/* Band 5: Simplified Centered FPT-Style Major Cluster Columns */}
        <section aria-labelledby="home-clusters-heading" className="space-y-8">
          <Reveal>
            <div className="max-w-3xl mx-auto text-center space-y-2.5">
              <div
                className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: 'var(--nx-accent-secondary, #0369A1)' }}
              >
                DANH MỤC NGÀNH CHUẨN TT 09 &amp; TT 74
              </div>
              <h2
                id="home-clusters-heading"
                className="text-2xl sm:text-4xl font-extrabold tracking-tight text-brand-deep uppercase leading-tight"
              >
                CÁC KHỐI NGÀNH{' '}
                <span style={{ color: 'var(--nx-accent-secondary, #0369A1)' }}>ĐÀO TẠO CHÍNH QUY</span>
              </h2>
              <div
                className="font-mono text-xs font-extrabold tracking-[0.3em]"
                style={{ color: 'var(--nx-accent-slash, #0B66B2)' }}
                aria-hidden="true"
              >
                /////////
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {majorClusters.map((cluster, cIdx) => {
              const isExpanded = Boolean(expandedClusterKeys[cluster.sectorName]);
              const visibleItems = isExpanded ? cluster.items : cluster.items.slice(0, 4);
              const hiddenCount = Math.max(0, cluster.items.length - 4);
              return (
                <Reveal key={cluster.sectorName} delay={Math.min(cIdx * 0.04, 0.24)}>
                  <article className="h-full rounded-[2px] border border-hairline bg-white flex flex-col justify-between overflow-hidden">
                    <div>
                      {/* Solid Brand Header Block */}
                      <div className="px-5 py-4 bg-brand-deep text-white flex items-center justify-between gap-3">
                        <h3 className="text-sm font-extrabold uppercase tracking-wide leading-snug">
                          {cluster.sectorName}
                        </h3>
                        <span className="shrink-0 px-2 py-0.5 rounded-[2px] bg-white/15 font-mono text-[11px] font-bold tabular-nums">
                          {cluster.items.length} ngành
                        </span>
                      </div>

                      {/* Vertical Hairline Connector List (4 visible initially) */}
                      <div className="p-5">
                        <ul className="border-l-2 border-brand-tint pl-4 space-y-2.5">
                          {visibleItems.map((major) => (
                            <li key={major.id}>
                              <button
                                type="button"
                                onClick={() => onNavigate('nganh-detail', getSelectableMajorKey(major))}
                                className="w-full text-left group flex items-start justify-between gap-2 cursor-pointer"
                              >
                                <span className="text-xs sm:text-[13px] font-semibold text-[#0F172A] group-hover:text-brand group-hover:underline leading-snug">
                                  {major.name}
                                </span>
                                <span className="shrink-0 font-mono text-[10px] font-bold text-[#475569] bg-[#F8FAFC] border border-hairline px-1.5 py-0.5 rounded-[2px]">
                                  {major.codeTT09}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {hiddenCount > 0 && (
                      <div className="px-5 py-3 border-t border-hairline bg-[#F8FAFC] flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => toggleClusterExpand(cluster.sectorName)}
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-deep hover:underline cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              <span>Thu gọn danh sách</span>
                              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                            </>
                          ) : (
                            <>
                              <span>Xem thêm (+{hiddenCount} ngành)</span>
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('nganh')}
                          className="text-[11px] font-semibold text-[#475569] hover:text-brand-deep cursor-pointer"
                        >
                          Mở toàn bộ →
                        </button>
                      </div>
                    )}
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('nganh')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] border border-brand bg-surface-tint hover:bg-brand hover:text-white text-brand-deep font-bold text-xs cursor-pointer transition-colors"
            >
              <span>Xem đầy đủ {CAREER_CATALOG.length} mã ngành &amp; Chương trình đào tạo</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('thi-truong')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] border border-hairline bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-bold text-xs cursor-pointer transition-colors"
            >
              <span>Xu hướng Lao động &amp; Phân luồng 2027</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Band 6: Video 2 — Asymmetric Tri-Block Institutional Showcase */}
        <AsymmetricTriBlock
          title="KHÁM PHÁ HỆ THỐNG ĐỐI SOÁT ĐA CHIỀU"
          subtitle="Từ phân hiệu địa phương, tổ hợp môn GDPT 2018 đến nguồn pháp quy chính thức từ Cổng thông tin Bộ GD&ĐT."
          items={triBlockItems}
        />

        {/* Band 7: Unclipped 4-Column Campus Showcase Grid */}
        <Reveal>
          <section aria-labelledby="home-campuses-heading" className="space-y-6">
            <div className="max-w-3xl mx-auto text-center space-y-2">
              <div
                className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: 'var(--nx-accent-secondary, #0369A1)' }}
              >
                ĐẠI HỌC ĐẦU NGÀNH &amp; PHÂN HIỆU
              </div>
              <h2
                id="home-campuses-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-deep uppercase"
              >
                TRƯỜNG NỔI BẬT{' '}
                <span style={{ color: 'var(--nx-accent-secondary, #0369A1)' }}>TOÀN QUỐC &amp; CẦN THƠ</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-hairline rounded-[2px] bg-white">
              {campusStrip.map((campus, idx) => {
                const isActive = activeCampusIndex === idx;
                return (
                  <div
                    key={campus.key}
                    onMouseEnter={() => setActiveCampusIndex(idx)}
                    onFocusCapture={() => setActiveCampusIndex(idx)}
                    className={`border-b border-r border-hairline transition-colors ${
                      isActive ? 'bg-surface-tint' : 'bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSchool(campus.code, campus.campusId)}
                      className="w-full h-full p-5 text-left flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-[2px] bg-brand-deep text-white font-mono font-extrabold text-xs whitespace-nowrap shrink-0">
                            {campus.campusId ? campus.shortName : campus.code}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569] shrink-0">
                            <MapPin
                              className="w-3 h-3"
                              style={{ color: 'var(--nx-accent-secondary, #0369A1)' }}
                              aria-hidden="true"
                            />
                            <span>{campus.city}</span>
                          </span>
                        </div>
                        <h3 className="font-extrabold text-sm text-[#0F172A] leading-snug">
                          {campus.name}
                        </h3>
                      </div>

                      <div className="pt-2 border-t border-hairline flex items-center justify-between text-[11px] font-bold text-brand-deep">
                        <span>{campus.campusId ? 'Mở hồ sơ phân hiệu' : 'Xem hồ sơ trường'}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </Reveal>

        {/* Band 8: 6-Milestone 2027 Timeline */}
        <Reveal>
          <section aria-labelledby="home-timeline-heading" className="space-y-6 pb-4">
            <div className="max-w-3xl mx-auto text-center space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand">
                LỘ TRÌNH THỜI GIAN CHÍNH THỨC
              </div>
              <h2
                id="home-timeline-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-deep uppercase"
              >
                CÁC MỐC TUYỂN SINH TRỌNG YẾU {ACTIVE_SEASON_YEAR}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                Theo dõi các kỳ thi ĐGNL/ĐGTD, hạn đăng ký nguyện vọng Bộ GD&amp;ĐT và xác nhận nhập học trực tuyến.
              </p>
            </div>

            <div className="border border-hairline rounded-[2px] overflow-hidden bg-white">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 -mr-[1px] -mb-[1px]">
                {featuredMilestones.map(({ milestone, badge }) => {
                  const dm = formatDayMonthBlock(milestone.startDate);
                  return (
                    <article
                      key={milestone.id}
                      className="p-5 border-r border-b border-hairline flex items-start gap-4 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <div className="shrink-0 w-14 text-center rounded-[2px] border border-brand-tint bg-surface-tint py-2">
                        <div className="font-mono text-lg font-extrabold text-brand-deep leading-none">
                          {dm.day}
                        </div>
                        <div className="text-[10px] font-bold uppercase text-brand mt-1">
                          {dm.month}
                        </div>
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-bold ${
                              badge.tone === 'open'
                                ? 'bg-[#DCFCE7] text-[#166534]'
                                : badge.tone === 'upcoming'
                                  ? 'bg-[#FEF3C7] text-[#92400E]'
                                  : 'bg-[#F1F5F9] text-[#475569]'
                            }`}
                          >
                            {badge.label}
                          </span>
                          <span className="font-mono text-[10px] text-[#475569]">
                            {milestone.dateRange}
                          </span>
                        </div>
                        <h3 className="text-xs font-extrabold text-[#0F172A] leading-snug">
                          {milestone.title}
                        </h3>
                        <p className="text-[11px] text-[#475569] leading-relaxed">
                          {milestone.actionRequired}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => onNavigate('lich-thi')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-deep hover:underline cursor-pointer"
              >
                <span>Xem toàn bộ lịch tuyển sinh &amp; ĐGNL/ĐGTD 2026–2027</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </section>
        </Reveal>

        {/* Band 9: Concise FPTU-Style FAQ Accordion */}
        <section aria-labelledby="home-faq-heading" className="space-y-4 pb-4">
          <div className="max-w-3xl mx-auto text-center space-y-1.5">
            <div
              className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
              style={{ color: 'var(--nx-accent-slash, #0B66B2)' }}
            >
              GIẢI ĐÁP NHANH
            </div>
            <h2
              id="home-faq-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-deep uppercase"
            >
              CÂU HỎI THƯỜNG GẶP
            </h2>
          </div>

          <div className="max-w-4xl mx-auto border border-hairline rounded-[2px] divide-y divide-hairline bg-white">
            {[
              {
                q: 'Điểm sàn xét tuyển Đại học 2026–2027 theo TT 06/2026 quy định thế nào?',
                a: 'Tổng 3 môn đạt tối thiểu 15,00/30 (không môn nào ≤ 1,0đ), tối đa 15 nguyện vọng; riêng nhóm Sư phạm & Công an áp dụng ngưỡng riêng.',
              },
              {
                q: 'Tra cứu trường theo 34 tỉnh mới hay 63 tỉnh cũ?',
                a: 'Cả hai: bạn có thể chọn 34 tỉnh mới theo NQ 202/2025 hoặc gõ tên tỉnh cũ (VD: Bình Định, Hà Nam, Sóc Trăng) để lọc chính xác cơ sở.',
              },
              {
                q: 'Làm sao phân biệt học phí cả khóa và học bổng từng trường?',
                a: 'Vào mục Học phí hoặc trang chi tiết trường (tab Học phí & Học bổng) để xem học phí từng khối ngành, chi phí toàn khóa và link nộp học bổng chính thức.',
              },
              {
                q: 'Khi nào nên dùng Bộ câu hỏi 10 câu để so sánh trường?',
                a: 'Sau khi lưu 2+ trường vào Bảng so sánh, bấm "Bộ câu hỏi để so sánh" để Groq AI chấm điểm phù hợp theo nhà ở, ngân sách và hồ sơ Holland/MBTI.',
              },
            ].map((item, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(open ? null : idx)}
                    aria-expanded={open}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left font-bold text-xs sm:text-sm text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {open ? (
                      <ChevronUp className="w-4 h-4 text-brand shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
                    )}
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-xs text-[#475569] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
