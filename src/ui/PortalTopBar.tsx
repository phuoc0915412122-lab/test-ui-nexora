import React from 'react';
import { Bookmark, Menu, PanelLeftClose, PanelLeftOpen, Search, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ACTIVE_SEASON_YEAR, SYSTEM_UPDATE_COUNT } from '../config/systemVersion';
import type { ViewRoute } from '../utils/router';

interface PortalTopBarProps {
  currentRoute: ViewRoute;
  savedCount: number;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenMobile: () => void;
  onOpenSearch: () => void;
  onNavigate: (route: ViewRoute, param?: string) => void;
  onOpenDataModal: () => void;
}

const SECTION_LABEL_BY_ROUTE: Partial<Record<ViewRoute, string>> = {
  home: 'Trang chủ cổng',
  'co-van': 'Tư vấn & Chẩn đoán',
  'to-hop': 'Trường & Ngành',
  'to-hop-detail': 'Trường & Ngành',
  nganh: 'Trường & Ngành',
  'nganh-detail': 'Trường & Ngành',
  truong: 'Trường & Ngành',
  'truong-detail': 'Trường & Ngành',
  'diem-chuan': 'Tra cứu dữ liệu',
  'hoc-phi': 'Tra cứu dữ liệu',
  'ban-do': 'Tra cứu dữ liệu',
  'lich-thi': 'Tra cứu dữ liệu',
  'nguon-du-lieu': 'Tra cứu dữ liệu',
  'thi-truong': 'Tư vấn & Chẩn đoán',
  'tinh-diem': 'Công cụ',
  'so-sanh': 'Công cụ',
};

export const PortalTopBar: React.FC<PortalTopBarProps> = ({
  currentRoute,
  savedCount,
  isSidebarCollapsed = false,
  onToggleSidebar,
  onOpenMobile,
  onOpenSearch,
  onNavigate,
  onOpenDataModal,
}) => {
  const { zoomLevel, zoomIn, zoomOut, accentColor } = useTheme();
  const sectionLabel = SECTION_LABEL_BY_ROUTE[currentRoute] || 'Cổng thông tin';

  return (
    <div
      className="sticky top-0 z-30 w-full text-white border-b border-black/20 no-print"
      style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
    >
      <div className="min-h-[38px] px-3 sm:px-5 flex items-center justify-between gap-2 py-1 text-[11px]">
        <div className="flex items-center gap-2 min-w-0">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label={isSidebarCollapsed ? 'Mở rộng thanh bên trái' : 'Thu gọn thanh bên trái'}
              aria-expanded={!isSidebarCollapsed}
              title={isSidebarCollapsed ? 'Mở rộng thanh bên trái' : 'Thu gọn thanh bên trái'}
              className="hidden lg:inline-flex min-w-[30px] min-h-[28px] items-center justify-center rounded-[2px] border border-white/25 hover:bg-white/15 cursor-pointer shrink-0"
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Mở menu điều hướng"
            className="lg:hidden min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-[2px] border border-white/25 hover:bg-white/15 cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hidden sm:inline font-semibold hover:underline cursor-pointer whitespace-nowrap"
          >
            Học sinh THPT
          </button>
          <span className="hidden sm:inline text-white/35" aria-hidden="true">
            |
          </span>
          <span className="flex items-center gap-1.5 min-w-0">
            <span className="text-white/60 hidden md:inline">Mục:</span>
            <span className="font-bold truncate">{sectionLabel}</span>
          </span>
          <span className="text-white/35 hidden lg:inline" aria-hidden="true">
            |
          </span>
          <span className="hidden lg:inline text-white/85 whitespace-nowrap">
            Mùa tuyển sinh {ACTIVE_SEASON_YEAR}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className="hidden md:flex items-center border border-white/25 rounded-[2px] overflow-hidden"
            role="group"
            aria-label="Điều chỉnh cỡ chữ"
          >
            <button
              type="button"
              onClick={zoomOut}
              aria-label="Giảm cỡ chữ"
              className="px-2 py-0.5 text-[10px] font-bold hover:bg-white/15 cursor-pointer"
            >
              A-
            </button>
            <span className="px-1.5 py-0.5 text-[10px] font-mono bg-white/10 tabular-nums">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              aria-label="Tăng cỡ chữ"
              className="px-2 py-0.5 text-[10px] font-bold hover:bg-white/15 cursor-pointer"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('so-sanh')}
            aria-label="Trường đã lưu"
            className="relative inline-flex items-center gap-1 px-2 py-1 rounded-[2px] border border-white/25 hover:bg-white/15 cursor-pointer"
          >
            <Bookmark className="w-3 h-3" aria-hidden="true" />
            <span className="hidden sm:inline">Đã lưu</span>
            <span className="font-mono tabular-nums text-[10px] text-white/85">{savedCount}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Tìm kiếm nhanh toàn cổng (Ctrl+K)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-white hover:bg-[#F8FAFC] font-bold text-[10.5px] cursor-pointer transition-colors"
            style={{ color: 'var(--nx-topbar-bg)', borderColor: accentColor }}
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Tìm nhanh</span>
            <kbd className="hidden md:inline px-1 rounded-[2px] bg-[#EFF6FF] font-mono text-[9.5px]">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenDataModal}
            aria-label="Kiểm tra phiên bản và đối soát dữ liệu"
            className="hidden lg:inline-flex items-center gap-1 px-2 py-1 rounded-[2px] border border-white/25 hover:bg-white/15 cursor-pointer"
          >
            <ShieldCheck className="w-3 h-3" aria-hidden="true" />
            <span className="font-mono tabular-nums text-[10px]">#{SYSTEM_UPDATE_COUNT}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
