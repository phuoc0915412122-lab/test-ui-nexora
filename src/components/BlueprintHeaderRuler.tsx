import React, { useEffect, useState, useRef } from 'react';
import { sfx } from '../services/soundEffects';
import {
  DEFAULT_ACCENT_COLOR,
  PRESET_ACCENT_COLORS,
  useTheme,
  type ThemeMode,
} from '../context/ThemeContext';
import { Bookmark, RefreshCw, Volume2, VolumeX, Menu, Search, Palette, Sun, Moon, Building2 } from 'lucide-react';
import { ACTIVE_SEASON_YEAR, SYSTEM_UPDATE_COUNT, SYSTEM_LAST_UPDATED } from '../config/systemVersion';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';

interface BlueprintHeaderRulerProps {
  currentTab: string;
  totalSections?: number;
  currentSectionIndex?: number;
  isGridActive?: boolean;
  onToggleGrid?: () => void;
  onOpenAIChat: () => void;
  onOpenCommandPalette?: () => void;
  onTriggerIntro?: () => void;
  viewportSize?: { width: number; height: number };
  onNavigate?: (tab: any) => void;
  savedCount?: number;
  onOpenTestRunner?: () => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

/**
 * Editorial Academic Header Ruler (Single-row clean bar with Menu Toggle & Ctrl+K)
 */
export const BlueprintHeaderRuler: React.FC<BlueprintHeaderRulerProps> = ({
  onOpenAIChat,
  onOpenCommandPalette,
  onNavigate,
  savedCount,
  isSidebarOpen,
  onToggleSidebar
}) => {
  const {
    theme,
    isLightSurface,
    isOfficialTheme,
    setTheme,
    accentColor,
    accentDeepColor,
    setAccentColor,
    zoomLevel,
    zoomIn,
    zoomOut,
    setZoom,
  } = useTheme();
  const progressFillRef = useRef<HTMLDivElement>(null);
  const accentPopoverRef = useRef<HTMLDivElement>(null);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isAccentMenuOpen, setIsAccentMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAccentMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (accentPopoverRef.current && !accentPopoverRef.current.contains(event.target as Node)) {
        setIsAccentMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsAccentMenuOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAccentMenuOpen]);

  useEffect(() => {
    let ticking = false;

    const updateScrollDOM = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const progress = Math.min(100, Math.max(0, (window.scrollY / totalScroll) * 100));
        if (progressFillRef.current) {
          progressFillRef.current.style.width = `${progress}%`;
        }
        setScrollPercent(Math.round(progress));
      } else {
        setScrollPercent(0);
      }
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateScrollDOM);
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    updateScrollDOM();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleToggleAudio = () => {
    const nextState = !isAudioMuted;
    setIsAudioMuted(nextState);
    sfx.setMuted(nextState);
    if (!nextState) {
      sfx.playUiSelect();
    }
  };

  return (
    <header className="w-full max-w-full overflow-x-clip bg-[#07080B]/95 border-b border-[#262630]/80 backdrop-blur-md sticky top-0 z-50 text-[11px] font-mono select-none">
      {/* Precision Scroll Tick Ruler Bar (clean, zero overlapping badge) */}
      <div className="relative w-full h-1 sm:h-1.5 border-b border-[#1c1d22]/80 overflow-hidden hidden sm:flex items-end bg-[#07080B]">
        <div
          ref={progressFillRef}
          className="absolute top-0 left-0 bottom-0 bg-[#3B82F6]/60 border-r border-[#60A5FA] pointer-events-none transition-[width] duration-75"
          style={{ width: '0%' }}
        />
        <div className="w-full flex justify-between px-2 items-end h-full opacity-30">
          {Array.from({ length: 48 }).map((_, i) => (
            <div
              key={i}
              className={`w-[1px] bg-[#EAEAE3] ${i % 6 === 0 ? 'h-1.5 opacity-90' : 'h-0.5 opacity-25'}`}
            />
          ))}
        </div>
      </div>

      {/* Real-time System Status & Update Counter Bar */}
      <div
        className={`nx-official-topbar w-full border-b px-2.5 sm:px-6 py-1 text-[11px] font-mono flex items-center justify-between gap-2 overflow-x-auto no-scrollbar ${
          isOfficialTheme
            ? 'text-white'
            : 'bg-[#0C0F14] border-[#1E232E] text-slate-300'
        }`}
        style={
          isOfficialTheme
            ? { backgroundColor: accentDeepColor, borderColor: accentColor, color: '#FFFFFF' }
            : undefined
        }
      >
        <div className="flex items-center gap-2 shrink-0">
          <span className={isOfficialTheme ? 'text-white hidden sm:inline' : 'text-slate-300 hidden sm:inline'}>
            NEXORA {ACTIVE_SEASON_YEAR}:{' '}
            <strong className={isOfficialTheme ? 'text-white font-semibold' : 'text-emerald-400 font-semibold'}>
              Dữ liệu chính quy
            </strong>
          </span>
          <span className={isOfficialTheme ? 'text-white sm:hidden' : 'text-slate-200 sm:hidden'}>
            <strong className={isOfficialTheme ? 'text-white font-bold' : 'text-emerald-400 font-bold'}>
              NEXORA {ACTIVE_SEASON_YEAR}
            </strong>
          </span>
          <span className={isOfficialTheme ? 'text-white/60' : 'text-slate-600'}>|</span>
          <span
            className={
              isOfficialTheme
                ? 'px-1.5 py-0.5 rounded bg-white/15 border border-white/30 text-white font-semibold inline-flex items-center gap-1'
                : 'px-1.5 py-0.5 rounded bg-blue-950/70 border border-blue-500/35 text-blue-200 font-semibold inline-flex items-center gap-1'
            }
          >
            <RefreshCw className={isOfficialTheme ? 'w-3 h-3 text-white' : 'w-3 h-3 text-blue-300'} />
            <span>CẬP NHẬT #{SYSTEM_UPDATE_COUNT}</span>
          </span>
        </div>
        <div className={`flex items-center gap-2.5 sm:gap-3 shrink-0 text-[11px] ${isOfficialTheme ? 'text-white/95' : 'text-slate-300'}`}>
          <span className="hidden md:inline">300 ĐẠI HỌC · {VERIFIED_COMBINATIONS_219.length} TỔ HỢP · KIỂM CHỨNG ĐỘC LẬP</span>
          <span className="hidden md:inline">·</span>
          <span className="hidden sm:inline">NGÀY {SYSTEM_LAST_UPDATED}</span>
          <span
            className={
              isOfficialTheme
                ? 'px-1.5 py-0.5 rounded bg-white/15 border border-white/30 text-white font-semibold tabular-nums'
                : 'px-1.5 py-0.5 rounded bg-[#151A23] border border-[#2A303E] text-blue-300 font-semibold tabular-nums'
            }
          >
            {scrollPercent}%
          </span>
        </div>
      </div>

      {/* Consolidated Single Header Row */}
      <div className="w-full px-2 sm:px-5 h-11 sm:h-13 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Gmail-style Menu Toggle + Brand Monogram & Role */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                onToggleSidebar();
              }}
              aria-label={isSidebarOpen ? 'Thu gọn thanh điều hướng' : 'Mở thanh điều hướng'}
              aria-expanded={isSidebarOpen}
              title={isSidebarOpen ? 'Thu gọn danh mục' : 'Mở rộng danh mục'}
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-full hover:bg-[#1A1E2B] text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sfx.playUiHover();
              onNavigate?.('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-1 sm:gap-2 text-left group cursor-pointer"
          >
            <span className="font-bold text-white text-sm sm:text-lg tracking-tight font-sans group-hover:text-[#60A5FA] transition-colors">
              NX.
            </span>
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-[#D1D5DB] tracking-wider uppercase">
              <span className="font-semibold text-white">NEXORA</span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-300 hidden md:inline text-[11px] font-medium">WEBSITE HỖ TRỢ HƯỚNG NGHIỆP</span>
            </div>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                onOpenCommandPalette();
              }}
              aria-label="Tìm nhanh toàn hệ thống (Ctrl+K)"
              title="Tìm nhanh ngành, trường, tổ hợp (Ctrl+K)"
              className="flex items-center gap-1.5 px-2.5 h-8 rounded-full border border-[#2A303E] hover:border-blue-400/60 bg-[#141821] text-slate-200 hover:text-white text-[11px] font-sans transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden md:inline">Tìm nhanh</span>
              <kbd className="hidden xl:inline-block px-1 py-0.2 text-[11px] font-mono rounded bg-[#1E2430] text-slate-300 border border-[#32394A]">
                Ctrl+K
              </kbd>
            </button>
          )}
          {savedCount !== undefined && savedCount > 0 && (
            <button
              type="button"
              onClick={() => onNavigate?.('so-sanh')}
              className="hidden md:flex items-center gap-1.5 text-[11px] font-mono text-[#EAEAE3] hover:text-[#60A5FA] transition-colors cursor-pointer mr-1 tabular-nums"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#3B82F6] transition-transform duration-200 hover:scale-110" />
              <span>Đã lưu ({savedCount})</span>
            </button>
          )}

          {/* UI Zoom Pill (Desktop) */}
          <div
            className="hidden lg:flex items-center gap-1 px-1.5 py-0.5 rounded-full border border-[#2A303E] hover:border-[#3B82F6]/60 bg-[#141821] text-[#D1D5DB] text-[11px] font-mono transition-colors"
            title="Tùy chỉnh tỷ lệ phóng to giao diện"
          >
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                zoomOut();
              }}
              aria-label="Thu nhỏ giao diện (-5%)"
              title="Thu nhỏ giao diện (-5%)"
              className="w-4 h-4 rounded flex items-center justify-center hover:bg-[#262630] hover:text-white transition-colors cursor-pointer select-none text-[12px] leading-none"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                setZoom(1.0);
              }}
              aria-label="Đặt lại tỷ lệ hiển thị 100%"
              title="Bấm để đặt lại về 100% mặc định"
              className="px-1 font-semibold text-[#60A5FA] hover:underline cursor-pointer select-none text-[11px]"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                zoomIn();
              }}
              aria-label="Phóng to giao diện (+5%)"
              title="Phóng to giao diện (+5%)"
              className="w-4 h-4 rounded flex items-center justify-center hover:bg-[#262630] hover:text-white transition-colors cursor-pointer select-none text-[12px] leading-none"
            >
              +
            </button>
          </div>

          {/* 3-Mode Theme Switcher (Chính thống | Sáng | Tối) */}
          <div
            role="group"
            aria-label="Chọn giao diện hiển thị"
            className={`flex items-center p-0.5 rounded-full border shrink-0 ${
              isLightSurface
                ? 'border-slate-300 bg-slate-100'
                : 'border-[#2A303E] bg-[#141821]'
            }`}
          >
            {(
              [
                { id: 'official', label: 'Chính thống', shortLabel: 'Chuẩn', icon: Building2 },
                { id: 'light-classic', label: 'Sáng', shortLabel: 'Sáng', icon: Sun },
                { id: 'dark-classic', label: 'Tối', shortLabel: 'Tối', icon: Moon },
              ] as Array<{ id: ThemeMode; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }>
            ).map((modeItem) => {
              const IconComp = modeItem.icon;
              const isActive = theme === modeItem.id;
              return (
                <button
                  key={modeItem.id}
                  type="button"
                  onClick={() => {
                    sfx.playUiClick();
                    setTheme(modeItem.id);
                  }}
                  aria-pressed={isActive}
                  aria-label={`Giao diện ${modeItem.label}`}
                  title={`Giao diện ${modeItem.label}`}
                  style={
                    isActive
                      ? { backgroundColor: accentColor, color: '#FFFFFF' }
                      : undefined
                  }
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-sans font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'shadow-xs'
                      : isLightSurface
                      ? 'text-slate-700 hover:text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <IconComp className="w-3 h-3 shrink-0" />
                  <span className="hidden md:inline">{modeItem.label}</span>
                  <span className="md:hidden hidden sm:inline">{modeItem.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Accent Color Picker */}
          <div ref={accentPopoverRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                setIsAccentMenuOpen((prev) => !prev);
              }}
              aria-expanded={isAccentMenuOpen}
              aria-label="Chọn màu nhấn giao diện"
              title={`Màu nhấn hiện tại: ${accentColor}`}
              className={`flex items-center gap-1.5 px-2 h-8 rounded-full border text-[11px] font-sans font-medium transition-colors cursor-pointer shrink-0 ${
                isLightSurface
                  ? 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                  : 'border-[#2A303E] bg-[#141821] text-slate-200 hover:border-[#60A5FA]'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-white/80 shadow-xs shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              <Palette className="w-3.5 h-3.5 hidden sm:inline" />
            </button>

            {isAccentMenuOpen && (
              <div
                className={`absolute right-0 mt-2 w-60 rounded-xl border p-3 shadow-xl z-50 space-y-2.5 ${
                  isLightSurface
                    ? 'bg-white border-slate-200 text-slate-900'
                    : 'bg-[#141821] border-[#2A303E] text-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-sans font-bold uppercase tracking-wider">
                    Màu nhấn chủ đạo
                  </span>
                  <span className="text-[11px] font-mono tabular-nums opacity-80">
                    {accentColor}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_ACCENT_COLORS.map((preset) => {
                    const selected = accentColor === preset.hex;
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setAccentColor(preset.hex);
                        }}
                        title={`${preset.name} (${preset.hex})`}
                        aria-label={`Chọn màu ${preset.name}`}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                          selected
                            ? isLightSurface
                              ? 'border-slate-900 ring-2 ring-slate-300'
                              : 'border-white ring-2 ring-blue-400/50'
                            : 'border-white/70'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    );
                  })}
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-[11px] font-sans cursor-pointer">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      aria-label="Chọn màu nhấn tự do"
                      className="w-7 h-6 p-0 border border-slate-300 rounded cursor-pointer bg-transparent"
                    />
                    <span>Tùy chỉnh</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playUiClick();
                      setAccentColor(DEFAULT_ACCENT_COLOR);
                    }}
                    className="px-2 py-1 rounded text-[11px] font-sans font-semibold border border-slate-300 hover:bg-slate-100 cursor-pointer"
                  >
                    Mặc định
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Accessible Audio Toggle Button (Clear Volume Icon + Label Tooltip) */}
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={isAudioMuted ? 'Bật hiệu ứng âm thanh' : 'Tắt hiệu ứng âm thanh'}
            title={isAudioMuted ? 'Âm thanh đang tắt — bấm để bật hiệu ứng' : 'Âm thanh đang bật — bấm để tắt hiệu ứng'}
            className="hidden sm:flex items-center gap-1 px-2.5 h-8 rounded-full border border-[#2A303E] hover:border-[#60A5FA] bg-[#141821] text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0 text-[11px]"
          >
            {isAudioMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#60A5FA]" />
            )}
            <span className="hidden xl:inline">{isAudioMuted ? 'Tắt âm' : 'Âm thanh'}</span>
          </button>

          {/* Signature Pill Button */}
          <button
            type="button"
            onClick={() => {
              sfx.playActionSuccess();
              onOpenAIChat();
            }}
            style={isLightSurface ? { backgroundColor: accentColor, color: '#FFFFFF' } : undefined}
            className={`px-2.5 sm:px-4 py-1.5 rounded-full font-sans font-semibold text-xs tracking-tight transition-transform duration-200 hover:scale-[1.04] active:scale-[0.98] cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              isLightSurface
                ? 'shadow-sm hover:opacity-95'
                : 'bg-white text-[#07080B] hover:bg-[#E4E4E7]'
            }`}
          >
            <span>Tham vấn ngay</span>
          </button>
        </div>
      </div>
    </header>
  );
};
