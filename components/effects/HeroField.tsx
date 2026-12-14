"use client";

import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { HeroFieldRenderer, HERO_PIXEL_SIZE, type HeroClickRipple } from "@/lib/dither/heroField";
import { useCanvasSize, useInView, useReducedMotion } from "./hooks";
import { ReferenceHeroRenderer, type ReferenceHeroState } from "@/lib/dither/referenceHero";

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
/** Cobalt hover transition: build 0.25s, fade 0.5s. */
const FLASH_IN = 250;
const FLASH_OUT = 500;
const CLICK_RIPPLE_MS = 850;
/** Below the desktop breakpoint (1200px) the field uses its narrow layout; below 810px, its phone variant. */
const NARROW_BELOW = 1200;
const PHONE_BELOW = 810;

type CobaltTransition = { from: number; target: number; startedAt: number };

function cobaltAmount(transition: CobaltTransition, now: number, reduced: boolean) {
  if (reduced) return transition.target;
  const duration = transition.target ? FLASH_IN : FLASH_OUT;
  const progress = Math.min(1, Math.max(0, (now - transition.startedAt) / duration));
  return transition.from + (transition.target - transition.from) * progress;
}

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
 * - Clicking / right-clicking the field, or Enter / Space, sends a blue dotted
 *   ring outward. Hovering or keyboard-focusing Say Hello turns the hero cobalt.
 *
 * The field redraws only while on screen. Under reduced motion it draws one
 * still frame, keeps the normal cursor, and has no animated drag or ripple.
 */
export function HeroField({ edge, children }: HeroFieldProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const crossRef = useRef<HTMLSpanElement>(null);
  const size = useCanvasSize(fieldRef, "0px");
  const inView = useInView(fieldRef);
  const reduced = useReducedMotion();

  // Interaction state lives in refs: it changes every frame and never needs a re-render.
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const cursorPoint = useRef<{ x: number; y: number } | null>(null);
  const cursorDirty = useRef(false);
  const animation = useRef({ time: 0, scale: 1, speed: 1 });
  const referenceRotation = useRef({ x: 0.36, y: 0.52, vx: 0, vy: 0 });
  const referencePointer = useRef<{ x: number; y: number } | null>(null);
  const referenceRipple = useRef(0);
  const ripple = useRef(0);
  const rotation = useRef({ x: BASE_TILT, y: 0.6, vx: 0, vy: 0 });
  const drag = useRef({ active: false, id: -1, lastX: 0, lastY: 0, startX: 0, startY: 0, moved: false, touch: false });
  const cobalt = useRef<CobaltTransition>({ from: 0, target: 0, startedAt: 0 });
  const clickRipples = useRef<(HeroClickRipple & { startedAt: number })[]>([]);
  const drawStill = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!size || !canvas) return;
    const narrow = window.innerWidth < NARROW_BELOW;
    const renderer = narrow
      ? new ReferenceHeroRenderer(canvas, size.width, size.height)
      : new HeroFieldRenderer(canvas, size.width, size.height);
    const markReady = () => {
      if (!canvas.hasAttribute("data-ready")) canvas.setAttribute("data-ready", "");
    };
    const phone = window.innerWidth < PHONE_BELOW;
    let textRight = measureTextRight(stageRef.current!);
    let scrollHeight = narrow ? stageRef.current!.offsetHeight : size.height;
    const rot = narrow ? referenceRotation.current : rotation.current;
    // Preserve phase and scroll easing when a resize rebuilds the canvas.
    const motion = animation.current;

    const frame = (now: number): ReferenceHeroState => {
      const ripples = clickRipples.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].progress = (now - ripples[i].startedAt) / CLICK_RIPPLE_MS;
        if (ripples[i].progress >= 1) ripples.splice(i, 1);
      }
      return {
        time: motion.time,
        rotX: rot.x,
        rotY: rot.y,
        scale: motion.scale,
        pointer: narrow ? referencePointer.current : pointer.current,
        ripple: narrow ? referenceRipple.current : ripple.current,
        flash: cobaltAmount(cobalt.current, now, reduced),
        clickRipples: ripples,
        edge,
        narrow,
        phone,
        textRight,
        pixelSize: HERO_PIXEL_SIZE,
      };
    };

    const still = () => renderer.render({ ...frame(performance.now()), pointer: null, ripple: 0, clickRipples: [] });
    drawStill.current = null;
    let cancelled = false;
    // Web fonts change the text's width, so measure again once they've loaded.
    document.fonts?.ready.then(() => {
      if (cancelled || !stageRef.current) return;
      textRight = measureTextRight(stageRef.current);
      scrollHeight = narrow ? stageRef.current.offsetHeight : size.height;
      if (reduced || !inView) still();
    });

    if (reduced || !inView) {
      drawStill.current = still;
      still();
      markReady();
      return () => {
        cancelled = true;
        drawStill.current = null;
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
      if (narrow) {
        motion.speed += ((pointer.current ? 1.18 : 1) - motion.speed) * (1 - Math.pow(0.92, steps));
        motion.time += dt * motion.speed;
        const point = referencePointer.current ?? { x: size.width * 0.65, y: size.height * 0.5 };
        const target = pointer.current ?? point;
        const ease = 1 - Math.pow(0.82, steps);
        point.x += (target.x - point.x) * ease;
        point.y += (target.y - point.y) * ease;
        referencePointer.current = point;
        referenceRipple.current += ((pointer.current ? 1 : 0) - referenceRipple.current) * (1 - Math.pow(0.88, steps));
      } else {
        motion.time += dt;
      }
      if (!drag.current.active) {
        rot.x += rot.vx * steps;
        rot.y += rot.vy * steps;
        const decay = Math.pow(SPIN_DECAY, steps);
        rot.vx *= decay;
        rot.vy *= decay;
        if (!narrow) rot.y += IDLE_SPIN * dt;
        // Ease the tilt back toward rest once the spin has died down.
        if (!narrow && Math.abs(rot.vx) < 0.001) rot.x += (BASE_TILT - rot.x) * (1 - Math.pow(0.98, steps));
      }

      // Grow with scroll: 0 at the top of the page, full once the hero has scrolled away.
      // Keep the desktop scroll response; the small-screen canvas now has its
      // own height, so use the full hero for the same scroll-growth timeline.
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollHeight));
      motion.scale += (1 + SCROLL_GROWTH * progress - motion.scale) * (1 - Math.pow(0.85, steps));

      ripple.current = pointer.current ? Math.min(1, ripple.current + dt * 3) : ripple.current * Math.pow(0.9, steps);

      // Coalesce crosshair writes to the display cadence, even with a high-rate mouse.
      if (cursorDirty.current && cursorPoint.current && crossRef.current) {
        const point = cursorPoint.current;
        crossRef.current.style.transform = `translate(${point.x}px, ${point.y}px)`;
        cursorDirty.current = false;
      }

      renderer.render(frame(now));
      markReady();
    };
    const onVisibilityChange = () => {
      cancelAnimationFrame(raf);
      const d = drag.current;
      if (document.hidden && d.touch && d.active) {
        const id = d.id;
        d.active = false;
        d.id = -1;
        d.moved = true;
        rot.vx = rot.vy = 0;
        if (stageRef.current?.hasPointerCapture(id)) stageRef.current.releasePointerCapture(id);
      }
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
    const stage = stageRef.current;
    const cta = stage?.querySelector<HTMLAnchorElement>('[data-hero-cta="secondary"]');
    if (!stage || !cta) return;
    let hovered = false;
    let focused = false;
    let fadeTimer = 0;
    const update = () => {
      const target = hovered || focused ? 1 : 0;
      if (cobalt.current.target === target) return;
      const now = performance.now();
      cobalt.current = { from: cobaltAmount(cobalt.current, now, reduced), target, startedAt: now };
      clearTimeout(fadeTimer);
      if (target) {
        stage.removeAttribute("data-flash-fade");
        stage.setAttribute("data-flash", "");
      } else {
        stage.removeAttribute("data-flash");
        stage.setAttribute("data-flash-fade", "");
        fadeTimer = window.setTimeout(() => stage.removeAttribute("data-flash-fade"), reduced ? 0 : FLASH_OUT);
      }
      drawStill.current?.();
    };
    const enter = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovered = true;
      update();
    };
    const leave = () => { hovered = false; update(); };
    const focus = () => { focused = cta.matches(":focus-visible"); update(); };
    const blur = () => { focused = false; update(); };
    cta.addEventListener("pointerenter", enter);
    cta.addEventListener("pointerleave", leave);
    cta.addEventListener("focus", focus);
    cta.addEventListener("blur", blur);
    return () => {
      clearTimeout(fadeTimer);
      cta.removeEventListener("pointerenter", enter);
      cta.removeEventListener("pointerleave", leave);
      cta.removeEventListener("focus", focus);
      cta.removeEventListener("blur", blur);
    };
  }, [reduced]);

  const local = (event: { clientX: number; clientY: number }) => {
    const rect = stageRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onLink = (target: EventTarget) => target instanceof Element && target.closest("a, button") !== null;

  // On compact layouts, dragging/tapping belongs to the dedicated visual;
  // selecting copy and scrolling over text remain native interactions.
  const onField = (target: EventTarget) =>
    window.innerWidth >= NARROW_BELOW || (target instanceof Node && fieldRef.current?.contains(target));

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const d = drag.current;
    if (event.pointerType === "touch" && (!d.active || event.pointerId !== d.id)) return;
    if (!drag.current.active && !onField(event.target)) {
      pointer.current = null;
      stageRef.current?.removeAttribute("data-cursor");
      return;
    }
    const rot = window.innerWidth < NARROW_BELOW ? referenceRotation.current : rotation.current;
    if (d.active && event.pointerId === d.id) {
      if (d.touch && !d.moved) {
        const travelX = Math.abs(event.clientX - d.startX);
        const travelY = Math.abs(event.clientY - d.startY);
        if (Math.max(travelX, travelY) < 8) return;
        if (travelY >= travelX) {
          // Yield vertical intent to native scrolling without rotating the ring.
          d.active = false;
          d.id = -1;
          d.moved = true;
          return;
        }
        d.moved = true;
        rot.vx = rot.vy = 0;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      const dx = (event.clientX - d.lastX) * DRAG_RAD_PER_PX;
      const dy = d.touch ? 0 : (event.clientY - d.lastY) * DRAG_RAD_PER_PX;
      d.lastX = event.clientX;
      d.lastY = event.clientY;
      if (Math.hypot(event.clientX - d.startX, event.clientY - d.startY) > 5) d.moved = true;
      rot.y += dx;
      rot.x += dy;
      rot.vy = dx * RELEASE_KEEP;
      rot.vx = dy * RELEASE_KEEP;
    }
    if (event.pointerType === "touch") return;
    const point = local(event);
    cursorPoint.current = point;
    if (window.innerWidth < NARROW_BELOW) {
      const rect = fieldRef.current!.getBoundingClientRect();
      pointer.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    } else {
      pointer.current = point;
    }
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
    const touch = event.pointerType === "touch";
    if (reduced || event.button !== 0 || onLink(event.target) || (!touch && !onField(event.target))) return;
    if (touch && (event.isPrimary === false || drag.current.active)) return;
    drag.current = {
      active: true,
      id: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      touch,
    };
    // The mobile copy sits above the field: track its bubbled touches too.
    // Capture only after horizontal intent; pan-y and pinch zoom stay native.
    if (touch) return;
    const rot = window.innerWidth < NARROW_BELOW ? referenceRotation.current : rotation.current;
    rot.vx = rot.vy = 0;
    // Mouse drags shouldn't select the hero text; touch keeps native scrolling (touch-action).
    if (event.pointerType === "mouse") event.preventDefault();
    const captureTarget = window.innerWidth < NARROW_BELOW ? fieldRef.current! : event.currentTarget;
    captureTarget.setPointerCapture(event.pointerId);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== drag.current.id) return;
    drag.current.active = false;
    if (drag.current.touch) {
      drag.current.id = -1;
      if (event.type !== "pointerup") {
        const rot = window.innerWidth < NARROW_BELOW ? referenceRotation.current : rotation.current;
        rot.vx = rot.vy = 0;
        drag.current.moved = true;
      }
    }
    const captureTarget = fieldRef.current?.hasPointerCapture(event.pointerId) ? fieldRef.current : event.currentTarget;
    if (captureTarget.hasPointerCapture(event.pointerId)) {
      captureTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if (drag.current.moved) {
      drag.current.moved = false;
      return;
    }
    if (!onLink(event.target) && onField(event.target)) addClickRipple(local(event));
  };

  const addClickRipple = (point: { x: number; y: number }) => {
    const field = fieldRef.current;
    if (reduced || !field) return;
    // Normalized coordinates keep existing ripples stable when the canvas resizes.
    if (clickRipples.current.length >= 4) clickRipples.current.shift();
    clickRipples.current.push({
      x: point.x / field.clientWidth,
      y: point.y / field.clientHeight,
      progress: 0,
      startedAt: performance.now(),
    });
  };

  const onContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    if (reduced || onLink(event.target) || !onField(event.target)) return;
    event.preventDefault();
    addClickRipple(local(event));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    addClickRipple({ x: fieldRef.current!.clientWidth / 2, y: fieldRef.current!.clientHeight / 2 });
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
      onLostPointerCapture={(event) => {
        if (event.pointerType === "touch" && !event.currentTarget.hasPointerCapture(event.pointerId)) endDrag(event);
      }}
      onClick={onClick}
      onContextMenu={onContextMenu}
      className="group/stage relative touch-pan-y touch-pinch-zoom data-cursor:cursor-none"
    >
      {/* The field. Focusable so the click ripple also works from the keyboard. */}
      <div
        ref={fieldRef}
        data-hero-viewport=""
        data-edge={edge || undefined}
        role={reduced ? undefined : "button"}
        tabIndex={reduced ? undefined : 0}
        aria-label={reduced ? undefined : "Interactive 1-bit background. Press Enter or Space to send a blue ripple."}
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
