import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  GraduationCap,
  MapPin,
  Menu,
  MessageSquare,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PRESET_ACCENT_COLORS, useTheme } from '../context/ThemeContext';
import { ACTIVE_SEASON_YEAR, SYSTEM_UPDATE_COUNT } from '../config/systemVersion';
import type { ViewRoute } from '../utils/router';

interface PortalHeaderProps {
  currentRoute: ViewRoute;
  savedCount: number;
  onNavigate: (route: ViewRoute, param?: string) => void;
  onOpenSearch: () => void;
  onOpenAIChat: (query?: string) => void;
  onOpenDataModal: () => void;
}

const TOOLS_DROPDOWN_ITEMS: Array<{ route: ViewRoute; label: string; desc: string }> = [
  { route: 'nganh', label: 'Danh mục ngành & CTĐT', desc: 'Mã TT 09 / TT 74 & học phần' },
  { route: 'ban-do', label: 'Bản đồ 314 cơ sở ĐH', desc: '34 tỉnh/thành & alias tỉnh cũ' },
  { route: 'so-sanh', label: 'So sánh trường đã lưu', desc: 'Đối chiếu điểm chuẩn & học phí' },
  { route: 'tinh-diem', label: 'Máy tính điểm F01–F36', desc: 'THPT, ĐGNL, ĐGTD, 6 ngoại ngữ' },
  { route: 'diem-chuan', label: 'Bảng điểm chuẩn lịch sử', desc: 'Tách thang 30 / 40 / 100 / 1200' },
  { route: 'hoc-phi', label: 'Tra cứu học phí NĐ 238', desc: 'Miễn học phí Sư phạm NĐ 116' },
  { route: 'nguon-du-lieu', label: 'Nguồn pháp lý & đối soát', desc: 'Văn bản Bộ GD&ĐT & đề án trường' },
];

export const PortalHeader: React.FC<PortalHeaderProps> = ({
  currentRoute,
  savedCount,
  onNavigate,
  onOpenSearch,
  onOpenAIChat,
  onOpenDataModal,
}) => {
  const { accentColor, accentDeepColor, setAccentColor, zoomLevel, zoomIn, zoomOut } = useTheme();
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setToolsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isActiveRoute = (route: ViewRoute | ViewRoute[]): boolean => {
    const list = Array.isArray(route) ? route : [route];
    return list.includes(currentRoute);
  };

  const navPrimaryItems: Array<{
    key: string;
    route: ViewRoute;
    param?: string;
    match: ViewRoute[];
    label: string;
    shortLabel?: string;
  }> = [
    { key: 'home', route: 'home', match: ['home'], label: 'Trang chủ' },
    {
      key: 'wizard',
      route: 'home',
      param: 'wizard',
      match: [],
      label: 'Cố vấn & Chẩn đoán',
      shortLabel: 'Cố vấn 4 bước',
    },
    {
      key: 'combos',
      route: 'to-hop',
      match: ['to-hop', 'to-hop-detail'],
      label: '350 Tổ hợp môn',
      shortLabel: '350 Tổ hợp',
    },
    {
      key: 'schools',
      route: 'truong',
      match: ['truong', 'truong-detail'],
      label: '300 Trường ĐH',
      shortLabel: '300 Trường',
    },
    {
      key: 'curriculum',
      route: 'nganh',
      param: 'curriculum',
      match: ['nganh', 'nganh-detail'],
      label: 'Học phần & CTĐT',
    },
    {
      key: 'schedule',
      route: 'lich-thi',
      match: ['lich-thi'],
      label: 'Lịch thi & Hồ sơ',
      shortLabel: 'Lịch thi',
    },
    { key: 'labor', route: 'thi-truong', match: ['thi-truong'], label: 'Phân luồng' },
  ];

  const handleNavClick = (route: ViewRoute, param?: string) => {
    setToolsOpen(false);
    setMobileOpen(false);
    onNavigate(route, param);
  };

  return (
    <header className="w-full sticky top-0 z-50 bg-white border-b border-[#D8DDE2] shadow-xs no-print">
      {/* Tier 1: Top Institutional Blue Utility Bar (#003B7A solid blue, #FFFFFF text) */}
      <div className="bg-[#003B7A] text-white border-b border-[#002855]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-[40px] flex flex-wrap items-center justify-between gap-2 py-1 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="hover:underline font-semibold text-white cursor-pointer"
            >
              Học sinh THPT
            </button>
            <span className="text-white/40" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => handleNavClick('tinh-diem')}
              className="hover:underline text-white/95 hover:text-white cursor-pointer"
            >
              Tính điểm {ACTIVE_SEASON_YEAR}
            </button>
            <span className="text-white/40 hidden sm:inline" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => handleNavClick('ban-do')}
              className="hover:underline text-white/95 hover:text-white cursor-pointer hidden sm:inline-flex items-center gap-1"
            >
              <MapPin className="w-3 h-3" aria-hidden="true" />
              <span>Bản đồ 34 tỉnh</span>
            </button>
            <span className="text-white/40 hidden md:inline" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => handleNavClick('nguon-du-lieu')}
              className="hover:underline text-white/95 hover:text-white cursor-pointer hidden md:inline"
            >
              Nguồn pháp lý
            </button>
            <span className="text-white/40 hidden lg:inline" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={onOpenDataModal}
              className="hover:underline text-[#D8EBFC] hover:text-white font-semibold cursor-pointer hidden lg:inline-flex items-center gap-1"
            >
              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
              <span>Phiên bản #{SYSTEM_UPDATE_COUNT}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* Compact Academic Accent Preset Selector */}
            <div
              className="hidden md:flex items-center gap-1 px-2 py-0.5 rounded bg-[#002855] border border-white/20"
              role="group"
              aria-label="Chọn tông màu nhấn cổng thông tin"
            >
              <span className="text-[11px] text-white/85 mr-1">Màu nhấn:</span>
              {PRESET_ACCENT_COLORS.map((preset) => {
                const selected = accentColor === preset.hex;
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setAccentColor(preset.hex)}
                    title={`${preset.name} (${preset.hex})`}
                    aria-label={`Chọn màu nhấn ${preset.name}`}
                    aria-pressed={selected}
                    className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                      selected ? 'border-white scale-110 ring-1 ring-white' : 'border-white/50 opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}
            </div>

            {/* Font-size controls */}
            <div
              className="hidden sm:flex items-center border border-white/25 rounded overflow-hidden"
              role="group"
              aria-label="Điều chỉnh cỡ chữ"
            >
              <button
                type="button"
                onClick={zoomOut}
                aria-label="Giảm cỡ chữ"
                title="Giảm cỡ chữ"
                className="px-2 py-0.5 text-[11px] font-bold hover:bg-white/15 cursor-pointer"
              >
                A-
              </button>
              <span className="px-1.5 py-0.5 text-[11px] font-mono bg-white/10 tabular-nums">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={zoomIn}
                aria-label="Tăng cỡ chữ"
                title="Tăng cỡ chữ"
                className="px-2 py-0.5 text-[11px] font-bold hover:bg-white/15 cursor-pointer"
              >
                A+
              </button>
            </div>

            {/* Quick Search Button (Ctrl+K) */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Tìm kiếm nhanh toàn cổng (Ctrl+K)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white text-[#003B7A] hover:bg-[#EFF6FF] font-bold text-[11px] cursor-pointer transition-colors"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Tìm nhanh</span>
              <kbd className="hidden sm:inline px-1 py-0.2 rounded bg-[#D8EBFC] text-[#003B7A] font-mono text-[10px]">
                Ctrl+K
              </kbd>
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2: White Identity & Single-Row Horizontal Navigation Bar */}
      <div className="bg-white">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-5 min-h-[62px] flex items-center justify-between gap-2 xl:gap-3">
          {/* Institutional Logo + Title */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 text-left cursor-pointer min-w-0 flex-1 lg:flex-initial py-1.5"
          >
            <div
              className="w-9 h-9 xl:w-10 xl:h-10 rounded-md flex items-center justify-center text-white shrink-0 shadow-xs"
              style={{ backgroundColor: accentDeepColor }}
            >
              <GraduationCap className="w-5 h-5 xl:w-6 xl:h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div
                className="text-base xl:text-lg font-extrabold tracking-wide leading-tight"
                style={{ color: accentDeepColor }}
              >
                NEXORA
              </div>
              <div className="text-[10px] font-bold text-[#475569] uppercase tracking-wide leading-tight truncate">
                <span className="2xl:hidden">Cổng Tuyển Sinh ĐH Việt Nam</span>
                <span className="hidden 2xl:inline">Cổng Thông Tin Tuyển Sinh Đại Học Việt Nam</span>
              </div>
            </div>
          </button>

          {/* Desktop Single-Row Navigation */}
          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0">
            {navPrimaryItems.map((item) => {
              const active = isActiveRoute(item.match);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.route, item.param)}
                  aria-current={active ? 'page' : undefined}
                  aria-label={item.label}
                  className={`px-1.5 xl:px-2 py-2 text-xs xl:text-[13px] font-bold rounded transition-colors whitespace-nowrap cursor-pointer border-b-2 ${
                    active
                      ? 'bg-[#EFF6FF] text-[#004A99]'
                      : 'border-transparent text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#004A99]'
                  }`}
                  style={active ? { borderBottomColor: accentColor, color: accentDeepColor } : undefined}
                >
                  {item.shortLabel ? (
                    <>
                      <span className="xl:hidden">{item.shortLabel}</span>
                      <span className="hidden xl:inline">{item.label}</span>
                    </>
                  ) : (
                    item.label
                  )}
                </button>
              );
            })}

            {/* Tools Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setToolsOpen((prev) => !prev)}
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                aria-label="Công cụ & Tra cứu"
                className={`inline-flex items-center gap-1 px-1.5 xl:px-2 py-2 text-xs xl:text-[13px] font-bold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  isActiveRoute(['ban-do', 'so-sanh', 'tinh-diem', 'diem-chuan', 'hoc-phi', 'nguon-du-lieu'])
                    ? 'bg-[#EFF6FF] text-[#004A99]'
                    : 'text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#004A99]'
                }`}
              >
                <span className="xl:hidden">Công cụ</span>
                <span className="hidden xl:inline">Công cụ &amp; Tra cứu</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${toolsOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {toolsOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-72 bg-white border border-[#B8C4D0] rounded-lg shadow-lg py-1.5 z-50"
                >
                  {TOOLS_DROPDOWN_ITEMS.map((sub) => {
                    const active = currentRoute === sub.route;
                    return (
                      <button
                        key={sub.route}
                        type="button"
                        role="menuitem"
                        onClick={() => handleNavClick(sub.route)}
                        className={`w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-[#EFF6FF] text-[#004A99]'
                            : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold">{sub.label}</div>
                          <div className="text-[11px] text-[#475569]">{sub.desc}</div>
                        </div>
                        {sub.route === 'so-sanh' && savedCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-[#0B66B2] text-white text-[10px] font-bold tabular-nums">
                            {savedCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* AI Copilot CTA */}
            <button
              type="button"
              onClick={() => onOpenAIChat()}
              className="ml-0.5 inline-flex items-center gap-1 px-2.5 py-2 rounded-md text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95 cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cố vấn AI</span>
            </button>
          </nav>

          {/* Mobile Controls (< 1024px) */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAIChat()}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-md text-xs font-bold text-white cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cố vấn AI</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Menu di động"
            className="lg:hidden border-t border-[#D8DDE2] bg-[#F8FAFC] px-4 py-3 space-y-2 max-h-[75dvh] overflow-y-auto"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {navPrimaryItems.map((item) => {
                const active = isActiveRoute(item.match);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavClick(item.route, item.param)}
                    className={`min-h-[44px] px-3 py-2 rounded text-left text-xs font-bold border cursor-pointer ${
                      active
                        ? 'bg-[#0B66B2] text-white border-[#0B66B2]'
                        : 'bg-white text-[#0F172A] border-[#D8DDE2]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-[#D8DDE2]">
              <div className="text-[11px] font-bold uppercase text-[#475569] mb-1.5">
                Công cụ &amp; Tra cứu khác
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {TOOLS_DROPDOWN_ITEMS.map((sub) => (
                  <button
                    key={sub.route}
                    type="button"
                    onClick={() => handleNavClick(sub.route)}
                    className={`min-h-[44px] px-3 py-2 rounded text-left text-xs font-semibold border cursor-pointer ${
                      currentRoute === sub.route
                        ? 'bg-[#0B66B2] text-white border-[#0B66B2]'
                        : 'bg-white text-[#0F172A] border-[#D8DDE2]'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
