import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calculator,
  Calendar,
  ChevronRight,
  Compass,
  Layers,
  MapPin,
} from 'lucide-react';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import { ADMISSIONS_TIMELINE_2027 } from '../../data/admissionsSchedule2026';
import { getMilestoneRealtimeBadge } from '../../utils/scheduleHelpers';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import type { ViewRoute } from '../../utils/router';
import { SectionHeader } from '../../ui/SectionHeader';
import { HeroUniversityBanner } from './HeroUniversityBanner';
import { GuidanceWizard } from './GuidanceWizard';

interface HomePageProps {
  onNavigate: (route: ViewRoute, param?: string) => void;
  onSelectSchool: (schoolCode: string) => void;
  onOpenAIChat: (query?: string) => void;
}

const SPOTLIGHT_CAMPUS_IMAGE =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/%C4%90%E1%BA%A1i_h%E1%BB%8Dc_B%C3%A1ch_khoa_H%C3%A0_N%E1%BB%99i_01.JPG/1280px-%C4%90%E1%BA%A1i_h%E1%BB%8Dc_B%C3%A1ch_khoa_H%C3%A0_N%E1%BB%99i_01.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail';

const QUICK_ACCESS_LINKS: Array<{
  route: ViewRoute;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    route: 'home',
    title: 'Cố vấn chọn ngành',
    subtitle: 'Holland 60 câu & MBTI',
    icon: Compass,
  },
  {
    route: 'to-hop',
    title: `${VERIFIED_COMBINATIONS_219.length} Tổ hợp môn`,
    subtitle: 'Tra cứu đa chiều GDPT 2018',
    icon: Layers,
  },
  {
    route: 'truong',
    title: `${AUDITED_INSTITUTIONS_300.length} Trường & Học phần`,
    subtitle: 'CTĐT & điểm chuẩn đối soát',
    icon: Building2,
  },
  {
    route: 'tinh-diem',
    title: 'Máy tính điểm THPT/ĐGNL',
    subtitle: '36 công thức & 6 ngoại ngữ',
    icon: Calculator,
  },
  {
    route: 'ban-do',
    title: 'Bản đồ 34 tỉnh/thành',
    subtitle: '314 cơ sở & alias tỉnh cũ',
    icon: MapPin,
  },
  {
    route: 'lich-thi',
    title: `Lịch tuyển sinh ${ACTIVE_SEASON_YEAR}`,
    subtitle: 'Đếm ngược UTC+7 & 14 kỳ thi',
    icon: Calendar,
  },
];

function formatDayMonthBlock(isoDate: string): { day: string; month: string } {
  const parts = String(isoDate || '').split('-');
  if (parts.length !== 3) return { day: '--', month: 'THG --' };
  return {
    day: parts[2],
    month: `THG ${parts[1]}`,
  };
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectSchool,
  onOpenAIChat,
}) => {
  const [spotlightImgFailed, setSpotlightImgFailed] = useState(false);

  const scrollToWizard = () => {
    const el = document.getElementById('nx-guidance-wizard');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const featuredMilestones = useMemo(() => {
    const withStatus = ADMISSIONS_TIMELINE_2027.map((m) => ({
      milestone: m,
      badge: getMilestoneRealtimeBadge(m),
    }));
    const activeOrUpcoming = withStatus.filter((x) => x.badge.tone !== 'past');
    const source = activeOrUpcoming.length >= 5 ? activeOrUpcoming : withStatus;
    const critical = source.filter((x) => x.milestone.isCritical);
    if (critical.length >= 5) return critical.slice(0, 5);
    return source.slice(0, 5);
  }, []);

  return (
    <div className="w-full">
      {/* Band 1: Full-Bleed Edge-to-Edge Real Campus Photography Hero (0px top gap) */}
      <HeroUniversityBanner
        onStartWizard={scrollToWizard}
        onOpenSchools={() => onNavigate('truong')}
      />

      {/* Band 2: Full-Bleed Utility Strip (#EFF6FF / --nx-surface-strip, symmetric 1px grid hairlines, zero cards) */}
      <section
        aria-label="Truy cập nhanh các chức năng cổng tuyển sinh"
        className="w-full bg-surface-tint border-y border-[#CBD5E1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-[1px] bg-[#CBD5E1] border-x border-[#CBD5E1]">
            {QUICK_ACCESS_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    if (item.route === 'home') scrollToWizard();
                    else onNavigate(item.route);
                  }}
                  className="group bg-surface-tint hover:bg-white px-3.5 py-3.5 text-left transition-colors cursor-pointer flex flex-col gap-1"
                >
                  <div className="flex items-center gap-1.5 text-brand-deep">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-extrabold leading-snug group-hover:underline">
                      {item.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#475569] leading-snug pl-5.5">
                    {item.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3: Full-Bleed Flat 4-Column Audited KPI Ledger */}
      <section
        aria-label="Quy mô cơ sở dữ liệu tuyển sinh đối soát"
        className="w-full bg-white border-b border-hairline"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-[1px] bg-hairline border-x border-hairline">
            <div className="bg-white px-4 py-3.5 flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wide">
                BẢN GHI NGÀNH XÉT TUYỂN
              </span>
              <span className="font-mono font-extrabold text-lg text-brand-deep tabular-nums">
                {AUDITED_MAJOR_METHOD_SCORING_DB.length.toLocaleString('vi-VN')}
              </span>
            </div>
            <div className="bg-white px-4 py-3.5 flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wide">
                Trường ĐH đối soát
              </span>
              <span className="font-mono font-extrabold text-lg text-brand-deep tabular-nums">
                {AUDITED_INSTITUTIONS_300.length}
              </span>
            </div>
            <div className="bg-white px-4 py-3.5 flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wide">
                Tổ hợp môn MOET
              </span>
              <span className="font-mono font-extrabold text-lg text-brand-deep tabular-nums">
                {VERIFIED_COMBINATIONS_219.length}
              </span>
            </div>
            <div className="bg-white px-4 py-3.5 flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wide">
                Đơn vị tỉnh/thành
              </span>
              <span className="font-mono font-extrabold text-lg text-brand-deep tabular-nums">
                34
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Asymmetric 65% / 35% Editorial Spotlight & Dated Admissions Bulletins */}
      <section
        aria-label="Tiêu điểm tuyển sinh và Thông báo mốc thời gian"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[65fr_35fr] gap-7 items-start">
          {/* Left 65%: Tiêu điểm Tuyển sinh & Đào tạo 2027 */}
          <div className="space-y-4">
            <SectionHeader
              title={`Tiêu điểm Tuyển sinh & Đào tạo ${ACTIVE_SEASON_YEAR}`}
              actionLabel="Xem toàn bộ 300 trường"
              onAction={() => onNavigate('truong')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
              {/* 4:3 Verified Campus Spotlight Photo */}
              <div className="sm:col-span-6 space-y-2">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-hairline bg-brand-navy">
                  {spotlightImgFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white">
                      <span className="font-extrabold tracking-widest text-sm">ĐH BÁCH KHOA HÀ NỘI</span>
                      <span className="text-xs text-white/80 mt-1">Cổng thông tin tuyển sinh đại học chính quy</span>
                    </div>
                  ) : (
                    <img
                      src={SPOTLIGHT_CAMPUS_IMAGE}
                      alt="Khuôn viên Đại học Bách khoa Hà Nội"
                      loading="eager"
                      decoding="async"
                      onError={() => setSpotlightImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="text-[11px] text-[#475569] flex items-center justify-between gap-2">
                  <span>Khuôn viên ĐH Bách khoa Hà Nội (BKA)</span>
                  <button
                    type="button"
                    onClick={() => onSelectSchool('BKA')}
                    className="font-bold text-brand hover:underline cursor-pointer shrink-0"
                  >
                    Hồ sơ BKA ›
                  </button>
                </div>
              </div>

              {/* Hairline-Divided Editorial Index Links */}
              <div className="sm:col-span-6 flex flex-col justify-between divide-y divide-hairline border-y border-hairline">
                <button
                  type="button"
                  onClick={() => onNavigate('to-hop')}
                  className="py-3 text-left group cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-extrabold text-brand-deep group-hover:underline">
                      350 Tổ hợp GDPT 2018
                    </div>
                    <p className="text-[11px] text-[#475569] leading-relaxed">
                      Tra cứu đầy đủ tổ hợp truyền thống, môn Công nghệ/Tin học/GDKT&amp;PL và cặp chuyển đổi GDCD.
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('nganh', 'curriculum')}
                  className="py-3 text-left group cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-extrabold text-brand-deep group-hover:underline">
                      Học phần &amp; CTĐT kiểu CTU
                    </div>
                    <p className="text-[11px] text-[#475569] leading-relaxed">
                      Xem khung chương trình đào tạo, mã học phần, số tín chỉ và học phần tiên quyết theo Khoa/Ngành.
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('tinh-diem')}
                  className="py-3 text-left group cursor-pointer flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-extrabold text-brand-deep group-hover:underline">
                      Máy tính điểm F01–F36
                    </div>
                    <p className="text-[11px] text-[#475569] leading-relaxed">
                      Tính điểm THPT, ĐGNL HSA/V-ACT, ĐGTD TSA, bài thi BCA, 6 ngoại ngữ &amp; giảm trừ TT 06/2026.
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right 35%: Thông báo & Mốc 2027 (Authentic DD/MM Date Blocks) */}
          <div className="space-y-4">
            <SectionHeader
              title={`Thông báo & Mốc ${ACTIVE_SEASON_YEAR}`}
              actionLabel="Xem đầy đủ 12 mốc"
              onAction={() => onNavigate('lich-thi')}
            />

            <div className="border border-hairline rounded-[2px] bg-white divide-y divide-hairline">
              {featuredMilestones.map(({ milestone, badge }) => {
                const { day, month } = formatDayMonthBlock(milestone.startDate);
                return (
                  <button
                    key={milestone.id}
                    type="button"
                    onClick={() => onNavigate('lich-thi')}
                    className="w-full p-3 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-start gap-3"
                  >
                    <div className="w-12 shrink-0 border border-[#CBD5E1] rounded-[2px] overflow-hidden text-center">
                      <div className="bg-brand-deep text-white text-[9px] font-bold uppercase py-0.5 tracking-wider">
                        {month}
                      </div>
                      <div className="bg-surface-tint text-brand-deep font-mono font-extrabold text-sm py-1 tabular-nums">
                        {day}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`px-1.5 py-0.5 rounded-[2px] border text-[10px] font-bold ${badge.badgeClass}`}>
                          {badge.label}
                        </span>
                        <span className="text-[10px] font-mono text-[#475569] tabular-nums">
                          {milestone.dateRange}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#0F172A] leading-snug line-clamp-2">
                        {milestone.title}
                      </div>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => onNavigate('lich-thi')}
                className="w-full px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-surface-tint text-xs font-bold text-brand-deep flex items-center justify-between cursor-pointer"
              >
                <span>Xem đầy đủ {ADMISSIONS_TIMELINE_2027.length} mốc &amp; 14 kỳ thi riêng</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: 4-Step Guidance Wizard */}
      <div id="nx-guidance-wizard" className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <GuidanceWizard
          onSelectSchool={onSelectSchool}
          onNavigateToCombos={() => onNavigate('to-hop')}
          onNavigateToPathways={() => onNavigate('thi-truong')}
          onOpenAIChat={onOpenAIChat}
        />
      </div>
    </div>
  );
};
