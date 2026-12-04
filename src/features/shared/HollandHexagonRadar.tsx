import React, { useCallback, useMemo, useRef, useState } from 'react';
import type { RiasecCode } from '../../services/assessment/recommendationEngine';
import {
  RIASEC_HEXAGON_META,
  RIASEC_HEXAGON_ORDER,
  clampRiasecScore,
  formatCanonicalHollandCode,
  getRankedHollandDimensions,
} from '../../utils/riasecHelpers';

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
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingCode, setDraggingCode] = useState<RiasecCode | null>(null);

  const cx = 210;
  const cy = 195;
  const maxR = compact ? 110 : 128;

  const getPoint = useCallback(
    (angleDeg: number, pct: number) => {
      const rad = (angleDeg * Math.PI) / 180;
      const r = (Math.max(0, Math.min(100, pct)) / 100) * maxR;
      return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad),
      };
    },
    [maxR]
  );

  const polygonPoints = useMemo(() => {
    return RIASEC_HEXAGON_ORDER.map((code) => {
      const meta = RIASEC_HEXAGON_META[code];
      const val = clampRiasecScore(scores[code] ?? 0);
      const pt = getPoint(meta.angleDeg, val);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }).join(' ');
  }, [scores, getPoint]);

  const ranked = useMemo(() => getRankedHollandDimensions(scores), [scores]);
  const topCode = formatCanonicalHollandCode(scores, 3) || '---';

  const updatePointerScore = useCallback(
    (clientX: number, clientY: number, code: RiasecCode) => {
      if (!interactive || !onChangeScore || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const scaleX = 420 / Math.max(rect.width, 1);
      const scaleY = 390 / Math.max(rect.height, 1);
      const x = (clientX - rect.left) * scaleX - cx;
      const y = (clientY - rect.top) * scaleY - cy;
      const rad = (RIASEC_HEXAGON_META[code].angleDeg * Math.PI) / 180;
      const proj = x * Math.cos(rad) + y * Math.sin(rad);
      const pct = clampRiasecScore((proj / maxR) * 100);
      onChangeScore(code, pct);
    },
    [interactive, onChangeScore, maxR]
  );

  return (
    <div className={`rounded-[2px] border border-hairline bg-white p-4 space-y-3 text-[#0F172A] ${className}`.trim()}>
      {(title || subtitle) && (
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-hairline pb-2.5">
          <div>
            {title && <h3 className="text-sm font-bold text-brand-deep">{title}</h3>}
            {subtitle && <p className="text-xs text-[#475569] mt-0.5">{subtitle}</p>}
          </div>
          <span className="px-2.5 py-1 rounded-[2px] bg-brand-deep text-white font-mono font-bold text-xs">
            Mã Holland: {topCode}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-7 flex justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 420 390"
            className="w-full max-w-[380px] select-none touch-none"
            role="img"
            aria-label={`Biểu đồ lục giác Holland RIASEC: ${topCode}`}
            onPointerMove={(e) => {
              if (draggingCode) updatePointerScore(e.clientX, e.clientY, draggingCode);
            }}
            onPointerUp={() => setDraggingCode(null)}
            onPointerLeave={() => setDraggingCode(null)}
          >
            {/* Concentric Hexagon Grid */}
            {GRID_LEVELS.map((lvl) => {
              const pts = RIASEC_HEXAGON_ORDER.map((code) => {
                const pt = getPoint(RIASEC_HEXAGON_META[code].angleDeg, lvl);
                return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
              }).join(' ');
              return (
                <polygon
                  key={lvl}
                  points={pts}
                  fill={lvl === 100 ? '#F8FAFC' : 'none'}
                  stroke={lvl === 100 ? '#94A3B8' : '#CBD5E1'}
                  strokeWidth={lvl === 100 ? 1.5 : 1}
                />
              );
            })}

            {/* Spokes */}
            {RIASEC_HEXAGON_ORDER.map((code) => {
              const meta = RIASEC_HEXAGON_META[code];
              const edge = getPoint(meta.angleDeg, 100);
              return (
                <line
                  key={`spoke-${code}`}
                  x1={cx}
                  y1={cy}
                  x2={edge.x}
                  y2={edge.y}
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />
              );
            })}

            {/* Grid level numbers along R spoke */}
            {GRID_LEVELS.map((lvl) => {
              const pt = getPoint(-90, lvl);
              return (
                <text
                  key={`lvl-${lvl}`}
                  x={pt.x + 6}
                  y={pt.y + 3}
                  fontSize="9"
                  fill="#475569"
                  className="font-mono"
                >
                  {lvl}
                </text>
              );
            })}

            {/* User RIASEC Polygon */}
            <polygon
              points={polygonPoints}
              fill="var(--nx-accent-soft, rgba(11, 102, 178, 0.18))"
              stroke="var(--nx-accent-deep, #004A99)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Center Badge */}
            <circle cx={cx} cy={cy} r="28" fill="#FFFFFF" stroke="var(--nx-accent, #0B66B2)" strokeWidth="1.5" />
            <text x={cx} y={cy - 4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">
              HOLLAND
            </text>
            <text x={cx} y={cy + 12} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--nx-accent-deep, #004A99)" className="font-mono">
              {topCode}
            </text>

            {/* Vertex Dots & Dark-Ink Labels on White */}
            {RIASEC_HEXAGON_ORDER.map((code) => {
              const meta = RIASEC_HEXAGON_META[code];
              const val = clampRiasecScore(scores[code] ?? 0);
              const valPt = getPoint(meta.angleDeg, val);
              const lblPt = getPoint(meta.angleDeg, 121);
              return (
                <g key={code}>
                  <circle
                    cx={valPt.x}
                    cy={valPt.y}
                    r={interactive ? 7 : 5}
                    fill={meta.accentHex}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    className={interactive ? 'cursor-grab' : ''}
                    onPointerDown={(e) => {
                      if (!interactive) return;
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      setDraggingCode(code);
                    }}
                  />
                  <text
                    x={lblPt.x}
                    y={lblPt.y - 3}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="800"
                    fill="#0F172A"
                  >
                    {code} · {meta.shortLabel}
                  </text>
                  <text
                    x={lblPt.x}
                    y={lblPt.y + 11}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="var(--nx-accent-deep, #004A99)"
                    className="font-mono"
                  >
                    {val}đ
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Dimension Breakdown & Optional Sliders */}
        <div className="lg:col-span-5 space-y-2 text-xs">
          {ranked.map((item, idx) => (
            <div
              key={item.code}
              className={`p-2 rounded-[2px] border ${
                idx < 3 ? 'bg-surface-tint border-brand-tint' : 'bg-[#F8FAFC] border-hairline'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#0F172A]">{item.meta.fullLabel}</span>
                <span className="font-mono font-bold text-brand-deep tabular-nums">{item.score}/100</span>
              </div>
              {interactive && onChangeScore ? (
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={item.score}
                  aria-label={`Điều chỉnh điểm ${item.meta.fullLabel}`}
                  onChange={(e) => onChangeScore(item.code, Number(e.target.value))}
                  className="w-full mt-1 accent-brand"
                />
              ) : (
                <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">{item.meta.desc}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
