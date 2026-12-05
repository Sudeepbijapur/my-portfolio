"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

export type CanvasSize = { width: number; height: number; dpr: number };

/** Device pixel ratio, capped at 3 so very dense screens don't cost too much. */
const readDpr = () => Math.min(3, Math.max(1, window.devicePixelRatio || 1));

/**
 * The element's CSS size and the device pixel ratio, updated on resize and
 * on zoom (which changes the pixel ratio). Null until the first measure, and
 * until the element first comes within `margin` of the viewport, so
 * off-screen canvases cost nothing until they're needed.
 */
export function useCanvasSize(ref: RefObject<HTMLElement | null>, margin = "300px"): CanvasSize | null {
  const [size, setSize] = useState<CanvasSize | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let near = false;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!near) return;
        const { width, height } = el.getBoundingClientRect();
        if (width < 1 || height < 1) return;
        const dpr = readDpr();
        setSize((prev) =>
          prev && prev.width === width && prev.height === height && prev.dpr === dpr ? prev : { width, height, dpr },
        );
      });
    };

    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near = true;
        visibility.disconnect();
        measure();
      },
      { rootMargin: margin },
    );
    visibility.observe(el);

    const resize = new ResizeObserver(measure);
    resize.observe(el);

    // A zoom changes the pixel ratio without resizing the element in CSS pixels.
    let query: MediaQueryList | null = null;
    const watchDpr = () => {
      query?.removeEventListener("change", onDprChange);
      query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      query.addEventListener("change", onDprChange);
    };
    const onDprChange = () => {
      watchDpr();
      measure();
    };
    watchDpr();

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      query?.removeEventListener("change", onDprChange);
    };
  }, [ref, margin]);

  return size;
}

/** True while the element intersects the viewport. */
export function useInView(ref: RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/** True when the user asks for reduced motion. False during server rendering. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}
