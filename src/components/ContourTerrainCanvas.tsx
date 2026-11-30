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

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      if (isFullPage) {
        width = window.innerWidth;
        height = window.innerHeight;
      } else {
        const parent = canvas.parentElement;
        width = parent?.clientWidth || window.innerWidth;
        height = parent?.clientHeight || window.innerHeight;
      }

      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      if (mouseRef.current.targetX === 526 && mouseRef.current.targetY === 220) {
        mouseRef.current.targetX = Math.round(width * 0.36);
        mouseRef.current.targetY = Math.round(height * 0.24);
        mouseRef.current.x = mouseRef.current.targetX;
        mouseRef.current.y = mouseRef.current.targetY;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const handleMouseMove = (e: MouseEvent) => {
      let clientX = e.clientX;
      let clientY = e.clientY;

      if (!isFullPage) {
        const rect = canvas.getBoundingClientRect();
        clientX = e.clientX - rect.left;
        clientY = e.clientY - rect.top;
      }

      if (clientX >= 0 && clientX <= width && clientY >= 0 && clientY <= height) {
        mouseRef.current.targetX = clientX;
        mouseRef.current.targetY = clientY;
        mouseRef.current.isHovered = true;
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.isHovered = false;
      mouseRef.current.targetX = Math.round(width * 0.36);
      mouseRef.current.targetY = Math.round(height * 0.24);
    };

    const handleNativeScroll = () => {
      if (!(window as any).__lenis) {
        scrollRef.current = window.scrollY || window.pageYOffset || 0;
      }
    };

    const lenis = (window as any).__lenis;
    const handleLenisScroll = (e: any) => {
      if (typeof e?.scroll === 'number') {
        scrollRef.current = e.scroll;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    if (lenis && typeof lenis.on === 'function') {
      lenis.on('scroll', handleLenisScroll);
    }

    // 28 contour levels spanning 0.12 -> 1.15 matching nexora-taupe-delta.vercel.app
    const numLevels = 28;
    const minLevel = 0.12;
    const maxLevel = 1.15;
    const levels: number[] = new Array(numLevels);
    for (let i = 0; i < numLevels; i++) {
      levels[i] = minLevel + (i / (numLevels - 1)) * (maxLevel - minLevel);
    }

    const STEP = 14;
    let time = 0;
    let lastWidth = 0;
    let lastHeight = 0;
    let grid = new Float32Array(0);

    const render = () => {
      time += 0.005;

      const dx = mouseRef.current.targetX - mouseRef.current.x;
      const dy = mouseRef.current.targetY - mouseRef.current.y;
      mouseRef.current.x += dx * 0.08;
      mouseRef.current.y += dy * 0.08;

      const curX = mouseRef.current.x;
      const curY = mouseRef.current.y;
      const scrollOffset = (scrollRef.current * 0.12) % 400;

      ctx.clearRect(0, 0, width, height);

      if (width <= 0 || height <= 0) {
        animFrameId.current = requestAnimationFrame(render);
        return;
      }

      // 1. Subtle ambient radial blue illumination behind main elevation clusters
      const radGrad1 = ctx.createRadialGradient(
        width * 0.28,
        height * 0.24,
        30,
        width * 0.28,
        height * 0.24,
        width * 0.42
      );
      radGrad1.addColorStop(0, 'rgba(37, 99, 235, 0.09)');
      radGrad1.addColorStop(0.5, 'rgba(29, 78, 216, 0.03)');
      radGrad1.addColorStop(1, 'rgba(7, 8, 11, 0)');
      ctx.fillStyle = radGrad1;
      ctx.fillRect(0, 0, width, height);

      const radGrad2 = ctx.createRadialGradient(
        width * 0.78,
        height * 0.26,
        20,
        width * 0.78,
        height * 0.26,
        width * 0.35
      );
      radGrad2.addColorStop(0, 'rgba(59, 130, 246, 0.06)');
      radGrad2.addColorStop(1, 'rgba(7, 8, 11, 0)');
      ctx.fillStyle = radGrad2;
      ctx.fillRect(0, 0, width, height);

      // 2. Scalar elevation field for Marching Squares
      const cols = Math.ceil(width / STEP) + 1;
      const rows = Math.ceil(height / STEP) + 1;
      const totalCells = cols * rows;
      if (lastWidth !== width || lastHeight !== height || grid.length !== totalCells) {
        grid = new Float32Array(totalCells);
        lastWidth = width;
        lastHeight = height;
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

      // 3. Batch Marching Squares paths into 4 stroke weight tiers
      const pathSummit = new Path2D();
      const pathMajorIndex = new Path2D();
      const pathUpperSlope = new Path2D();
      const pathBase = new Path2D();

      for (let k = 0; k < levels.length; k++) {
        const L = levels[k];
        let targetPath = pathBase;
        if (k >= 24) {
          targetPath = pathSummit;
        } else if (k % 4 === 0) {
          targetPath = pathMajorIndex;
        } else if (k >= 16) {
          targetPath = pathUpperSlope;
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
                targetPath.moveTo(xLeft, yLeft);
                targetPath.lineTo(xTop, yTop);
                break;
              case 2:
              case 13:
                targetPath.moveTo(xTop, yTop);
                targetPath.lineTo(xRight, yRight);
                break;
              case 3:
              case 12:
                targetPath.moveTo(xLeft, yLeft);
                targetPath.lineTo(xRight, yRight);
                break;
              case 4:
              case 11:
                targetPath.moveTo(xRight, yRight);
                targetPath.lineTo(xBottom, yBottom);
                break;
              case 5:
                targetPath.moveTo(xLeft, yLeft);
                targetPath.lineTo(xTop, yTop);
                targetPath.moveTo(xRight, yRight);
                targetPath.lineTo(xBottom, yBottom);
                break;
              case 6:
              case 9:
                targetPath.moveTo(xTop, yTop);
                targetPath.lineTo(xBottom, yBottom);
                break;
              case 7:
              case 8:
                targetPath.moveTo(xLeft, yLeft);
                targetPath.lineTo(xBottom, yBottom);
                break;
              case 10:
                targetPath.moveTo(xTop, yTop);
                targetPath.lineTo(xRight, yRight);
                targetPath.moveTo(xLeft, yLeft);
                targetPath.lineTo(xBottom, yBottom);
                break;
            }
          }
        }
      }

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.lineWidth = 0.75;
      ctx.stroke(pathBase);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)';
      ctx.lineWidth = 0.85;
      ctx.stroke(pathUpperSlope);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 1.1;
      ctx.stroke(pathMajorIndex);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = 1.35;
      ctx.stroke(pathSummit);

      // 4. Minimalist Technical HUD Coordinate Crosshairs matching nexora-taupe-delta
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(0, curY);
      ctx.lineTo(width, curY);
      ctx.moveTo(curX, 0);
      ctx.lineTo(curX, height);
      ctx.stroke();

      const tickSpacing = 96;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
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

      // 7x7 square coordinate marker & minimal floating coordinate readout
      ctx.fillStyle = '#818CF8';
      ctx.fillRect(curX - 3.5, curY - 3.5, 7, 7);

      const xStr = String(Math.max(0, Math.round(curX))).padStart(4, '0');
      const yStr = String(Math.max(0, Math.round(curY))).padStart(4, '0');
      ctx.font = '10px "Space Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(228, 228, 231, 0.88)';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(`X ${xStr} · Y ${yStr}`, curX + 10, curY + 14);

      animFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleNativeScroll);
      if (lenis && typeof lenis.off === 'function') {
        lenis.off('scroll', handleLenisScroll);
      }
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [isFullPage]);

  return (
    <div
      ref={containerRef}
      className={`${isFullPage ? 'fixed inset-0' : 'absolute inset-0'} pointer-events-none select-none overflow-hidden ${className}`}
      aria-hidden="true"
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
