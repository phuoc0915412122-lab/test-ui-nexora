import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'official';

export interface ColorSwatchItem {
  name: string;
  hex: string;
  role: string;
}

export interface AcademicThemePreset {
  name: string;
  hex: string;
  deepHex: string;
  topbarBg: string;
  footerBg: string;
  heroStart: string;
  heroEnd: string;
  heroHighlight: string;
  heroSubtle: string;
  accentSecondary: string;
  accentSlash: string;
  stripBg: string;
  tableSubheadBg: string;
  borderTint: string;
}

export const PRESET_ACCENT_COLORS: ReadonlyArray<AcademicThemePreset> = [
  {
    name: 'Xanh CTU',
    hex: '#0B66B2',
    deepHex: '#004A99',
    topbarBg: '#003B7A',
    footerBg: '#003B7A',
    heroStart: '#002855',
    heroEnd: '#004A99',
    heroHighlight: '#7DD3FC',
    heroSubtle: '#BAE6FD',
    accentSecondary: '#0369A1',
    accentSlash: '#0B66B2',
    stripBg: '#EFF6FF',
    tableSubheadBg: '#D8EBFC',
    borderTint: '#93C5FD',
  },
  {
    name: 'Xanh CTUMP',
    hex: '#005AAB',
    deepHex: '#004484',
    topbarBg: '#00356B',
    footerBg: '#00356B',
    heroStart: '#00224A',
    heroEnd: '#004484',
    heroHighlight: '#7DD3FC',
    heroSubtle: '#BAE6FD',
    accentSecondary: '#0369A1',
    accentSlash: '#005AAB',
    stripBg: '#EFF6FF',
    tableSubheadBg: '#D8EBFC',
    borderTint: '#93C5FD',
  },
  {
    name: 'Xanh Navy',
    hex: '#004A99',
    deepHex: '#003B7A',
    topbarBg: '#002B5C',
    footerBg: '#002B5C',
    heroStart: '#001F44',
    heroEnd: '#003B7A',
    heroHighlight: '#93C5FD',
    heroSubtle: '#DBEAFE',
    accentSecondary: '#1D4ED8',
    accentSlash: '#004A99',
    stripBg: '#EFF6FF',
    tableSubheadBg: '#D8EBFC',
    borderTint: '#93C5FD',
  },
  {
    name: 'Xanh Bách Khoa',
    hex: '#0E4DA4',
    deepHex: '#0A397D',
    topbarBg: '#072B61',
    footerBg: '#072B61',
    heroStart: '#051E45',
    heroEnd: '#0A397D',
    heroHighlight: '#93C5FD',
    heroSubtle: '#DBEAFE',
    accentSecondary: '#1E40AF',
    accentSlash: '#0E4DA4',
    stripBg: '#EFF6FF',
    tableSubheadBg: '#DBEAFE',
    borderTint: '#93C5FD',
  },
  {
    name: 'Đỏ HUST/FTU',
    hex: '#991B1B',
    deepHex: '#7F1D1D',
    topbarBg: '#6B1414',
    footerBg: '#6B1414',
    heroStart: '#4C0D0D',
    heroEnd: '#7F1D1D',
    heroHighlight: '#FB923C',
    heroSubtle: '#FED7AA',
    accentSecondary: '#C2410C',
    accentSlash: '#991B1B',
    stripBg: '#FEF2F2',
    tableSubheadBg: '#FEE2E2',
    borderTint: '#FCA5A5',
  },
  {
    name: 'Cam Học Thuật',
    hex: '#C2410C',
    deepHex: '#9A3412',
    topbarBg: '#7C2D12',
    footerBg: '#7C2D12',
    heroStart: '#431407',
    heroEnd: '#9A3412',
    heroHighlight: '#FDBA74',
    heroSubtle: '#FED7AA',
    accentSecondary: '#B45309',
    accentSlash: '#9A3412',
    stripBg: '#FFF7ED',
    tableSubheadBg: '#FFEDD5',
    borderTint: '#FDBA74',
  },
  {
    name: 'Hồng Học Thuật',
    hex: '#BE185D',
    deepHex: '#9D174D',
    topbarBg: '#831843',
    footerBg: '#831843',
    heroStart: '#500724',
    heroEnd: '#9D174D',
    heroHighlight: '#F9A8D4',
    heroSubtle: '#FBCFE8',
    accentSecondary: '#9D174D',
    accentSlash: '#BE185D',
    stripBg: '#FDF2F8',
    tableSubheadBg: '#FCE7F3',
    borderTint: '#F9A8D4',
  },
];

export const DEFAULT_ACCENT_COLOR = '#0B66B2';

interface ThemeContextType {
  theme: ThemeMode;
  isLightSurface: boolean;
  isOfficialTheme: boolean;
  accentColor: string;
  accentDeepColor: string;
  topbarBgColor: string;
  footerBgColor: string;
  activeSwatches: ColorSwatchItem[];
  setAccentColor: (hex: string) => void;
  zoomLevel: number;
  zoomIn: () => void;
  zoomOut: () => void;
  setZoom: (level: number) => void;
}

function normalizeHexColor(raw: string | null): string {
  if (!raw) return DEFAULT_ACCENT_COLOR;
  const trimmed = raw.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(trimmed)) return trimmed;
  return DEFAULT_ACCENT_COLOR;
}

function scaleHex(hex: string, factorR: number, factorG: number, factorB: number): string {
  const r = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(1, 3), 16) * factorR)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(3, 5), 16) * factorG)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(5, 7), 16) * factorB)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
}

function resolveThemePalette(hex: string): AcademicThemePreset {
  const norm = normalizeHexColor(hex);
  const preset = PRESET_ACCENT_COLORS.find((p) => p.hex === norm);
  if (preset) return preset;

  const deepHex = scaleHex(norm, 0.74, 0.74, 0.8);
  const topbarBg = scaleHex(norm, 0.56, 0.56, 0.64);
  const heroStart = scaleHex(norm, 0.4, 0.4, 0.48);
  return {
    name: 'Màu nhấn tùy chọn',
    hex: norm,
    deepHex,
    topbarBg,
    footerBg: topbarBg,
    heroStart,
    heroEnd: deepHex,
    heroHighlight: '#E2E8F0',
    heroSubtle: '#CBD5E1',
    accentSecondary: deepHex,
    accentSlash: norm,
    stripBg: '#EFF6FF',
    tableSubheadBg: '#D8EBFC',
    borderTint: '#93C5FD',
  };
}

function computeSoftAccentRgba(hex: string, alpha = 0.1): string {
  const norm = normalizeHexColor(hex);
  const r = parseInt(norm.slice(1, 3), 16);
  const g = parseInt(norm.slice(3, 5), 16);
  const b = parseInt(norm.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function buildSwatches(palette: AcademicThemePreset): ColorSwatchItem[] {
  return [
    { name: 'Nền thanh tiêu đề', hex: palette.topbarBg, role: 'topbar-footer' },
    { name: `${palette.name} (nhấn đậm)`, hex: palette.deepHex, role: 'primary' },
    { name: `${palette.name} (nhấn chính)`, hex: palette.hex, role: 'accent' },
    { name: 'Nền trắng', hex: '#FFFFFF', role: 'bg-primary' },
    { name: 'Dải tiện ích', hex: palette.stripBg, role: 'bg-strip' },
    { name: 'Chữ chính', hex: '#0F172A', role: 'text-primary' },
    { name: 'Viền mảnh', hex: '#D8DDE2', role: 'border' },
  ];
}

const DEFAULT_PALETTE = resolveThemePalette(DEFAULT_ACCENT_COLOR);

const ThemeContext = createContext<ThemeContextType>({
  theme: 'official',
  isLightSurface: true,
  isOfficialTheme: true,
  accentColor: DEFAULT_PALETTE.hex,
  accentDeepColor: DEFAULT_PALETTE.deepHex,
  topbarBgColor: DEFAULT_PALETTE.topbarBg,
  footerBgColor: DEFAULT_PALETTE.footerBg,
  activeSwatches: buildSwatches(DEFAULT_PALETTE),
  setAccentColor: () => {},
  zoomLevel: 1.0,
  zoomIn: () => {},
  zoomOut: () => {},
  setZoom: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
      if (!isNaN(parsed) && parsed >= 0.85 && parsed <= 1.25) {
        return Math.round(parsed * 100) / 100;
      }
    } catch {
      // ignore
    }
    return 1.0;
  });

  const activePalette = useMemo(() => resolveThemePalette(accentColor), [accentColor]);
  const activeSwatches = useMemo(() => buildSwatches(activePalette), [activePalette]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--nx-accent', activePalette.hex);
    root.style.setProperty('--nx-accent-deep', activePalette.deepHex);
    root.style.setProperty('--nx-accent-soft', computeSoftAccentRgba(activePalette.hex, 0.14));
    root.style.setProperty('--nx-topbar-bg', activePalette.topbarBg);
    root.style.setProperty('--nx-footer-bg', activePalette.footerBg);
    root.style.setProperty('--nx-hero-start', activePalette.heroStart);
    root.style.setProperty('--nx-hero-end', activePalette.heroEnd);
    root.style.setProperty('--nx-hero-highlight', activePalette.heroHighlight);
    root.style.setProperty('--nx-hero-subtle', activePalette.heroSubtle);
    root.style.setProperty('--nx-accent-secondary', activePalette.accentSecondary);
    root.style.setProperty('--nx-accent-slash', activePalette.accentSlash);
    root.style.setProperty('--nx-hero-scrim-start', computeSoftAccentRgba(activePalette.heroStart, 0.92));
    root.style.setProperty('--nx-hero-scrim-mid', computeSoftAccentRgba(activePalette.topbarBg, 0.74));
    root.style.setProperty('--nx-hero-scrim-end', computeSoftAccentRgba(activePalette.heroEnd, 0.32));
    root.style.setProperty('--nx-surface-strip', activePalette.stripBg);
    root.style.setProperty('--nx-table-subhead-bg', activePalette.tableSubheadBg);
    root.style.setProperty('--nx-border-tint', activePalette.borderTint);
    try {
      localStorage.setItem('nexora_accent_color', activePalette.hex);
    } catch {
      // ignore
    }
  }, [activePalette]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${zoomLevel * 16}px`;
    try {
      localStorage.setItem('nexora_zoom_level', zoomLevel.toString());
    } catch {
      // ignore
    }
  }, [zoomLevel]);

  const setAccentColor = (hex: string) => {
    setAccentColorState(normalizeHexColor(hex));
  };

  const zoomIn = () =>
    setZoomLevelState((prev) => Math.min(1.25, Math.round((prev + 0.05) * 100) / 100));
  const zoomOut = () =>
    setZoomLevelState((prev) => Math.max(0.85, Math.round((prev - 0.05) * 100) / 100));
  const setZoom = (level: number) => {
    const clamped = Math.max(0.85, Math.min(1.25, Math.round(level * 100) / 100));
    setZoomLevelState(clamped);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: 'official',
        isLightSurface: true,
        isOfficialTheme: true,
        accentColor: activePalette.hex,
        accentDeepColor: activePalette.deepHex,
        topbarBgColor: activePalette.topbarBg,
        footerBgColor: activePalette.footerBg,
        activeSwatches,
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
