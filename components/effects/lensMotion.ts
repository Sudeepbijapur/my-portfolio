/**
 * Eases a circular lens (position and radius) toward a target and calls
 * `apply` once per animation frame until it settles. Easing is frame-rate
 * independent. With `instant` set (reduced motion) it jumps straight to the
 * target.
 */
export class LensMotion {
  x = 0;
  y = 0;
  r = 0;
  private tx = 0;
  private ty = 0;
  private tr = 0;
  private frame = 0;
  private last = 0;
  instant = false;

  constructor(private readonly apply: (x: number, y: number, r: number) => void) {}

  /** Set the target. `jump` moves the position immediately (for example on pointer enter). */
  to(target: { x?: number; y?: number; r?: number }, jump = false) {
    if (target.x !== undefined) this.tx = target.x;
    if (target.y !== undefined) this.ty = target.y;
    if (target.r !== undefined) this.tr = target.r;
    if (jump) {
      this.x = this.tx;
      this.y = this.ty;
    }
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.step);
    }
  }

  get targetRadius() {
    return this.tr;
  }

  private step = (now: number) => {
    this.frame = 0;
    const dt = Math.min(64, now - this.last) / 16.667;
    this.last = now;
    // Per-frame easing at 60fps: position 0.3, radius 0.18.
    const kp = this.instant ? 1 : 1 - Math.pow(0.7, dt);
    const kr = this.instant ? 1 : 1 - Math.pow(0.82, dt);
    this.x += (this.tx - this.x) * kp;
    this.y += (this.ty - this.y) * kp;
    this.r += (this.tr - this.r) * kr;
    const settled =
      Math.abs(this.tx - this.x) < 0.1 && Math.abs(this.ty - this.y) < 0.1 && Math.abs(this.tr - this.r) < 0.1;
    if (settled) {
      this.x = this.tx;
      this.y = this.ty;
      this.r = this.tr;
    }
    this.apply(this.x, this.y, this.r);
    if (!settled) this.frame = requestAnimationFrame(this.step);
  };

  destroy() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
}
