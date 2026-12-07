import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
const VIEW_W = 460;
const VIEW_H = 380;
const EASE_MS = 260;

/** Làm mượt polygon khi điểm đến từ nguồn khác (bài 60 câu, hồ sơ đã lưu). */
const useEasedScores = (target: Record<RiasecCode, number>, enabled: boolean) => {
  const [display, setDisplay] = useState<Record<RiasecCode, number>>(target);
  const shownRef = useRef<Record<RiasecCode, number>>(target);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      shownRef.current = target;
      setDisplay(target);
      return;
    }
    const from = shownRef.current;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / EASE_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = { ...target };
      for (const code of RIASEC_HEXAGON_ORDER) {
        next[code] = Math.round(from[code] + (target[code] - from[code]) * eased);
      }
      shownRef.current = next;
      setDisplay(next);
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [target, enabled]);

  return display;
};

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
  const pointerIdRef = useRef<number | null>(null);
  const draggingRef = useRef<RiasecCode | null>(null);
  const [draggingCode, setDraggingCode] = useState<RiasecCode | null>(null);

  const cx = 230;
  const cy = 190;
  const maxR = compact ? 105 : 122;
  const canDrag = interactive && Boolean(onChangeScore);
  const displayScores = useEasedScores(scores, !draggingCode);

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
      const pt = getPoint(RIASEC_HEXAGON_META[code].angleDeg, displayScores[code] ?? 0);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }).join(' ');
  }, [displayScores, getPoint]);

  const ranked = useMemo(() => getRankedHollandDimensions(scores), [scores]);
  const topCode = formatCanonicalHollandCode(scores, 3) || '---';
  const interactiveOrder = useMemo(
    () => RIASEC_HEXAGON_ORDER.map((code) => ({ code, meta: RIASEC_HEXAGON_META[code] })),
    []
  );

  const toLocal = useCallback((clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW_W - cx,
      y: ((clientY - rect.top) / rect.height) * VIEW_H - cy,
    };
  }, [cx, cy]);

  const nearestCode = useCallback(
    (clientX: number, clientY: number): RiasecCode => {
      const { x, y } = toLocal(clientX, clientY);
      const pointerAngle = Math.atan2(y, x);
      let best: RiasecCode = 'R';
      let bestDiff = Number.POSITIVE_INFINITY;
      for (const code of RIASEC_HEXAGON_ORDER) {
        const axisRad = (RIASEC_HEXAGON_META[code].angleDeg * Math.PI) / 180;
        let diff = Math.abs(pointerAngle - axisRad);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < bestDiff) {
          bestDiff = diff;
          best = code;
        }
      }
      return best;
    },
    [toLocal]
  );

  const applyPointerScore = useCallback(
    (clientX: number, clientY: number, code: RiasecCode) => {
      if (!onChangeScore) return;
      const { x, y } = toLocal(clientX, clientY);
      const rad = (RIASEC_HEXAGON_META[code].angleDeg * Math.PI) / 180;
      const projection = x * Math.cos(rad) + y * Math.sin(rad);
      onChangeScore(code, clampRiasecScore(Math.round((projection / maxR) * 100)));
    },
    [maxR, onChangeScore, toLocal]
  );

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!canDrag) return;
    const code = nearestCode(event.clientX, event.clientY);
    pointerIdRef.current = event.pointerId;
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // pointer không còn active (hoặc môi trường không hỗ trợ capture)
    }
    draggingRef.current = code;
    setDraggingCode(code);
    applyPointerScore(event.clientX, event.clientY, code);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const code = draggingRef.current;
    if (!canDrag || !code || pointerIdRef.current !== event.pointerId) return;
    applyPointerScore(event.clientX, event.clientY, code);
  };

  const endDrag = (event: React.PointerEvent<SVGSVGElement>) => {
    if (pointerIdRef.current === event.pointerId) {
      try {
        event.currentTarget.releasePointerCapture?.(event.pointerId);
      } catch {
        // bỏ qua khi pointer đã được nhả
      }
      pointerIdRef.current = null;
    }
    draggingRef.current = null;
    setDraggingCode(null);
  };

  return (
    <div
      className={`rounded-[2px] border border-hairline bg-white p-4 space-y-3 text-[#0F172A] ${className}`.trim()}
    >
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
        <div className={`${canDrag ? 'lg:col-span-8' : 'lg:col-span-7'} flex flex-col items-center`}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className={`nx-hex-enter w-full max-w-[380px] select-none touch-none ${
              canDrag ? (draggingCode ? 'cursor-grabbing' : 'cursor-grab') : ''
            }`}
            role="group"
            aria-label={
              canDrag
                ? `Biểu đồ lục giác Holland RIASEC, mã hiện tại ${topCode}. Kéo trực tiếp trên biểu đồ để chỉnh điểm từng trục.`
                : `Biểu đồ lục giác Holland RIASEC: ${topCode}`
            }
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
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

            {/* Spokes — invisible wide stroke doubles as a drag hit area */}
            {RIASEC_HEXAGON_ORDER.map((code) => {
              const meta = RIASEC_HEXAGON_META[code];
              const edge = getPoint(meta.angleDeg, 100);
              return (
                <g key={`spoke-${code}`}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={edge.x}
                    y2={edge.y}
                    stroke={draggingCode === code ? meta.accentHex : '#CBD5E1'}
                    strokeWidth={draggingCode === code ? 2 : 1}
                  />
                  {canDrag && (
                    <line
                      x1={cx}
                      y1={cy}
                      x2={edge.x}
                      y2={edge.y}
                      stroke="transparent"
                      strokeWidth={30}
                      pointerEvents="stroke"
                    />
                  )}
                </g>
              );
            })}

            {/* Grid level numbers placed between R and I spokes so they never collide with R */}
            {GRID_LEVELS.map((lvl) => {
              const pt = getPoint(-60, lvl);
              return (
                <text
                  key={`lvl-${lvl}`}
                  x={pt.x + 4}
                  y={pt.y + 3}
                  fontSize="8.5"
                  fill="#64748B"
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

            {/* Center Badge (smaller radius, rendered before vertex knobs so dots stay cleanly above) */}
            <circle
              cx={cx}
              cy={cy}
              r="22"
              fill="#FFFFFF"
              stroke="var(--nx-accent, #0B66B2)"
              strokeWidth="1.5"
            />
            <text x={cx} y={cy - 4} textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569">
              HOLLAND
            </text>
            <text
              x={cx}
              y={cy + 9}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="var(--nx-accent-deep, #004A99)"
              className="font-mono"
            >
              {topCode}
            </text>

            {/* Draggable vertex knobs + labels */}
            {RIASEC_HEXAGON_ORDER.map((code) => {
              const meta = RIASEC_HEXAGON_META[code];
              const val = clampRiasecScore(displayScores[code] ?? 0);
              const valPt = getPoint(meta.angleDeg, val);
              const lblPt = getPoint(meta.angleDeg, 121);
              const active = draggingCode === code;
              return (
                <g key={code}>
                  {canDrag && (
                    <circle cx={valPt.x} cy={valPt.y} r={22} fill="transparent" pointerEvents="all" />
                  )}
                  {active && (
                    <circle
                      cx={valPt.x}
                      cy={valPt.y}
                      r={16}
                      fill={meta.accentHex}
                      opacity={0.18}
                      className="nx-hex-pulse"
                    />
                  )}
                  <circle
                    cx={valPt.x}
                    cy={valPt.y}
                    r={canDrag ? (active ? 9 : 7.5) : 5}
                    fill={meta.accentHex}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    style={{ transition: 'r 140ms ease' }}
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
                    fill={active ? meta.accentHex : 'var(--nx-accent-deep, #004A99)'}
                    className="font-mono"
                  >
                    {scores[code] ?? 0}đ
                  </text>
                </g>
              );
            })}
          </svg>
          {canDrag && (
            <p className="mt-1 text-[10.5px] font-semibold text-[#64748B]">
              {draggingCode
                ? `Đang chỉnh trục ${draggingCode} · ${scores[draggingCode] ?? 0}/100`
                : 'Chạm/kéo trực tiếp lên lục giác để chỉnh điểm từng trục'}
            </p>
          )}
          <p className="sr-only" aria-live="polite">
            Mã Holland {topCode}. {RIASEC_HEXAGON_ORDER.map((code) => `${code} ${scores[code] ?? 0}`).join(', ')}.
          </p>
        </div>

        {/* Dimension Breakdown — drag on the hexagon, +/- here for keyboard & precision */}
        <div className={`${canDrag ? 'lg:col-span-4' : 'lg:col-span-5'} space-y-1.5 text-xs w-full`}>
          {canDrag
            ? interactiveOrder.map(({ code, meta }) => (
                <div
                  key={code}
                  className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-[2px] border ${
                    draggingCode === code
                      ? 'border-brand bg-surface-tint'
                      : 'border-hairline bg-[#F8FAFC]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-bold text-[#0F172A] truncate">{meta.fullLabel}</span>
                    <span className="block text-[10px] text-[#64748B]">{meta.shortLabel}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={`Giảm 5 điểm ${meta.fullLabel}`}
                      onClick={() => onChangeScore?.(code, clampRiasecScore((scores[code] ?? 0) - 5))}
                      className="w-6 h-6 rounded-[2px] border border-[#CBD5E1] bg-white text-[#475569] font-bold leading-none cursor-pointer hover:bg-surface-tint"
                    >
                      −
                    </button>
                    <span className="w-9 text-center font-mono font-bold text-brand-deep tabular-nums">
                      {scores[code] ?? 0}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tăng 5 điểm ${meta.fullLabel}`}
                      onClick={() => onChangeScore?.(code, clampRiasecScore((scores[code] ?? 0) + 5))}
                      className="w-6 h-6 rounded-[2px] border border-[#CBD5E1] bg-white text-[#475569] font-bold leading-none cursor-pointer hover:bg-surface-tint"
                    >
                      +
                    </button>
                  </span>
                </div>
              ))
            : ranked.map((item, idx) => (
                <div
                  key={item.code}
                  className={`p-2 rounded-[2px] border ${
                    idx < 3 ? 'bg-surface-tint border-brand-tint' : 'bg-[#F8FAFC] border-hairline'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0F172A]">{item.meta.fullLabel}</span>
                    <span className="font-mono font-bold text-brand-deep tabular-nums">
                      {item.score}/100
                    </span>
                  </div>
                  <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">{item.meta.desc}</p>
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};
