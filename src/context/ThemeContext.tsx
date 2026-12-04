import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'official';

export interface ColorSwatchItem {
  name: string;
  hex: string;
  role: string;
}

export const PRESET_ACCENT_COLORS: ReadonlyArray<{ name: string; hex: string }> = [
  { name: 'Xanh CTU', hex: '#0B66B2' },
  { name: 'Xanh Navy', hex: '#004A99' },
  { name: 'Xanh Bách Khoa', hex: '#0E4DA4' },
  { name: 'Xanh Ngọc', hex: '#0F766E' },
  { name: 'Đỏ Học Thuật', hex: '#991B1B' },
];

export const DEFAULT_ACCENT_COLOR = '#0B66B2';

interface ThemeContextType {
  theme: ThemeMode;
  isLightSurface: boolean;
  isOfficialTheme: boolean;
  accentColor: string;
  accentDeepColor: string;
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

function computeDeepAccentHex(hex: string): string {
  const norm = normalizeHexColor(hex);
  if (norm === '#0B66B2') return '#004A99';
  if (norm === '#004A99') return '#003B7A';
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

function buildSwatches(accentColor: string, accentDeepColor: string): ColorSwatchItem[] {
  const presetMatch = PRESET_ACCENT_COLORS.find((p) => p.hex === accentColor);
  const accentLabel = presetMatch ? presetMatch.name : 'Xanh nhấn';
  return [
    { name: 'Thanh trên & Footer', hex: '#003B7A', role: 'topbar-footer' },
    { name: 'Xanh chính thống', hex: accentDeepColor, role: 'primary' },
    { name: accentLabel, hex: accentColor, role: 'accent' },
    { name: 'Nền trắng', hex: '#FFFFFF', role: 'bg-primary' },
    { name: 'Dải xanh nhạt', hex: '#EFF6FF', role: 'bg-strip' },
    { name: 'Chữ chính', hex: '#0F172A', role: 'text-primary' },
    { name: 'Viền mảnh', hex: '#D8DDE2', role: 'border' },
  ];
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'official',
  isLightSurface: true,
  isOfficialTheme: true,
  accentColor: DEFAULT_ACCENT_COLOR,
  accentDeepColor: '#004A99',
  activeSwatches: buildSwatches(DEFAULT_ACCENT_COLOR, '#004A99'),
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

  const accentDeepColor = useMemo(() => computeDeepAccentHex(accentColor), [accentColor]);
  const activeSwatches = useMemo(
    () => buildSwatches(accentColor, accentDeepColor),
    [accentColor, accentDeepColor]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--nx-accent', accentColor);
    root.style.setProperty('--nx-accent-deep', accentDeepColor);
    root.style.setProperty('--nx-accent-soft', computeSoftAccentRgba(accentColor, 0.1));
    try {
      localStorage.setItem('nexora_accent_color', accentColor);
    } catch {
      // ignore
    }
  }, [accentColor, accentDeepColor]);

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
        accentColor,
        accentDeepColor,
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
