import React, { useCallback, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';
import type { RiasecCode } from '../services/assessment/recommendationEngine';

// Light-mode WCAG AA (>= 4.5:1 on #FFFEFB / #F7F2E8) vertex accents
const LIGHT_AXIS_ACCENT_HEX: Record<RiasecCode, string> = {
  R: '#B45309',
  I: '#0369A1',
  A: '#6D28D9',
  S: '#15803D',
  E: '#92400E',
  C: '#0E7490',
};

/**
 * Thứ tự chuẩn John Holland RIASEC Calculus (theo chiều kim đồng hồ quanh lục giác):
 * R (Đỉnh -90°) -> I (-30°) -> A (+30°) -> S (+90°) -> E (+150°) -> C (-150°)
 * Các cặp đối diện qua tâm: R <-> S, I <-> E, A <-> C.
 */
export const RIASEC_HEXAGON_ORDER: readonly RiasecCode[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export interface RiasecAxisMeta {
  code: RiasecCode;
  shortLabel: string;
  fullLabel: string;
  desc: string;
  accentHex: string;
  textClass: string;
  badgeBgClass: string;
  angleDeg: number;
}

export const RIASEC_HEXAGON_META: Record<RiasecCode, RiasecAxisMeta> = {
  R: {
    code: 'R',
    shortLabel: 'Kỹ thuật',
    fullLabel: 'R · Kỹ thuật (Realistic)',
    desc: 'Máy móc, thiết bị, cơ khí, lập trình hệ thống, thực hành ngoài trời',
    accentHex: '#F97316',
    textClass: 'text-orange-400',
    badgeBgClass: 'bg-orange-950/60 border-orange-500/40 text-orange-300',
    angleDeg: -90,
  },
  I: {
    code: 'I',
    shortLabel: 'Nghiên cứu',
    fullLabel: 'I · Nghiên cứu (Investigative)',
    desc: 'Toán học, công nghệ, phân tích dữ liệu, khoa học tự nhiên, y sinh',
    accentHex: '#38BDF8',
    textClass: 'text-sky-400',
    badgeBgClass: 'bg-sky-950/60 border-sky-500/40 text-sky-300',
    angleDeg: -30,
  },
  A: {
    code: 'A',
    shortLabel: 'Nghệ thuật',
    fullLabel: 'A · Nghệ thuật (Artistic)',
    desc: 'Thiết kế, âm nhạc, ngôn ngữ, kiến trúc, sáng tạo nội dung & thẩm mỹ',
    accentHex: '#C084FC',
    textClass: 'text-purple-400',
    badgeBgClass: 'bg-purple-950/60 border-purple-500/40 text-purple-300',
    angleDeg: 30,
  },
  S: {
    code: 'S',
    shortLabel: 'Xã hội',
    fullLabel: 'S · Xã hội (Social)',
    desc: 'Giảng dạy, y tế chăm sóc, tâm lý học, công tác cộng đồng & kết nối',
    accentHex: '#34D399',
    textClass: 'text-emerald-400',
    badgeBgClass: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300',
    angleDeg: 90,
  },
  E: {
    code: 'E',
    shortLabel: 'Quản lý',
    fullLabel: 'E · Quản lý (Enterprising)',
    desc: 'Kinh doanh, lãnh đạo, khởi nghiệp, marketing, đàm phán & thương mại',
    accentHex: '#FBBF24',
    textClass: 'text-amber-400',
    badgeBgClass: 'bg-amber-950/60 border-amber-500/40 text-amber-300',
    angleDeg: 150,
  },
  C: {
    code: 'C',
    shortLabel: 'Nghiệp vụ',
    fullLabel: 'C · Nghiệp vụ (Conventional)',
    desc: 'Tài chính, kế toán, kiểm toán, pháp chế, dữ liệu quy chuẩn & vận hành',
    accentHex: '#22D3EE',
    textClass: 'text-cyan-400',
    badgeBgClass: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
    angleDeg: -150,
  },
};

export function clampRiasecScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getRankedHollandDimensions(
  scores: Partial<Record<RiasecCode, number>>
): Array<{ code: RiasecCode; score: number; meta: RiasecAxisMeta }> {
  return RIASEC_HEXAGON_ORDER.map((code, orderIdx) => ({
    code,
    score: clampRiasecScore(typeof scores[code] === 'number' ? (scores[code] as number) : 0),
    meta: RIASEC_HEXAGON_META[code],
    orderIdx,
  }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.orderIdx - b.orderIdx;
    })
    .map(({ code, score, meta }) => ({ code, score, meta }));
}

/**
 * Chuẩn hóa Mật mã Holland 3 chữ cái theo thứ tự điểm từ cao xuống thấp;
 * nếu đồng điểm, ưu tiên theo vòng chuẩn John Holland R -> I -> A -> S -> E -> C.
 */
export function formatCanonicalHollandCode(
  scores: Partial<Record<RiasecCode, number>>,
  count = 3
): string {
  const ranked = getRankedHollandDimensions(scores).filter((item) => item.score > 0);
  if (ranked.length === 0) return '';
  return ranked
    .slice(0, count)
    .map((item) => item.code)
    .join('');
}

interface HollandHexagonRadarProps {
  scores: Record<RiasecCode, number>;
  interactive?: boolean;
  compact?: boolean;
  onChangeScore?: (code: RiasecCode, score: number) => void;
  title?: string;
  subtitle?: string;
  className?: string;
}

const GRID_LEVELS = [25, 50, 75, 100] as const;

export const HollandHexagonRadar: React.FC<HollandHexagonRadarProps> = ({
  scores,
  interactive = false,
  compact = false,
  onChangeScore,
  title,
  subtitle,
  className = '',
}) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingCode, setDraggingCode] = useState<RiasecCode | null>(null);
  const [hoveredCode, setHoveredCode] = useState<RiasecCode | null>(null);

  const svgPalette = useMemo(
    () =>
      isLight
        ? {
            ringFill: 'rgba(239, 231, 216, 0.78)',
            ringOuterStroke: '#8C7A64',
            ringInnerStroke: '#B8A68E',
            spokeStroke: '#9E8B73',
            polyGradStart: '#1E3A5F',
            polyGradEnd: '#9A551C',
            polyStroke: '#1E3A5F',
            centerFill: '#FFFEFB',
            centerStroke: '#8C7A64',
            centerMetaText: '#5C4F42',
            centerCodeText: '#15803D',
            inactiveLabelText: '#2B2118',
            subLabelText: '#4A3D31',
            gridNumText: '#5C4F42',
            dotStroke: '#FFFEFB',
            inactiveDotFill: '#6B5D4D',
          }
        : {
            ringFill: 'rgba(15, 23, 42, 0.52)',
            ringOuterStroke: '#334155',
            ringInnerStroke: '#1E293B',
            spokeStroke: '#334155',
            polyGradStart: '#06B6D4',
            polyGradEnd: '#10B981',
            polyStroke: '#22D3EE',
            centerFill: '#090D16',
            centerStroke: '#1E293B',
            centerMetaText: '#94A3B8',
            centerCodeText: '#34D399',
            inactiveLabelText: '#CBD5E1',
            subLabelText: '#94A3B8',
            gridNumText: '#64748B',
            dotStroke: '#F8FAFC',
            inactiveDotFill: '#64748B',
          },
    [isLight]
  );

  const getAxisAccent = (code: RiasecCode) =>
    isLight ? LIGHT_AXIS_ACCENT_HEX[code] : RIASEC_HEXAGON_META[code].accentHex;

  const vw = compact ? 360 : 440;
  const vh = compact ? 304 : 386;
  const cx = vw / 2;
  const cy = compact ? 152 : 194;
  const maxRadius = compact ? 96 : 128;

  const ranked = useMemo(() => getRankedHollandDimensions(scores), [scores]);
  const top3Set = useMemo(
    () => new Set(ranked.filter((item) => item.score > 0).slice(0, 3).map((item) => item.code)),
    [ranked]
  );
  const canonicalCode = useMemo(() => formatCanonicalHollandCode(scores, 3), [scores]);

  const axisPoints = useMemo(() => {
    return RIASEC_HEXAGON_ORDER.map((code) => {
      const meta = RIASEC_HEXAGON_META[code];
      const rad = (meta.angleDeg * Math.PI) / 180;
      const ux = Math.cos(rad);
      const uy = Math.sin(rad);
      const score = clampRiasecScore(scores[code] ?? 0);
      const radius = (score / 100) * maxRadius;
      return {
        code,
        meta,
        ux,
        uy,
        score,
        x: cx + ux * radius,
        y: cy + uy * radius,
        outerX: cx + ux * maxRadius,
        outerY: cy + uy * maxRadius,
        labelX: cx + ux * (maxRadius + (compact ? 29 : 38)),
        labelY: cy + uy * (maxRadius + (compact ? 25 : 34)),
      };
    });
  }, [scores, cx, cy, maxRadius, compact]);

  const polygonPoints = useMemo(
    () => axisPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' '),
    [axisPoints]
  );

  const projectClientPointToScore = useCallback(
    (code: RiasecCode, clientX: number, clientY: number): number => {
      const svg = svgRef.current;
      if (!svg) return scores[code] ?? 0;

      let svgX = cx;
      let svgY = cy;
      const ctm = svg.getScreenCTM?.();
      if (ctm) {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const local = pt.matrixTransform(ctm.inverse());
        svgX = local.x;
        svgY = local.y;
      } else {
        const rect = svg.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          svgX = ((clientX - rect.left) / rect.width) * vw;
          svgY = ((clientY - rect.top) / rect.height) * vh;
        }
      }

      const rad = (RIASEC_HEXAGON_META[code].angleDeg * Math.PI) / 180;
      const ux = Math.cos(rad);
      const uy = Math.sin(rad);
      const projectedRadius = (svgX - cx) * ux + (svgY - cy) * uy;
      return clampRiasecScore((projectedRadius / maxRadius) * 100);
    },
    [cx, cy, maxRadius, scores, vw, vh]
  );

  const handleAxisPointerDown = (code: RiasecCode, e: React.PointerEvent<SVGElement>) => {
    if (!interactive || !onChangeScore) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    setDraggingCode(code);
    onChangeScore(code, projectClientPointToScore(code, e.clientX, e.clientY));
  };

  const handleAxisPointerMove = (code: RiasecCode, e: React.PointerEvent<SVGElement>) => {
    if (!interactive || !onChangeScore || draggingCode !== code) return;
    e.preventDefault();
    onChangeScore(code, projectClientPointToScore(code, e.clientX, e.clientY));
  };

  const handleAxisPointerEnd = (e: React.PointerEvent<SVGElement>) => {
    if (draggingCode) {
      try {
        (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore if already released
      }
      setDraggingCode(null);
    }
  };

  const handleVertexKeyDown = (code: RiasecCode, e: React.KeyboardEvent<SVGGElement>) => {
    if (!interactive || !onChangeScore) return;
    const current = clampRiasecScore(scores[code] ?? 0);
    let next: number | null = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') next = clampRiasecScore(current + 5);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') next = clampRiasecScore(current - 5);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 100;

    if (next !== null) {
      e.preventDefault();
      onChangeScore(code, next);
    }
  };

  if (compact) {
    return (
      <div className={`flex flex-col items-center justify-center rounded-xl bg-[#0A0F1B] border border-slate-800/90 p-2.5 ${className}`}>
        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          className="w-full max-w-[330px] h-auto select-none"
          role="img"
          aria-label={`Biểu đồ lục giác Holland RIASEC: ${canonicalCode || 'Chưa đo'}`}
        >
          <defs>
            <linearGradient id="riasecCompactPolyFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={svgPalette.polyGradStart} stopOpacity={isLight ? '0.24' : '0.34'} />
              <stop offset="100%" stopColor={svgPalette.polyGradEnd} stopOpacity={isLight ? '0.18' : '0.28'} />
            </linearGradient>
          </defs>

          {/* Concentric regular hexagon rings */}
          {GRID_LEVELS.map((level) => {
            const r = (level / 100) * maxRadius;
            const ringPts = axisPoints
              .map((pt) => `${(cx + pt.ux * r).toFixed(1)},${(cy + pt.uy * r).toFixed(1)}`)
              .join(' ');
            return (
              <polygon
                key={level}
                points={ringPts}
                fill={level === 100 ? svgPalette.ringFill : 'none'}
                stroke={level === 100 ? svgPalette.ringOuterStroke : svgPalette.ringInnerStroke}
                strokeWidth={level === 100 ? 1.25 : 1}
                strokeDasharray={level === 50 ? '3 3' : undefined}
              />
            );
          })}

          {/* Radial spokes */}
          {axisPoints.map((pt) => (
            <line
              key={`spoke-${pt.code}`}
              x1={cx}
              y1={cy}
              x2={pt.outerX}
              y2={pt.outerY}
              stroke={svgPalette.spokeStroke}
              strokeWidth={1}
            />
          ))}

          {/* Spring-morphing data polygon */}
          <motion.polygon
            points={polygonPoints}
            initial={false}
            animate={{ points: polygonPoints }}
            transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 210, damping: 24 }}
            fill="url(#riasecCompactPolyFill)"
            stroke={svgPalette.polyStroke}
            strokeWidth={2}
            strokeLinejoin="round"
          />

          {/* Center label */}
          <text
            x={cx}
            y={cy - 3}
            textAnchor="middle"
            fill={svgPalette.centerMetaText}
            fontSize="9"
            fontFamily="ui-monospace, monospace"
            fontWeight="700"
          >
            HOLLAND
          </text>
          <text
            x={cx}
            y={cy + 12}
            textAnchor="middle"
            fill={isLight ? '#1F1A15' : '#F8FAFC'}
            fontSize="14"
            fontFamily="ui-monospace, monospace"
            fontWeight="800"
          >
            {canonicalCode || '---'}
          </text>

          {/* Vertex dots + axis labels */}
          {axisPoints.map((pt) => {
            const isTop3 = top3Set.has(pt.code);
            const anchor =
              Math.abs(pt.ux) < 0.2 ? 'middle' : pt.ux > 0 ? 'start' : 'end';
            const labelOffsetY = pt.uy < -0.5 ? -4 : pt.uy > 0.5 ? 8 : 2;
            const accent = getAxisAccent(pt.code);
            return (
              <g key={`compact-pt-${pt.code}`}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isTop3 ? 4.5 : 3.2}
                  fill={isTop3 ? accent : svgPalette.inactiveDotFill}
                  stroke={svgPalette.dotStroke}
                  strokeWidth={1.5}
                />
                <text
                  x={pt.labelX}
                  y={pt.labelY + labelOffsetY}
                  textAnchor={anchor}
                  fill={isTop3 ? (isLight ? accent : '#F8FAFC') : svgPalette.inactiveLabelText}
                  fontSize="11.5"
                  fontFamily="ui-monospace, monospace"
                  fontWeight={isTop3 ? '800' : '600'}
                >
                  {pt.code} · {pt.score}đ
                </text>
                <text
                  x={pt.labelX}
                  y={pt.labelY + labelOffsetY + 11}
                  textAnchor={anchor}
                  fill={svgPalette.subLabelText}
                  fontSize="8.5"
                  fontFamily="sans-serif"
                >
                  {pt.meta.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border border-slate-800 bg-[#0C121E] p-4 sm:p-5 space-y-4 ${className}`}>
      {(title || subtitle) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            {title && <h4 className="text-sm font-bold text-white">{title}</h4>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Interactive Hexagon SVG */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${vw} ${vh}`}
            className="w-full max-w-[400px] h-auto select-none"
            style={{ touchAction: 'none' }}
            role="group"
            aria-label="Lục giác Holland RIASEC kéo chọn điểm 6 miền"
          >
            <defs>
              <linearGradient id="riasecInteractiveFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={svgPalette.polyGradStart} stopOpacity={isLight ? '0.24' : '0.34'} />
                <stop offset="100%" stopColor={svgPalette.polyGradEnd} stopOpacity={isLight ? '0.18' : '0.28'} />
              </linearGradient>
            </defs>

            {/* Concentric hexagon grid rings */}
            {GRID_LEVELS.map((level) => {
              const r = (level / 100) * maxRadius;
              const ringPts = axisPoints
                .map((pt) => `${(cx + pt.ux * r).toFixed(1)},${(cy + pt.uy * r).toFixed(1)}`)
                .join(' ');
              return (
                <g key={level}>
                  <polygon
                    points={ringPts}
                    fill={level === 100 ? svgPalette.ringFill : 'none'}
                    stroke={level === 100 ? svgPalette.ringOuterStroke : svgPalette.ringInnerStroke}
                    strokeWidth={level === 100 ? 1.5 : 1}
                    strokeDasharray={level === 50 ? '4 3' : undefined}
                  />
                  {level < 100 && (
                    <text
                      x={cx + 5}
                      y={cy - r + 4}
                      fill={svgPalette.gridNumText}
                      fontSize="9.5"
                      fontFamily="ui-monospace, monospace"
                      fontWeight="600"
                    >
                      {level}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Radial spokes + clickable/draggable spoke hit strips */}
            {axisPoints.map((pt) => {
              const isHighlighted = draggingCode === pt.code || hoveredCode === pt.code;
              const accent = getAxisAccent(pt.code);
              return (
                <g key={`axis-${pt.code}`}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={pt.outerX}
                    y2={pt.outerY}
                    stroke={isHighlighted ? accent : svgPalette.spokeStroke}
                    strokeWidth={isHighlighted ? 2 : 1.1}
                    strokeOpacity={isHighlighted ? 0.95 : 0.85}
                  />
                  {interactive && (
                    <line
                      x1={cx}
                      y1={cy}
                      x2={pt.outerX}
                      y2={pt.outerY}
                      stroke="transparent"
                      strokeWidth={22}
                      className="cursor-pointer"
                      onPointerDown={(e) => handleAxisPointerDown(pt.code, e)}
                      onPointerMove={(e) => handleAxisPointerMove(pt.code, e)}
                      onPointerUp={handleAxisPointerEnd}
                      onPointerCancel={handleAxisPointerEnd}
                      onPointerEnter={() => setHoveredCode(pt.code)}
                      onPointerLeave={() => setHoveredCode((prev) => (prev === pt.code ? null : prev))}
                    />
                  )}
                </g>
              );
            })}

            {/* Spring-morphing filled data polygon (1:1 tracking when dragging, spring when clicking/presets) */}
            <motion.polygon
              points={polygonPoints}
              initial={false}
              animate={{ points: polygonPoints }}
              transition={draggingCode || prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 24 }}
              fill="url(#riasecInteractiveFill)"
              stroke={svgPalette.polyStroke}
              strokeWidth={2.4}
              strokeLinejoin="round"
              style={{ pointerEvents: 'none' }}
            />

            {/* Center badge inside hexagon */}
            <g style={{ pointerEvents: 'none' }}>
              <circle cx={cx} cy={cy} r={24} fill={svgPalette.centerFill} fillOpacity="0.94" stroke={svgPalette.centerStroke} strokeWidth={1.4} />
              <text
                x={cx}
                y={cy - 4}
                textAnchor="middle"
                fill={svgPalette.centerMetaText}
                fontSize="8.5"
                fontFamily="ui-monospace, monospace"
                fontWeight="700"
              >
                HOLLAND
              </text>
              <text
                x={cx}
                y={cy + 11}
                textAnchor="middle"
                fill={svgPalette.centerCodeText}
                fontSize="13.5"
                fontFamily="ui-monospace, monospace"
                fontWeight="800"
              >
                {canonicalCode || '---'}
              </text>
            </g>

            {/* Outer vertex labels (clockwise R -> I -> A -> S -> E -> C) */}
            {axisPoints.map((pt) => {
              const isTop3 = top3Set.has(pt.code);
              const isHighlighted = draggingCode === pt.code || hoveredCode === pt.code;
              const accent = getAxisAccent(pt.code);
              const anchor =
                Math.abs(pt.ux) < 0.2 ? 'middle' : pt.ux > 0 ? 'start' : 'end';
              const yAdjust = pt.uy < -0.5 ? -8 : pt.uy > 0.5 ? 10 : 2;
              return (
                <g key={`label-${pt.code}`} style={{ pointerEvents: 'none' }}>
                  <text
                    x={pt.labelX}
                    y={pt.labelY + yAdjust}
                    textAnchor={anchor}
                    fill={isHighlighted || isTop3 ? accent : svgPalette.inactiveLabelText}
                    fontSize="13.5"
                    fontFamily="ui-monospace, monospace"
                    fontWeight="800"
                  >
                    {pt.code} · {pt.score}đ
                  </text>
                  <text
                    x={pt.labelX}
                    y={pt.labelY + yAdjust + 13}
                    textAnchor={anchor}
                    fill={svgPalette.subLabelText}
                    fontSize="10.5"
                    fontFamily="sans-serif"
                    fontWeight="600"
                  >
                    {pt.meta.shortLabel}
                  </text>
                </g>
              );
            })}

            {/* Draggable vertex handles */}
            {axisPoints.map((pt) => {
              const isDragging = draggingCode === pt.code;
              const isHovered = hoveredCode === pt.code;
              const isTop3 = top3Set.has(pt.code);
              const accent = getAxisAccent(pt.code);
              return (
                <g
                  key={`handle-${pt.code}`}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  tabIndex={interactive ? 0 : -1}
                  role={interactive ? 'slider' : undefined}
                  aria-label={pt.meta.fullLabel}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pt.score}
                  onKeyDown={(e) => handleVertexKeyDown(pt.code, e)}
                  onPointerDown={(e) => handleAxisPointerDown(pt.code, e)}
                  onPointerMove={(e) => handleAxisPointerMove(pt.code, e)}
                  onPointerUp={handleAxisPointerEnd}
                  onPointerCancel={handleAxisPointerEnd}
                  onPointerEnter={() => setHoveredCode(pt.code)}
                  onPointerLeave={() => setHoveredCode((prev) => (prev === pt.code ? null : prev))}
                  className={interactive ? (isDragging ? 'cursor-grabbing outline-none' : 'cursor-grab outline-none') : ''}
                >
                  {/* Large touch/pointer hit zone */}
                  <circle r={20} fill="transparent" />
                  {/* Active halo */}
                  {(isDragging || isHovered || isTop3) && (
                    <circle
                      r={isDragging ? 13 : 11}
                      fill={accent}
                      fillOpacity={isDragging ? 0.28 : 0.16}
                    />
                  )}
                  {/* Visible corner handle */}
                  <circle
                    r={isDragging ? 8 : 6.5}
                    fill={accent}
                    stroke={svgPalette.dotStroke}
                    strokeWidth={2}
                  />
                </g>
              );
            })}
          </svg>

          {interactive && (
            <p className="text-[11px] font-mono text-slate-400 text-center -mt-1">
              Kéo trực tiếp 6 đỉnh (theo chiều kim đồng hồ <span className="text-cyan-300 font-bold">R–I–A–S–E–C</span>) hoặc bấm dọc trục để chỉnh 0–100đ
            </p>
          )}
        </div>

        {/* Canonical Holland Ranking & Fine Controls */}
        <div className="lg:col-span-6 space-y-3">
          <div className="p-3.5 rounded-xl bg-[#090E18] border border-cyan-500/30 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Mật mã Holland chuẩn (3 đỉnh cao nhất)
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-950/70 border border-emerald-500/40 font-mono text-sm font-extrabold text-emerald-300 tracking-widest">
                {canonicalCode || 'Chưa chọn'}
              </span>
            </div>

            {canonicalCode ? (
              <div className="flex flex-wrap gap-1.5">
                {ranked.filter((d) => d.score > 0).slice(0, 3).map((d, idx) => (
                  <span
                    key={d.code}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono border ${d.meta.badgeBgClass}`}
                  >
                    #{idx + 1} {d.code} · {d.meta.shortLabel} ({d.score}đ)
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Kéo các đỉnh trên hình lục giác hoặc chọn tổ hợp gợi ý nhanh ở trên để xác lập mật mã.
              </p>
            )}
          </div>

          {/* 6 canonical dimensions with optional +/- fine-tune */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {RIASEC_HEXAGON_ORDER.map((code) => {
              const meta = RIASEC_HEXAGON_META[code];
              const score = clampRiasecScore(scores[code] ?? 0);
              const isTop3 = top3Set.has(code);
              return (
                <div
                  key={`chip-${code}`}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isTop3
                      ? 'bg-[#121A2B] border-cyan-500/40'
                      : 'bg-[#101522] border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold ${meta.textClass}`}>
                      {meta.fullLabel}
                    </span>
                    <span className="font-mono text-xs font-extrabold text-white px-1.5 py-0.5 rounded bg-black/40">
                      {score}đ
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug mt-1 line-clamp-1" title={meta.desc}>
                    {meta.desc}
                  </p>
                  {interactive && onChangeScore && (
                    <div className="mt-2 flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => onChangeScore(code, clampRiasecScore(score - 5))}
                        className="px-2 py-0.5 rounded bg-[#182032] hover:bg-slate-700 border border-slate-700 text-[11px] font-mono text-slate-200 cursor-pointer"
                        aria-label={`Giảm 5 điểm ${meta.fullLabel}`}
                      >
                        -5
                      </button>
                      <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-100"
                          style={{ width: `${score}%`, backgroundColor: meta.accentHex }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeScore(code, clampRiasecScore(score + 5))}
                        className="px-2 py-0.5 rounded bg-[#182032] hover:bg-slate-700 border border-slate-700 text-[11px] font-mono text-slate-200 cursor-pointer"
                        aria-label={`Tăng 5 điểm ${meta.fullLabel}`}
                      >
                        +5
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
