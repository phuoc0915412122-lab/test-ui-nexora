import React, { useEffect, useState, useRef } from 'react';
import { sfx } from '../services/soundEffects';
import { useTheme } from '../context/ThemeContext';
import { Bookmark, Volume2, VolumeX, Sun, Moon, SlidersHorizontal, Sparkles } from 'lucide-react';

interface BlueprintHeaderRulerProps {
  currentTab: string;
  totalSections?: number;
  currentSectionIndex?: number;
  isGridActive?: boolean;
  onToggleGrid?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenAIChat: () => void;
  onTriggerIntro?: () => void;
  viewportSize?: { width: number; height: number };
  onNavigate?: (tab: any) => void;
  savedCount?: number;
  onOpenTestRunner?: () => void;
}

/**
 * Clean Single-Row Navigation Header (~64px)
 * - Logo & Brand: NX NEXORA / Hướng nghiệp 2026
 * - 4 Primary Nav Links: Tìm ngành, Tổ hợp môn, 300 Trường, Lịch thi & Hồ sơ
 * - 1 Accessibility Popover ("Trợ năng": Cỡ chữ, Sáng/Tối, Âm thanh)
 * - 1 Primary CTA: "Tham vấn ngay"
 */
export const BlueprintHeaderRuler: React.FC<BlueprintHeaderRulerProps> = ({
  currentTab,
  onOpenAIChat,
  onNavigate,
  savedCount
}) => {
  const { theme, toggleTheme, zoomLevel, zoomIn, zoomOut, setZoom } = useTheme();
  const isDarkMode = theme === 'dark';
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isA11yOpen, setIsA11yOpen] = useState(false);
  const a11yMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (a11yMenuRef.current && !a11yMenuRef.current.contains(event.target as Node)) {
        setIsA11yOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsA11yOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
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

  const navItems = [
    { id: 'home', full: 'Tìm ngành', short: 'Tìm ngành' },
    { id: 'to-hop', full: 'Tổ hợp môn', short: 'Tổ hợp' },
    { id: 'truong', full: '300 Trường', short: 'Trường' },
    { id: 'lich-thi', full: 'Lịch thi & Hồ sơ', short: 'Lịch thi' },
  ];

  return (
    <header className="w-full max-w-full bg-white/95 dark:bg-[#0F172A]/95 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md sticky top-0 z-50 select-none transition-colors">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => {
            sfx.playUiHover();
            onNavigate?.('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-blue-700 text-white font-bold text-sm flex items-center justify-center shadow-sm group-hover:bg-blue-800 transition-colors">
            NX
          </span>
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">
              NEXORA
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 hidden md:inline">
              Hướng nghiệp 2026
            </span>
          </div>
        </button>

        {/* Center: 4 Navigation Links */}
        <nav aria-label="Điều hướng chính" className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-1 min-w-0">
          {navItems.map((tab) => {
            const isActive =
              currentTab === tab.id ||
              (tab.id === 'to-hop' && (currentTab === 'to-hop-detail' || currentTab === 'to-hop')) ||
              (tab.id === 'truong' && (currentTab === 'truong-detail' || currentTab === 'truong'));
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sfx.playUiSelect();
                  onNavigate?.(tab.id);
                }}
                className={`px-3 sm:px-3.5 py-2 whitespace-nowrap text-sm rounded-xl transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-800'
                    : 'bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 font-medium border border-transparent'
                }`}
              >
                <span className="hidden sm:inline">{tab.full}</span>
                <span className="sm:hidden">{tab.short}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Saved count (if any) + Trợ năng popover + 1 Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {savedCount !== undefined && savedCount > 0 && (
            <button
              type="button"
              onClick={() => onNavigate?.('so-sanh')}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-300 transition-colors cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Đã lưu ({savedCount})</span>
            </button>
          )}

          {/* Consolidated Accessibility Popover ("Trợ năng") */}
          <div className="relative" ref={a11yMenuRef}>
            <button
              type="button"
              aria-expanded={isA11yOpen}
              aria-haspopup="true"
              onClick={() => {
                sfx.playUiClick();
                setIsA11yOpen((prev) => !prev);
              }}
              title="Tùy chỉnh cỡ chữ, giao diện sáng/tối và âm thanh"
              className={`px-2.5 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                isA11yOpen
                  ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-200'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 text-slate-500 dark:text-slate-300" />
              <span className="hidden md:inline">Trợ năng</span>
            </button>

            {isA11yOpen && (
              <div
                role="dialog"
                aria-label="Cài đặt trợ năng"
                className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-4 space-y-3.5 z-50"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Tùy chỉnh hiển thị</span>
                  <span className="text-xs text-slate-400">Trợ năng</span>
                </div>

                {/* Zoom / Font size */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-700 dark:text-slate-300">Cỡ chữ</span>
                  <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        zoomOut();
                      }}
                      aria-label="Thu nhỏ chữ"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setZoom(1.0);
                      }}
                      title="Đặt lại 100%"
                      className="px-2 text-xs font-mono font-semibold text-blue-700 dark:text-blue-300 hover:underline cursor-pointer"
                    >
                      {Math.round(zoomLevel * 100)}%
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        zoomIn();
                      }}
                      aria-label="Phóng to chữ"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Light / Dark mode */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-700 dark:text-slate-300">Giao diện</span>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playUiClick();
                      toggleTheme();
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer"
                  >
                    {isDarkMode ? (
                      <>
                        <Moon className="w-3.5 h-3.5 text-blue-400" />
                        <span>Chế độ tối</span>
                      </>
                    ) : (
                      <>
                        <Sun className="w-3.5 h-3.5 text-amber-600" />
                        <span>Nền sáng</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Audio toggle */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-700 dark:text-slate-300">Âm thanh</span>
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 cursor-pointer"
                  >
                    {isAudioMuted ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-rose-500" />
                        <span>Đang tắt</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        <span>Đang bật</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 1 Primary CTA Button */}
          <button
            type="button"
            onClick={() => {
              sfx.playActionSuccess();
              onOpenAIChat();
            }}
            className="px-3.5 sm:px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap shadow-sm nx-solid-cta"
          >
            <Sparkles className="w-3.5 h-3.5 text-white hidden sm:inline" />
            <span>Tham vấn ngay</span>
          </button>
        </div>
      </div>
    </header>
  );
};
