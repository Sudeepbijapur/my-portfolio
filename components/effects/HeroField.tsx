"use client";

import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { HeroFieldRenderer, type HeroFieldState } from "@/lib/dither/heroField";
import { useCanvasSize, useInView, useReducedMotion } from "./hooks";

/** Drag rotation, from the reference's code: 0.014 rad per pixel. */
const DRAG_RAD_PER_PX = 0.014;
/** After release the spin keeps 65% of the drag speed and slows ×0.92 per frame. */
const RELEASE_KEEP = 0.65;
const SPIN_DECAY = 0.92;
/** Idle rotation, radians per second. */
const IDLE_SPIN = 0.12;
/** Resting tilt, so the torus reads as a ring seen at an angle. */
const BASE_TILT = 1.05;
/** Extra torus scale once the hero has scrolled fully out of view (estimated). */
const SCROLL_GROWTH = 0.45;
/** Cobalt flash timing from the recording: build 0.25s, hold 0.75s, fade 0.5s. */
const FLASH_IN = 250;
const FLASH_HOLD_END = 1000;
const FLASH_END = 1500;
/** Below the desktop breakpoint (1200px) the field uses its narrow layout; below 810px, its phone variant. */
const NARROW_BELOW = 1200;
const PHONE_BELOW = 810;

/**
 * Where the hero text ends on the right inside the stage, in CSS pixels: the
 * right edge of the widest line of the heading, lead or buttons. Text is
 * measured line by line (a heading line's box spans the full width). The
 * reveal's rise is vertical only, so it doesn't affect the result.
 */
function measureTextRight(stage: HTMLElement) {
  const left = stage.getBoundingClientRect().left;
  const range = document.createRange();
  let right = 0;
  for (const el of stage.querySelectorAll<HTMLElement>("h1, p, [data-hero-cta]")) {
    if (el.hasAttribute("data-hero-cta")) {
      right = Math.max(right, el.getBoundingClientRect().right - left);
    } else {
      // Text nodes only: a range over an element also returns its child elements' full-width boxes.
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.parentElement?.closest(".sr-only")) continue;
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) if (rect.width > 0) right = Math.max(right, rect.right - left);
      }
    }
  }
  return right;
}

type HeroFieldProps = {
  /** Dither the bottom edge into the black ticker below. */
  edge: boolean;
  children: ReactNode;
};

/**
 * Hero stage (spec v5.1 B2–B4, D): wraps the hero content with the
 * interactive 1-bit field behind it.
 *
 * - The torus turns slowly and grows as the page scrolls.
 * - Over the hero a mouse or pen shows a thin "+" crosshair with a square
 *   patch of dots, and sends a ripple through the field.
 * - Dragging rotates the torus, which keeps spinning briefly after release.
 *   On touch screens horizontal drags rotate and vertical ones scroll.
 * - Clicking the hero (not a link), or Enter / Space on the focused field,
 *   flashes it cobalt for about 1.5s with the text and dots turning white.
 *
 * The field redraws only while on screen. Under reduced motion it draws one
 * still frame, keeps the normal cursor, and has no flash, drag or ripple.
 */
export function HeroField({ edge, children }: HeroFieldProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const crossRef = useRef<HTMLSpanElement>(null);
  const size = useCanvasSize(stageRef, "0px");
  const inView = useInView(stageRef);
  const reduced = useReducedMotion();

  // Interaction state lives in refs: it changes every frame and never needs a re-render.
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const cursorDirty = useRef(false);
  const animation = useRef({ time: 0, scale: 1 });
  const ripple = useRef(0);
  const rotation = useRef({ x: BASE_TILT, y: 0.6, vx: 0, vy: 0 });
  const drag = useRef({ active: false, id: -1, lastX: 0, lastY: 0, startX: 0, startY: 0, moved: false });
  const flashStart = useRef(-Infinity);
  const flashTimers = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!size || !canvas) return;
    const renderer = new HeroFieldRenderer(canvas, size.width, size.height);
    const markReady = () => {
      if (!canvas.hasAttribute("data-ready")) canvas.setAttribute("data-ready", "");
    };
    const narrow = window.innerWidth < NARROW_BELOW;
    const phone = window.innerWidth < PHONE_BELOW;
    let textRight = measureTextRight(stageRef.current!);
    // Preserve phase and scroll easing when a resize rebuilds the canvas.
    const motion = animation.current;

    const frame = (now: number): HeroFieldState => {
      const flashAge = now - flashStart.current;
      const flash =
        flashAge < 0 || flashAge >= FLASH_END
          ? 0
          : flashAge < FLASH_IN
            ? flashAge / FLASH_IN
            : flashAge < FLASH_HOLD_END
              ? 1
              : 1 - (flashAge - FLASH_HOLD_END) / (FLASH_END - FLASH_HOLD_END);
      return {
        time: motion.time,
        rotX: rotation.current.x,
        rotY: rotation.current.y,
        scale: motion.scale,
        pointer: pointer.current,
        ripple: ripple.current,
        flash,
        edge,
        narrow,
        phone,
        textRight,
      };
    };

    const still = () => renderer.render({ ...frame(performance.now()), pointer: null, ripple: 0, flash: 0 });
    let cancelled = false;
    // Web fonts change the text's width, so measure again once they've loaded.
    document.fonts?.ready.then(() => {
      if (cancelled || !stageRef.current) return;
      textRight = measureTextRight(stageRef.current);
      if (reduced || !inView) still();
    });

    if (reduced || !inView) {
      still();
      markReady();
      return () => {
        cancelled = true;
      };
    }

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (cancelled || document.hidden) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const steps = dt * 60;
      motion.time += dt;

      const rot = rotation.current;
      if (!drag.current.active) {
        rot.x += rot.vx * steps;
        rot.y += rot.vy * steps;
        const decay = Math.pow(SPIN_DECAY, steps);
        rot.vx *= decay;
        rot.vy *= decay;
        rot.y += IDLE_SPIN * dt;
        // Ease the tilt back toward rest once the spin has died down.
        if (Math.abs(rot.vx) < 0.001) rot.x += (BASE_TILT - rot.x) * (1 - Math.pow(0.98, steps));
      }

      // Grow with scroll: 0 at the top of the page, full once the hero has scrolled away.
      const progress = Math.min(1, Math.max(0, window.scrollY / size.height));
      motion.scale += (1 + SCROLL_GROWTH * progress - motion.scale) * (1 - Math.pow(0.85, steps));

      ripple.current = pointer.current ? Math.min(1, ripple.current + dt * 3) : ripple.current * Math.pow(0.9, steps);

      // Coalesce crosshair writes to the display cadence, even with a high-rate mouse.
      if (cursorDirty.current && pointer.current && crossRef.current) {
        const point = pointer.current;
        crossRef.current.style.transform = `translate(${point.x}px, ${point.y}px)`;
        cursorDirty.current = false;
      }

      renderer.render(frame(now));
      markReady();
    };
    const onVisibilityChange = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!document.hidden) raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      cancelAnimationFrame(raf);
    };
  }, [size, inView, reduced, edge]);

  useEffect(() => {
    const timers = flashTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const flash = () => {
    const stage = stageRef.current;
    if (reduced || !stage) return;
    flashTimers.current.forEach(clearTimeout);
    flashStart.current = performance.now();
    stage.removeAttribute("data-flash-fade");
    stage.setAttribute("data-flash", "");
    flashTimers.current = [
      window.setTimeout(() => {
        stage.removeAttribute("data-flash");
        stage.setAttribute("data-flash-fade", "");
      }, FLASH_HOLD_END),
      window.setTimeout(() => stage.removeAttribute("data-flash-fade"), FLASH_END),
    ];
  };

  const local = (event: { clientX: number; clientY: number }) => {
    const rect = stageRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onLink = (target: EventTarget) => target instanceof Element && target.closest("a, button") !== null;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const d = drag.current;
    if (d.active && event.pointerId === d.id) {
      const dx = (event.clientX - d.lastX) * DRAG_RAD_PER_PX;
      const dy = (event.clientY - d.lastY) * DRAG_RAD_PER_PX;
      d.lastX = event.clientX;
      d.lastY = event.clientY;
      if (Math.hypot(event.clientX - d.startX, event.clientY - d.startY) > 5) d.moved = true;
      rotation.current.y += dx;
      rotation.current.x += dy;
      rotation.current.vy = dx * RELEASE_KEEP;
      rotation.current.vx = dy * RELEASE_KEEP;
    }
    if (event.pointerType === "touch") return;
    const point = local(event);
    pointer.current = point;
    const stage = stageRef.current!;
    const showCursor = !onLink(event.target);
    if (stage.hasAttribute("data-cursor") !== showCursor) stage.toggleAttribute("data-cursor", showCursor);
    cursorDirty.current = true;
  };

  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    pointer.current = null;
    stageRef.current?.removeAttribute("data-cursor");
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.button !== 0 || onLink(event.target)) return;
    drag.current = {
      active: true,
      id: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    rotation.current.vx = rotation.current.vy = 0;
    // Mouse drags shouldn't select the hero text; touch keeps native scrolling (touch-action).
    if (event.pointerType === "mouse") event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== drag.current.id) return;
    drag.current.active = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (drag.current.moved) {
      drag.current.moved = false;
      return;
    }
    if (!onLink(event.target)) flash();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    flash();
  };

  return (
    <div
      ref={stageRef}
      data-hero-stage=""
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClick={onClick}
      className="group/stage relative touch-pan-y touch-pinch-zoom data-cursor:cursor-none"
    >
      {/* The field. Focusable so the flash works from the keyboard. */}
      <div
        role={reduced ? undefined : "button"}
        tabIndex={reduced ? undefined : 0}
        aria-label={reduced ? undefined : "Interactive 1-bit background. Press Enter to flash it cobalt."}
        aria-hidden={reduced || undefined}
        onKeyDown={onKeyDown}
        className="absolute inset-0 overflow-hidden focus-visible:outline-offset-[-4px]"
      >
        {/* Fades in on its first frame, in step with the hero's reveal. */}
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-(--duration-reveal) ease-raster [image-rendering:pixelated] data-ready:opacity-100"
        />
      </div>

      {/* Thin "+" crosshair that replaces the cursor over the field. */}
      <span
        ref={crossRef}
        aria-hidden
        data-hero-cross=""
        className="pointer-events-none absolute top-0 left-0 z-10 hidden group-data-cursor/stage:block"
      >
        <svg
          viewBox="0 0 16 16"
          className="-mt-2 -ml-2 size-4 text-ink"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <path d="M8 0v16M0 8h16" />
        </svg>
      </span>

      {children}
    </div>
  );
}
