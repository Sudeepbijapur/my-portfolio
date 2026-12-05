import { DitherStrip } from "@/components/effects/DitherStrip";

/**
 * Cobalt dither strip between Experience and Contact (spec v5.1 B10): full
 * width, about 36px tall, black at the top dithering into cobalt at the
 * bottom, animated. Decorative, so it is hidden from assistive technology.
 */
export function CobaltStrip() {
  return <DitherStrip className="h-9" />;
}
