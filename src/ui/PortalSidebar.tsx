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
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { PRESET_ACCENT_COLORS, useTheme } from '../context/ThemeContext';
import {
  ACTIVE_CAMPUS_COUNT,
  ACTIVE_PRIMARY_INSTITUTION_COUNT,
} from '../utils/campusDirectoryEntries';
import { ACTIVE_SEASON_YEAR, SYSTEM_UPDATE_COUNT } from '../config/systemVersion';
import type { ViewRoute } from '../utils/router';

interface PortalSidebarProps {
  currentRoute: ViewRoute;
  nganhTab?: 'catalog' | 'curriculum';
  savedCount: number;
  mobileOpen: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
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
        label: 'Danh bạ trường Đại học',
        desc: `${ACTIVE_PRIMARY_INSTITUTION_COUNT} trường · ${ACTIVE_CAMPUS_COUNT} cơ sở`,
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
        desc: 'Thang 30 / 40 / 100 / 10',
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
        label: 'Bản đồ cơ sở Đại học',
        desc: `${ACTIVE_CAMPUS_COUNT} cơ sở · tên tỉnh cũ`,
        icon: MapPin,
        route: 'ban-do',
        match: ['ban-do'],
      },
      {
        key: 'pathways',
        label: 'Lao động & Phân luồng',
        desc: 'Cao đẳng · nghề · định hướng',
        icon: TrendingUp,
        route: 'thi-truong',
        match: ['thi-truong'],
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
        desc: '36 công thức · 7 ngoại ngữ',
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
  nganhTab = 'catalog',
  savedCount,
  mobileOpen,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  onOpenSearch,
  onOpenAIChat,
  onOpenDataModal,
  onCloseMobile,
}) => {
  const { accentColor, accentDeepColor, setAccentColor } = useTheme();
  const isCompact = collapsed && !mobileOpen;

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

  const handleCycleThemeColor = () => {
    const idx = PRESET_ACCENT_COLORS.findIndex((p) => p.hex === accentColor);
    const next = PRESET_ACCENT_COLORS[(idx + 1) % PRESET_ACCENT_COLORS.length];
    setAccentColor(next.hex);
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
        className={`fixed inset-y-0 left-0 z-50 shrink-0 border-r border-[#D8DDE2] bg-white flex flex-col transition-[width,transform] duration-300 ease-out no-print ${
          isCompact ? 'w-[272px] lg:w-[68px]' : 'w-[272px]'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand block */}
        <div
          className={`relative text-white border-b-[3px] shrink-0 transition-[padding] duration-300 ${
            isCompact ? 'px-2.5 pt-4 pb-3' : 'px-5 pt-5 pb-4'
          }`}
          style={{
            backgroundColor: 'var(--nx-topbar-bg, #003B7A)',
            borderBottomColor: accentColor,
          }}
        >
          <div className={`flex items-start gap-2 ${isCompact ? 'flex-col items-center' : 'justify-between'}`}>
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              title={isCompact ? 'NEXORA — Trang chủ cổng' : undefined}
              className={`flex items-center gap-2.5 text-left cursor-pointer min-w-0 ${
                isCompact ? 'justify-center' : ''
              }`}
            >
              <span className="w-10 h-10 rounded-[2px] bg-white/12 border border-white/25 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </span>
              {!isCompact && (
                <span className="min-w-0">
                  <span className="block text-lg font-extrabold tracking-[0.14em] leading-none">
                    NEXORA
                  </span>
                  <span className="block mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/80">
                    Cổng tuyển sinh Đại học
                  </span>
                </span>
              )}
            </button>

            <div className="flex items-center gap-1">
              {onToggleCollapse && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label={isCompact ? 'Mở rộng thanh bên trái' : 'Thu gọn thanh bên trái'}
                  aria-expanded={!isCompact}
                  title={isCompact ? 'Mở rộng thanh bên trái' : 'Thu gọn thanh bên trái'}
                  className="hidden lg:inline-flex min-w-[32px] min-h-[32px] items-center justify-center rounded-[2px] border border-white/30 hover:bg-white/15 cursor-pointer"
                >
                  {isCompact ? (
                    <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Đóng menu"
                className="lg:hidden min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[2px] border border-white/30 hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {!isCompact && (
            <div className="mt-3 flex items-center justify-between gap-2 text-[10px] font-semibold text-white/75">
              <span>Mùa tuyển sinh {ACTIVE_SEASON_YEAR}</span>
              <span className="px-1.5 py-0.5 rounded-[2px] bg-black/25 border border-white/20 font-mono tabular-nums">
                #{SYSTEM_UPDATE_COUNT}
              </span>
            </div>
          )}
        </div>

        {/* Grouped navigation */}
        <nav
          className={`flex-1 overflow-y-auto overflow-x-visible overscroll-contain py-4 ${
            isCompact ? 'px-1.5 space-y-3' : 'px-3 space-y-5'
          }`}
        >
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              {!isCompact ? (
                <div className="px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#64748B]">
                  {group.label}
                </div>
              ) : (
                <div className="mx-2 my-1 border-t border-[#E2E8F0]" aria-hidden="true" />
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.key === 'curriculum'
                      ? currentRoute === 'nganh' && nganhTab === 'curriculum'
                      : item.key === 'majors'
                        ? (currentRoute === 'nganh' && nganhTab !== 'curriculum') || currentRoute === 'nganh-detail'
                        : item.match.includes(currentRoute);
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        onClick={() => handleNavigate(item.route, item.param)}
                        aria-current={active ? 'page' : undefined}
                        aria-label={isCompact ? item.label : undefined}
                        title={isCompact ? item.label : undefined}
                        className={`group relative w-full rounded-[2px] border-l-[3px] transition-colors cursor-pointer ${
                          isCompact ? 'flex items-center justify-center py-2.5 px-1' : 'text-left pl-3 pr-2.5 py-2'
                        } ${
                          active
                            ? 'border-brand bg-surface-tint text-brand-deep'
                            : 'border-transparent text-[#0F172A] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]'
                        }`}
                      >
                        {isCompact ? (
                          <>
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                active ? 'text-brand' : 'text-[#475569] group-hover:text-brand'
                              }`}
                              aria-hidden="true"
                            />
                            {item.badge === 'saved' && savedCount > 0 && (
                              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand" aria-hidden="true" />
                            )}
                            <span
                              role="tooltip"
                              className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute left-[64px] top-1/2 -translate-y-1/2 z-50 whitespace-nowrap bg-[#0F172A] text-white px-2.5 py-1.5 rounded-[2px] border border-[#334155] text-[11px] font-bold"
                            >
                              {item.label}
                              {item.badge === 'saved' && savedCount > 0 ? ` (${savedCount})` : ''}
                            </span>
                          </>
                        ) : (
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
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Actions */}
        <div className={`shrink-0 border-t border-[#D8DDE2] py-3 space-y-2 ${isCompact ? 'px-2' : 'px-3'}`}>
          <button
            type="button"
            onClick={() => onOpenAIChat()}
            aria-label="Cố vấn AI 1:1"
            title={isCompact ? 'Cố vấn AI 1:1' : undefined}
            className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[2px] text-xs font-bold text-white cursor-pointer hover:opacity-95 transition-opacity"
            style={{ backgroundColor: accentColor }}
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {!isCompact && <span>Cố vấn AI 1:1</span>}
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Tìm nhanh (Ctrl+K)"
            title={isCompact ? 'Tìm nhanh (Ctrl+K)' : undefined}
            className={`w-full inline-flex items-center px-2.5 py-2 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-bold text-[#0F172A] cursor-pointer ${
              isCompact ? 'justify-center' : 'justify-between gap-2'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
              {!isCompact && <span>Tìm nhanh</span>}
            </span>
            {!isCompact && (
              <kbd className="px-1 py-0.5 rounded-[2px] bg-[#F1F5F9] text-[10px] font-mono text-[#475569]">
                Ctrl K
              </kbd>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenDataModal}
            aria-label={`Đối soát dữ liệu #${SYSTEM_UPDATE_COUNT}`}
            title={isCompact ? `Đối soát dữ liệu #${SYSTEM_UPDATE_COUNT}` : undefined}
            className={`w-full inline-flex items-center px-2.5 py-1.5 rounded-[2px] text-[11px] font-semibold text-[#475569] hover:bg-[#F8FAFC] cursor-pointer ${
              isCompact ? 'justify-center' : 'justify-between gap-2'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {!isCompact && <span>Đối soát dữ liệu</span>}
            </span>
            {!isCompact && (
              <span className="font-mono tabular-nums text-[10px]">#{SYSTEM_UPDATE_COUNT}</span>
            )}
          </button>

          {isCompact ? (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={handleCycleThemeColor}
                aria-label="Đổi màu cổng"
                title="Nhấn để đổi màu cổng (7 bảng màu học thuật)"
                className="w-6 h-6 rounded-full border-2 border-[#0F172A]/40 cursor-pointer"
                style={{ backgroundColor: accentColor }}
              />
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 px-1 pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#64748B] shrink-0">
                Màu cổng
              </span>
              <div className="flex flex-wrap items-center justify-end gap-1.5" role="group" aria-label="Chọn màu nhấn">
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
          )}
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
