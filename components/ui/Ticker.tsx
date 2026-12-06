"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Scroll speed seen in the reference recording (an estimate). */
const PIXELS_PER_SECOND = 30;

/**
 * Endless left-scrolling band (spec v5.1 D, "Ticker"). The children are one
 * run of <li> items; the track holds two runs and moves left by one run, so
 * the loop is seamless while a run is at least as wide as the screen (the
 * 21-skill run is about 3,700px). The duration is set from the measured width
 * to keep the speed constant, so a longer run loops more slowly, not faster.
 *
 * Only the first run is exposed to assistive technology. The band pauses
 * while hovered, and stays still under reduced motion.
 */
export function Ticker({ children, className }: { children: ReactNode; className?: string }) {
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const distance = track.scrollWidth / 2;
      track.style.setProperty("--ticker-duration", `${distance / PIXELS_PER_SECOND}s`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={["group/ticker overflow-hidden", className].filter(Boolean).join(" ")}>
      <div ref={trackRef} className="ticker-track flex w-max group-hover/ticker:[animation-play-state:paused]">
        {[0, 1].map((run) => (
          <ul key={run} aria-hidden={run > 0 || undefined} className="flex shrink-0">
            {children}
          </ul>
        ))}
      </div>
    </div>
  );
}
