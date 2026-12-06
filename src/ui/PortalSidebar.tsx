import React, { useEffect } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  Compass,
  GraduationCap,
  Layers,
  Library,
  MapPin,
  MessageSquare,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { PRESET_ACCENT_COLORS, useTheme } from '../context/ThemeContext';
import { ACTIVE_SEASON_YEAR, SYSTEM_UPDATE_COUNT } from '../config/systemVersion';
import type { ViewRoute } from '../utils/router';

interface PortalSidebarProps {
  currentRoute: ViewRoute;
  savedCount: number;
  mobileOpen: boolean;
  onNavigate: (route: ViewRoute, param?: string) => void;
  onOpenSearch: () => void;
  onOpenAIChat: (query?: string) => void;
  onOpenDataModal: () => void;
  onCloseMobile: () => void;
}

interface SidebarItem {
  key: string;
  label: string;
  desc?: string;
  icon: LucideIcon;
  route: ViewRoute;
  param?: string;
  match: ViewRoute[];
  badge?: 'saved';
}

interface SidebarGroup {
  label: string;
  items: SidebarItem[];
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    label: 'Tư vấn & Chẩn đoán',
    items: [
      {
        key: 'counselor',
        label: 'Cố vấn tuyển sinh',
        desc: 'Holland · MBTI · gợi ý trường',
        icon: Compass,
        route: 'co-van',
        match: ['co-van'],
      },
      {
        key: 'home',
        label: 'Trang chủ cổng',
        desc: `Mùa tuyển sinh ${ACTIVE_SEASON_YEAR}`,
        icon: Sparkles,
        route: 'home',
        match: ['home'],
      },
    ],
  },
  {
    label: 'Trường & Ngành',
    items: [
      {
        key: 'schools',
        label: 'Danh bạ trường ĐH',
        desc: '300 trường · 34 tỉnh/thành',
        icon: Building2,
        route: 'truong',
        match: ['truong', 'truong-detail'],
      },
      {
        key: 'majors',
        label: 'Danh mục ngành',
        desc: 'Mã TT 09/2022 · TT 74/2026',
        icon: Library,
        route: 'nganh',
        match: ['nganh', 'nganh-detail'],
      },
      {
        key: 'curriculum',
        label: 'Khung chương trình',
        desc: 'Học phần · tín chỉ · tiên quyết',
        icon: BookOpen,
        route: 'nganh',
        param: 'curriculum',
        match: [],
      },
      {
        key: 'combos',
        label: 'Tổ hợp môn',
        desc: '350 tổ hợp GDPT 2018',
        icon: Layers,
        route: 'to-hop',
        match: ['to-hop', 'to-hop-detail'],
      },
    ],
  },
  {
    label: 'Tra cứu dữ liệu',
    items: [
      {
        key: 'cutoffs',
        label: 'Điểm chuẩn lịch sử',
        desc: 'Thang 30 / 40 / 100 / 1200',
        icon: Scale,
        route: 'diem-chuan',
        match: ['diem-chuan'],
      },
      {
        key: 'tuition',
        label: 'Học phí & miễn giảm',
        desc: 'NĐ 238/2025 · NĐ 116',
        icon: Wallet,
        route: 'hoc-phi',
        match: ['hoc-phi'],
      },
      {
        key: 'map',
        label: 'Bản đồ cơ sở ĐH',
        desc: '314 cơ sở · alias tỉnh cũ',
        icon: MapPin,
        route: 'ban-do',
        match: ['ban-do'],
      },
      {
        key: 'schedule',
        label: 'Lịch thi & hồ sơ',
        desc: '14 kỳ thi · đếm ngược UTC+7',
        icon: Calendar,
        route: 'lich-thi',
        match: ['lich-thi'],
      },
      {
        key: 'legal',
        label: 'Nguồn pháp lý',
        desc: 'Văn bản Bộ GD&ĐT',
        icon: ShieldCheck,
        route: 'nguon-du-lieu',
        match: ['nguon-du-lieu'],
      },
    ],
  },
  {
    label: 'Công cụ',
    items: [
      {
        key: 'calculator',
        label: 'Máy tính điểm',
        desc: 'F01–F36 · 6 ngoại ngữ',
        icon: GraduationCap,
        route: 'tinh-diem',
        match: ['tinh-diem'],
      },
      {
        key: 'compare',
        label: 'So sánh trường đã lưu',
        desc: 'Điểm chuẩn · học phí',
        icon: Layers,
        route: 'so-sanh',
        match: ['so-sanh'],
        badge: 'saved',
      },
    ],
  },
];

export const PortalSidebar: React.FC<PortalSidebarProps> = ({
  currentRoute,
  savedCount,
  mobileOpen,
  onNavigate,
  onOpenSearch,
  onOpenAIChat,
  onOpenDataModal,
  onCloseMobile,
}) => {
  const { accentColor, accentDeepColor, setAccentColor } = useTheme();

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavigate = (route: ViewRoute, param?: string) => {
    onCloseMobile();
    onNavigate(route, param);
  };

  return (
    <>
      {/* Mobile scrim */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Đóng menu điều hướng"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-[#0F172A]/55 lg:hidden cursor-pointer"
        />
      )}

      <aside
        aria-label="Điều hướng theo mục"
        className={`fixed inset-y-0 left-0 z-50 w-[272px] shrink-0 border-r border-[#D8DDE2] bg-white flex flex-col transition-transform duration-300 ease-out no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand block */}
        <div
          className="relative px-5 pt-5 pb-4 text-white border-b-[3px] shrink-0"
          style={{
            backgroundColor: 'var(--nx-topbar-bg, #003B7A)',
            borderBottomColor: accentColor,
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              <span className="w-10 h-10 rounded-[2px] bg-white/12 border border-white/25 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-extrabold tracking-[0.14em] leading-none">
                  NEXORA
                </span>
                <span className="block mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/80">
                  Cổng tuyển sinh ĐH
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Đóng menu"
              className="lg:hidden min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[2px] border border-white/30 hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-[10px] font-semibold text-white/75">
            <span>Mùa tuyển sinh {ACTIVE_SEASON_YEAR}</span>
            <span className="px-1.5 py-0.5 rounded-[2px] bg-black/25 border border-white/20 font-mono tabular-nums">
              #{SYSTEM_UPDATE_COUNT}
            </span>
          </div>
        </div>

        {/* Grouped navigation */}
        <nav className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-5">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#64748B]">
                {group.label}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = item.match.includes(currentRoute);
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        onClick={() => handleNavigate(item.route, item.param)}
                        aria-current={active ? 'page' : undefined}
                        className={`group relative w-full text-left pl-3 pr-2.5 py-2 rounded-[2px] border-l-[3px] transition-colors cursor-pointer ${
                          active
                            ? 'border-brand bg-surface-tint text-brand-deep'
                            : 'border-transparent text-[#0F172A] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <span className="flex items-start gap-2.5">
                          <Icon
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              active ? 'text-brand' : 'text-[#64748B] group-hover:text-brand'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="block text-[13px] font-bold leading-tight">
                                {item.label}
                              </span>
                              {item.badge === 'saved' && savedCount > 0 && (
                                <span className="px-1.5 py-0.5 rounded-[2px] bg-brand text-white text-[10px] font-bold tabular-nums">
                                  {savedCount}
                                </span>
                              )}
                            </span>
                            {item.desc && (
                              <span className="mt-0.5 block text-[10.5px] leading-snug text-[#64748B]">
                                {item.desc}
                              </span>
                            )}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Actions */}
        <div className="shrink-0 border-t border-[#D8DDE2] px-3 py-3 space-y-2">
          <button
            type="button"
            onClick={() => onOpenAIChat()}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[2px] text-xs font-bold text-white cursor-pointer hover:opacity-95 transition-opacity"
            style={{ backgroundColor: accentColor }}
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cố vấn AI 1:1</span>
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full inline-flex items-center justify-between gap-2 px-3 py-2 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-bold text-[#0F172A] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
              Tìm nhanh
            </span>
            <kbd className="px-1 py-0.5 rounded-[2px] bg-[#F1F5F9] text-[10px] font-mono text-[#475569]">
              Ctrl K
            </kbd>
          </button>
          <button
            type="button"
            onClick={onOpenDataModal}
            className="w-full inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-[2px] text-[11px] font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Đối soát dữ liệu
            </span>
            <span className="font-mono tabular-nums text-[10px]">#{SYSTEM_UPDATE_COUNT}</span>
          </button>

          <div className="flex items-center justify-between gap-2 px-1 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wide text-[#64748B]">
              Màu cổng
            </span>
            <div className="flex items-center gap-1.5" role="group" aria-label="Chọn màu nhấn">
              {PRESET_ACCENT_COLORS.map((preset) => {
                const selected = accentColor === preset.hex;
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setAccentColor(preset.hex)}
                    title={preset.name}
                    aria-label={`Chọn màu nhấn ${preset.name}`}
                    aria-pressed={selected}
                    className={`w-3.5 h-3.5 rounded-full border cursor-pointer transition-transform ${
                      selected
                        ? 'border-[#0F172A] scale-110 ring-1 ring-[#0F172A]/40'
                        : 'border-[#CBD5E1] hover:scale-110'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Accent edge */}
        <div
          className="h-1 w-full shrink-0"
          style={{ backgroundColor: accentDeepColor }}
          aria-hidden="true"
        />
      </aside>
    </>
  );
};
