/**
 * Cobalt dither strip between Experience and Contact (spec v5.1 B10): full
 * width, about 36px tall, black at the top dithering into cobalt at the
 * bottom. This static version is replaced by the animated canvas strip in Phase 4.
 */
export function CobaltStrip() {
  return (
    <div aria-hidden className="relative h-9 overflow-hidden bg-ink">
      <div
        className="dot-texture-dense absolute inset-0 text-accent"
        style={{ maskImage: "linear-gradient(180deg, transparent 5%, #000 85%)" }}
      />
      <div className="absolute inset-x-0 bottom-0 h-1.5 bg-accent" />
    </div>
  );
}
