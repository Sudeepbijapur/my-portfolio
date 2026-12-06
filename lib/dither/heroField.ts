import { bayerThreshold, CELL, clamp01 } from "./bayer";

/*
 * Hero field (spec v5.1 D): a dotted 3D torus centred at 72% of the width,
 * over a sparse wave field that fades in from 42% of the width, in 4px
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
  /** Phone layout: a smaller, all-gray torus in the bottom-right corner, clear of the text. */
  compact: boolean;
  /**
   * Tablet layout (810–1199px): the headline spans more of the width, so the
   * torus is narrower and further right and the wave field starts later,
   * keeping the text readable. Desktop is unchanged.
   */
  tablet: boolean;
};

/** Height of the dithered edge, in CSS pixels. */
export const EDGE_HEIGHT = 28;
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

    // Wave field and edge, cell by cell.
    const fadeStart = s.compact ? -1 : (s.tablet ? 0.52 : 0.42) * width;
    const fadeEnd = s.compact ? 0 : (s.tablet ? 0.74 : 0.66) * width;
    const density = s.compact ? 0.4 : 1;
    const rippleRadius = 0.16 * Math.max(width, height);
    const px = s.pointer?.x ?? -1e6;
    const py = s.pointer?.y ?? -1e6;
    const edgeTop = height - EDGE_HEIGHT;

    for (let r = 0; r < rows; r++) {
      const y = (r + 0.5) * CELL;
      const rowWave = 1.6 * Math.sin(y * 0.008 - t * 0.35);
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
        const fade = smooth(fadeStart, fadeEnd, x);
        if (fade > 0) {
          const wave = 0.5 + 0.5 * Math.sin(x * 0.01 + t * 0.55 + rowWave);
          d = fade * density * (0.025 + 0.1 * wave * wave);
        }

        const dx = x - px;
        const dy = y - py;
        if (s.ripple > 0.01 && Math.abs(dx) < rippleRadius && Math.abs(dy) < rippleRadius) {
          const dist = Math.hypot(dx, dy);
          if (dist < rippleRadius) {
            const falloff = 1 - dist / rippleRadius;
            d += s.ripple * 0.2 * falloff * falloff * (0.5 + 0.5 * Math.sin(dist * 0.09 - t * 7));
          }
        }
        if (s.pointer && Math.abs(dx) < PATCH_HALF && Math.abs(dy) < PATCH_HALF) d = Math.max(d, 0.3);

        if (d > threshold) tones[i] = TONE_GRAY;
      }
    }

    this.drawTorus(s, width, height, px, py, rippleRadius);
    this.paint(s.flash);
  }

  private drawTorus(s: HeroFieldState, width: number, height: number, px: number, py: number, rippleRadius: number) {
    const { cols, rows, tones } = this;
    // Phones: smaller, in the bottom-right corner, clear of the text.
    const cx = (s.compact ? 0.88 : s.tablet ? 0.78 : 0.72) * width;
    const cy = (s.compact ? 0.9 : 0.5) * height;
    const base = s.compact
      ? Math.min(width * 0.3, height * 0.18)
      : Math.min(width * (s.tablet ? 0.19 : 0.25), height * 0.38);
    const major = base * s.scale;
    const minor = base * 0.3 * s.scale;
    const focal = base * 4;
    const cosX = Math.cos(s.rotX);
    const sinX = Math.sin(s.rotX);
    const cosY = Math.cos(s.rotY);
    const sinY = Math.sin(s.rotY);
    const front = s.compact ? TONE_GRAY : TONE_INK;

    // The smaller phone torus uses every other point so it stays a dotted ring, not a solid blob.
    const step = s.compact ? 2 : 1;
    for (let i = 0; i < U_STEPS; i += step) {
      for (let j = 0; j < V_STEPS; j += step) {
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
            const push = s.ripple * 10 * (1 - dist / rippleRadius) * Math.sin(dist * 0.09 - s.time * 7);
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
        const tone = nz < -0.15 ? front : TONE_GRAY;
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
