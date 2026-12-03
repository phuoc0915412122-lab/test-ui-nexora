import React, { useEffect, useRef } from 'react';

interface ContourTerrainCanvasProps {
  className?: string;
  isFullPage?: boolean;
}

/**
 * Topographic Contour Map Canvas & Technical Coordinate Crosshair
 * Đồng bộ chính xác nền và hiệu ứng bản đồ địa hình Marching Squares
 * (28 mức đường đồng mức chia 4 nhóm nét, 2 cụm sáng radial xanh navy,
 * và thước ngắm tọa độ tối giản #818CF8) từ nexora-taupe-delta.vercel.app.
 */
export const ContourTerrainCanvas: React.FC<ContourTerrainCanvasProps> = ({
  className = '',
  isFullPage = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const mouseRef = useRef({
    x: 526,
    y: 220,
    targetX: 526,
    targetY: 220,
    isHovered: false,
  });

  const scrollRef = useRef(0);
  const animFrameId = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!ctx) return;

    const isMobileViewport = () => width < 640;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let needsRender = true;
    let lastActivityAt = performance.now();
    let cachedRect: DOMRect | null = null;

    let ambientCanvas: HTMLCanvasElement | null = null;
    let ambientCtx: CanvasRenderingContext2D | null = null;
    let ambientWidth = 0;
    let ambientHeight = 0;
    let ambientDpr = 0;
    let ambientThemeLight: boolean | null = null;

    const rebuildAmbientCanvas = (isLightTheme: boolean) => {
      if (width <= 0 || height <= 0 || typeof document === 'undefined') return;
      if (!ambientCanvas) {
        ambientCanvas = document.createElement('canvas');
        ambientCtx = ambientCanvas.getContext('2d', { alpha: true });
      }
      if (!ambientCanvas || !ambientCtx) return;

      const targetW = Math.max(1, Math.floor(width * dpr));
      const targetH = Math.max(1, Math.floor(height * dpr));
      if (ambientCanvas.width !== targetW || ambientCanvas.height !== targetH) {
        ambientCanvas.width = targetW;
        ambientCanvas.height = targetH;
      }

      ambientCtx.setTransform(1, 0, 0, 1, 0, 0);
      ambientCtx.clearRect(0, 0, targetW, targetH);
      ambientCtx.scale(dpr, dpr);

      const radGrad1 = ambientCtx.createRadialGradient(
        width * 0.28,
        height * 0.24,
        30,
        width * 0.28,
        height * 0.24,
        width * 0.42
      );
      if (isLightTheme) {
        radGrad1.addColorStop(0, 'rgba(140, 82, 32, 0.08)');
        radGrad1.addColorStop(0.5, 'rgba(180, 128, 78, 0.03)');
        radGrad1.addColorStop(1, 'rgba(246, 239, 226, 0)');
      } else {
        radGrad1.addColorStop(0, 'rgba(37, 99, 235, 0.09)');
        radGrad1.addColorStop(0.5, 'rgba(29, 78, 216, 0.03)');
        radGrad1.addColorStop(1, 'rgba(7, 8, 11, 0)');
      }
      ambientCtx.fillStyle = radGrad1;
      ambientCtx.fillRect(0, 0, width, height);

      const radGrad2 = ambientCtx.createRadialGradient(
        width * 0.78,
        height * 0.26,
        20,
        width * 0.78,
        height * 0.26,
        width * 0.35
      );
      if (isLightTheme) {
        radGrad2.addColorStop(0, 'rgba(120, 82, 48, 0.05)');
        radGrad2.addColorStop(1, 'rgba(246, 239, 226, 0)');
      } else {
        radGrad2.addColorStop(0, 'rgba(59, 130, 246, 0.06)');
        radGrad2.addColorStop(1, 'rgba(7, 8, 11, 0)');
      }
      ambientCtx.fillStyle = radGrad2;
      ambientCtx.fillRect(0, 0, width, height);

      ambientWidth = width;
      ambientHeight = height;
      ambientDpr = dpr;
      ambientThemeLight = isLightTheme;
    };

    const ensureRunning = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (animFrameId.current === null) {
        animFrameId.current = requestAnimationFrame(render);
      }
    };

    const markActive = () => {
      needsRender = true;
      lastActivityAt = performance.now();
      ensureRunning();
    };

    const updateCachedRect = () => {
      cachedRect = !isFullPage ? canvas.getBoundingClientRect() : null;
    };

    const resize = () => {
      if (isFullPage) {
        width = window.innerWidth;
        height = window.innerHeight;
        cachedRect = null;
      } else {
        const parent = canvas.parentElement;
        width = parent?.clientWidth || window.innerWidth;
        height = parent?.clientHeight || window.innerHeight;
        updateCachedRect();
      }

      dpr = width < 640 ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      const isLightTheme = document.documentElement.classList.contains('light');
      rebuildAmbientCanvas(isLightTheme);

      if (mouseRef.current.targetX === 526 && mouseRef.current.targetY === 220) {
        mouseRef.current.targetX = Math.round(width * 0.36);
        mouseRef.current.targetY = Math.round(height * 0.24);
        mouseRef.current.x = mouseRef.current.targetX;
        mouseRef.current.y = mouseRef.current.targetY;
      }
      markActive();
    };

    const handleMouseMove = (e: MouseEvent) => {
      let clientX = e.clientX;
      let clientY = e.clientY;

      if (!isFullPage) {
        if (!cachedRect) {
          updateCachedRect();
        }
        if (cachedRect) {
          clientX = e.clientX - cachedRect.left;
          clientY = e.clientY - cachedRect.top;
        }
      }

      if (clientX >= 0 && clientX <= width && clientY >= 0 && clientY <= height) {
        mouseRef.current.targetX = clientX;
        mouseRef.current.targetY = clientY;
        mouseRef.current.isHovered = true;
        markActive();
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.isHovered = false;
      mouseRef.current.targetX = Math.round(width * 0.36);
      mouseRef.current.targetY = Math.round(height * 0.24);
      markActive();
    };

    const handleNativeScroll = () => {
      if (!isFullPage) {
        updateCachedRect();
      }
      if (!(window as any).__lenis) {
        scrollRef.current = window.scrollY || window.pageYOffset || 0;
        markActive();
      }
    };

    const lenis = (window as any).__lenis;
    const handleLenisScroll = (e: any) => {
      if (!isFullPage) {
        updateCachedRect();
      }
      if (typeof e?.scroll === 'number') {
        scrollRef.current = e.scroll;
        markActive();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animFrameId.current !== null) {
          cancelAnimationFrame(animFrameId.current);
          animFrameId.current = null;
        }
      } else {
        markActive();
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (lenis && typeof lenis.on === 'function') {
      lenis.on('scroll', handleLenisScroll);
    }

    const themeObserver = new MutationObserver(() => {
      const isLightTheme = document.documentElement.classList.contains('light');
      rebuildAmbientCanvas(isLightTheme);
      markActive();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // 28 contour levels on desktop, 12 on mobile for battery & frame stability
    const desktopLevels = 28;
    const mobileLevels = 12;
    const minLevel = 0.12;
    const maxLevel = 1.15;
    const buildLevels = (count: number) => {
      const arr = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        arr[i] = minLevel + (i / (count - 1)) * (maxLevel - minLevel);
      }
      return arr;
    };
    const desktopLevelArr = buildLevels(desktopLevels);
    const mobileLevelArr = buildLevels(mobileLevels);

    // Preallocated reusable segment buffers (4 floats per line segment: x1, y1, x2, y2)
    let segBase = new Float32Array(4096);
    let segUpper = new Float32Array(2048);
    let segMajor = new Float32Array(2048);
    let segSummit = new Float32Array(1024);
    let cntBase = 0;
    let cntUpper = 0;
    let cntMajor = 0;
    let cntSummit = 0;

    const pushSegment = (tier: number, x1: number, y1: number, x2: number, y2: number) => {
      if (tier === 3) {
        if (cntSummit + 4 > segSummit.length) {
          const grown = new Float32Array(segSummit.length * 2);
          grown.set(segSummit);
          segSummit = grown;
        }
        segSummit[cntSummit] = x1;
        segSummit[cntSummit + 1] = y1;
        segSummit[cntSummit + 2] = x2;
        segSummit[cntSummit + 3] = y2;
        cntSummit += 4;
      } else if (tier === 2) {
        if (cntMajor + 4 > segMajor.length) {
          const grown = new Float32Array(segMajor.length * 2);
          grown.set(segMajor);
          segMajor = grown;
        }
        segMajor[cntMajor] = x1;
        segMajor[cntMajor + 1] = y1;
        segMajor[cntMajor + 2] = x2;
        segMajor[cntMajor + 3] = y2;
        cntMajor += 4;
      } else if (tier === 1) {
        if (cntUpper + 4 > segUpper.length) {
          const grown = new Float32Array(segUpper.length * 2);
          grown.set(segUpper);
          segUpper = grown;
        }
        segUpper[cntUpper] = x1;
        segUpper[cntUpper + 1] = y1;
        segUpper[cntUpper + 2] = x2;
        segUpper[cntUpper + 3] = y2;
        cntUpper += 4;
      } else {
        if (cntBase + 4 > segBase.length) {
          const grown = new Float32Array(segBase.length * 2);
          grown.set(segBase);
          segBase = grown;
        }
        segBase[cntBase] = x1;
        segBase[cntBase + 1] = y1;
        segBase[cntBase + 2] = x2;
        segBase[cntBase + 3] = y2;
        cntBase += 4;
      }
    };

    const flushSegments = (
      buf: Float32Array,
      count: number,
      strokeStyle: string,
      lineWidth: number
    ) => {
      if (count === 0) return;
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      for (let i = 0; i < count; i += 4) {
        ctx.moveTo(buf[i], buf[i + 1]);
        ctx.lineTo(buf[i + 2], buf[i + 3]);
      }
      ctx.stroke();
    };

    const FRAME_INTERVAL_MS = 1000 / 30;
    let time = 0;
    let lastWidth = 0;
    let lastHeight = 0;
    let lastStep = 0;
    let grid = new Float32Array(0);
    let lastDrawTimestamp = 0;

    function render(now = performance.now()) {
      if (!ctx) return;
      animFrameId.current = null;
      if (document.hidden) {
        return;
      }

      const dx = mouseRef.current.targetX - mouseRef.current.x;
      const dy = mouseRef.current.targetY - mouseRef.current.y;
      const isSettled = Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25;
      const isIdle = !needsRender && isSettled && now - lastActivityAt > 1500;

      if (!prefersReducedMotion && isIdle) {
        return;
      }

      // Throttle to ~30fps during active motion; stop rAF completely once settled/idle
      if (
        !prefersReducedMotion &&
        !needsRender &&
        lastDrawTimestamp > 0 &&
        now - lastDrawTimestamp < FRAME_INTERVAL_MS
      ) {
        animFrameId.current = requestAnimationFrame(render);
        return;
      }
      lastDrawTimestamp = now;
      needsRender = false;
      time += prefersReducedMotion ? 0 : 0.005;

      mouseRef.current.x += dx * 0.08;
      mouseRef.current.y += dy * 0.08;

      const mobile = isMobileViewport();
      const STEP = mobile ? 22 : 14;
      const levels = mobile ? mobileLevelArr : desktopLevelArr;

      const curX = mouseRef.current.x;
      const curY = mouseRef.current.y;
      const scrollOffset = (scrollRef.current * 0.12) % 400;

      ctx.clearRect(0, 0, width, height);

      if (width <= 0 || height <= 0) {
        return;
      }

      const isLightTheme = document.documentElement.classList.contains('light');
      if (
        !ambientCanvas ||
        ambientThemeLight !== isLightTheme ||
        ambientWidth !== width ||
        ambientHeight !== height ||
        ambientDpr !== dpr
      ) {
        rebuildAmbientCanvas(isLightTheme);
      }

      // 1. Blit pre-rendered offscreen ambient gradients (zero per-frame gradient creation)
      if (ambientCanvas) {
        ctx.drawImage(ambientCanvas, 0, 0, width, height);
      }

      // 2. Scalar elevation field for Marching Squares
      const cols = Math.ceil(width / STEP) + 1;
      const rows = Math.ceil(height / STEP) + 1;
      const totalCells = cols * rows;
      if (lastWidth !== width || lastHeight !== height || lastStep !== STEP || grid.length !== totalCells) {
        grid = new Float32Array(totalCells);
        lastWidth = width;
        lastHeight = height;
        lastStep = STEP;
      }

      const peak1BaseX = width * 0.28;
      const peak1BaseY = height * 0.22 - scrollOffset * 0.2;
      const peak1X = peak1BaseX + (curX - peak1BaseX) * 0.04;
      const peak1Y = peak1BaseY + (curY - peak1BaseY) * 0.04;

      const peak2BaseX = width * 0.78;
      const peak2BaseY = height * 0.24 - scrollOffset * 0.15;
      const peak2X = peak2BaseX + (curX - peak2BaseX) * 0.03;
      const peak2Y = peak2BaseY + (curY - peak2BaseY) * 0.03;

      const peak3BaseX = width * 0.68;
      const peak3BaseY = height * 0.75 - scrollOffset * 0.1;

      const scaleX1 = 1 / Math.max(width * 0.22, 1);
      const scaleY1 = 1 / Math.max(height * 0.30, 1);
      const scaleX2 = 1 / Math.max(width * 0.16, 1);
      const scaleY2 = 1 / Math.max(height * 0.22, 1);
      const scaleX3 = 1 / Math.max(width * 0.26, 1);
      const scaleY3 = 1 / Math.max(height * 0.36, 1);

      const isMouseHovered = mouseRef.current.isHovered;

      for (let r = 0; r < rows; r++) {
        const y = r * STEP;
        const v = y / height;
        const rOffset = r * cols;

        for (let c = 0; c < cols; c++) {
          const x = c * STEP;
          const u = x / width;

          const dx1 = (x - peak1X) * scaleX1;
          const dy1 = (y - peak1Y) * scaleY1;
          const dist1Sq = dx1 * dx1 + dy1 * dy1;
          let p1 = 0;
          if (dist1Sq < 6.0) {
            const dist1 = Math.sqrt(dist1Sq);
            const theta1 = Math.atan2(dy1, dx1);
            const ridge1 =
              1.0 +
              0.18 * Math.cos(2 * theta1 - 0.3) +
              0.12 * Math.sin(3 * theta1 + 0.7) +
              0.06 * Math.cos(5 * theta1) +
              0.02 * Math.sin(theta1 + time);
            const effDist1 = dist1 * ridge1;
            p1 = 1.15 / (1.0 + 2.1 * effDist1 * effDist1);
          }

          const dx2 = (x - peak2X) * scaleX2;
          const dy2 = (y - peak2Y) * scaleY2;
          const dist2Sq = dx2 * dx2 + dy2 * dy2;
          let p2 = 0;
          if (dist2Sq < 5.0) {
            const dist2 = Math.sqrt(dist2Sq);
            const theta2 = Math.atan2(dy2, dx2);
            const ridge2 = 1.0 + 0.12 * Math.cos(2 * theta2 + 0.5);
            const effDist2 = dist2 * ridge2;
            p2 = 0.95 / (1.0 + 3.2 * effDist2 * effDist2);
          }

          const dx3 = (x - peak3BaseX) * scaleX3;
          const dy3 = (y - peak3BaseY) * scaleY3;
          const dist3Sq = dx3 * dx3 + dy3 * dy3;
          const p3 = dist3Sq < 8.0 ? 0.42 / (1.0 + 2.8 * dist3Sq) : 0;

          const wave =
            0.08 * Math.sin(u * 4.8 + v * 3.5 + time * 0.25) +
            0.05 * Math.cos(u * 8.2 - v * 5.0 + time * 0.2);

          let mouseImpulse = 0;
          if (isMouseHovered && Math.abs(x - curX) < 180 && Math.abs(y - curY) < 180) {
            const dmx = (x - curX) * 0.00625;
            const dmy = (y - curY) * 0.00625;
            const mDistSq = dmx * dmx + dmy * dmy;
            if (mDistSq < 4.0) {
              mouseImpulse = 0.09 * Math.exp(-mDistSq);
            }
          }

          grid[rOffset + c] = p1 + p2 + p3 + wave + mouseImpulse;
        }
      }

      // 3. Batch Marching Squares segments into 4 reusable buffers (zero Path2D allocations)
      cntBase = 0;
      cntUpper = 0;
      cntMajor = 0;
      cntSummit = 0;

      for (let k = 0; k < levels.length; k++) {
        const L = levels[k];
        let tier = 0;
        if (k >= 24) {
          tier = 3;
        } else if (k % 4 === 0) {
          tier = 2;
        } else if (k >= 16) {
          tier = 1;
        }

        for (let r = 0; r < rows - 1; r++) {
          const y = r * STEP;
          const rOffset = r * cols;
          const nextROffset = (r + 1) * cols;

          for (let c = 0; c < cols - 1; c++) {
            const x = c * STEP;

            const v0 = grid[rOffset + c];
            const v1 = grid[rOffset + c + 1];
            const v2 = grid[nextROffset + c + 1];
            const v3 = grid[nextROffset + c];

            const cellCode =
              (v0 >= L ? 1 : 0) |
              (v1 >= L ? 2 : 0) |
              (v2 >= L ? 4 : 0) |
              (v3 >= L ? 8 : 0);

            if (cellCode === 0 || cellCode === 15) continue;

            const xTop = x + ((L - v0) / (v1 - v0 || 0.0001)) * STEP;
            const yTop = y;
            const xRight = x + STEP;
            const yRight = y + ((L - v1) / (v2 - v1 || 0.0001)) * STEP;
            const xBottom = x + ((L - v3) / (v2 - v3 || 0.0001)) * STEP;
            const yBottom = y + STEP;
            const xLeft = x;
            const yLeft = y + ((L - v0) / (v3 - v0 || 0.0001)) * STEP;

            switch (cellCode) {
              case 1:
              case 14:
                pushSegment(tier, xLeft, yLeft, xTop, yTop);
                break;
              case 2:
              case 13:
                pushSegment(tier, xTop, yTop, xRight, yRight);
                break;
              case 3:
              case 12:
                pushSegment(tier, xLeft, yLeft, xRight, yRight);
                break;
              case 4:
              case 11:
                pushSegment(tier, xRight, yRight, xBottom, yBottom);
                break;
              case 5:
                pushSegment(tier, xLeft, yLeft, xTop, yTop);
                pushSegment(tier, xRight, yRight, xBottom, yBottom);
                break;
              case 6:
              case 9:
                pushSegment(tier, xTop, yTop, xBottom, yBottom);
                break;
              case 7:
              case 8:
                pushSegment(tier, xLeft, yLeft, xBottom, yBottom);
                break;
              case 10:
                pushSegment(tier, xTop, yTop, xRight, yRight);
                pushSegment(tier, xLeft, yLeft, xBottom, yBottom);
                break;
            }
          }
        }
      }

      flushSegments(
        segBase,
        cntBase,
        isLightTheme ? 'rgba(110, 78, 48, 0.08)' : 'rgba(255, 255, 255, 0.11)',
        0.75
      );
      flushSegments(
        segUpper,
        cntUpper,
        isLightTheme ? 'rgba(110, 78, 48, 0.14)' : 'rgba(255, 255, 255, 0.20)',
        0.85
      );
      flushSegments(
        segMajor,
        cntMajor,
        isLightTheme ? 'rgba(100, 68, 38, 0.22)' : 'rgba(255, 255, 255, 0.32)',
        1.1
      );
      flushSegments(
        segSummit,
        cntSummit,
        isLightTheme ? 'rgba(92, 58, 28, 0.32)' : 'rgba(255, 255, 255, 0.48)',
        1.35
      );

      // 4. Minimalist Technical HUD Coordinate Crosshairs (hidden on narrow mobile viewports)
      if (!mobile && !prefersReducedMotion) {
        ctx.strokeStyle = isLightTheme ? 'rgba(100, 68, 38, 0.11)' : 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(0, curY);
        ctx.lineTo(width, curY);
        ctx.moveTo(curX, 0);
        ctx.lineTo(curX, height);
        ctx.stroke();

        const tickSpacing = 96;
        ctx.strokeStyle = isLightTheme ? 'rgba(100, 68, 38, 0.18)' : 'rgba(255, 255, 255, 0.18)';
        ctx.beginPath();
        for (let tx = 0; tx < width; tx += tickSpacing) {
          if (Math.abs(tx - curX) > 12) {
            ctx.moveTo(tx, curY - 2);
            ctx.lineTo(tx, curY + 2);
          }
        }
        for (let ty = 0; ty < height; ty += tickSpacing) {
          if (Math.abs(ty - curY) > 12) {
            ctx.moveTo(curX - 2, ty);
            ctx.lineTo(curX + 2, ty);
          }
        }
        ctx.stroke();

        // 7x7 square coordinate marker (right-edge watermark hidden to prevent clipping)
        ctx.fillStyle = isLightTheme ? '#8C5220' : '#818CF8';
        ctx.fillRect(curX - 3.5, curY - 3.5, 7, 7);
      }

      if (!prefersReducedMotion) {
        const stillActive =
          needsRender ||
          Math.abs(mouseRef.current.targetX - mouseRef.current.x) >= 0.25 ||
          Math.abs(mouseRef.current.targetY - mouseRef.current.y) >= 0.25 ||
          now - lastActivityAt <= 1500;
        if (stillActive) {
          animFrameId.current = requestAnimationFrame(render);
        }
      }
    }

    resize();
    if (animFrameId.current !== null) {
      cancelAnimationFrame(animFrameId.current);
      animFrameId.current = null;
    }
    render();

    return () => {
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleNativeScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (lenis && typeof lenis.off === 'function') {
        lenis.off('scroll', handleLenisScroll);
      }
      if (animFrameId.current !== null) {
        cancelAnimationFrame(animFrameId.current);
        animFrameId.current = null;
      }
    };
  }, [isFullPage]);

  return (
    <div
      ref={containerRef}
      className={`${isFullPage ? 'fixed inset-0' : 'absolute inset-0'} pointer-events-none select-none overflow-hidden ${className}`}
      aria-hidden="true"
      style={{
        contain: 'strict',
        willChange: 'transform',
        transform: 'translateZ(0)',
        pointerEvents: 'none',
      }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
