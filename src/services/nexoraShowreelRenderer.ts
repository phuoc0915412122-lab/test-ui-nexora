/**
 * NEXORA 15-SECOND DETERMINISTIC MOTION DESIGN SHOWREEL ENGINE (1920x1080 · 120 BPM)
 * Concept: "A single cursor pulse becomes a compass grid becomes your university roadmap."
 *
 * Strictly deterministic pure math:
 * - Every property is computed strictly from time `t` in [0, 15].
 * - Zero CSS animations/transitions, zero timers, zero mutable state between frames.
 * - Closed-form analytical easing (Expo, Cubic, Critically/Precision Damped Spring).
 * - Velocity-driven directional ghost blur on fast moves (zero shadowBlur / neon glow).
 * - Strict 5-color Obsidian palette (#070B14, #F8FAFC, #06B6D4, #10B981, #1E293B) & Inter typeface.
 */

export type ShowreelRenderMode = 'interactive' | 'loop';

export const STAGE_W = 1920;
export const STAGE_H = 1080;
export const SHOWREEL_DURATION_SEC = 15.0;

export const PALETTE = {
  bg: '#070B14',
  white: '#F8FAFC',
  cyan: '#06B6D4',
  emerald: '#10B981',
  slate: '#1E293B',
  slateBorder: '#334155',
  mutedText: '#94A3B8'
} as const;

const FONT_FAMILY = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

// ============================================================================
// PURE ANALYTICAL MATH & EASING FUNCTIONS (ONLY DEPENDENT ON `t`)
// ============================================================================

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * p;
}

export function seg(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp((t - start) / (end - start), 0, 1);
}

export function easeOutExpo(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.pow(2, -10 * x);
}

export function easeInOutCubic(x: number): number {
  const c = clamp(x, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Closed-form analytical damped spring as a pure function of normalized progress `x` in [0, 1].
 * Precision damping (`zeta = 0.88`, `omega = 13.5`) avoids rubbery bounce while locking crisply on the beat.
 */
export function dampedSpring(x: number, omega = 13.5, zeta = 0.88): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const omegaD = omega * Math.sqrt(Math.max(0.001, 1 - zeta * zeta));
  const decay = Math.exp(-zeta * omega * x);
  const raw = 1 - decay * (Math.cos(omegaD * x) + ((zeta * omega) / omegaD) * Math.sin(omegaD * x));
  // Normalize so raw(1) maps cleanly to 1.0
  const decayEnd = Math.exp(-zeta * omega);
  const normEnd = 1 - decayEnd * (Math.cos(omegaD) + ((zeta * omega) / omegaD) * Math.sin(omegaD));
  return clamp(raw / Math.max(0.95, normEnd), 0, 1.02);
}

function numericVelocity(fn: (time: number) => number, t: number, dt = 0.01): number {
  return (fn(t + dt) - fn(t - dt)) / (2 * dt);
}

function fontSpec(weight: number, size: number): string {
  return `${weight} ${size}px ${FONT_FAMILY}`;
}

function drawTextWithTabular(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    weight?: number;
    size?: number;
    color?: string;
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    alpha?: number;
    vx?: number;
    vy?: number;
  } = {}
): void {
  const {
    weight = 700,
    size = 32,
    color = PALETTE.white,
    align = 'left',
    baseline = 'middle',
    alpha = 1,
    vx = 0,
    vy = 0
  } = opts;
  if (alpha <= 0.005) return;

  ctx.save();
  ctx.font = fontSpec(weight, size);
  const cAny = ctx as unknown as { fontVariantNumeric?: string };
  if ('fontVariantNumeric' in ctx) {
    cAny.fontVariantNumeric = 'tabular-nums';
  }
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillStyle = color;

  const speed = Math.hypot(vx, vy);
  if (speed > 260) {
    // Directional velocity blur stamps along the exact motion vector (zero neon blur)
    const blurSpan = clamp((speed - 260) / 140, 0, 26);
    const ux = vx / speed;
    const uy = vy / speed;
    const taps = 4;
    for (let i = taps; i >= 1; i--) {
      const frac = i / taps;
      ctx.globalAlpha = alpha * (0.14 * (1 - frac * 0.65));
      ctx.fillText(text, x - ux * blurSpan * frac, y - uy * blurSpan * frac);
    }
  }

  ctx.globalAlpha = alpha;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawCrispRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    fill?: string;
    stroke?: string;
    lineWidth?: number;
    radius?: number;
    alpha?: number;
  } = {}
): void {
  const { fill, stroke, lineWidth = 1.5, radius = 12, alpha = 1 } = opts;
  if (alpha <= 0.005 || w <= 0.5 || h <= 0.5) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  if (r > 0.5) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  opts: { fill?: string; stroke?: string; lineWidth?: number; alpha?: number } = {}
): void {
  const { fill, stroke, lineWidth = 2, alpha = 1 } = opts;
  if (alpha <= 0.005 || pts.length < 3) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// SCENE RENDERERS (CONTINUOUS MORPH CHAIN FROM t = 0.0s TO t = 15.0s)
// ============================================================================

/**
 * Shared perimeter / cursor coordinate evaluator so Bar 1 morphs seamlessly into Bar 2,
 * and Final Half Bar (loop mode) folds seamlessly back to t = 0.0s.
 */
function renderBar1KineticHook(ctx: CanvasRenderingContext2D, t: number): void {
  // Active strictly in [0.0, 2.25] (morphs into Bar 2 perimeter at 2.0..2.25)
  if (t > 2.25) return;

  // Cursor pulse geometry at t=0: single vertical cyan line (2px x 84px) at (960, 540)
  const expandV = easeOutExpo(seg(t, 0.0, 0.42));
  const splitW = dampedSpring(seg(t, 0.42, 0.80));
  const beat3Shear = easeInOutCubic(seg(t, 0.72, 1.02));
  const beat4Collapse = dampedSpring(seg(t, 1.5, 1.98));
  const outToHex = easeInOutCubic(seg(t, 2.0, 2.25));

  // Subtle top/bottom calibration lines during Beat 1-4
  const rulerAlpha = lerp(0, 0.45, easeOutExpo(seg(t, 0.15, 0.5))) * (1 - outToHex);
  if (rulerAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = rulerAlpha;
    ctx.strokeStyle = PALETTE.slate;
    ctx.lineWidth = 1;
    for (let gx = 240; gx <= 1680; gx += 240) {
      ctx.beginPath();
      ctx.moveTo(gx, 140);
      ctx.lineTo(gx, 940);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Beat 1-2: Center cursor transforms into the clipping caliper frame
  if (t < 1.54) {
    const cursorHeight = lerp(84, 240, expandV);
    const frameW = lerp(2, 1140, splitW);
    const leftX = 960 - frameW / 2;
    const topY = lerp(540, 250, beat3Shear) - cursorHeight / 2;

    // Velocity calculation for directional blur on horizontal wipe
    const wFn = (tt: number) => 960 + lerp(1, 570, dampedSpring(seg(tt, 0.42, 0.85)));
    const vxCursor = numericVelocity(wFn, t);

    // Center headline "ĐỊNH HƯỚNG" clipped cleanly inside expanding caliper box
    const revealW = lerp(0, 1140, splitW);
    const rowScale = lerp(1, 0.56, beat3Shear);
    const rowAlpha = 1 - easeInOutCubic(seg(t, 1.44, 1.6));

    if (revealW > 4 && rowAlpha > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(960 - revealW / 2, topY, revealW, cursorHeight * rowScale + 90);
      ctx.clip();

      const headY = lerp(540, 250, beat3Shear);
      drawTextWithTabular(ctx, 'ĐỊNH HƯỚNG', 960, headY, {
        weight: 900,
        size: Math.round(116 * rowScale),
        color: PALETTE.white,
        align: 'center',
        alpha: rowAlpha,
        vy: beat3Shear > 0 && beat3Shear < 1 ? -950 : 0
      });
      ctx.restore();
    }

    // Active Cyan Cursor bar (morphs into left/right calipers)
    const barAlpha = (1 - outToHex) * (1 - easeInOutCubic(seg(t, 1.44, 1.54)));
    if (frameW <= 6) {
      drawCrispRect(ctx, 959, 540 - cursorHeight / 2, 2, cursorHeight, {
        fill: PALETTE.cyan,
        radius: 0,
        alpha: barAlpha
      });
    } else {
      const caliperH = lerp(cursorHeight, 110, beat3Shear);
      const caliperY = lerp(540, 250, beat3Shear) - caliperH / 2;
      drawCrispRect(ctx, leftX, caliperY, 3, caliperH, {
        fill: PALETTE.cyan,
        radius: 0,
        alpha: barAlpha
      });
      drawCrispRect(ctx, 960 + frameW / 2 - 3, caliperY, 3, caliperH, {
        fill: PALETTE.cyan,
        radius: 0,
        alpha: barAlpha
      });
      // Directional trail when cursor sweeps outward
      if (Math.abs(vxCursor) > 220) {
        drawCrispRect(ctx, 960 + frameW / 2 - 22, caliperY, 16, caliperH, {
          fill: PALETTE.cyan,
          radius: 0,
          alpha: 0.22 * barAlpha
        });
      }
    }
  }

  // Beat 3 (0.95s - 1.65s): "TỔ HỢP MÔN" & "ĐIỂM CHUẨN" opposing counter-slides with zero vertical overlap
  if (t >= 0.94 && t <= 1.72) {
    const enter3 = dampedSpring(seg(t, 0.96, 1.42));
    const exit3 = easeInOutCubic(seg(t, 1.48, 1.68));
    const alpha3 = 1 - exit3;

    const row1XFn = (tt: number) => lerp(1460, 960, dampedSpring(seg(tt, 0.96, 1.42)));
    const row2XFn = (tt: number) => lerp(460, 960, dampedSpring(seg(tt, 1.0, 1.44)));
    const r1X = row1XFn(t);
    const r2X = row2XFn(t);
    const vx1 = numericVelocity(row1XFn, t);
    const vx2 = numericVelocity(row2XFn, t);

    const compressY1 = lerp(470, 540, beat4Collapse);
    const compressY2 = lerp(640, 540, beat4Collapse);

    // Row 1: Cyan track
    drawCrispRect(ctx, r1X - 420, compressY1 - 56, 840, 112, {
      fill: PALETTE.slate,
      stroke: PALETTE.cyan,
      lineWidth: 2,
      radius: 10,
      alpha: alpha3 * 0.92
    });
    drawTextWithTabular(ctx, 'TỔ HỢP MÔN', r1X - 380, compressY1, {
      weight: 800,
      size: 64,
      color: PALETTE.cyan,
      align: 'left',
      alpha: alpha3,
      vx: vx1
    });
    drawTextWithTabular(ctx, '202', r1X + 380, compressY1, {
      weight: 800,
      size: 64,
      color: PALETTE.white,
      align: 'right',
      alpha: alpha3 * enter3,
      vx: vx1
    });

    // Row 2: Emerald track
    drawCrispRect(ctx, r2X - 420, compressY2 - 56, 840, 112, {
      fill: PALETTE.slate,
      stroke: PALETTE.emerald,
      lineWidth: 2,
      radius: 10,
      alpha: alpha3 * 0.92
    });
    drawTextWithTabular(ctx, 'ĐIỂM CHUẨN', r2X - 380, compressY2, {
      weight: 800,
      size: 64,
      color: PALETTE.emerald,
      align: 'left',
      alpha: alpha3,
      vx: vx2
    });
    drawTextWithTabular(ctx, '30.00', r2X + 380, compressY2, {
      weight: 800,
      size: 64,
      color: PALETTE.white,
      align: 'right',
      alpha: alpha3 * enter3,
      vx: vx2
    });
  }

  // Beat 4 (1.5s - 2.0s): Collapse into central "NEXORA PROLOGUE" monolith frame
  // Stays crisp at t=2.0s and hands its exact 1080x230 perimeter directly to Bar 2 hexagon morph!
  if (t >= 1.48 && t <= 2.16) {
    const lock = dampedSpring(seg(t, 1.5, 1.9));
    const textFadeOut = 1 - easeInOutCubic(seg(t, 2.01, 2.16));
    const frameW = lerp(840, 1080, lock);
    const frameH = lerp(340, 230, lock);
    const fx = 960 - frameW / 2;
    const fy = 540 - frameH / 2;

    if (t <= 2.01) {
      drawCrispRect(ctx, fx, fy, frameW, frameH, {
        fill: PALETTE.bg,
        stroke: PALETTE.cyan,
        lineWidth: 2,
        radius: 0,
        alpha: 1
      });
    }

    // 6 perimeter caliper ticks prefiguring the 6 RIASEC vertices
    const tickAlpha = easeOutExpo(seg(t, 1.65, 1.95)) * textFadeOut;
    if (tickAlpha > 0.01) {
      const anchorPts = [
        { x: 960, y: fy },
        { x: fx + frameW, y: fy },
        { x: fx + frameW, y: fy + frameH },
        { x: 960, y: fy + frameH },
        { x: fx, y: fy + frameH },
        { x: fx, y: fy }
      ];
      for (const p of anchorPts) {
        drawCrispRect(ctx, p.x - 4, p.y - 4, 8, 8, {
          fill: PALETTE.emerald,
          radius: 0,
          alpha: tickAlpha
        });
      }
    }

    drawTextWithTabular(ctx, 'NEXORA PROLOGUE', 960, 520, {
      weight: 900,
      size: Math.round(lerp(72, 92, lock)),
      color: PALETTE.white,
      align: 'center',
      alpha: lock * textFadeOut
    });
    drawTextWithTabular(ctx, 'TUYỂN SINH ĐẠI HỌC 2026 · 120 BPM', 960, 594, {
      weight: 600,
      size: 20,
      color: PALETTE.cyan,
      align: 'center',
      alpha: easeOutExpo(seg(t, 1.68, 1.95)) * textFadeOut
    });
  }
}

/**
 * Bar 2 (2.0s – 4.0s): Shape Morphing
 * - Frame perimeter vertices morph into 6-axis Holland RIASEC hexagon compass (2.0s–3.0s)
 * - 6 sectors unfold flat into 3 route cards (3.0s–3.5s) -> 3 column cards ready for 3D extrusion (3.5s–4.0s)
 */
function renderBar2ShapeMorph(ctx: CanvasRenderingContext2D, t: number): void {
  if (t < 2.0 || t > 4.02) return;

  const morphToHex = dampedSpring(seg(t, 2.0, 2.48));
  const dataLock = dampedSpring(seg(t, 2.5, 2.95));
  const unfoldToRows = easeInOutCubic(seg(t, 3.0, 3.48));
  const alignCols = dampedSpring(seg(t, 3.5, 3.96));

  // Starting rectangle perimeter from Beat 4 (exact 1080 x 230 rect with top/bottom mid-edge vertices!)
  const rectPts = [
    { x: 960, y: 425 },
    { x: 1500, y: 425 },
    { x: 1500, y: 655 },
    { x: 960, y: 655 },
    { x: 420, y: 655 },
    { x: 420, y: 425 }
  ];

  // Target regular hexagon (R = 300) centered at (960, 540), starting top vertex
  const hexRadius = 300;
  const riasecLabels = [
    { code: 'I', name: 'Nghiên cứu', score: 0.92, col: PALETTE.cyan },
    { code: 'R', name: 'Thực tế', score: 0.86, col: PALETTE.emerald },
    { code: 'C', name: 'Nghiệp vụ', score: 0.78, col: PALETTE.white },
    { code: 'E', name: 'Quản lý', score: 0.62, col: PALETTE.mutedText },
    { code: 'S', name: 'Xã hội', score: 0.54, col: PALETTE.mutedText },
    { code: 'A', name: 'Nghệ thuật', score: 0.48, col: PALETTE.mutedText }
  ];

  const hexPts = riasecLabels.map((_, idx) => {
    const ang = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
    return {
      x: 960 + Math.cos(ang) * hexRadius,
      y: 540 + Math.sin(ang) * hexRadius
    };
  });

  // Phase A (2.0 -> 3.05): Hexagon compass & RIASEC radar polygon
  if (t < 3.48) {
    const hexFadeOut = 1 - unfoldToRows;
    const outerPts = rectPts.map((rp, i) => ({
      x: lerp(rp.x, hexPts[i].x, morphToHex),
      y: lerp(rp.y, hexPts[i].y, morphToHex)
    }));

    // Concentric compass rings (fade in with morphToHex, fade out cleanly when unfolding)
    for (const ringFrac of [0.33, 0.66, 1.0]) {
      const scaledRing = outerPts.map((p) => ({
        x: lerp(960, p.x, ringFrac),
        y: lerp(540, p.y, ringFrac)
      }));
      drawPolygon(ctx, scaledRing, {
        stroke: ringFrac === 1.0 ? PALETTE.cyan : PALETTE.slateBorder,
        lineWidth: ringFrac === 1.0 ? 2 : 1,
        alpha: (ringFrac === 1.0 ? 1 : morphToHex * 0.7) * hexFadeOut
      });
    }

    // 6 radial axes from center (960, 540) to outer hexagon vertices
    ctx.save();
    ctx.globalAlpha = morphToHex * hexFadeOut * 0.75;
    ctx.strokeStyle = PALETTE.slateBorder;
    ctx.lineWidth = 1.5;
    for (const vp of outerPts) {
      ctx.beginPath();
      ctx.moveTo(960, 540);
      ctx.lineTo(vp.x, vp.y);
      ctx.stroke();
    }
    ctx.restore();

    // Inner RIASEC Radar Polygon morphing from uniform small core -> I-R-C dominant polygon
    const radarPts = riasecLabels.map((item, idx) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
      const rFactor = lerp(0.18, item.score, dataLock);
      return {
        x: 960 + Math.cos(ang) * hexRadius * rFactor,
        y: 540 + Math.sin(ang) * hexRadius * rFactor
      };
    });

    drawPolygon(ctx, radarPts, {
      fill: 'rgba(6, 182, 212, 0.22)',
      stroke: PALETTE.cyan,
      lineWidth: 3,
      alpha: morphToHex * hexFadeOut
    });

    // Vertex nodes + Vietnamese RIASEC labels
    const labelAlpha = easeOutExpo(seg(t, 2.32, 2.7)) * hexFadeOut;
    riasecLabels.forEach((item, idx) => {
      const ang = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
      const lx = 960 + Math.cos(ang) * (hexRadius + 56);
      const ly = 540 + Math.sin(ang) * (hexRadius + 46);
      const rp = radarPts[idx];

      drawCrispRect(ctx, rp.x - 5, rp.y - 5, 10, 10, {
        fill: idx < 2 ? PALETTE.emerald : PALETTE.cyan,
        radius: 0,
        alpha: morphToHex * hexFadeOut
      });

      const pct = Math.round(lerp(30, item.score * 100, dataLock));
      drawTextWithTabular(ctx, `${item.code} · ${item.name}`, lx, ly - 10, {
        weight: 700,
        size: 22,
        color: idx < 2 ? PALETTE.white : PALETTE.mutedText,
        align: Math.abs(Math.cos(ang)) < 0.2 ? 'center' : Math.cos(ang) > 0 ? 'left' : 'right',
        alpha: labelAlpha
      });
      drawTextWithTabular(ctx, `${pct}đ`, lx, ly + 16, {
        weight: 800,
        size: 20,
        color: idx === 0 ? PALETTE.cyan : idx === 1 ? PALETTE.emerald : PALETTE.mutedText,
        align: Math.abs(Math.cos(ang)) < 0.2 ? 'center' : Math.cos(ang) > 0 ? 'left' : 'right',
        alpha: labelAlpha
      });
    });

    // Center badge: IRC Profile Lockup cleanly above top vertex label
    drawTextWithTabular(ctx, 'MÃ HOLLAND · IRC', 960, 102, {
      weight: 800,
      size: 26,
      color: PALETTE.cyan,
      align: 'center',
      alpha: easeOutExpo(seg(t, 2.38, 2.82)) * hexFadeOut
    });
  }

  // Phase B (3.0 -> 4.0): 6 sectors unfold into 3 route bands -> align into 3 subject-group columns
  if (t >= 3.0) {
    const cardsData = [
      {
        code7: '7480201',
        major: 'Công nghệ thông tin',
        combo: 'A00',
        subjects: 'Toán · Lý · Hóa',
        cutoff: '28.45',
        match: '94%',
        accent: PALETTE.cyan
      },
      {
        code7: '7480107',
        major: 'Trí tuệ nhân tạo',
        combo: 'A01',
        subjects: 'Toán · Lý · Anh',
        cutoff: '27.80',
        match: '91%',
        accent: PALETTE.emerald
      },
      {
        code7: '7520216',
        major: 'Kỹ thuật Tự động hóa',
        combo: 'D01',
        subjects: 'Toán · Văn · Anh',
        cutoff: '26.50',
        match: '88%',
        accent: PALETTE.cyan
      }
    ];

    const colHeaderAlpha = easeOutExpo(seg(t, 3.1, 3.55)) * (1 - alignCols * 0.1);
    drawTextWithTabular(ctx, 'TỪ HOLLAND IRC → ĐỐI CHIẾU NGÀNH & TỔ HỢP MÔN', 960, 175, {
      weight: 800,
      size: 24,
      color: PALETTE.mutedText,
      align: 'center',
      alpha: colHeaderAlpha
    });

    cardsData.forEach((card, i) => {
      // Unfold start: 3 stacked center bands -> morph smoothly into 3 columns matching Bar 3 2D starting rects!
      const rowX = 340;
      const rowY = 270 + i * 190;
      const rowW = 1240;
      const rowH = 148;

      const colW = 360;
      const colH = 440;
      const colX = 340 + i * 440;
      const colY = 320;

      const cx = lerp(rowX, colX, alignCols);
      const cy = lerp(rowY, colY, alignCols);
      const cw = lerp(rowW, colW, alignCols);
      const ch = lerp(rowH, colH, alignCols);

      const cardAlpha = unfoldToRows;
      drawCrispRect(ctx, cx, cy, cw, ch, {
        fill: PALETTE.slate,
        stroke: card.accent,
        lineWidth: 2,
        radius: 12,
        alpha: cardAlpha
      });

      // Row content fades cleanly into Column tag view at 3.5..3.85
      const rowContentAlpha = cardAlpha * (1 - easeInOutCubic(seg(t, 3.5, 3.82)));
      if (rowContentAlpha > 0.01) {
        drawTextWithTabular(ctx, card.code7, cx + 32, cy + 52, {
          weight: 800,
          size: 24,
          color: card.accent,
          alpha: rowContentAlpha
        });
        drawTextWithTabular(ctx, card.major, cx + 32, cy + 98, {
          weight: 800,
          size: 36,
          color: PALETTE.white,
          alpha: rowContentAlpha
        });
        drawTextWithTabular(ctx, `Khớp ${card.match}`, cx + cw - 32, cy + 74, {
          weight: 800,
          size: 32,
          color: PALETTE.emerald,
          align: 'right',
          alpha: rowContentAlpha
        });
      }

      // Column content rises during 3.55..4.0 matching Bar 3 3D prism top faces
      const colContentAlpha = easeOutExpo(seg(t, 3.55, 3.92));
      if (colContentAlpha > 0.01) {
        drawTextWithTabular(ctx, card.combo, cx + cw / 2, cy + 120, {
          weight: 900,
          size: 84,
          color: PALETTE.white,
          align: 'center',
          alpha: colContentAlpha
        });
        drawTextWithTabular(ctx, card.subjects, cx + cw / 2, cy + 206, {
          weight: 600,
          size: 24,
          color: card.accent,
          align: 'center',
          alpha: colContentAlpha
        });
        drawTextWithTabular(ctx, `Điểm chuẩn ${card.cutoff}`, cx + cw / 2, cy + 310, {
          weight: 700,
          size: 26,
          color: PALETTE.white,
          align: 'center',
          alpha: colContentAlpha
        });
        drawTextWithTabular(ctx, `Mã ${card.code7}`, cx + cw / 2, cy + 360, {
          weight: 600,
          size: 20,
          color: PALETTE.mutedText,
          align: 'center',
          alpha: colContentAlpha
        });
      }
    });
  }
}

// ============================================================================
// 3D CAMERA HELPER FOR BAR 3 (SINGLE DISCIPLINED AXIS)
// ============================================================================

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function project3D(p: Vec3, pitchDeg: number, yawDeg: number, focal = 1350): { x: number; y: number; z: number } {
  const pitch = (pitchDeg * Math.PI) / 180;
  const yaw = (yawDeg * Math.PI) / 180;

  // Yaw around Y
  const x1 = p.x * Math.cos(yaw) + p.z * Math.sin(yaw);
  const z1 = -p.x * Math.sin(yaw) + p.z * Math.cos(yaw);
  const y1 = p.y;

  // Pitch around X
  const y2 = y1 * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = y1 * Math.sin(pitch) + z1 * Math.cos(pitch);
  const x2 = x1;

  const scale = focal / Math.max(250, focal - z2);
  return {
    x: 960 + x2 * scale,
    y: 540 + y2 * scale,
    z: z2
  };
}

function draw3DBox(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  depthZ: number,
  pitchDeg: number,
  yawDeg: number,
  colors: { topFill: string; sideFill: string; frontFill: string; stroke: string },
  alpha = 1
): { topCenter: { x: number; y: number }; topPts: Array<{ x: number; y: number }> } {
  const hw = w / 2;
  const hh = h / 2;
  // Local corners (zFront = cz + depthZ, zBack = cz)
  const local: Vec3[] = [
    { x: cx - hw, y: cy - hh, z: cz + depthZ }, // 0 top-left front
    { x: cx + hw, y: cy - hh, z: cz + depthZ }, // 1 top-right front
    { x: cx + hw, y: cy + hh, z: cz + depthZ }, // 2 bot-right front
    { x: cx - hw, y: cy + hh, z: cz + depthZ }, // 3 bot-left front
    { x: cx - hw, y: cy - hh, z: cz },          // 4 top-left back
    { x: cx + hw, y: cy - hh, z: cz },          // 5 top-right back
    { x: cx + hw, y: cy + hh, z: cz },          // 6 bot-right back
    { x: cx - hw, y: cy + hh, z: cz }           // 7 bot-left back
  ];

  const proj = local.map((v) => project3D(v, pitchDeg, yawDeg));

  const faces = [
    { id: 'back', idx: [4, 5, 6, 7], fill: colors.sideFill },
    { id: 'left', idx: [4, 0, 3, 7], fill: colors.sideFill },
    { id: 'right', idx: [1, 5, 6, 2], fill: colors.sideFill },
    { id: 'top', idx: [4, 5, 1, 0], fill: colors.sideFill },
    { id: 'bottom', idx: [3, 2, 6, 7], fill: colors.frontFill },
    { id: 'cap', idx: [0, 1, 2, 3], fill: colors.topFill }
  ].map((f) => {
    const pts = f.idx.map((k) => proj[k]);
    const avgZ = pts.reduce((acc, pt) => acc + pt.z, 0) / pts.length;
    return { ...f, pts, avgZ };
  });

  // Sort back-to-front by camera depth Z
  faces.sort((a, b) => a.avgZ - b.avgZ);

  for (const face of faces) {
    if (face.id === 'back' && depthZ < 4) continue;
    drawPolygon(ctx, face.pts, {
      fill: face.fill,
      stroke: colors.stroke,
      lineWidth: face.id === 'cap' ? 2 : 1,
      alpha
    });
  }

  const topPts = [proj[0], proj[1], proj[2], proj[3]];
  const topCenter = {
    x: (proj[0].x + proj[1].x + proj[2].x + proj[3].x) / 4,
    y: (proj[0].y + proj[1].y + proj[2].y + proj[3].y) / 4
  };
  return { topCenter, topPts };
}

/**
 * Bar 3 (4.0s – 6.0s): 2D-to-3D Camera Sweep & Plane Extrusion
 * Seamlessly picks up the exact 3 columns at t=4.0s and flattens back into Bar 4 Data Grid at t=6.0s.
 */
function renderBar3Extrusion3D(ctx: CanvasRenderingContext2D, t: number): void {
  if (t < 4.0 || t > 6.02) return;

  // Single disciplined camera curve: pitches up to 48°, sweeps yaw -24° -> +18°, flattens cleanly at 6.0s
  const camIn = easeOutExpo(seg(t, 4.0, 4.48));
  const camOut = easeInOutCubic(seg(t, 5.5, 6.0));
  const pitchDeg = 48 * camIn * (1 - camOut);

  const yawSweep =
    -24 * easeOutExpo(seg(t, 4.0, 4.5)) +
    42 * easeInOutCubic(seg(t, 4.5, 5.15)) -
    18 * camOut;

  const extrudeAmt = dampedSpring(seg(t, 4.05, 4.52)) * (1 - camOut);
  const tier2In = dampedSpring(seg(t, 4.95, 5.42)) * (1 - camOut);

  const slabs = [
    { cx: -440, combo: 'A00', sub: 'Toán · Lý · Hóa', cutoff: 28.45, zHeight: 165, accent: PALETTE.cyan, major: '7480201 · BKA' },
    { cx: 0, combo: 'A01', sub: 'Toán · Lý · Anh', cutoff: 27.80, zHeight: 135, accent: PALETTE.emerald, major: '7480107 · QSB' },
    { cx: 440, combo: 'D01', sub: 'Toán · Văn · Anh', cutoff: 26.50, zHeight: 105, accent: PALETTE.cyan, major: '7340101 · KHA' }
  ];

  // Floor calibration grid in 3D plane (z = 0)
  const gridAlpha = 0.45 * (1 - camOut);
  if (gridAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = gridAlpha;
    ctx.strokeStyle = PALETTE.slate;
    ctx.lineWidth = 1;
    for (let x = -720; x <= 720; x += 180) {
      const a = project3D({ x, y: -320, z: 0 }, pitchDeg, yawSweep);
      const b = project3D({ x, y: 320, z: 0 }, pitchDeg, yawSweep);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let y = -320; y <= 320; y += 160) {
      const a = project3D({ x: -720, y, z: 0 }, pitchDeg, yawSweep);
      const b = project3D({ x: 720, y, z: 0 }, pitchDeg, yawSweep);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Render Tier-2 elevated major planes behind/above (Beat 11: 5.0s - 5.5s)
  if (tier2In > 0.01) {
    slabs.forEach((s) => {
      const planeZ = 148 * tier2In;
      const box2 = draw3DBox(
        ctx,
        s.cx,
        -225,
        planeZ,
        320,
        88,
        14 * tier2In,
        pitchDeg,
        yawSweep,
        {
          topFill: '#0E172A',
          sideFill: PALETTE.slate,
          frontFill: '#111C31',
          stroke: s.accent
        },
        tier2In * (1 - camOut)
      );
      drawTextWithTabular(ctx, s.major, box2.topCenter.x, box2.topCenter.y, {
        weight: 800,
        size: 24,
        color: s.accent,
        align: 'center',
        alpha: tier2In * (1 - camOut)
      });
    });
  }

  // Render primary extruded subject-group slabs + 3D cutoff pillars
  slabs.forEach((s) => {
    const depth = s.zHeight * extrudeAmt;
    const box = draw3DBox(
      ctx,
      s.cx,
      0,
      0,
      360,
      440,
      depth,
      pitchDeg,
      yawSweep,
      {
        topFill: PALETTE.slate,
        sideFill: '#11192B',
        frontFill: '#162138',
        stroke: s.accent
      },
      1
    );

    // Draw crisp label anchored cleanly onto projected top face center
    const labelScale = clamp(1 - camOut * 0.15, 0.75, 1.0);
    drawTextWithTabular(ctx, s.combo, box.topCenter.x, box.topCenter.y - 70 * labelScale, {
      weight: 900,
      size: Math.round(78 * labelScale),
      color: PALETTE.white,
      align: 'center',
      alpha: 1 - camOut * 0.85
    });
    drawTextWithTabular(ctx, s.sub, box.topCenter.x, box.topCenter.y + 8 * labelScale, {
      weight: 600,
      size: Math.round(22 * labelScale),
      color: s.accent,
      align: 'center',
      alpha: 1 - camOut * 0.85
    });
    drawTextWithTabular(ctx, `${s.cutoff.toFixed(2)}đ / 30`, box.topCenter.x, box.topCenter.y + 72 * labelScale, {
      weight: 800,
      size: Math.round(26 * labelScale),
      color: PALETTE.emerald,
      align: 'center',
      alpha: 1 - camOut * 0.85
    });
  });

  // Top telemetry tag during 3D sweep (clean clearance above Tier-2 planes)
  drawTextWithTabular(ctx, 'CHUYỂN TIẾP KHÔNG GIAN 3D · TỔ HỢP MÔN & NGƯỠNG ĐIỂM CHUẨN', 960, 74, {
    weight: 700,
    size: 20,
    color: PALETTE.cyan,
    align: 'center',
    alpha: camIn * (1 - camOut)
  });
}

/**
 * Bars 4–5 (6.0s – 10.0s): Live Data & UI Moment
 * Authentic Nexora Admissions Console -> folds smoothly into twin conduits at 9.5–10.0s.
 */
function renderBar45DataUI(ctx: CanvasRenderingContext2D, t: number): void {
  if (t < 6.0 || t > 10.02) return;

  const enterUI = dampedSpring(seg(t, 6.0, 6.45));
  const foldConduits = easeInOutCubic(seg(t, 9.5, 9.98));
  const contentAlpha = enterUI * (1 - easeInOutCubic(seg(t, 9.48, 9.88)));

  // 3 panels morph smoothly from Bar 3 columns (x=340, 780, 1220, w=360, h=440) into Console Zones
  const panelTargets = [
    { x: 140, y: 240, w: 480, h: 680, border: PALETTE.cyan },
    { x: 650, y: 240, w: 620, h: 680, border: PALETTE.slateBorder },
    { x: 1300, y: 240, w: 480, h: 680, border: PALETTE.emerald }
  ];

  // Morph into twin conduits at 9.5..10.0
  panelTargets.forEach((p, idx) => {
    const startX = 340 + idx * 440;
    const startY = 320;
    const startW = 360;
    const startH = 440;

    let rx = lerp(startX, p.x, enterUI);
    let ry = lerp(startY, p.y, enterUI);
    let rw = lerp(startW, p.w, enterUI);
    let rh = lerp(startH, p.h, enterUI);

    // At 9.5..10.0, Left+Center fold into Left Cyan Conduit; Right morphs into Right Emerald Conduit
    if (foldConduits > 0) {
      const targetX = idx < 2 ? 160 : 980;
      const targetW = 780;
      const targetY = 220;
      const targetH = 680;
      rx = lerp(rx, targetX, foldConduits);
      ry = lerp(ry, targetY, foldConduits);
      rw = lerp(rw, targetW, foldConduits);
      rh = lerp(rh, targetH, foldConduits);
    }

    drawCrispRect(ctx, rx, ry, rw, rh, {
      fill: '#0C1322',
      stroke: idx === 2 ? PALETTE.emerald : idx === 0 ? PALETTE.cyan : PALETTE.slateBorder,
      lineWidth: foldConduits > 0.3 && idx === 1 ? 0 : 2,
      radius: 14,
      alpha: idx === 1 ? 1 - foldConduits : 1
    });
  });

  if (contentAlpha <= 0.01) return;

  // Top KPI Telemetry Strip (Beat 13: 6.0 - 6.5s)
  const kpiIn = dampedSpring(seg(t, 6.08, 6.5));
  const kpis = [
    { val: '202', lbl: 'TỔ HỢP MÔN CHUẨN', col: PALETTE.cyan, x: 140, w: 480 },
    { val: '300', lbl: 'TRƯỜNG ĐẠI HỌC VIỆT NAM', col: PALETTE.white, x: 650, w: 620 },
    { val: '4.269', lbl: 'DỮ LIỆU ĐIỂM CHUẨN', col: PALETTE.emerald, x: 1300, w: 480 }
  ];
  kpis.forEach((k) => {
    const ky = lerp(165, 118, kpiIn);
    drawCrispRect(ctx, k.x, ky, k.w, 96, {
      fill: PALETTE.slate,
      stroke: PALETTE.slateBorder,
      lineWidth: 1.5,
      radius: 12,
      alpha: contentAlpha * kpiIn
    });
    drawTextWithTabular(ctx, k.val, k.x + 28, ky + 48, {
      weight: 900,
      size: 46,
      color: k.col,
      alpha: contentAlpha * kpiIn
    });
    drawTextWithTabular(ctx, k.lbl, k.x + k.w - 28, ky + 48, {
      weight: 700,
      size: 18,
      color: PALETTE.mutedText,
      align: 'right',
      alpha: contentAlpha * kpiIn
    });
  });

  // Panel 1: 202 Subject-Group Matrix (Beat 14: 6.5 - 7.0s)
  const leftIn = dampedSpring(seg(t, 6.45, 6.95));
  drawTextWithTabular(ctx, 'MA TRẬN 202 TỔ HỢP MÔN', 172, 286, {
    weight: 800,
    size: 20,
    color: PALETTE.cyan,
    alpha: contentAlpha * leftIn
  });
  const combos = [
    { code: 'A00', subs: 'Toán · Vật lý · Hóa học', score: '28.45', active: t >= 7.0 && t < 8.0 },
    { code: 'A01', subs: 'Toán · Vật lý · Tiếng Anh', score: '28.10', active: t >= 8.0 },
    { code: 'D01', subs: 'Toán · Ngữ văn · Tiếng Anh', score: '27.25', active: false },
    { code: 'X06', subs: 'Toán · Vật lý · Tin học', score: '27.90', active: false }
  ];
  combos.forEach((c, idx) => {
    const rowIn = dampedSpring(seg(t, 6.5 + idx * 0.09, 6.9 + idx * 0.09));
    const cy = 330 + idx * 136;
    drawCrispRect(ctx, 168, cy, 424, 114, {
      fill: c.active ? '#13243B' : PALETTE.slate,
      stroke: c.active ? PALETTE.cyan : PALETTE.slateBorder,
      lineWidth: c.active ? 2 : 1,
      radius: 10,
      alpha: contentAlpha * rowIn
    });
    drawTextWithTabular(ctx, c.code, 194, cy + 40, {
      weight: 900,
      size: 32,
      color: c.active ? PALETTE.cyan : PALETTE.white,
      alpha: contentAlpha * rowIn
    });
    drawTextWithTabular(ctx, c.subs, 194, cy + 80, {
      weight: 500,
      size: 19,
      color: PALETTE.mutedText,
      alpha: contentAlpha * rowIn
    });
    drawTextWithTabular(ctx, `${c.score}đ`, 566, cy + 58, {
      weight: 800,
      size: 26,
      color: PALETTE.emerald,
      align: 'right',
      alpha: contentAlpha * rowIn
    });
  });

  // Panel 2: 7-Digit Major Code Matching & NV Roadmap (Beat 15 & Beat 17)
  const midIn = dampedSpring(seg(t, 6.95, 7.45));
  drawTextWithTabular(ctx, 'ĐỐI CHIẾU MÃ NGÀNH CẤP IV (TT09)', 682, 286, {
    weight: 800,
    size: 20,
    color: PALETTE.white,
    alpha: contentAlpha * midIn
  });

  const majors = [
    { code: '7480201', name: 'Công nghệ thông tin', school: 'BKA · Bách Khoa Hà Nội', match: 94, badge: 'Mơ ước' },
    { code: '7480107', name: 'Trí tuệ nhân tạo', school: 'QSB · Bách Khoa TP.HCM', match: 91, badge: 'Vừa sức' },
    { code: '7520216', name: 'Kỹ thuật Tự động hóa', school: 'UIT · CNTT ĐHQG-HCM', match: 88, badge: 'An toàn' }
  ];
  const filterSweep = easeInOutCubic(seg(t, 8.0, 8.5));
  majors.forEach((m, idx) => {
    const rIn = dampedSpring(seg(t, 7.0 + idx * 0.1, 7.45 + idx * 0.1));
    const my = 330 + idx * 144;
    const isLocked = filterSweep > 0.3 && idx === 1;
    drawCrispRect(ctx, 678, my, 564, 124, {
      fill: isLocked ? '#0E2428' : PALETTE.slate,
      stroke: isLocked ? PALETTE.emerald : PALETTE.slateBorder,
      lineWidth: isLocked ? 2.5 : 1,
      radius: 10,
      alpha: contentAlpha * rIn
    });
    drawTextWithTabular(ctx, m.code, 704, my + 34, {
      weight: 700,
      size: 20,
      color: PALETTE.cyan,
      alpha: contentAlpha * rIn
    });
    drawTextWithTabular(ctx, m.name, 704, my + 70, {
      weight: 800,
      size: 26,
      color: PALETTE.white,
      alpha: contentAlpha * rIn
    });
    drawTextWithTabular(ctx, m.school, 704, my + 100, {
      weight: 500,
      size: 17,
      color: PALETTE.mutedText,
      alpha: contentAlpha * rIn
    });
    drawTextWithTabular(ctx, `${m.match}%`, 1214, my + 52, {
      weight: 900,
      size: 32,
      color: isLocked ? PALETTE.emerald : PALETTE.cyan,
      align: 'right',
      alpha: contentAlpha * rIn
    });
    drawTextWithTabular(ctx, m.badge, 1214, my + 90, {
      weight: 700,
      size: 17,
      color: idx === 0 ? PALETTE.mutedText : PALETTE.emerald,
      align: 'right',
      alpha: contentAlpha * rIn
    });
  });

  // Footer Decree 238/2025 tuition bar (Beat 18: 8.5 - 9.0s)
  const tuitionIn = dampedSpring(seg(t, 8.48, 8.95));
  drawCrispRect(ctx, 678, 774, 564, 116, {
    fill: '#0A1E20',
    stroke: PALETTE.emerald,
    lineWidth: 2,
    radius: 10,
    alpha: contentAlpha * tuitionIn
  });
  drawTextWithTabular(ctx, 'KHUNG HỌC PHÍ NĐ 238/2025/NĐ-CP', 704, 812, {
    weight: 700,
    size: 18,
    color: PALETTE.emerald,
    alpha: contentAlpha * tuitionIn
  });
  drawTextWithTabular(ctx, 'QSB: ~32 tr/năm · Cân đối 100% ngân sách', 704, 854, {
    weight: 700,
    size: 24,
    color: PALETTE.white,
    alpha: contentAlpha * tuitionIn
  });

  // Panel 3: Animated Cutoff Score Bands (Beat 16: 7.5 - 8.5s)
  const rightIn = dampedSpring(seg(t, 7.45, 7.95));
  drawTextWithTabular(ctx, 'BIÊN ĐỘ ĐIỂM CHUẨN (THANG 30)', 1332, 286, {
    weight: 800,
    size: 20,
    color: PALETTE.emerald,
    alpha: contentAlpha * rightIn
  });

  const bars = [
    { label: 'BKA · Mơ ước', score: 28.45, col: PALETTE.cyan },
    { label: 'QSB · Vừa sức', score: 27.60, col: PALETTE.emerald },
    { label: 'UIT · An toàn', score: 26.40, col: PALETTE.emerald },
    { label: 'HCMUTE · Dự phòng', score: 25.10, col: PALETTE.white }
  ];
  const barSweep = easeOutExpo(seg(t, 7.55, 8.35));
  bars.forEach((b, idx) => {
    const by = 344 + idx * 124;
    const fillW = ((b.score - 20) / 10) * 410 * barSweep;
    drawTextWithTabular(ctx, b.label, 1332, by, {
      weight: 700,
      size: 21,
      color: PALETTE.white,
      alpha: contentAlpha * rightIn
    });
    drawTextWithTabular(ctx, `${(20 + (b.score - 20) * barSweep).toFixed(2)}đ`, 1748, by, {
      weight: 800,
      size: 24,
      color: b.col,
      align: 'right',
      alpha: contentAlpha * rightIn
    });
    drawCrispRect(ctx, 1332, by + 24, 416, 26, {
      fill: PALETTE.slate,
      radius: 6,
      alpha: contentAlpha * rightIn
    });
    drawCrispRect(ctx, 1332, by + 24, Math.max(8, fillW), 26, {
      fill: b.col,
      radius: 6,
      alpha: contentAlpha * rightIn
    });
  });

  // Live Candidate Score Marker line (27.85đ)
  const scoreLineX = 1332 + ((27.85 - 20) / 10) * 410;
  const markerIn = dampedSpring(seg(t, 7.9, 8.4));
  if (markerIn > 0.01) {
    ctx.save();
    ctx.globalAlpha = contentAlpha * markerIn;
    ctx.strokeStyle = PALETTE.white;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(scoreLineX, 326);
    ctx.lineTo(scoreLineX, 820);
    ctx.stroke();
    ctx.restore();
    const pillW = 216;
    const pillX = clamp(scoreLineX - pillW / 2, 1332, 1748 - pillW);
    drawCrispRect(ctx, pillX, 836, pillW, 44, {
      fill: PALETTE.cyan,
      radius: 8,
      alpha: contentAlpha * markerIn
    });
    drawTextWithTabular(ctx, 'ĐIỂM CỦA BẠN: 27.85', pillX + pillW / 2, 858, {
      weight: 800,
      size: 16,
      color: PALETTE.bg,
      align: 'center',
      alpha: contentAlpha * markerIn
    });
  }
}

/**
 * Bars 6–7 (10.0s – 14.0s) & Final Half Bar (14.0s – 15.0s):
 * - Two Signature Decision Pathways unfold directly from the twin conduits
 * - Beat-by-beat kinetic contrast -> End Title "NEXORA" lockup
 * - Loop mode folds smoothly back into the single 2px x 84px cyan cursor pulse at (960, 540).
 */
function renderBar67AndEndTitle(
  ctx: CanvasRenderingContext2D,
  t: number,
  mode: ShowreelRenderMode
): void {
  if (t < 10.0) return;

  const leftUnfold = dampedSpring(seg(t, 10.0, 10.48));
  const rightUnfold = dampedSpring(seg(t, 10.95, 11.45));
  const decisionHeaderIn = easeOutExpo(seg(t, 12.0, 12.45));
  const endLock = dampedSpring(seg(t, 14.0, 14.52));

  // Loop closure transform: cards fold cleanly 14.0 -> 14.34, then NEXORA locks center 14.28 -> 14.62 -> cursor at 15.0
  const loopFold = mode === 'loop' ? easeInOutCubic(seg(t, 14.58, 14.98)) : 0;
  const cardLoopFold = mode === 'loop' ? easeInOutCubic(seg(t, 14.0, 14.38)) : 0;
  const cardAlpha = 1 - easeInOutCubic(seg(t, 14.08, 14.36)) * (mode === 'loop' ? 1 : 0);

  // Interactive transition moves cards slightly down to make generous space for bold "NEXORA" lockup at y = 195
  const interactiveLift = mode === 'interactive' ? endLock : 0;

  // Top Header lockup during Bars 6-7 -> transforms into End Title "NEXORA"
  if (t < 14.05 || mode === 'interactive') {
    const headerTitle = t < 13.0 ? 'CHỌN LỘ TRÌNH CỦA BẠN · TUYỂN SINH 2026' : 'NEXORA · CỐ VẤN HƯỚNG NGHIỆP & TUYỂN SINH ĐẠI HỌC';
    const headerAlpha = decisionHeaderIn * (1 - interactiveLift) * (1 - loopFold);
    if (headerAlpha > 0.01) {
      drawTextWithTabular(ctx, headerTitle, 960, 124, {
        weight: 800,
        size: 26,
        color: PALETTE.white,
        align: 'center',
        alpha: headerAlpha
      });
    }
  }

  // Twin Cards Geometry
  const baseCardY = lerp(220, 345, interactiveLift);
  const baseCardH = lerp(680, 560, interactiveLift);

  // Card 01 (Left — Cyan: Holland RIASEC)
  const leftW = lerp(780, 780, leftUnfold) * (1 - cardLoopFold * 0.99);
  const leftX = lerp(160, 960, cardLoopFold);
  const leftY = lerp(baseCardY, 540 - 42, cardLoopFold);
  const leftH = lerp(baseCardH, 84, cardLoopFold);

  // Card 02 (Right — Emerald: Combo & Cutoff Lookup)
  const rightX = lerp(980, 960, cardLoopFold);
  const rightW = 780 * (1 - cardLoopFold * 0.99);
  const rightY = lerp(baseCardY, 540 - 42, cardLoopFold);
  const rightH = lerp(baseCardH, 84, cardLoopFold);

  if (cardAlpha > 0.01) {
    // Card 01 Shell
    const pulseLeft = 1 - Math.abs(((t - 12.5) % 1.0) - 0.5) * 0.4;
    drawCrispRect(ctx, leftX, leftY, leftW, leftH, {
      fill: '#0A1525',
      stroke: PALETTE.cyan,
      lineWidth: t >= 12.5 && t < 13.5 ? 2 + pulseLeft : 2,
      radius: 16,
      alpha: cardAlpha
    });

    // Card 01 Internal Content
    const c1Alpha = clamp(0.18 + leftUnfold * 0.82, 0, 1) * (1 - cardLoopFold * 2);
    if (c1Alpha > 0.02) {
      drawTextWithTabular(ctx, 'LỘ TRÌNH 01 · KHÁM PHÁ THẾ MẠNH', leftX + 44, leftY + 54, {
        weight: 700,
        size: 20,
        color: PALETTE.cyan,
        alpha: c1Alpha
      });
      drawTextWithTabular(ctx, 'Chưa xác định ngành', leftX + 44, leftY + 114, {
        weight: 900,
        size: 48,
        color: PALETTE.white,
        alpha: c1Alpha
      });
      drawTextWithTabular(ctx, 'Trắc nghiệm Holland RIASEC · 60 câu chuẩn O*NET', leftX + 44, leftY + 168, {
        weight: 600,
        size: 24,
        color: PALETTE.mutedText,
        alpha: c1Alpha
      });

      // Mini 6-axis compass inside Card 01 (Beat 22: 10.5 - 11.0s)
      const miniHexIn = dampedSpring(seg(t, 10.45, 10.95));
      const mcx = leftX + 190;
      const mcy = leftY + 322 - interactiveLift * 36;
      const mr = 94 * miniHexIn;
      if (mr > 6) {
        const ringPts = Array.from({ length: 6 }, (_, k) => {
          const ang = -Math.PI / 2 + (k * Math.PI * 2) / 6;
          return { x: mcx + Math.cos(ang) * mr, y: mcy + Math.sin(ang) * mr };
        });
        drawPolygon(ctx, ringPts, { stroke: PALETTE.slateBorder, lineWidth: 1.5, alpha: c1Alpha });
        const vals = [0.92, 0.86, 0.78, 0.62, 0.54, 0.48];
        const polyPts = vals.map((v, k) => {
          const ang = -Math.PI / 2 + (k * Math.PI * 2) / 6;
          return { x: mcx + Math.cos(ang) * mr * v, y: mcy + Math.sin(ang) * mr * v };
        });
        drawPolygon(ctx, polyPts, {
          fill: 'rgba(6, 182, 212, 0.28)',
          stroke: PALETTE.cyan,
          lineWidth: 2,
          alpha: c1Alpha
        });
      }

      // 4-step strip inside Card 01
      const stepsTxt = [
        '1. 60 câu Holland RIASEC',
        '2. Nhóm tính cách & Sở trường',
        '3. Điểm học bạ / Thi THPT',
        '4. Gợi ý 9 ngành & 300 Trường'
      ];
      stepsTxt.forEach((st, idx) => {
        const stIn = dampedSpring(seg(t, 10.55 + idx * 0.08, 10.98 + idx * 0.08));
        const sy = leftY + 244 - interactiveLift * 36 + idx * 48;
        drawTextWithTabular(ctx, st, leftX + 332, sy, {
          weight: 600,
          size: 21,
          color: idx === 0 ? PALETTE.cyan : PALETTE.white,
          alpha: c1Alpha * stIn
        });
      });

      // Card 01 Action Bar
      const cta1In = dampedSpring(seg(t, 12.45, 12.92));
      const cta1Y = leftY + leftH - 102;
      drawCrispRect(ctx, leftX + 44, cta1Y, leftW - 88, 64, {
        fill: PALETTE.cyan,
        radius: 12,
        alpha: c1Alpha * Math.max(0.75, cta1In)
      });
      drawTextWithTabular(ctx, 'Bắt đầu trắc nghiệm Holland RIASEC →', leftX + leftW / 2, cta1Y + 32, {
        weight: 800,
        size: 22,
        color: PALETTE.bg,
        align: 'center',
        alpha: c1Alpha * Math.max(0.85, cta1In)
      });
    }

    // Card 02 Shell
    drawCrispRect(ctx, rightX, rightY, rightW, rightH, {
      fill: '#0A1A17',
      stroke: PALETTE.emerald,
      lineWidth: t >= 12.75 && t < 13.75 ? 2.5 : 2,
      radius: 16,
      alpha: cardAlpha
    });

    // Card 02 Internal Content
    const c2Alpha = clamp(0.15 + rightUnfold * 0.85, 0, 1) * (1 - cardLoopFold * 2);
    if (c2Alpha > 0.02) {
      drawTextWithTabular(ctx, 'LỘ TRÌNH 02 · TRA CỨU TRỰC TIẾP', rightX + 44, rightY + 54, {
        weight: 700,
        size: 20,
        color: PALETTE.emerald,
        alpha: c2Alpha
      });
      drawTextWithTabular(ctx, 'Đã có định hướng ngành', rightX + 44, rightY + 114, {
        weight: 900,
        size: 48,
        color: PALETTE.white,
        alpha: c2Alpha
      });
      drawTextWithTabular(ctx, 'Tra cứu tổ hợp môn & điểm chuẩn 300 Trường', rightX + 44, rightY + 168, {
        weight: 600,
        size: 24,
        color: PALETTE.mutedText,
        alpha: c2Alpha
      });

      // Live Combo pills & score delta inside Card 02 (Beat 24: 11.5 - 12.0s)
      const chipsIn = dampedSpring(seg(t, 11.45, 11.95));
      const chips = ['A00', 'A01', 'B00', 'D01', 'X06'];
      chips.forEach((ch, idx) => {
        const chx = rightX + 44 + idx * 136;
        const chy = rightY + 236 - interactiveLift * 36;
        drawCrispRect(ctx, chx, chy, 120, 56, {
          fill: idx === 1 ? '#0E2D24' : PALETTE.slate,
          stroke: idx === 1 ? PALETTE.emerald : PALETTE.slateBorder,
          lineWidth: idx === 1 ? 2 : 1,
          radius: 10,
          alpha: c2Alpha * chipsIn
        });
        drawTextWithTabular(ctx, ch, chx + 60, chy + 28, {
          weight: 800,
          size: 24,
          color: idx === 1 ? PALETTE.emerald : PALETTE.white,
          align: 'center',
          alpha: c2Alpha * chipsIn
        });
      });

      // Live Cutoff Delta bar inside Card 02
      const deltaY = rightY + 332 - interactiveLift * 36;
      drawCrispRect(ctx, rightX + 44, deltaY, rightW - 88, 96, {
        fill: PALETTE.slate,
        stroke: PALETTE.slateBorder,
        lineWidth: 1.5,
        radius: 12,
        alpha: c2Alpha * chipsIn
      });
      drawTextWithTabular(ctx, 'QSB · ĐH Bách Khoa TP.HCM', rightX + 68, deltaY + 34, {
        weight: 700,
        size: 22,
        color: PALETTE.white,
        alpha: c2Alpha * chipsIn
      });
      drawTextWithTabular(ctx, '27.85đ → +0.25đ (Vừa sức)', rightX + 68, deltaY + 66, {
        weight: 800,
        size: 22,
        color: PALETTE.emerald,
        alpha: c2Alpha * chipsIn
      });

      // Card 02 Action Bar
      const cta2In = dampedSpring(seg(t, 12.65, 13.15));
      const cta2Y = rightY + rightH - 102;
      drawCrispRect(ctx, rightX + 44, cta2Y, rightW - 88, 64, {
        fill: PALETTE.emerald,
        radius: 12,
        alpha: c2Alpha * Math.max(0.75, cta2In)
      });
      drawTextWithTabular(ctx, 'Mở bảng tra cứu 202 tổ hợp →', rightX + rightW / 2, cta2Y + 32, {
        weight: 800,
        size: 22,
        color: PALETTE.bg,
        align: 'center',
        alpha: c2Alpha * Math.max(0.85, cta2In)
      });
    }
  }

  // Final Half Bar (14.0s – 15.0s): Bold "NEXORA" End Title Lockup
  if (t >= 14.0) {
    const titleY = mode === 'interactive' ? lerp(110, 198, endLock) : lerp(220, 540, endLock);
    const titleSize = mode === 'interactive' ? Math.round(lerp(68, 112, endLock)) : Math.round(lerp(88, 128, endLock));

    if (mode === 'loop') {
      // Clip horizontally back into the exact single 2px x 84px cyan cursor line at (960, 540)!
      const clipW = lerp(740, 2, loopFold);
      ctx.save();
      ctx.beginPath();
      ctx.rect(960 - clipW / 2, 420, clipW, 240);
      ctx.clip();
      drawTextWithTabular(ctx, 'NEXORA', 960, titleY, {
        weight: 900,
        size: titleSize,
        color: PALETTE.white,
        align: 'center',
        alpha: endLock * (1 - loopFold * 0.9)
      });
      ctx.restore();

      // At loopFold -> 1.0, draws exact 2px x 84px cyan pulse matching frame 0.0s!
      const cursorAlpha = easeOutExpo(seg(t, 14.65, 14.98));
      const cursorH = lerp(160, 84, loopFold);
      drawCrispRect(ctx, 959, 540 - cursorH / 2, 2, cursorH, {
        fill: PALETTE.cyan,
        radius: 0,
        alpha: cursorAlpha
      });
    } else {
      // Interactive settle: clean NEXORA headline + Vietnamese subhead above the clickable cards
      drawTextWithTabular(ctx, 'NEXORA', 960, titleY, {
        weight: 900,
        size: titleSize,
        color: PALETTE.white,
        align: 'center',
        alpha: endLock
      });
      drawTextWithTabular(ctx, 'NỀN TẢNG HƯỚNG NGHIỆP & CHIẾN LƯỢC TUYỂN SINH ĐẠI HỌC 2026', 960, titleY + 72, {
        weight: 700,
        size: 20,
        color: PALETTE.cyan,
        align: 'center',
        alpha: easeOutExpo(seg(t, 14.2, 14.75))
      });
    }
  }
}

// ============================================================================
// PUBLIC DETERMINISTIC RENDER ENTRY POINT: seek(t)
// ============================================================================

export function renderNexoraShowreelFrame(
  ctx: CanvasRenderingContext2D,
  tInput: number,
  mode: ShowreelRenderMode = 'interactive'
): void {
  const t = clamp(tInput, 0, SHOWREEL_DURATION_SEC);

  ctx.save();
  // Pure Obsidian background (#070B14)
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Subtle architectural border ticks (faded strictly to 0 at t=0.0 and loop end t=15.0 for exact loop symmetry)
  const frameEdgeAlpha =
    mode === 'loop'
      ? seg(t, 0.02, 0.35) * (1 - seg(t, 14.65, 14.98))
      : seg(t, 0.02, 0.35);

  if (frameEdgeAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = frameEdgeAlpha * 0.45;
    ctx.strokeStyle = PALETTE.slate;
    ctx.lineWidth = 1;
    ctx.strokeRect(48, 48, STAGE_W - 96, STAGE_H - 96);
    ctx.restore();
  }

  // Render continuous transformation chain
  renderBar1KineticHook(ctx, t);
  renderBar2ShapeMorph(ctx, t);
  renderBar3Extrusion3D(ctx, t);
  renderBar45DataUI(ctx, t);
  renderBar67AndEndTitle(ctx, t, mode);

  ctx.restore();
}
