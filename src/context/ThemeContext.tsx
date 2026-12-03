import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'official' | 'light-classic' | 'dark-classic';

export interface ColorSwatchItem {
  name: string;
  hex: string;
  role: string;
}

export const PRESET_ACCENT_COLORS: ReadonlyArray<{ name: string; hex: string }> = [
  { name: 'Xanh CTU', hex: '#0B66B2' },
  { name: 'Xanh Navy', hex: '#004A99' },
  { name: 'Xanh Ngọc', hex: '#0F766E' },
  { name: 'Đỏ Học Thuật', hex: '#991B1B' },
  { name: 'Tím Chàm', hex: '#3730A3' },
];

export const DEFAULT_ACCENT_COLOR = '#0B66B2';

interface ThemeContextType {
  theme: ThemeMode;
  isLightSurface: boolean;
  isOfficialTheme: boolean;
  accentColor: string;
  accentDeepColor: string;
  activeSwatches: ColorSwatchItem[];
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  setAccentColor: (hex: string) => void;
  zoomLevel: number;
  zoomIn: () => void;
  zoomOut: () => void;
  setZoom: (level: number) => void;
}

function normalizeThemeMode(raw: string | null): ThemeMode {
  if (raw === 'official' || raw === 'light-classic' || raw === 'dark-classic') {
    return raw;
  }
  if (raw === 'light') return 'light-classic';
  if (raw === 'dark') return 'dark-classic';
  return 'official';
}

function normalizeHexColor(raw: string | null): string {
  if (!raw) return DEFAULT_ACCENT_COLOR;
  const trimmed = raw.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(trimmed)) return trimmed;
  return DEFAULT_ACCENT_COLOR;
}

function computeDeepAccentHex(hex: string): string {
  const norm = normalizeHexColor(hex);
  if (norm === '#0B66B2') return '#004A99';
  const r = Math.max(0, Math.round(parseInt(norm.slice(1, 3), 16) * 0.72));
  const g = Math.max(0, Math.round(parseInt(norm.slice(3, 5), 16) * 0.72));
  const b = Math.max(0, Math.round(parseInt(norm.slice(5, 7), 16) * 0.78));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
}

function computeSoftAccentRgba(hex: string, alpha = 0.1): string {
  const norm = normalizeHexColor(hex);
  const r = parseInt(norm.slice(1, 3), 16);
  const g = parseInt(norm.slice(3, 5), 16);
  const b = parseInt(norm.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function buildSwatches(theme: ThemeMode, accentColor: string, accentDeepColor: string): ColorSwatchItem[] {
  const presetMatch = PRESET_ACCENT_COLORS.find((p) => p.hex === accentColor);
  const accentLabel = presetMatch ? presetMatch.name : 'Màu nhấn tùy chọn';
  const primaryLabel =
    accentColor === DEFAULT_ACCENT_COLOR || accentColor === '#004A99'
      ? 'Xanh chính thống'
      : presetMatch
        ? `${presetMatch.name} đậm`
        : 'Chủ đạo đậm';
  if (theme === 'official') {
    return [
      { name: primaryLabel, hex: accentDeepColor, role: 'primary' },
      { name: accentColor === DEFAULT_ACCENT_COLOR ? 'Xanh nhấn' : accentLabel, hex: accentColor, role: 'accent' },
      { name: 'Nền chính', hex: '#FFFFFF', role: 'bg-primary' },
      { name: 'Nền phụ', hex: '#F8FAFC', role: 'bg-secondary' },
      { name: 'Chữ chính', hex: '#0F172A', role: 'text-primary' },
      { name: 'Viền', hex: '#CBD5E1', role: 'border' },
    ];
  }
  if (theme === 'light-classic') {
    return [
      { name: 'Xanh học thuật', hex: '#1E3A5F', role: 'primary' },
      { name: accentLabel, hex: accentColor, role: 'accent' },
      { name: 'Nền giấy ấm', hex: '#F7F2E8', role: 'bg-primary' },
      { name: 'Nền thẻ', hex: '#FFFEFB', role: 'bg-secondary' },
      { name: 'Chữ mực', hex: '#1F1A15', role: 'text-primary' },
      { name: 'Viền ấm', hex: '#DDD0BC', role: 'border' },
    ];
  }
  return [
    { name: 'Nền tối chính', hex: '#101216', role: 'bg-primary' },
    { name: 'Nền thẻ', hex: '#161920', role: 'bg-secondary' },
    { name: accentLabel, hex: accentColor, role: 'accent' },
    { name: 'Hổ phách phụ', hex: '#D98A2B', role: 'secondary-accent' },
    { name: 'Chữ sáng', hex: '#F2EFE9', role: 'text-primary' },
    { name: 'Viền tối', hex: '#2A303E', role: 'border' },
  ];
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'official',
  isLightSurface: true,
  isOfficialTheme: true,
  accentColor: DEFAULT_ACCENT_COLOR,
  accentDeepColor: '#004A99',
  activeSwatches: buildSwatches('official', DEFAULT_ACCENT_COLOR, '#004A99'),
  toggleTheme: () => {},
  setTheme: () => {},
  setAccentColor: () => {},
  zoomLevel: 1.0,
  zoomIn: () => {},
  zoomOut: () => {},
  setZoom: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      return normalizeThemeMode(localStorage.getItem('nexora_theme_mode_v2'));
    } catch {
      return 'official';
    }
  });

  const [accentColor, setAccentColorState] = useState<string>(() => {
    try {
      return normalizeHexColor(localStorage.getItem('nexora_accent_color'));
    } catch {
      return DEFAULT_ACCENT_COLOR;
    }
  });

  const [zoomLevel, setZoomLevelState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('nexora_zoom_level');
      const parsed = saved ? parseFloat(saved) : 1.0;
      if (!isNaN(parsed) && parsed >= 0.75 && parsed <= 1.35) {
        return Math.round(parsed * 100) / 100;
      }
    } catch {
      // ignore storage errors
    }
    return 1.0;
  });

  const accentDeepColor = useMemo(() => computeDeepAccentHex(accentColor), [accentColor]);
  const isLightSurface = theme !== 'dark-classic';
  const isOfficialTheme = theme === 'official';
  const activeSwatches = useMemo(
    () => buildSwatches(theme, accentColor, accentDeepColor),
    [theme, accentColor, accentDeepColor]
  );

  const applyThemeToDOM = (mode: ThemeMode, accent: string, deepAccent: string) => {
    const root = document.documentElement;
    root.classList.add('theme-switching');

    root.classList.remove('dark', 'light', 'official', 'light-classic', 'dark-classic');
    if (mode === 'dark-classic') {
      root.classList.add('dark', 'dark-classic');
      root.style.colorScheme = 'dark';
    } else if (mode === 'light-classic') {
      root.classList.add('light', 'light-classic');
      root.style.colorScheme = 'light';
    } else {
      root.classList.add('light', 'official');
      root.style.colorScheme = 'light';
    }

    root.style.setProperty('--nx-accent', accent);
    root.style.setProperty('--nx-accent-deep', deepAccent);
    root.style.setProperty('--nx-accent-soft', computeSoftAccentRgba(accent, 0.1));

    try {
      localStorage.setItem('nexora_theme_mode_v2', mode);
      localStorage.setItem('nexora_accent_color', accent);
    } catch {
      // ignore
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    });
  };

  useEffect(() => {
    applyThemeToDOM(theme, accentColor, accentDeepColor);
  }, [theme, accentColor, accentDeepColor]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${zoomLevel * 16}px`;
    try {
      localStorage.setItem('nexora_zoom_level', zoomLevel.toString());
    } catch {
      // ignore
    }
  }, [zoomLevel]);

  const setTheme = (mode: ThemeMode) => setThemeState(mode);

  const toggleTheme = () => {
    setThemeState((prev) => {
      if (prev === 'official') return 'light-classic';
      if (prev === 'light-classic') return 'dark-classic';
      return 'official';
    });
  };

  const setAccentColor = (hex: string) => {
    setAccentColorState(normalizeHexColor(hex));
  };

  const zoomIn = () => setZoomLevelState((prev) => Math.min(1.35, Math.round((prev + 0.05) * 100) / 100));
  const zoomOut = () => setZoomLevelState((prev) => Math.max(0.75, Math.round((prev - 0.05) * 100) / 100));
  const setZoom = (level: number) => {
    const clamped = Math.max(0.75, Math.min(1.35, Math.round(level * 100) / 100));
    setZoomLevelState(clamped);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isLightSurface,
        isOfficialTheme,
        accentColor,
        accentDeepColor,
        activeSwatches,
        toggleTheme,
        setTheme,
        setAccentColor,
        zoomLevel,
        zoomIn,
        zoomOut,
        setZoom,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
