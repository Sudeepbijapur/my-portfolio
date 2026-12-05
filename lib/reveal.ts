import type { CSSProperties } from "react";

/**
 * Props that make an element fade in and rise when it scrolls into view
 * (globals.css, RevealObserver). `delay` is in seconds.
 *
 * Don't put these on an element that also uses Tailwind's translate or
 * opacity utilities: the reveal sets the same properties.
 */
export function reveal(delay = 0): { "data-reveal": "block"; style?: CSSProperties } {
  return delay
    ? { "data-reveal": "block", style: { "--reveal-delay": `${delay}s` } as CSSProperties }
    : { "data-reveal": "block" };
}

/** Props for a word-by-word reveal container with a start delay. */
export function revealDelay(delay: number): { style: CSSProperties } {
  return { style: { "--reveal-delay": `${delay}s` } as CSSProperties };
}
