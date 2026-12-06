/**
 * 1-bit rendering helpers shared by the dither effects (spec v5.1 F).
 * Written from scratch: a 4×4 ordered (Bayer) matrix, a halftone screen and
 * a plain grayscale render, all drawn into Canvas 2D ImageData.
 *
 * Scenes are luminance functions in CSS pixels: 0 is black, 1 is white.
 * 1-bit layers hold one canvas pixel per cell and scale up crisply; the
 * grayscale and halftone renders are sized in device pixels.
 */

export type Scene = (x: number, y: number, width: number, height: number) => number;

/** Cell size of the reference's dithering, in CSS pixels. */
export const CELL = 4;

/** Classic 4×4 Bayer matrix, as thresholds between 0 and 1. */
const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** Threshold for the cell at column x, row y. */
export const bayerThreshold = (x: number, y: number) => BAYER_4[((y & 3) << 2) | (x & 3)];

/** "#rrggbb" to a pixel value for a Uint32Array view of ImageData (little-endian RGBA). */
export function packColor(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Size a canvas's backing store to its CSS size times the device pixel ratio,
 * filling its box (this undoes the fixed size and crisp scaling drawCells sets).
 */
export function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number, dpr: number) {
  const w = Math.max(1, Math.round(width * dpr));
  const h = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  canvas.style.width = canvas.style.height = canvas.style.imageRendering = "";
  return { w, h };
}

type Buffer = { ctx: CanvasRenderingContext2D; image: ImageData; pixels: Uint32Array };
const buffers = new WeakMap<HTMLCanvasElement, Buffer>();

/** Pixel buffer for a canvas, reused while its size stays the same (the strip redraws often). */
function imageBuffer(canvas: HTMLCanvasElement): Buffer | null {
  const cached = buffers.get(canvas);
  if (cached && cached.image.width === canvas.width && cached.image.height === canvas.height) return cached;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(canvas.width, canvas.height);
  const buffer = { ctx, image, pixels: new Uint32Array(image.data.buffer) };
  buffers.set(canvas, buffer);
  return buffer;
}

/** Most pixels per CSS pixel for the grayscale render. It's a soft image, so 2 is plenty. */
const RAW_MAX_SCALE = 2;
/** Longest stretch of work before handing the main thread back, in milliseconds. */
const SLICE_MS = 6;

type Scheduler = { yield?: () => Promise<void> };
const yieldToMain = () => {
  const scheduler = (globalThis as { scheduler?: Scheduler }).scheduler;
  return scheduler?.yield ? scheduler.yield() : new Promise<void>((resolve) => setTimeout(resolve, 0));
};

/**
 * Plain grayscale render of a scene. It's computed in short slices so a
 * large plate never blocks scrolling, and drawn in one go when complete.
 * Resolves true when drawn, false if `cancelled()` turned true first.
 */
export async function drawRaw(
  canvas: HTMLCanvasElement,
  scene: Scene,
  width: number,
  height: number,
  dpr: number,
  cancelled: () => boolean = () => false,
): Promise<boolean> {
  const scale = Math.min(dpr, RAW_MAX_SCALE);
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const image = new ImageData(w, h);
  const pixels = new Uint32Array(image.data.buffer);
  const sx = width / w;
  const sy = height / h;
  let sliceStart = performance.now();
  for (let y = 0; y < h; y++) {
    const cy = (y + 0.5) * sy;
    for (let x = 0; x < w; x++) {
      const g = Math.round(clamp01(scene((x + 0.5) * sx, cy, width, height)) * 255);
      pixels[y * w + x] = ((255 << 24) | (g << 16) | (g << 8) | g) >>> 0;
    }
    if (performance.now() - sliceStart > SLICE_MS) {
      await yieldToMain();
      if (cancelled()) return false;
      sliceStart = performance.now();
    }
  }
  if (cancelled()) return false;
  fitCanvas(canvas, width, height, scale);
  canvas.getContext("2d")?.putImageData(image, 0, 0);
  return true;
}

/**
 * Fill a canvas with square cells of `cell` CSS pixels, each either `ink` or
 * `paper`. `value(col, row)` returns true for ink.
 *
 * Every cell is one flat square, so the canvas holds one pixel per cell and
 * is shown at whole cells in CSS pixels with crisp (pixelated) scaling. Cell
 * edges then land on whole device pixels at any ratio in steps of 0.25, and
 * the cost doesn't grow with the pixel ratio. The canvas may overhang its
 * box by up to one cell; the box should clip it.
 */
export function drawCells(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  cell: number,
  value: (col: number, row: number) => boolean,
  ink: number,
  paper: number,
) {
  const cols = Math.max(1, Math.ceil(width / cell));
  const rows = Math.max(1, Math.ceil(height / cell));
  if (canvas.width !== cols) canvas.width = cols;
  if (canvas.height !== rows) canvas.height = rows;
  canvas.style.width = `${cols * cell}px`;
  canvas.style.height = `${rows * cell}px`;
  canvas.style.imageRendering = "pixelated";
  const buffer = imageBuffer(canvas);
  if (!buffer) return;
  const { ctx, image, pixels } = buffer;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) pixels[r * cols + c] = value(c, r) ? ink : paper;
  }
  ctx.putImageData(image, 0, 0);
}

/** A little extra contrast before thresholding keeps mid-tones from turning into an even checkerboard. */
export const bayerTone = (l: number) => clamp01((l - 0.5) * 1.15 + 0.5);

/** Bayer-dithered 1-bit render of a scene (one canvas pixel per cell; see drawCells). */
export function drawBayer(
  canvas: HTMLCanvasElement,
  scene: Scene,
  width: number,
  height: number,
  ink: string,
  paper: string,
) {
  drawCells(
    canvas,
    width,
    height,
    CELL,
    (c, r) => bayerTone(scene((c + 0.5) * CELL, (r + 0.5) * CELL, width, height)) < bayerThreshold(c, r),
    packColor(ink),
    packColor(paper),
  );
}

/** Halftone render: one round dot per 8px cell, its area following the darkness. */
export function drawHalftone(
  canvas: HTMLCanvasElement,
  scene: Scene,
  width: number,
  height: number,
  dpr: number,
  ink: string,
  paper: string,
) {
  fitCanvas(canvas, width, height, dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const pitch = CELL * 2;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (let y = pitch / 2; y < height + pitch; y += pitch) {
    for (let x = pitch / 2; x < width + pitch; x += pitch) {
      const darkness = 1 - clamp01(scene(x, y, width, height));
      const radius = Math.sqrt(darkness) * pitch * 0.62;
      if (radius < 0.35) continue;
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2);
    }
  }
  ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
