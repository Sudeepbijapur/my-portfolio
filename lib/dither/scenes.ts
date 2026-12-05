import type { PlateVariant } from "@/content/site";
import { clamp01, type Scene } from "./bayer";

/*
 * Abstract grayscale renders (spec v5.1, decision D1), drawn procedurally so
 * the dithering can sample them. They carry over the compositions of the
 * Phase 2 CSS plates, with soft lighting added so the 1-bit versions have a
 * full range of tones. No photos or project assets are used.
 */

const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Antialiased stripe coverage: 1 inside the first `width` px of every `period`. */
const stripe = (p: number, period: number, width: number) => {
  const m = mod(p, period);
  return clamp01(Math.min(m + 0.5, width + 0.5 - m));
};

/** Soft light falling off from (cx, cy), with radii relative to the plate. */
const glow = (x: number, y: number, w: number, h: number, cx: number, cy: number, rx: number, ry: number) =>
  1 - smooth(0, 1, Math.hypot((x - cx * w) / (rx * w), (y - cy * h) / (ry * h)));

/** Rows of a scanned document under a light from the top right. */
const bands: Scene = (x, y, w, h) => {
  let l = mix(0.7, 0.88, smooth(0.27 * w - 1, 0.27 * w + 1, x));
  const inBlock = smooth(0.28 * w, 0.28 * w + 1, x) * (1 - smooth(0.9 * w - 1, 0.9 * w, x));
  const inRows = smooth(0.32 * h, 0.32 * h + 1, y) * (1 - smooth(0.86 * h - 1, 0.86 * h, y));
  l = mix(l, 0.42, stripe(y - 0.32 * h, 18, 6) * inBlock * inRows);
  l = mix(l, 0.14, clamp01(1.6 - Math.abs(y - 0.22 * h)));
  l += 0.22 * glow(x, y, w, h, 0.78, 0.2, 0.9, 1.1);
  l -= 0.26 * smooth(0.2, 1, Math.hypot(x / w - 0.05, y / h - 1.05));
  return l;
};

/** Concentric rings around an off-centre point. */
const rings: Scene = (x, y, w, h) => {
  const cx = 0.62 * w;
  const cy = 0.46 * h;
  const d = Math.hypot(x - cx, y - cy);
  const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
  let l = mix(0.95, 0.55, smooth(0.25 * reach, 0.85 * reach, d));
  l = mix(l, 0.12, stripe(d, 22, 3));
  l += 0.2 * glow(x, y, w, h, 0.3, 0.75, 0.6, 0.7);
  return l;
};

/** A grid of blocks, like stacked records, lit from the top left. */
const grid: Scene = (x, y, w, h) => {
  let l = mix(0.95, 0.5, clamp01((x / w + y / h) / 2));
  l = mix(l, 0.08, 0.85 * Math.max(stripe(x, 48, 2), stripe(y, 48, 2)));
  l += 0.18 * glow(x, y, w, h, 0.2, 0.15, 0.8, 0.9);
  return l;
};

/** Diagonal strips, like a seating layout seen at an angle. */
const diagonal: Scene = (x, y, w, h) => {
  let l = mix(0.9, 0.22, stripe((x + y) / Math.SQRT2, 40, 14));
  l -= 0.3 * smooth(0.1, 1.1, Math.hypot(x / w - 0.1, y / h - 0.05));
  l += 0.22 * glow(x, y, w, h, 0.85, 0.85, 0.8, 0.9);
  return l;
};

/** Light direction for the portrait sphere (normalised): from the upper left, toward the viewer. */
const LIGHT = (() => {
  const v = [-0.45, -0.55, 0.7];
  const n = Math.hypot(v[0], v[1], v[2]);
  return v.map((c) => c / n);
})();

/** Abstract bust: a lit sphere over dark shoulders on a pale backdrop. */
const portrait: Scene = (x, y, w, h) => {
  // Backdrop light enough to read as white, dark enough that the 1-bit pass leaves sparse dots on it.
  let l = mix(0.84, 0.7, y / h) - 0.1 * glow(x, y, w, h, 0.62, 0.55, 0.5, 0.45);

  // Shoulders: a dark ellipse rising from the bottom edge, with a rim of light on the left.
  const ex = (x - 0.5 * w) / (0.62 * w);
  const ey = (y - 1.08 * h) / (0.36 * h);
  const e = Math.hypot(ex, ey);
  const shoulders = 0.08 + 0.2 * clamp01(-ex * 0.7 - ey * 0.5) * smooth(0.75, 1, e);
  l = mix(l, shoulders, 1 - smooth(1 - 2 / (0.36 * h), 1, e));

  // Head: a sphere with diffuse shading and a soft highlight.
  const r = 0.27 * w;
  const dx = (x - 0.5 * w) / r;
  const dy = (y - 0.4 * h) / r;
  const d = Math.hypot(dx, dy);
  if (d < 1 + 2 / r) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
    const lambert = Math.max(0, dx * LIGHT[0] + dy * LIGHT[1] + nz * LIGHT[2]);
    const specular = Math.pow(lambert, 24) * 0.25;
    const sphere = 0.06 + 0.88 * lambert + specular;
    l = mix(l, sphere, 1 - smooth(1 - 1.5 / r, 1 + 0.5 / r, d));
  }
  return l;
};

export const scenes: Record<PlateVariant | "portrait", Scene> = { bands, rings, grid, diagonal, portrait };
