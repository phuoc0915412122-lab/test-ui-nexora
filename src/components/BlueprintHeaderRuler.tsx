import React, { useEffect, useState, useRef } from 'react';
import { sfx } from '../services/soundEffects';
import { useTheme } from '../context/ThemeContext';
import { Bookmark, RefreshCw, KeyRound, Eye, EyeOff, CheckCircle2, X, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { SYSTEM_UPDATE_COUNT, SYSTEM_LAST_UPDATED } from '../config/systemVersion';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import {
  getStoredDeepSeekKey,
  setStoredDeepSeekKey,
  getStoredApiKey,
  setStoredApiKey,
  getStoredGroqKey,
  setStoredGroqKey,
  getStoredAiProvider,
  setStoredAiProvider,
  testDeepSeekApiKey,
  testGeminiApiKey,
  testGroqApiKey
} from '../services/geminiService';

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
 * Technical Blueprint Header Ruler
 * - Monogram + Role: "NX. NEXORA / WEBSITE HỖ TRỢ HƯỚNG NGHIỆP"
 * - Top-bar self-service DeepSeek API Key input (stored strictly in local browser storage)
 * - Clean scroll progress ruler (non-overlapping)
 * - Theme toggle & Accessible Audio toggle
 * - Signature white pill CTA button: "Tham vấn ngay"
 */
export const BlueprintHeaderRuler: React.FC<BlueprintHeaderRulerProps> = ({
  currentTab,
  onOpenAIChat,
  onNavigate,
  savedCount
}) => {
  const { theme, toggleTheme, zoomLevel, zoomIn, zoomOut, setZoom } = useTheme();
  const isDarkMode = theme === 'dark';
  const progressFillRef = useRef<HTMLDivElement>(null);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  type TopBarProvider = 'deepseek' | 'gemini' | 'groq';
  const [activeKeyProvider, setActiveKeyProvider] = useState<TopBarProvider>(() => {
    const p = getStoredAiProvider();
    return p === 'gemini' || p === 'groq' ? p : 'deepseek';
  });

  const readProviderKey = (provider: TopBarProvider): string =>
    provider === 'deepseek' ? getStoredDeepSeekKey() : provider === 'gemini' ? getStoredApiKey() : getStoredGroqKey();

  const writeProviderKey = (provider: TopBarProvider, val: string) => {
    if (provider === 'deepseek') setStoredDeepSeekKey(val);
    else if (provider === 'gemini') setStoredApiKey(val);
    else setStoredGroqKey(val);
  };

  // Top-bar API Keys self-input state (never pre-filled from source)
  const [keyInput, setKeyInput] = useState<string>(() => readProviderKey(getStoredAiProvider()));
  const [showKeyText, setShowKeyText] = useState(false);
  const [connectedProviders, setConnectedProviders] = useState<Record<TopBarProvider, boolean>>(() => ({
    deepseek: Boolean(getStoredDeepSeekKey()),
    gemini: Boolean(getStoredApiKey()),
    groq: Boolean(getStoredGroqKey())
  }));
  const [keyStatus, setKeyStatus] = useState<{
    type: 'idle' | 'testing' | 'ok' | 'error';
    message: string;
  }>(() => {
    const initialP = getStoredAiProvider();
    return readProviderKey(initialP)
      ? { type: 'ok', message: `Đã lưu ${initialP.toUpperCase()} Key cục bộ` }
      : { type: 'idle', message: '' };
  });

  // Sync if keys are updated from AICareerCopilot drawer or another tab
  useEffect(() => {
    const syncKeys = () => {
      setConnectedProviders({
        deepseek: Boolean(getStoredDeepSeekKey()),
        gemini: Boolean(getStoredApiKey()),
        groq: Boolean(getStoredGroqKey())
      });
      const latest = readProviderKey(activeKeyProvider);
      setKeyInput(latest);
      setKeyStatus(
        latest
          ? { type: 'ok', message: `Đã lưu ${activeKeyProvider.toUpperCase()} Key cục bộ` }
          : { type: 'idle', message: '' }
      );
    };
    window.addEventListener('nexora_ai_keys_changed', syncKeys);
    window.addEventListener('nexora_deepseek_key_changed', syncKeys);
    window.addEventListener('storage', syncKeys);
    return () => {
      window.removeEventListener('nexora_ai_keys_changed', syncKeys);
      window.removeEventListener('nexora_deepseek_key_changed', syncKeys);
      window.removeEventListener('storage', syncKeys);
    };
  }, [activeKeyProvider]);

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

  const handleSelectKeyProvider = (provider: TopBarProvider) => {
    sfx.playUiClick();
    setActiveKeyProvider(provider);
    const stored = readProviderKey(provider);
    setKeyInput(stored);
    if (stored) {
      setStoredAiProvider(provider);
      setKeyStatus({ type: 'ok', message: `Đã lưu ${provider.toUpperCase()} Key cục bộ` });
    } else {
      setKeyStatus({ type: 'idle', message: '' });
    }
  };

  const handleSaveAndTestApiKey = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    sfx.playUiClick();
    const trimmed = keyInput.trim().replace(/^["']|["']$/g, '').trim();
    if (!trimmed) {
      writeProviderKey(activeKeyProvider, '');
      setKeyStatus({ type: 'idle', message: '' });
      return;
    }
    writeProviderKey(activeKeyProvider, trimmed);
    setStoredAiProvider(activeKeyProvider);
    setKeyStatus({ type: 'testing', message: `Đang kiểm tra ${activeKeyProvider.toUpperCase()}...` });
    const res = activeKeyProvider === 'deepseek'
      ? await testDeepSeekApiKey(trimmed)
      : activeKeyProvider === 'gemini'
        ? await testGeminiApiKey(trimmed)
        : await testGroqApiKey(trimmed);
    if (res.success) {
      setKeyStatus({ type: 'ok', message: res.message });
      sfx.playActionSuccess();
    } else {
      setKeyStatus({ type: 'error', message: res.message || 'Key chưa hợp lệ hoặc lỗi kết nối' });
    }
  };

  const handleClearApiKey = () => {
    sfx.playUiClick();
    setKeyInput('');
    writeProviderKey(activeKeyProvider, '');
    setKeyStatus({ type: 'idle', message: '' });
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
      <div className="w-full bg-[#080B10] border-b border-[#1A1D27] px-2 sm:px-6 py-0.5 sm:py-1 text-[9.5px] sm:text-[10px] font-mono text-slate-400 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-300 hidden sm:inline">
            HỆ THỐNG: <strong className="text-emerald-400 font-bold">HOẠT ĐỘNG CHUẨN XÁC</strong>
          </span>
          <span className="text-slate-300 sm:hidden">
            <strong className="text-emerald-400 font-bold">NEXORA 2026</strong>
          </span>
          <span className="text-slate-600">|</span>
          <span className="px-1.5 py-0.2 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-bold flex items-center gap-1">
            <RefreshCw className="w-2.5 h-2.5 text-cyan-400" />
            <span>CẬP NHẬT #{SYSTEM_UPDATE_COUNT}</span>
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 text-slate-400 text-[9px] sm:text-[9.5px]">
          <span className="hidden md:inline">300 ĐẠI HỌC · {VERIFIED_COMBINATIONS_219.length} TỔ HỢP · KIỂM CHỨNG ĐỘC LẬP</span>
          <span className="hidden md:inline">·</span>
          <span className="hidden sm:inline">NGÀY {SYSTEM_LAST_UPDATED}</span>
          <span className="px-1.5 py-0.2 bg-[#141923] border border-[#262630] text-[#60A5FA] font-bold">
            {scrollPercent}%
          </span>
        </div>
      </div>

      {/* Consolidated Single Header Row */}
      <div className="max-w-7xl mx-auto px-2 sm:px-6 h-11 sm:h-13 flex items-center justify-between gap-1 sm:gap-4">
        {/* Left: Brand Monogram & Role */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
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

        {/* Center: Consolidated Nav Tabs */}
        <div className="flex items-center gap-0.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5 min-w-0">
          {[
            { id: 'home', num: '01', full: 'Cố Vấn & Tuyển Sinh', short: 'Cố Vấn' },
            { id: 'to-hop', num: '02', full: 'Tra Cứu Tổ Hợp', short: 'Tổ Hợp' },
            { id: 'truong', num: '03', full: 'Tra Cứu 300 Trường', short: 'Trường' },
            { id: 'lich-thi', num: '04', full: 'Lịch Thi & Hồ Sơ', short: 'Lịch Thi' },
          ].map((tab) => {
            const isActive = currentTab === tab.id || (tab.id === 'to-hop' && (currentTab === 'to-hop-detail' || currentTab === 'to-hop')) || (tab.id === 'truong' && (currentTab === 'truong-detail' || currentTab === 'truong'));
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sfx.playUiSelect();
                  onNavigate?.(tab.id);
                }}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 whitespace-nowrap text-[11px] sm:text-xs transition-all duration-200 rounded-full flex items-center gap-1 sm:gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#3B82F6]/20 text-white border border-[#3B82F6] font-semibold'
                    : 'bg-transparent text-slate-200 hover:text-white border border-transparent hover:border-[#262630] font-medium'
                }`}
              >
                <span className={`text-[10px] ${isActive ? 'text-[#60A5FA] font-bold' : 'text-slate-400 font-semibold'}`}>
                  {tab.num}
                </span>
                <span className="hidden sm:inline">{tab.full}</span>
                <span className="sm:hidden">{tab.short}</span>
              </button>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {savedCount !== undefined && savedCount > 0 && (
            <button
              type="button"
              onClick={() => onNavigate?.('so-sanh')}
              className="hidden md:flex items-center gap-1.5 text-[11px] font-mono text-[#EAEAE3] hover:text-[#60A5FA] transition-colors cursor-pointer mr-1"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span>Đã lưu ({savedCount})</span>
            </button>
          )}

          {/* UI Zoom Pill (Desktop) */}
          <div
            className="hidden lg:flex items-center gap-1 px-1.5 py-0.5 rounded-full border border-[#262630] hover:border-[#3B82F6]/60 bg-[#121316] text-[#D1D5DB] text-[10px] font-mono transition-colors"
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

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={() => {
              sfx.playUiClick();
              toggleTheme();
            }}
            aria-label={isDarkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={isDarkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            className="w-7 h-7 rounded-full border border-[#262630] hover:border-[#60A5FA] bg-[#121316] text-[#D1D5DB] hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer shrink-0"
          >
            {isDarkMode ? '◑' : '◐'}
          </button>

          {/* Accessible Audio Toggle Button (Clear Volume Icon + Label Tooltip) */}
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={isAudioMuted ? 'Bật hiệu ứng âm thanh' : 'Tắt hiệu ứng âm thanh'}
            title={isAudioMuted ? 'Âm thanh đang tắt — bấm để bật hiệu ứng' : 'Âm thanh đang bật — bấm để tắt hiệu ứng'}
            className="hidden sm:flex items-center gap-1 px-2 h-7 rounded-full border border-[#262630] hover:border-[#60A5FA] bg-[#121316] text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0 text-[10px]"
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
            className="px-2.5 sm:px-4 py-1.5 rounded-full bg-white text-[#07080B] hover:bg-[#E4E4E7] font-sans font-semibold text-xs tracking-tight transition-transform duration-200 hover:scale-[1.04] active:scale-[0.98] cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap"
          >
            <span>Tham vấn ngay</span>
          </button>
        </div>
      </div>

      {/* Top-of-Page Self-Input Multi-Provider AI API Key Bar (DeepSeek / Gemini / Groq) */}
      <div className="w-full bg-[#0A0D14] border-t border-[#1D2230] px-2 sm:px-6 py-1 sm:py-1.5">
        <form
          onSubmit={handleSaveAndTestApiKey}
          className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 text-[10px] sm:text-[11px]"
        >
          <div className="flex items-center gap-1 shrink-0">
            <KeyRound className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#60A5FA]" />
            <div className="flex items-center rounded bg-[#121622] border border-[#242C3F] p-0.5 gap-0.5">
              {([
                { id: 'deepseek', label: 'DeepSeek' },
                { id: 'gemini', label: 'Gemini' },
                { id: 'groq', label: 'Groq' }
              ] as const).map((p) => {
                const isSelected = activeKeyProvider === p.id;
                const hasStored = connectedProviders[p.id];
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectKeyProvider(p.id)}
                    className={`px-1.5 sm:px-2 py-0.5 rounded text-[9.5px] sm:text-[10px] font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                      isSelected
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:text-white hover:bg-[#1B2132]'
                    }`}
                  >
                    <span>{p.label}</span>
                    {hasStored && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title={`Đã lưu ${p.label} Key`} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-1 min-w-0 max-w-xl items-center gap-1 sm:gap-1.5">
            <div className="relative flex-1">
              <input
                type={showKeyText ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder={
                  activeKeyProvider === 'deepseek'
                    ? 'Dán DeepSeek API Key (sk-...) — lưu cục bộ trên trình duyệt'
                    : activeKeyProvider === 'gemini'
                      ? 'Dán Google Gemini API Key (AIza...) — lưu cục bộ'
                      : 'Dán Groq API Key (gsk_...) — lưu cục bộ'
                }
                aria-label={`Nhập ${activeKeyProvider.toUpperCase()} API Key cá nhân`}
                className="w-full h-7 bg-[#121622] border border-[#2A3244] focus:border-[#3B82F6] px-2.5 pr-8 text-[11px] font-mono text-white placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKeyText(prev => !prev)}
                aria-label={showKeyText ? 'Ẩn API Key' : 'Hiện API Key'}
                title={showKeyText ? 'Ẩn API Key' : 'Hiện API Key'}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showKeyText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={keyStatus.type === 'testing'}
              className="h-7 px-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-[10px] uppercase tracking-wide cursor-pointer shrink-0 flex items-center gap-1 disabled:opacity-60"
            >
              {keyStatus.type === 'testing' ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Đang kiểm...</span>
                </>
              ) : (
                <span>Lưu &amp; Kết nối</span>
              )}
            </button>

            {keyInput.trim().length > 0 && (
              <button
                type="button"
                onClick={handleClearApiKey}
                title="Xóa khóa API khỏi trình duyệt"
                aria-label="Xóa khóa API khỏi trình duyệt"
                className="h-7 px-2 bg-[#161925] hover:bg-rose-950/70 border border-[#2C3347] hover:border-rose-500/60 text-slate-300 hover:text-rose-300 text-[10px] cursor-pointer shrink-0 flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                <span className="hidden sm:inline">Xóa</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 text-[10px]">
            {keyStatus.type === 'ok' ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-semibold max-w-[260px] truncate" title={keyStatus.message}>
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{keyStatus.message}</span>
              </span>
            ) : keyStatus.type === 'error' ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-950/60 border border-rose-500/40 text-rose-300 font-semibold max-w-[280px] truncate" title={keyStatus.message}>
                <span className="truncate">⚠ {keyStatus.message}</span>
              </span>
            ) : (
              <span className="text-slate-400">
                Chế độ CSDL Chuẩn (chọn DeepSeek / Gemini / Groq để nhập key)
              </span>
            )}
          </div>
        </form>
      </div>
    </header>
  );
};
