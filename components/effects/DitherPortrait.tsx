"use client";

import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { drawBayer, drawHalftone, drawRaw } from "@/lib/dither/bayer";
import { scenes } from "@/lib/dither/scenes";
import { Tag } from "@/components/ui/Tag";
import { useCanvasSize, useReducedMotion } from "./hooks";
import { LensMotion } from "./lensMotion";

/** Lens radius from the reference (about 135px). */
const LENS_RADIUS = 135;
const INK = "#111111";
const PAPER = "#f7f7f5";

export type PortraitMode = "bayer" | "halftone" | "raw";
const MODES: PortraitMode[] = ["bayer", "halftone", "raw"];

type DitherPortraitProps = {
  /** Left caption, e.g. "Abstract · Portrait". */
  caption: string;
  /** Right caption for each mode, e.g. "1-Bit Bayer · Click". */
  modeLabels: Record<PortraitMode, string>;
  /** Spoken name of each mode, for the button's label and the status message. */
  modeNames: Record<PortraitMode, string>;
  className?: string;
};

/**
 * About portrait (spec v5.1 D: portrait lens, click cycle), using the
 * abstract grayscale render in place of a photo.
 *
 * The render is shown 1-bit. A 135px lens with a 1px cobalt ring and a
 * crosshair follows the pointer and shows the plain grayscale render
 * underneath, clipped to the frame. Clicking (or Enter / Space, since the
 * portrait is a button) cycles Bayer → Halftone → Raw. With keyboard focus
 * the lens sits in the centre. Under reduced motion the lens follows
 * without easing.
 */
export function DitherPortrait({ caption, modeLabels, modeNames, className }: DitherPortraitProps) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const rawRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const motion = useRef<LensMotion | null>(null);
  const hovering = useRef(false);
  const [mode, setMode] = useState<PortraitMode>("bayer");
  const [announcement, setAnnouncement] = useState("");
  const size = useCanvasSize(rootRef);
  const reduced = useReducedMotion();

  // The lens always shows the plain render, computed in slices.
  useEffect(() => {
    if (!size || !rawRef.current) return;
    let cancelled = false;
    drawRaw(rawRef.current, scenes.portrait, size.width, size.height, size.dpr, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [size]);

  // The base shows the current mode.
  useEffect(() => {
    const canvas = baseRef.current;
    if (!size || !canvas) return;
    const { width, height, dpr } = size;
    let cancelled = false;
    if (mode === "raw") {
      drawRaw(canvas, scenes.portrait, width, height, dpr, () => cancelled).then((drawn) => {
        if (drawn) canvas.dataset.ready = "";
      });
    } else {
      if (mode === "bayer") drawBayer(canvas, scenes.portrait, width, height, INK, PAPER);
      else drawHalftone(canvas, scenes.portrait, width, height, dpr, INK, PAPER);
      canvas.dataset.ready = "";
    }
    return () => {
      cancelled = true;
    };
  }, [size, mode]);

  useEffect(() => {
    const lens = new LensMotion((x, y, r) => {
      const raw = rawRef.current;
      const ring = ringRef.current;
      if (raw) raw.style.clipPath = `circle(${r.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`;
      if (ring) {
        ring.style.width = ring.style.height = `${(2 * r).toFixed(2)}px`;
        ring.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) translate(-50%, -50%)`;
        ring.style.opacity = r > 2 ? "1" : "0";
      }
    });
    motion.current = lens;
    return () => lens.destroy();
  }, []);

  useEffect(() => {
    if (motion.current) motion.current.instant = reduced;
  }, [reduced]);

  const centre = () => {
    const rect = rootRef.current?.getBoundingClientRect();
    return rect ? { x: rect.width / 2, y: rect.height / 2 } : { x: 0, y: 0 };
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const entering = !hovering.current;
    hovering.current = true;
    motion.current?.to({ x: event.clientX - rect.left, y: event.clientY - rect.top, r: LENS_RADIUS }, entering);
  };

  const onPointerLeave = () => {
    hovering.current = false;
    const focused = rootRef.current?.matches(":focus-visible");
    if (focused) motion.current?.to({ ...centre(), r: LENS_RADIUS });
    else motion.current?.to({ r: 0 });
  };

  const onFocus = (event: FocusEvent<HTMLButtonElement>) => {
    if (!hovering.current && event.currentTarget.matches(":focus-visible")) {
      motion.current?.to({ ...centre(), r: LENS_RADIUS }, true);
    }
  };

  const onBlur = () => {
    if (!hovering.current) motion.current?.to({ r: 0 });
  };

  const cycle = () => {
    const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    setMode(next);
    setAnnouncement(`Showing ${modeNames[next]}`);
  };

  return (
    <>
      <button
        ref={rootRef}
        type="button"
        onClick={cycle}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onFocus={onFocus}
        onBlur={onBlur}
        aria-label={`Abstract portrait, ${modeNames[mode]}. Activate to change the rendering.`}
        className={["relative block cursor-none overflow-hidden bg-paper text-left", className]
          .filter(Boolean)
          .join(" ")}
      >
        <canvas
          ref={baseRef}
          aria-hidden
          className="absolute inset-0 size-full opacity-0 transition-opacity duration-(--duration-reveal) ease-raster data-ready:opacity-100"
        />
        <canvas
          ref={rawRef}
          aria-hidden
          className="absolute inset-0 size-full"
          style={{ clipPath: "circle(0px at 50% 50%)" }}
        />

        {/* Lens: 1px cobalt ring with a crosshair, sized and placed by LensMotion. */}
        <span
          ref={ringRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 grid place-items-center border border-accent opacity-0"
          style={{ borderRadius: "50%" }}
        >
          <svg viewBox="0 0 20 20" className="size-5 text-accent" fill="none" stroke="currentColor" strokeWidth="1.25">
            <path d="M10 0v20M0 10h20" />
          </svg>
        </span>

        <span aria-hidden className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 max-[30rem]:flex-col max-[30rem]:items-start">
          <Tag variant="boxed" className="border-0">{caption}</Tag>
          <Tag variant="ink">
            <span className="size-1.5 bg-white/40" />
            {modeLabels[mode]}
          </Tag>
        </span>
      </button>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
