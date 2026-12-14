"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { ProjectPhoto } from "@/content/site";
import { drawPhotoBayer, drawPhotoRaw, loadImage } from "@/lib/dither/photo";
import { useCanvasSize, useReducedMotion } from "./hooks";
import { LensMotion } from "./lensMotion";

/** Loupe radius from the reference (about 78px). */
const LOUPE_RADIUS = 78;
const INK = "#111111";
const PAPER = "#f7f7f5";

type DitherPlateProps = {
  photo: ProjectPhoto;
  /** Project title, used in the toggle's accessible name. */
  title: string;
  className?: string;
  /** Overlays such as the index tag. */
  children?: ReactNode;
};

/**
 * Project card plate (spec v5.1 D: card loupe, FULL 1-BIT toggle, corners).
 *
 * The grayscale project photo sits underneath a 1-bit Bayer copy of itself.
 * The copy is clipped to a circle: a 78px loupe with a cobalt ring and
 * crosshair that follows a mouse or pen, so the area under the cursor shows
 * dithered. FULL 1-BIT grows the circle to cover the whole plate. Both
 * renders are drawn once per size, so moving the loupe only updates a
 * clip-path. Under reduced motion the loupe follows without easing.
 */
export function DitherPlate({ photo, title, className, children }: DitherPlateProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const rawRef = useRef<HTMLCanvasElement>(null);
  const bitRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const motion = useRef<LensMotion | null>(null);
  const hovering = useRef(false);
  const [full, setFull] = useState(false);
  const size = useCanvasSize(rootRef);
  const reduced = useReducedMotion();

  // Draw both renders once the photo has loaded, and again whenever the size
  // or pixel ratio changes. The photo fades in when it's ready.
  const { src, focusX = 0.5, focusY = 0.5 } = photo;
  useEffect(() => {
    if (!size || !rawRef.current || !bitRef.current) return;
    let cancelled = false;
    let bayerTask: ReturnType<typeof setTimeout> | undefined;
    const raw = rawRef.current;
    const bit = bitRef.current;
    const focus = { x: focusX, y: focusY };
    loadImage(src).then(
      (image) => {
        if (cancelled) return;
        drawPhotoRaw(raw, image, size.width, size.height, size.dpr, focus);
        raw.dataset.ready = "";
        // Its own task, so plates that appear together don't draw in one long frame.
        bayerTask = setTimeout(() => drawPhotoBayer(bit, image, size.width, size.height, focus, INK, PAPER), 0);
      },
      // A photo that fails to load leaves the plain plate background.
      () => {},
    );
    return () => {
      cancelled = true;
      clearTimeout(bayerTask);
    };
  }, [size, src, focusX, focusY]);

  useEffect(() => {
    const lens = new LensMotion((x, y, r) => {
      const bit = bitRef.current;
      const ring = ringRef.current;
      if (bit) bit.style.clipPath = `circle(${r.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`;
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

  // Keep FULL 1-BIT covering the plate if it's resized while switched on.
  useEffect(() => {
    if (full && size) motion.current?.to({ r: Math.hypot(size.width, size.height) });
  }, [full, size]);

  /** Radius that covers the whole plate from any point inside it. */
  const coverRadius = () => {
    const rect = rootRef.current?.getBoundingClientRect();
    return rect ? Math.hypot(rect.width, rect.height) : 2000;
  };

  const local = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const point = local(event);
    const entering = !hovering.current;
    hovering.current = true;
    rootRef.current?.setAttribute("data-hover", "");
    motion.current?.to({ ...point, r: full ? coverRadius() : LOUPE_RADIUS }, entering);
  };

  const onPointerLeave = () => {
    hovering.current = false;
    rootRef.current?.removeAttribute("data-hover");
    motion.current?.to({ r: full ? coverRadius() : 0 });
  };

  const toggle = () => {
    const next = !full;
    setFull(next);
    const lens = motion.current;
    if (!lens) return;
    if (!hovering.current) {
      // Keyboard or touch: grow from (or shrink to) the centre of the plate.
      const rect = rootRef.current?.getBoundingClientRect();
      if (rect) lens.to({ x: rect.width / 2, y: rect.height / 2 }, lens.r < 1);
    }
    lens.to({ r: next ? coverRadius() : hovering.current ? LOUPE_RADIUS : 0 });
  };

  return (
    <div
      ref={rootRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={[
        "group/plate relative overflow-hidden bg-[#d9d9d6] data-hover:cursor-none",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <canvas
        ref={rawRef}
        aria-hidden
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-(--duration-reveal) ease-raster data-ready:opacity-100"
      />
      <canvas
        ref={bitRef}
        aria-hidden
        className="absolute inset-0 size-full"
        style={{ clipPath: "circle(0px at 50% 50%)" }}
      />

      {/* Loupe: cobalt ring with a crosshair, sized and placed by LensMotion. */}
      <span
        ref={ringRef}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 grid place-items-center border-2 border-accent opacity-0"
        style={{ borderRadius: "50%" }}
      >
        <svg
          viewBox="0 0 16 16"
          className="size-4 text-accent opacity-0 group-data-hover/plate:opacity-100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M8 0v16M0 8h16" />
        </svg>
      </span>

      {(["top-2 left-2", "top-2 right-2", "bottom-2 left-2", "right-2 bottom-2"] as const).map((pos) => (
        <span
          key={pos}
          aria-hidden
          className={`absolute ${pos} size-1.5 bg-ink transition-colors duration-(--duration-base) ease-raster group-hover:bg-accent group-has-focus-visible:bg-accent`}
        />
      ))}

      {children}

      <button
        type="button"
        aria-pressed={full}
        onClick={toggle}
        className="absolute right-3.5 bottom-3.5 inline-flex max-desktop:min-h-11 cursor-pointer items-center border border-ink bg-white px-2.5 py-1.5 font-display text-micro font-semibold text-ink uppercase transition-colors duration-(--duration-fast) ease-raster hover:bg-ink hover:text-white aria-pressed:bg-ink aria-pressed:text-white"
      >
        Full 1-Bit<span className="sr-only">: {title}</span>
      </button>
    </div>
  );
}
