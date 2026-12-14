import { bayerThreshold, CELL, clamp01 } from "./bayer";

/*
 * Hero field (spec v5.1 D): a dotted 3D torus centred at 72% of the width,
 * over a sparse wave field that fades in from 42% of the width (narrower
 * screens and phones adjust both; see layout()), in 4px
 * cells with a 4×4 Bayer threshold. Dots come in two tones: torus points
 * facing the viewer are black, everything else gray. Around the pointer
 * there is a small square patch of dots and a ripple (radius 0.16 of the
 * field), and the bottom edge can dither into solid black above the ticker.
 *
 * The canvas holds one pixel per cell and is scaled up with crisp
 * (pixelated) scaling, so a frame is a few thousand torus points and one
 * pass over about 58k cells at desktop size, whatever the pixel ratio.
 */

export type HeroFieldState = {
  /** Seconds of animation time. */
  time: number;
  /** Torus rotation in radians. */
  rotX: number;
  rotY: number;
  /** Torus scale; grows as the page scrolls. */
  scale: number;
  /** Pointer position in CSS pixels, or null when it's not over the field. */
  pointer: { x: number; y: number } | null;
  /** Ripple strength, 0–1. */
  ripple: number;
  /** Cobalt flash progress, 0–1: dots turn white as it rises. */
  flash: number;
  /** Dither the bottom edge into solid black (above the ticker). */
  edge: boolean;
  /**
   * Below the desktop breakpoint (1200px): a large background torus on the
   * right, behind the content, shading from gray behind the text to black on
   * the right, over a lighter wave field (closer to the reference at these sizes).
   */
  narrow: boolean;
  /** Phones (below 810px), where the text spans the full width: the black starts further right. */
  phone: boolean;
  /** Where the hero text ends on the right, in CSS pixels from the stage's left (0 when unknown). */
  textRight: number;
};

/** Widest horizontal reach of the turning torus, as a multiple of its base radius (with perspective). */
const REACH = 1.4;
/**
 * How far the torus may reach into the headline, as a share of its reach.
 * This is the overlap of the wide desktop layout (about 0.28 at 1440px), so
 * from there up the torus never moves; narrower windows shift it right and
 * then shrink it so the overlap stays the same.
 */
const TEXT_OVERLAP = 0.3;
/** Narrow screens: torus base radius as a share of the field's width, capped by a share of its height. */
const NARROW_SIZE = 0.36;
const NARROW_SIZE_MAX_HEIGHT = 0.44;
/** Narrow screens: share of the torus's reach inside the field from the right edge (the rest is clipped). */
const NARROW_INSET = 0.62;
/** Narrow screens: torus centre as a share of the field's height. */
const NARROW_CENTER_Y = 0.52;

type TorusLayout = { cx: number; cy: number; base: number; step: number };

/** Height of the dithered edge, in CSS pixels. */
export const EDGE_HEIGHT = 44;
/** Half the size of the square dot patch around the pointer (about 60px across). */
const PATCH_HALF = 30;
/** Torus sample points, as in the reference: 76 around the ring, 32 around the tube. */
const U_STEPS = 76;
const V_STEPS = 32;

const TONE_NONE = 0;
const TONE_GRAY = 1;
const TONE_INK = 2;
const TONE_EDGE = 3;

const INK: Rgb = [0x11, 0x11, 0x11];
const GRAY: Rgb = [0x8a, 0x8a, 0x8e];
const WHITE: Rgb = [0xff, 0xff, 0xff];
const PALE: Rgb = [0xdc, 0xe4, 0xff];

type Rgb = [number, number, number];

const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Opaque pixel for a Uint32Array view of ImageData (little-endian RGBA). */
const pack = ([r, g, b]: Rgb) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

// Angle tables for the torus.
const COS_U = Float32Array.from({ length: U_STEPS }, (_, i) => Math.cos((i / U_STEPS) * Math.PI * 2));
const SIN_U = Float32Array.from({ length: U_STEPS }, (_, i) => Math.sin((i / U_STEPS) * Math.PI * 2));
const COS_V = Float32Array.from({ length: V_STEPS }, (_, i) => Math.cos((i / V_STEPS) * Math.PI * 2));
const SIN_V = Float32Array.from({ length: V_STEPS }, (_, i) => Math.sin((i / V_STEPS) * Math.PI * 2));

export class HeroFieldRenderer {
  readonly cols: number;
  readonly rows: number;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly tones: Uint8Array;
  private readonly image: ImageData;
  private readonly pixels: Uint32Array;
  private readonly thresholds: Float32Array;
  private readonly columnDensity: Float64Array;
  private readonly columnSin: Float64Array;
  private readonly columnCos: Float64Array;

  constructor(canvas: HTMLCanvasElement, width: number, height: number) {
    this.cols = Math.max(1, Math.ceil(width / CELL));
    this.rows = Math.max(1, Math.ceil(height / CELL));
    canvas.width = this.cols;
    canvas.height = this.rows;
    // Whole cells in CSS pixels, so pixelated scaling lands on whole device pixels.
    canvas.style.width = `${this.cols * CELL}px`;
    canvas.style.height = `${this.rows * CELL}px`;
    this.ctx = canvas.getContext("2d");
    this.tones = new Uint8Array(this.cols * this.rows);
    this.image = new ImageData(this.cols, this.rows);
    this.pixels = new Uint32Array(this.image.data.buffer);
    this.thresholds = new Float32Array(this.cols * this.rows);
    this.columnDensity = new Float64Array(this.cols);
    this.columnSin = new Float64Array(this.cols);
    this.columnCos = new Float64Array(this.cols);
    for (let r = 0; r < this.rows; r++)
      for (let c = 0; c < this.cols; c++) this.thresholds[r * this.cols + c] = bayerThreshold(c, r);
  }

  render(s: HeroFieldState) {
    if (!this.ctx) return;
    const { cols, rows, tones, thresholds } = this;
    const width = cols * CELL;
    const height = rows * CELL;
    const t = s.time;
    tones.fill(TONE_NONE);

    // Wave field and edge, cell by cell. It fades in from the left: on desktop
    // from 42% of the width (later where the headline is wider than the field
    // allows); on narrow screens later and lighter, keeping the text clear.
    const fadeStart = s.narrow
      ? (s.phone ? 0.55 : 0.5) * width
      : Math.max(0.42 * width, s.textRight - 0.12 * width);
    const fadeEnd = s.narrow ? width : fadeStart + 0.24 * width;
    const density = s.narrow ? 0.6 : 1;
    const rippleRadius = 0.16 * Math.max(width, height);
    const px = s.pointer?.x ?? -1e6;
    const py = s.pointer?.y ?? -1e6;
    const edgeTop = height - EDGE_HEIGHT;

    // Separate column and row terms instead of repeating smoothstep and
    // trigonometry for every cell. sin(a + b) preserves the same wave field.
    const { columnDensity, columnSin, columnCos } = this;
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * CELL;
      columnDensity[c] = smooth(fadeStart, fadeEnd, x) * density;
      const phase = x * 0.01 + t * 0.55;
      columnSin[c] = Math.sin(phase);
      columnCos[c] = Math.cos(phase);
    }

    for (let r = 0; r < rows; r++) {
      const y = (r + 0.5) * CELL;
      const rowWave = 1.6 * Math.sin(y * 0.008 - t * 0.35);
      const rowSin = Math.sin(rowWave);
      const rowCos = Math.cos(rowWave);
      const edgeRamp = s.edge && y > edgeTop ? Math.pow((y - edgeTop) / EDGE_HEIGHT, 1.3) : 0;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const x = (c + 0.5) * CELL;
        const threshold = thresholds[i];

        if (edgeRamp > threshold) {
          tones[i] = TONE_EDGE;
          continue;
        }

        let d = 0;
        const fade = columnDensity[c];
        if (fade > 0) {
          const wave = 0.5 + 0.5 * (columnSin[c] * rowCos + columnCos[c] * rowSin);
          d = fade * (0.025 + 0.1 * wave * wave);
        }

        const dx = x - px;
        const dy = y - py;
        if (s.ripple > 0.01 && Math.abs(dx) < rippleRadius && Math.abs(dy) < rippleRadius) {
          const dist = Math.hypot(dx, dy);
          if (dist < rippleRadius) {
            const falloff = 1 - dist / rippleRadius;
            d += s.ripple * 0.12 * falloff * falloff * (0.5 + 0.5 * Math.sin(dist * 0.09 - t * 7));
          }
        }
        if (s.pointer && Math.abs(dx) < PATCH_HALF && Math.abs(dy) < PATCH_HALF) d = Math.max(d, 0.16 * s.ripple);

        if (d > threshold) tones[i] = TONE_GRAY;
      }
    }

    this.drawTorus(s, width, height, px, py, rippleRadius);
    this.paint(s.flash);
  }

  /**
   * Where the torus sits and how big it is. Wide desktop: centred at 72% of
   * the width, base radius 25% of the width or 38% of the height. Narrower
   * screens keep that unless it would reach further into the headline than
   * the wide layout does; then it moves right, and if it would leave the
   * field, it shrinks to fit between the text and the right edge. Below the
   * desktop breakpoint: a large background torus on the right, a little
   * below the middle, running past the right edge (and with the scroll
   * growth, the bottom), where the field clips it. It never adds height.
   */
  private layout(s: HeroFieldState, width: number, height: number): TorusLayout {
    if (s.narrow) {
      const base = Math.min(width * NARROW_SIZE, height * NARROW_SIZE_MAX_HEIGHT);
      return {
        cx: width - NARROW_INSET * base * REACH,
        cy: NARROW_CENTER_Y * height,
        base,
        step: base < 170 ? 2 : 1,
      };
    }
    let base = Math.min(width * 0.25, height * 0.38);
    let cx = 0.72 * width;
    let reach = base * REACH;
    const limit = s.textRight - TEXT_OVERLAP * reach;
    if (s.textRight > 0 && cx - reach < limit) {
      cx = limit + reach;
      if (cx + reach > width) {
        // No room to move further: shrink to fit between the text and the right edge.
        reach = (width - s.textRight) / (2 - TEXT_OVERLAP);
        base = reach / REACH;
        cx = width - reach;
      }
    }
    // A smaller torus samples every other point around the ring, so it stays dotted rather than solid.
    return { cx, cy: 0.5 * height, base, step: base < 170 ? 2 : 1 };
  }

  private drawTorus(s: HeroFieldState, width: number, height: number, px: number, py: number, rippleRadius: number) {
    const { cols, rows, tones, thresholds } = this;
    const { cx, cy, base, step } = this.layout(s, width, height);
    // Narrow screens: a light-to-dark gradient from left to right, dithered.
    // Front points turn from gray to black across [inkFrom, inkTo]; gray points
    // thin out toward the left, where the text is, keeping about a third there.
    const inkFrom = (s.phone ? 0.8 : 0.55) * width;
    const inkTo = (s.phone ? 1.05 : 0.85) * width;
    const grayFrom = (s.phone ? 0.3 : 0.25) * width;
    const major = base * s.scale;
    const minor = base * 0.3 * s.scale;
    const focal = base * 4;
    const cosX = Math.cos(s.rotX);
    const sinX = Math.sin(s.rotX);
    const cosY = Math.cos(s.rotY);
    const sinY = Math.sin(s.rotY);
    // Smaller tori sample every other point around the ring so they stay dotted rather than solid.
    const tubeStep = 1;
    for (let i = 0; i < U_STEPS; i += step) {
      for (let j = 0; j < V_STEPS; j += tubeStep) {
        const ring = major + minor * COS_V[j];
        // Point and surface normal on the torus.
        let x = ring * COS_U[i];
        let y = ring * SIN_U[i];
        let z = minor * SIN_V[j];
        const nx = COS_V[j] * COS_U[i];
        let ny = COS_V[j] * SIN_U[i];
        let nz = SIN_V[j];
        // Rotate about X, then about Y.
        let t1 = y * cosX - z * sinX;
        z = y * sinX + z * cosX;
        y = t1;
        t1 = ny * cosX - nz * sinX;
        nz = ny * sinX + nz * cosX;
        ny = t1;
        t1 = x * cosY + z * sinY;
        z = -x * sinY + z * cosY;
        x = t1;
        nz = -nx * sinY + nz * cosY;

        const perspective = focal / (focal + z);
        let sx = cx + x * perspective;
        let sy = cy + y * perspective;

        // The ripple pushes nearby points outward and back.
        const dx = sx - px;
        const dy = sy - py;
        if (s.ripple > 0.01 && Math.abs(dx) < rippleRadius && Math.abs(dy) < rippleRadius) {
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < rippleRadius) {
            const push = s.ripple * 6 * (1 - dist / rippleRadius) * Math.sin(dist * 0.09 - s.time * 7);
            sx += (dx / dist) * push;
            sy += (dy / dist) * push;
          }
        }

        const c = Math.floor(sx / CELL);
        const r = Math.floor(sy / CELL);
        if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
        const k = r * cols + c;
        if (tones[k] === TONE_EDGE) continue;
        // Facing the viewer (normal pointing toward negative z) is black; the far side gray.
        // Narrow screens keep it light behind the text, shading to black on the right.
        if (s.narrow && 0.35 + 0.65 * smooth(grayFrom, inkTo, sx) < thresholds[k]) continue;
        const front = nz < -0.15 && (!s.narrow || smooth(inkFrom, inkTo, sx) > thresholds[k]);
        const tone = front ? TONE_INK : TONE_GRAY;
        if (tone > tones[k]) tones[k] = tone;
      }
    }
  }

  private paint(flash: number) {
    const palette = [
      0, // transparent: the hero background shows through
      pack(mixRgb(GRAY, PALE, flash)),
      pack(mixRgb(INK, WHITE, flash)),
      pack(INK),
    ];
    const { tones, pixels } = this;
    for (let i = 0; i < tones.length; i++) pixels[i] = palette[tones[i]];
    this.ctx?.putImageData(this.image, 0, 0);
  }
}
