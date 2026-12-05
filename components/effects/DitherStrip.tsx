"use client";

import { useEffect, useRef } from "react";
import { bayerThreshold, CELL, drawCells, packColor } from "@/lib/dither/bayer";
import { useCanvasSize, useInView, useReducedMotion } from "./hooks";

const INK = packColor("#111111");
const COBALT = packColor("#0047ff");
/** The reference redraws its divider about 18 times a second. */
const FRAME_MS = 1000 / 18;

/**
 * Cobalt dither strip between Experience and Contact (spec v5.1 B10 and D).
 *
 * A 4×4 Bayer field in 4px cells, black at the top dithering into cobalt at
 * the bottom, with a slow wave moving along it. Scrolling speeds the wave up
 * for a moment, and a mouse or pen over the strip sends a cobalt ripple out
 * from the pointer. It redraws about 18 times a second, only while on
 * screen. Under reduced motion it draws one still frame and ignores the
 * pointer and scrolling.
 */
export function DitherStrip({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ x: number; strength: number }>({ x: 0, strength: 0 });
  const size = useCanvasSize(rootRef, "0px");
  const inView = useInView(rootRef);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!size || !canvas) return;
    const { width, height, dpr } = size;
    const rows = Math.ceil(height / CELL);

    let time = 0;
    let speed = 1;
    let lastScroll = window.scrollY;

    const draw = () => {
      const t = time;
      const { x: px, strength } = pointer.current;
      drawCells(
        canvas,
        width,
        height,
        dpr,
        CELL,
        (col, row) => {
          const x = (col + 0.5) * CELL;
          // Darker at the top, cobalt at the bottom.
          let v = ((row + 0.5) / rows) * 1.05 - 0.2;
          // Overlapping waves travelling along the strip.
          v += 0.3 * Math.sin(x * 0.011 + t * 0.9);
          v += 0.18 * Math.sin(x * 0.029 - t * 1.3 + 1.7);
          v += 0.08 * Math.sin(x * 0.083 + t * 2.1);
          // Ripple from the pointer.
          if (strength > 0.01) {
            const d = Math.abs(x - px);
            v += strength * 0.55 * Math.exp(-(d * d) / 9000) * (0.6 + 0.4 * Math.cos(d * 0.12 - t * 6));
          }
          return v > bayerThreshold(col, row);
        },
        COBALT,
        INK,
      );
    };

    if (reduced || !inView) {
      draw();
      return;
    }

    let frame = 0;
    let last = performance.now();
    let accumulated = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      accumulated += now - last;
      last = now;
      if (accumulated < FRAME_MS) return;
      const seconds = Math.min(accumulated, 200) / 1000;
      accumulated = 0;

      // Scrolling speeds the wave up; it eases back afterwards.
      const scrollY = window.scrollY;
      const scrolled = Math.abs(scrollY - lastScroll);
      lastScroll = scrollY;
      speed += (1 + Math.min(scrolled / 40, 6) - speed) * 0.35;

      time += seconds * speed;
      pointer.current.strength *= 0.92;
      draw();
    };
    draw();
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [size, inView, reduced]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      className={["relative overflow-hidden bg-ink", className].filter(Boolean).join(" ")}
      onPointerMove={(event) => {
        if (reduced || event.pointerType === "touch") return;
        pointer.current.x = event.clientX - event.currentTarget.getBoundingClientRect().left;
        pointer.current.strength = 1;
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
