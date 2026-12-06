import { clamp01, type Scene } from "./bayer";

/*
 * Abstract grayscale renders, drawn procedurally so the dithering can sample
 * them, with soft lighting so the 1-bit versions have a full range of tones.
 * Only the About portrait uses one now; the project cards use photos
 * (lib/dither/photo).
 */

const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Soft light falling off from (cx, cy), with radii relative to the plate. */
const glow = (x: number, y: number, w: number, h: number, cx: number, cy: number, rx: number, ry: number) =>
  1 - smooth(0, 1, Math.hypot((x - cx * w) / (rx * w), (y - cy * h) / (ry * h)));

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

export const scenes: Record<"portrait", Scene> = { portrait };
