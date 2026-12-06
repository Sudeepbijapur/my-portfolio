import { bayerThreshold, bayerTone, CELL, drawCells, fitCanvas, packColor } from "./bayer";

/**
 * Photo plates: a grayscale project photo drawn to cover its box (like
 * object-fit: cover), plus a 1-bit Bayer copy at the same cell size as the
 * procedural scenes, so photos dither the same way as the rest of the site.
 */

/** Where the crop is anchored, from 0 to 1 on each axis (like object-position). */
export type Focus = { x: number; y: number };

const images = new Map<string, Promise<HTMLImageElement>>();

/** Load and decode an image once per URL, however many plates ask for it. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  let pending = images.get(src);
  if (!pending) {
    pending = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => image.decode().then(() => resolve(image), () => resolve(image));
      image.onerror = () => {
        images.delete(src);
        reject(new Error(`Could not load ${src}`));
      };
      image.src = src;
    });
    images.set(src, pending);
  }
  return pending;
}

/** Draw `image` over a `width` × `height` context, cropped to cover it around `focus`. */
function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number, focus: Focus) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const sw = width / scale;
  const sh = height / scale;
  const sx = (image.naturalWidth - sw) * focus.x;
  const sy = (image.naturalHeight - sh) * focus.y;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, height);
}

/** The photo as it is (already grayscale), at up to 2 device pixels per CSS pixel. */
export function drawPhotoRaw(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  width: number,
  height: number,
  dpr: number,
  focus: Focus,
) {
  const { w, h } = fitCanvas(canvas, width, height, Math.min(dpr, 2));
  const ctx = canvas.getContext("2d");
  if (ctx) drawCover(ctx, image, w, h, focus);
}

/**
 * 1-bit copy: the photo is scaled down to one pixel per cell (averaging each
 * cell, so fine detail doesn't alias), then thresholded like drawBayer.
 */
export function drawPhotoBayer(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  width: number,
  height: number,
  focus: Focus,
  ink: string,
  paper: string,
) {
  const cols = Math.max(1, Math.ceil(width / CELL));
  const rows = Math.max(1, Math.ceil(height / CELL));
  const sample = document.createElement("canvas");
  sample.width = cols;
  sample.height = rows;
  const ctx = sample.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  drawCover(ctx, image, cols, rows, focus);
  const data = ctx.getImageData(0, 0, cols, rows).data;
  drawCells(
    canvas,
    width,
    height,
    CELL,
    (c, r) => bayerTone(data[(r * cols + c) * 4] / 255) < bayerThreshold(c, r),
    packColor(ink),
    packColor(paper),
  );
}
