import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, MapPin, ShieldCheck } from 'lucide-react';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import { ADMISSIONS_TIMELINE_2027 } from '../../data/admissionsSchedule2026';
import { FEATURED_CAMPUSES } from '../../data/featuredCampuses';
import { CAREER_CATALOG, getSelectableMajorKey } from '../../services/careerCatalog';
import { getAllCampusDirectoryEntries } from '../../utils/campusDirectoryEntries';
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
  const [activeCampusIndex, setActiveCampusIndex] = useState(0);

  const totalCampusCount = useMemo(() => getAllCampusDirectoryEntries().length, []);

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
      .sort((a, b) => b.items.length - a.items.length)
      .slice(0, 9);
  }, []);

  const showcaseCards: ShowcaseCardItem[] = useMemo(
    () => [
      {
        id: 'wizard-34',
        eyebrow: 'BƯỚC 01 · TƯ VẤN CÁ NHÂN HÓA',
        title: 'Chẩn đoán nguyện vọng theo 34 Tỉnh/Thành & 5 Vùng',
        description:
          'Lọc toàn quốc hoặc từng tỉnh sau sáp nhập NQ 202/2025, kết hợp học lực, tổ hợp môn GDPT 2018 và ngân sách gia đình để đề xuất chiến lược AN TOÀN – KHẢ THI – ĐỘT PHÁ.',
        metricLabel: '34 Tỉnh/Thành mới',
        ctaLabel: 'Mở Chẩn đoán 4 bước',
        onClick: () => onNavigate('co-van'),
      },
      {
        id: 'tuition-full-course',
        eyebrow: 'BƯỚC 02 · TÀI CHÍNH MINH BẠCH',
        title: 'Tra cứu Học phí 317+ Cơ sở & Cả Niên Khóa',
        description:
          'Bấm vào từng trường hoặc phân hiệu để mở bảng học phí theo từng khối ngành: chi phí 1 năm học, tổng học phí cả khóa (3–6 năm) và tùy chọn cộng sinh hoạt phí.',
        metricLabel: `${totalCampusCount} cơ sở đào tạo`,
        ctaLabel: 'Tra cứu Học phí toàn khóa',
        onClick: () => onNavigate('hoc-phi'),
      },
      {
        id: 'cutoffs-10-100',
        eyebrow: 'BƯỚC 03 · ĐỐI SOÁT ĐIỂM CHUẨN',
        title: 'Điểm chuẩn Thang 30, 40, 100 & Thang 10 (BUV / RMU)',
        description:
          'Đối soát chính xác theo từng phân hiệu tỉnh/thành, phân biệt rõ điểm ĐGNL, THPT và thang 10 quốc tế cùng link Đề án / Cổng tuyển sinh chuẩn hóa.',
        metricLabel: `${AUDITED_MAJOR_METHOD_SCORING_DB.length.toLocaleString('vi-VN')} bản ghi`,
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
          'Tra cứu nhanh môn thi tự chọn lớp 12 phù hợp với 36 công thức tính điểm chuẩn Bộ GD&ĐT và ngưỡng sàn NĐ 116.',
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
              <span className="hidden sm:inline">300 Trường ĐH đối soát</span>
              <span className="sm:hidden">300 ĐH</span>
            </div>
            <Marquee items={tickerSchools} speedSeconds={56} className="flex-1 py-2.5 px-3" />
          </div>
        </section>
      </Reveal>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-16 sm:space-y-20">
        {/* Band 3: FPT-Style Centered Editorial Header + Asymmetric Stats Grid */}
        <section aria-labelledby="home-stats-heading" className="space-y-8">
          <Reveal>
            <div className="max-w-3xl mx-auto text-center space-y-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand">
                HỆ SINH THÁI DỮ LIỆU CHÍNH QUY {ACTIVE_SEASON_YEAR}
              </div>
              <h2
                id="home-stats-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-brand-deep uppercase leading-tight"
              >
                QUY MÔ ĐỐI SOÁT TOÀN DIỆN HỆ THỐNG ĐẠI HỌC VIỆT NAM
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Chuẩn hóa theo Quy chế tuyển sinh mới nhất, Nghị định 238/2025 về khung trần học phí và Danh bạ 34 Tỉnh/Thành sau sáp nhập NQ 202/2025.
              </p>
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
                  <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">
                    DANH BẠ QUỐC GIA CHÍNH QUY
                  </div>
                  <div className="font-mono text-4xl sm:text-5xl font-extrabold tabular-nums">
                    <CountUp value={300} />
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white">
                    Trường Đại học &amp; Học viện trên 34 Tỉnh/Thành
                  </div>
                  <p className="text-xs text-white/85 leading-relaxed">
                    Mở rộng thành <strong>{totalCampusCount} cơ sở đào tạo độc lập</strong>, tách rõ từng phân hiệu tỉnh/thành (FPT 5 cơ sở, CMC, RMU, KTS, KMA...).
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FED7AA]">
                  <span>Khám phá 300 Trường &amp; Phân hiệu</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>

              {/* 4 Supporting Metric Blocks */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-hairline">
                <div className="divide-y divide-hairline">
                  <button
                    type="button"
                    onClick={() => onNavigate('diem-chuan')}
                    className="w-full p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="font-mono text-3xl sm:text-4xl font-extrabold text-brand-deep tabular-nums">
                      <CountUp value={AUDITED_MAJOR_METHOD_SCORING_DB.length} suffix="+" />
                    </div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand">
                      BẢN GHI NGÀNH XÉT TUYỂN
                    </div>
                    <p className="text-xs text-[#475569]">
                      Điểm chuẩn, phương thức, thang điểm 30/40/100/10 và đường dẫn đề án đối soát.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('ban-do')}
                    className="w-full p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="font-mono text-3xl sm:text-4xl font-extrabold text-brand-deep tabular-nums">
                      <CountUp value={34} />
                    </div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand">
                      TỈNH/THÀNH MỚI (NQ 202/2025)
                    </div>
                    <p className="text-xs text-[#475569]">
                      Hỗ trợ tra cứu song song tên tỉnh mới và tỉnh cũ (Cần Thơ, Bình Định, Thừa Thiên Huế...).
                    </p>
                  </button>
                </div>

                <div className="divide-y divide-hairline">
                  <button
                    type="button"
                    onClick={() => onNavigate('to-hop')}
                    className="w-full p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="font-mono text-3xl sm:text-4xl font-extrabold text-brand-deep tabular-nums">
                      <CountUp value={VERIFIED_COMBINATIONS_219.length} />
                    </div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand">
                      TỔ HỢP MÔN GDPT 2018
                    </div>
                    <p className="text-xs text-[#475569]">
                      Đối chiếu môn bắt buộc + tự chọn lớp 12 vào đúng tổ hợp xét tuyển của từng trường.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('tinh-diem')}
                    className="w-full p-6 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="font-mono text-3xl sm:text-4xl font-extrabold text-brand-deep tabular-nums">
                      <CountUp value={36} />
                    </div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand">
                      CÔNG THỨC QUY ĐỔI CHUẨN TT 06
                    </div>
                    <p className="text-xs text-[#475569]">
                      Tính điểm THPT, học bạ, ĐGNL và cộng điểm ưu tiên khu vực/đối tượng theo TT 06/2026.
                    </p>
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
            <div className="max-w-3xl mx-auto text-center space-y-3">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand">
                DANH MỤC NGÀNH CHUẨN TT 09 &amp; TT 74
              </div>
              <h2
                id="home-clusters-heading"
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-brand-deep uppercase leading-tight"
              >
                CÁC KHỐI NGÀNH ĐÀO TẠO ĐẠI HỌC CHÍNH QUY
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Phân nhóm trực quan từ {CAREER_CATALOG.length} mã ngành cấp IV — bấm trực tiếp vào tên ngành để xem tổ hợp môn, trường đào tạo và khung chương trình.
              </p>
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
                                  {major.isOfficialCode ? major.codeTT09 : `${major.institutionCodes.length} trường`}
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

          <div className="text-center">
            <button
              type="button"
              onClick={() => onNavigate('nganh')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] border border-brand bg-surface-tint hover:bg-brand hover:text-white text-brand-deep font-bold text-xs cursor-pointer transition-colors"
            >
              <span>Xem đầy đủ {CAREER_CATALOG.length} mã ngành &amp; Chương trình đào tạo</span>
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

        {/* Band 7: Interactive 8-Campus Expandable Strip */}
        <Reveal>
          <section aria-labelledby="home-campuses-heading" className="space-y-6">
            <div className="max-w-3xl mx-auto text-center space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand">
                ĐẠI HỌC ĐẦU NGÀNH &amp; PHÂN HIỆU TIÊU BIỂU
              </div>
              <h2
                id="home-campuses-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-brand-deep uppercase"
              >
                TRƯỜNG NỔI BẬT TOÀN QUỐC &amp; CẦN THƠ
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                Chọn hoặc di chuột qua từng cơ sở để xem thông tin nhanh và mở thẳng hồ sơ 8 mục (bao gồm mục Lý do nên chọn trường).
              </p>
            </div>

            <div className="flex flex-col lg:flex-row border border-hairline rounded-[2px] overflow-hidden bg-white">
              {campusStrip.map((campus, idx) => {
                const isActive = activeCampusIndex === idx;
                return (
                  <div
                    key={campus.key}
                    onMouseEnter={() => setActiveCampusIndex(idx)}
                    onFocusCapture={() => setActiveCampusIndex(idx)}
                    className={`relative border-b lg:border-b-0 lg:border-r last:border-b-0 last:border-r-0 border-hairline transition-all duration-300 ${
                      isActive ? 'lg:flex-[2.4] bg-surface-tint' : 'lg:flex-1 bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSchool(campus.code, campus.campusId)}
                      className="w-full h-full p-5 text-left flex flex-col justify-between gap-4 cursor-pointer"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-[2px] bg-brand-deep text-white font-mono font-extrabold text-xs">
                            {campus.campusId ? campus.shortName : campus.code}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569]">
                            <MapPin className="w-3 h-3 text-brand" aria-hidden="true" />
                            <span>{campus.city}</span>
                          </span>
                        </div>
                        <h3 className="font-extrabold text-sm text-[#0F172A] leading-snug">
                          {campus.name}
                        </h3>
                        {isActive && (
                          <p className="text-xs text-[#334155] leading-relaxed">
                            {campus.tag}
                          </p>
                        )}
                      </div>

                      {campus.image && isActive && (
                        <div className="h-28 w-full rounded-[2px] overflow-hidden border border-hairline bg-[#0F172A]">
                          <img
                            src={campus.image}
                            alt={`Khuôn viên ${campus.name}`}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      <div className="pt-2 border-t border-hairline flex items-center justify-between text-[11px] font-bold text-brand-deep">
                        <span>{campus.campusId ? 'Mở hồ sơ phân hiệu' : 'Xem hồ sơ 8 mục'}</span>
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
                        <p className="text-[11px] text-[#475569] leading-relaxed line-clamp-2">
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
      </div>
    </div>
  );
};
