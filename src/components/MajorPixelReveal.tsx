import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type PixelRevealVariant = 'major' | 'card' | 'compact' | 'hero';

interface MajorPixelRevealProps {
  revealKey: string;
  cardIndex?: number;
  variant?: PixelRevealVariant;
  className?: string;
  children: React.ReactNode;
}

interface PixelCellSpec {
  id: number;
  delayMs: number;
  tone: 'base' | 'mid' | 'accent';
}

const GRID_DIMENSIONS: Record<PixelRevealVariant, { cols: number; rows: number }> = {
  major: { cols: 8, rows: 5 },
  hero: { cols: 8, rows: 5 },
  card: { cols: 6, rows: 4 },
  compact: { cols: 6, rows: 4 },
};

function deterministicHash(seed: string, index: number): number {
  let h = 2166136261 ^ index;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

/**
 * Hiệu ứng lưới pixel phát sáng phân giải theo sóng chéo thuần GPU (opacity + transform).
 * Tự động gỡ bỏ DOM lưới phủ sau khi hoàn tất animation và tôn trọng prefers-reduced-motion.
 */
export const MajorPixelReveal: React.FC<MajorPixelRevealProps> = ({
  revealKey,
  cardIndex = 0,
  variant = 'major',
  className = '',
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const skipOverlay = Boolean(prefersReducedMotion) || cardIndex >= 12;
  const [showOverlay, setShowOverlay] = useState(!skipOverlay);

  const dims = GRID_DIMENSIONS[variant] || GRID_DIMENSIONS.major;

  const { cells, cleanupDelayMs } = useMemo(() => {
    const baseDelay = Math.min(cardIndex, 8) * 32;
    const total = dims.cols * dims.rows;
    const built: PixelCellSpec[] = new Array(total);
    let maxDelay = baseDelay;

    for (let r = 0; r < dims.rows; r++) {
      for (let c = 0; c < dims.cols; c++) {
        const idx = r * dims.cols + c;
        const h = deterministicHash(revealKey, idx);
        const delayMs = Math.round(baseDelay + (c * 16 + r * 22) * 0.65 + h * 115);
        if (delayMs > maxDelay) maxDelay = delayMs;
        const tone: PixelCellSpec['tone'] =
          h > 0.72 ? 'accent' : (c + r) % 2 === 0 ? 'mid' : 'base';
        built[idx] = { id: idx, delayMs, tone };
      }
    }

    return {
      cells: built,
      cleanupDelayMs: maxDelay + 340 + 40,
    };
  }, [revealKey, cardIndex, dims.cols, dims.rows]);

  useEffect(() => {
    if (skipOverlay) {
      setShowOverlay(false);
      return;
    }

    setShowOverlay(true);
    const timer = window.setTimeout(() => {
      setShowOverlay(false);
    }, cleanupDelayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [revealKey, cleanupDelayMs, skipOverlay]);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={revealKey}
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(cardIndex, 8) * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`relative overflow-hidden ${className}`}
    >
      {children}
      {showOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 grid gap-[2px] p-[2px]"
          style={{
            gridTemplateColumns: `repeat(${dims.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${dims.rows}, minmax(0, 1fr))`,
          }}
        >
          {cells.map((cell) => (
            <span
              key={cell.id}
              className={`nx-pixel-cell nx-pixel-cell--${cell.tone}`}
              style={{ animationDelay: `${cell.delayMs}ms` }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};
