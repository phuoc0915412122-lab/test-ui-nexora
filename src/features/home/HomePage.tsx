import React, { useMemo } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import { ADMISSIONS_TIMELINE_2027 } from '../../data/admissionsSchedule2026';
import { getMilestoneRealtimeBadge } from '../../utils/scheduleHelpers';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import type { ViewRoute } from '../../utils/router';
import { SectionHeader } from '../../ui/SectionHeader';
import { Reveal } from '../../ui/motion/Reveal';
import { CountUp } from '../../ui/motion/CountUp';
import { Marquee } from '../../ui/motion/Marquee';
import { HeroUniversityBanner } from './HeroUniversityBanner';

interface HomePageProps {
  onNavigate: (route: ViewRoute, param?: string) => void;
  onSelectSchool: (schoolCode: string) => void;
  onOpenAIChat: (query?: string) => void;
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

  const tickerSchools = useMemo(
    () => AUDITED_INSTITUTIONS_300.slice(0, 26).map((inst) => inst.official_name),
    []
  );

  return (
    <div className="w-full">
      {/* Band 1: Full-bleed campus hero — famous schools + Cần Thơ campuses rotate inside */}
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
            <div className="shrink-0 flex items-center gap-1.5 px-3 sm:px-5 py-2 bg-brand-deep text-white text-[10px] font-extrabold uppercase tracking-[0.1em]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Đối soát</span>
              <span className="tabular-nums">{AUDITED_INSTITUTIONS_300.length}</span>
            </div>
            <Marquee
              items={tickerSchools}
              speedSeconds={56}
              className="nx-marquee-mask flex-1 py-2"
              itemClassName="text-[11px] font-semibold text-[#334155] uppercase tracking-wide"
            />
          </div>
        </section>
      </Reveal>

      {/* Band 3: KPI ledger with count-up */}
      <Reveal delay={0.06} distance={10}>
        <section aria-label="Quy mô cơ sở dữ liệu tuyển sinh" className="w-full bg-[#F8FAFC] border-b border-hairline">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-[1px] bg-hairline border border-hairline">
              {[
                { label: 'Bản ghi ngành xét tuyển', value: AUDITED_MAJOR_METHOD_SCORING_DB.length },
                { label: 'Trường ĐH đối soát', value: AUDITED_INSTITUTIONS_300.length },
                { label: 'Tổ hợp môn MOET', value: VERIFIED_COMBINATIONS_219.length },
                { label: 'Đơn vị tỉnh/thành', value: 34 },
              ].map((stat) => (
                <div key={stat.label} className="bg-white px-4 py-4 flex flex-col gap-1">
                  <CountUp
                    value={stat.value}
                    className="font-mono font-extrabold text-2xl text-brand-deep tabular-nums leading-none"
                  />
                  <span className="text-[10.5px] font-bold text-[#475569] uppercase tracking-wide">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* Band 4: Dated admissions bulletins */}
      <section
        aria-label="Thông báo và mốc thời gian tuyển sinh"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9"
      >
        <Reveal delay={0.04}>
          <SectionHeader
            title={`Thông báo & Mốc ${ACTIVE_SEASON_YEAR}`}
            subtitle="Các mốc tuyển sinh đang tới, cập nhật theo Quy chế tuyển sinh và lịch thi tốt nghiệp THPT."
            actionLabel={`Xem ${ADMISSIONS_TIMELINE_2027.length} mốc`}
            onAction={() => onNavigate('lich-thi')}
          />

          <div className="mt-4 border border-hairline rounded-[2px] bg-white">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-[1px] bg-hairline">
              {featuredMilestones.map(({ milestone, badge }) => {
                const { day, month } = formatDayMonthBlock(milestone.startDate);
                return (
                  <button
                    key={milestone.id}
                    type="button"
                    onClick={() => onNavigate('lich-thi')}
                    className="w-full p-3 text-left bg-white hover:bg-[#F8FAFC] border-l-2 border-l-transparent hover:border-l-brand transition-colors cursor-pointer flex items-start gap-3"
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
            </div>

            <button
              type="button"
              onClick={() => onNavigate('lich-thi')}
              className="w-full px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-surface-tint border-t border-hairline text-xs font-bold text-brand-deep flex items-center justify-between cursor-pointer"
            >
              <span>Xem đầy đủ {ADMISSIONS_TIMELINE_2027.length} mốc &amp; 14 kỳ thi riêng</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
