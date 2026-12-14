import { bayerThreshold, clamp01 } from "./bayer";
import { paintHeroClickRipples, type HeroFieldState } from "./heroField";

export type ReferenceHeroState = HeroFieldState & { pixelSize: number };

const RING_SAMPLES = 76;
const TUBE_SAMPLES = 32;
const ringCos = Float64Array.from({ length: RING_SAMPLES }, (_, i) => Math.cos(i / RING_SAMPLES * Math.PI * 2));
const ringSin = Float64Array.from({ length: RING_SAMPLES }, (_, i) => Math.sin(i / RING_SAMPLES * Math.PI * 2));
const tubeCos = Float64Array.from({ length: TUBE_SAMPLES }, (_, i) => Math.cos(i / TUBE_SAMPLES * Math.PI * 2));
const tubeSin = Float64Array.from({ length: TUBE_SAMPLES }, (_, i) => Math.sin(i / TUBE_SAMPLES * Math.PI * 2));
const pack = (r: number, g: number, b: number) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const blend = (from: number, to: number, amount: number) => Math.round(from + (to - from) * amount);

/** Reference-matched responsive field; buffers survive every animation frame. */
export class ReferenceHeroRenderer {
  private readonly ctx: CanvasRenderingContext2D | null;
  private cols = 0;
  private rows = 0;
  private density = new Float32Array(0);
  private thresholds = new Float32Array(0);
  private image!: ImageData;
  private pixels!: Uint32Array;
  private waveColumns = new Float64Array(0);
  private columnFade = new Float64Array(0);

  constructor(private canvas: HTMLCanvasElement, private width: number, private height: number) {
    this.ctx = canvas.getContext("2d");
    // Match the reference's cell grid stretched over the actual CSS container.
    canvas.style.width = "100%";
    canvas.style.height = "100%";
  }

  private resize(pixelSize: number) {
    const cols = Math.max(18, Math.floor(Math.max(160, this.width) / pixelSize));
    const rows = Math.max(18, Math.floor(Math.max(160, this.height) / pixelSize));
    if (cols === this.cols && rows === this.rows) return;
    this.cols = this.canvas.width = cols;
    this.rows = this.canvas.height = rows;
    this.density = new Float32Array(cols * rows);
    this.thresholds = new Float32Array(cols * rows);
    this.image = new ImageData(cols, rows);
    this.pixels = new Uint32Array(this.image.data.buffer);
    this.waveColumns = new Float64Array(cols);
    this.columnFade = new Float64Array(cols);
    for (let c = 0; c < cols; c++) {
      const fade = clamp01((c / cols - 0.42) / 0.2);
      this.columnFade[c] = fade * fade * (3 - 2 * fade);
      for (let r = 0; r < rows; r++) this.thresholds[r * cols + c] = bayerThreshold(c, r);
    }
  }

  render(s: ReferenceHeroState) {
    if (!this.ctx) return;
    this.resize(s.pixelSize);
    const { cols, rows, density } = this;
    // The ambient field uses normalized coordinates, independent of pixel size.
    for (let c = 0; c < cols; c++) this.waveColumns[c] = Math.sin(c / cols * 5.2 + s.time * 0.7 + s.rotY);
    for (let r = 0; r < rows; r++) {
      const rowWave = Math.cos(r / rows * 3.8 + s.rotX);
      for (let c = 0; c < cols; c++) {
        density[r * cols + c] = this.columnFade[c] * (0.02 + Math.max(0, this.waveColumns[c] * rowWave * 0.24));
      }
    }

    const size = Math.min(cols * 0.76, rows * 1.06);
    const major = size * 0.34;
    const minor = size * 0.13;
    const yaw = s.time * 0.55 + s.rotY;
    const tilt = Math.sin(s.time * 0.38) * 0.25 + s.rotX;
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosX = Math.cos(tilt), sinX = Math.sin(tilt);
    // Orthographic Y-then-X rotation, including the same transformed light vector.
    for (let i = 0; i < RING_SAMPLES; i++) {
      for (let j = 0; j < TUBE_SAMPLES; j++) {
        const radius = major + minor * tubeCos[j];
        const x = radius * ringCos[i];
        const y = radius * ringSin[i];
        const z = minor * tubeSin[j];
        const nx = tubeCos[j] * ringCos[i];
        const ny = tubeCos[j] * ringSin[i];
        const nz = tubeSin[j];
        const rotatedX = x * cosY + z * sinY;
        const rotatedZ = -x * sinY + z * cosY;
        const rotatedY = y * cosX - rotatedZ * sinX;
        const lightX = nx * cosY + nz * sinY;
        const lightZ = -nx * sinY + nz * cosY;
        const lightY = ny * cosX - lightZ * sinX;
        const lightDepth = ny * sinX + lightZ * cosX;
        const c = Math.round(cols * 0.72 + rotatedX * 1.15);
        const r = Math.round(rows * 0.5 + rotatedY * 1.15);
        if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
        const light = Math.max(0.14, 0.26 + (-0.52 * lightX + 0.48 * lightY + 0.72 * lightDepth) * 0.74);
        const index = r * cols + c;
        // Lower surface coverage leaves more separation between fine dots.
        const coverage = Math.min(1, light) * 0.85;
        if (coverage > density[index]) density[index] = coverage;
      }
    }

    const background = pack(blend(239, 0, s.flash), blend(239, 71, s.flash), blend(237, 255, s.flash));
    const ink = pack(blend(17, 247, s.flash), blend(17, 247, s.flash), blend(17, 245, s.flash));
    const edgeInk = pack(17, 17, 17);
    const minSize = Math.min(cols, rows);
    const pointerX = (s.pointer?.x ?? -1e6) / this.width;
    const pointerY = (s.pointer?.y ?? -1e6) / this.height;
    for (let r = 0; r < rows; r++) {
      const y = r / rows;
      const edgeProgress = s.edge ? (y * this.height - (this.height - 44)) / 44 : 0;
      for (let c = 0; c < cols; c++) {
        const index = r * cols + c;
        const threshold = this.thresholds[index];
        let coverage = density[index];
        if (s.pointer && s.ripple > 0.01) {
          const distance = Math.hypot((c / cols - pointerX) * cols / minSize, (y - pointerY) * rows / minSize);
          if (distance < 0.12) coverage += (1 - distance / 0.12) * (0.18 + Math.sin(distance * 36 - s.time * 8) * 0.1) * s.ripple;
        }
        // Retain the portfolio's transition into its existing ticker.
        this.pixels[index] = edgeProgress > 0 && Math.pow(edgeProgress, 1.3) > threshold
          ? edgeInk : clamp01(coverage) > threshold ? ink : background;
      }
    }
    paintHeroClickRipples(this.pixels, this.thresholds, cols, rows,
      s.edge ? rows * (1 - 44 / this.height) : rows, s);
    this.ctx.putImageData(this.image, 0, 0);
  }
}
