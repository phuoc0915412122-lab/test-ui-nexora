import React from 'react';
import {
  Building2,
  Calculator,
  Calendar,
  Compass,
  Layers,
  MapPin,
} from 'lucide-react';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import type { ViewRoute } from '../../utils/router';
import { HeroUniversityBanner } from './HeroUniversityBanner';
import { GuidanceWizard } from './GuidanceWizard';

interface HomePageProps {
  onNavigate: (route: ViewRoute, param?: string) => void;
  onSelectSchool: (schoolCode: string) => void;
  onOpenAIChat: (query?: string) => void;
}

const QUICK_ACCESS_TILES: Array<{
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

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectSchool,
  onOpenAIChat,
}) => {
  const scrollToWizard = () => {
    const el = document.getElementById('nx-guidance-wizard');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6">
      {/* 1. Institutional Blue Hero Banner */}
      <HeroUniversityBanner />

      {/* 2. Immediate #EFF6FF 6-Tile Quick-Access Strip (CTU + CTUMP + HCMUT grammar) */}
      <section
        aria-label="Truy cập nhanh các chức năng cổng tuyển sinh"
        className="rounded-lg border border-[#93C5FD] bg-[#EFF6FF] p-3 sm:p-4 space-y-3"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {QUICK_ACCESS_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.title}
                type="button"
                onClick={() => {
                  if (tile.route === 'home') scrollToWizard();
                  else onNavigate(tile.route);
                }}
                className="p-3 rounded-md border border-[#CBD5E1] bg-white hover:border-[#0B66B2] hover:bg-[#F8FAFC] text-left transition-colors cursor-pointer flex flex-col gap-1.5"
              >
                <div className="w-8 h-8 rounded bg-[#004A99] text-white flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="text-xs font-extrabold text-[#004A99] leading-snug">
                  {tile.title}
                </div>
                <div className="text-[11px] text-[#475569] leading-snug">{tile.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* 3. Audited KPI Strip */}
        <div className="pt-2 border-t border-[#BFDBFE] grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="px-3 py-2 rounded bg-white border border-[#D8DDE2] flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#475569] uppercase">BẢN GHI NGÀNH XÉT TUYỂN</span>
            <span className="font-mono font-extrabold text-sm text-[#004A99] tabular-nums">
              {AUDITED_MAJOR_METHOD_SCORING_DB.length.toLocaleString('vi-VN')}
            </span>
          </div>
          <div className="px-3 py-2 rounded bg-white border border-[#D8DDE2] flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#475569] uppercase">Trường ĐH đối soát</span>
            <span className="font-mono font-extrabold text-sm text-[#004A99] tabular-nums">
              {AUDITED_INSTITUTIONS_300.length}
            </span>
          </div>
          <div className="px-3 py-2 rounded bg-white border border-[#D8DDE2] flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#475569] uppercase">Tổ hợp môn MOET</span>
            <span className="font-mono font-extrabold text-sm text-[#004A99] tabular-nums">
              {VERIFIED_COMBINATIONS_219.length}
            </span>
          </div>
          <div className="px-3 py-2 rounded bg-white border border-[#D8DDE2] flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#475569] uppercase">Đơn vị tỉnh/thành</span>
            <span className="font-mono font-extrabold text-sm text-[#004A99] tabular-nums">
              34
            </span>
          </div>
        </div>
      </section>

      {/* 4. 4-Step Guidance Wizard */}
      <div id="nx-guidance-wizard">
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
