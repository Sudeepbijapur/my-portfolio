"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";

export type MenuLink = { label: string; href: string };

type SiteMenuProps = {
  /** The wordmark link, rendered on the left of the top bar. */
  brand: ReactNode;
  links: readonly MenuLink[];
};

/** Page regions made inert while the menu covers them. */
const BACKGROUND = "body > a, body > main, body > footer";

/**
 * Fixed top bar with the MENU [ + ] button and the menu it opens (spec v5.1
 * B1 and D, "Menu": a minimal full-screen overlay of the section links; the
 * reference's own menu is UNVERIFIED, so no curtain effect is added).
 *
 * Semantics: a disclosure. The button keeps its name and reports its state
 * with aria-expanded; the menu is a labelled <nav> placed right after the
 * header, so Tab moves from the button into the links. While it's open the
 * page behind is inert and doesn't scroll, so focus stays in the top bar and
 * the menu. Escape closes it and returns focus to the button. Choosing a
 * section closes the menu, scrolls to the section and moves focus there.
 *
 * The overlay is a sibling of the header rather than a child, because the
 * header's backdrop blur would otherwise become its containing block.
 */
export function SiteMenu({ brand, links }: SiteMenuProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Make the background inert and stop it scrolling while open. A layout effect,
  // so it's undone before a section link scrolls the page.
  useLayoutEffect(() => {
    if (!open) return;
    const background = [...document.querySelectorAll<HTMLElement>(BACKGROUND)];
    background.forEach((el) => (el.inert = true));
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      background.forEach((el) => (el.inert = false));
      root.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const goTo = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return; // Let the browser handle it.
    event.preventDefault();
    setOpen(false);
    // After React has closed the menu and restored scrolling.
    requestAnimationFrame(() => {
      history.pushState(null, "", href);
      // Smooth unless reduced motion is on (the scroll-behavior rule in globals.css decides).
      target.scrollIntoView({ block: "start" });
      // Move focus to the section so keyboard and screen-reader users continue from there.
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-40 border-b border-hairline bg-paper/95 backdrop-blur-sm"
        // The wordmark link (#top) also closes the menu.
        onClick={(event) => {
          if (open && event.target instanceof Element && event.target.closest("a")) setOpen(false);
        }}
      >
        <div className="flex h-(--topbar-height) items-center justify-between px-(--gutter) max-desktop:gap-3 max-[24rem]:gap-2">
          {brand}
          <div className="flex shrink-0 items-center gap-2 max-[24rem]:gap-1.5">
            <a
              href="/Sudeep_Bijapur_Resume.pdf"
              download="Sudeep_Bijapur_Resume.pdf"
              aria-label="Download resume (PDF)"
              className="flex h-[1.875rem] max-desktop:min-h-11 items-center gap-3 border border-ink px-3.5 max-[30rem]:gap-2 max-[30rem]:px-2 font-brand text-label font-medium uppercase transition-colors duration-(--duration-base) ease-raster hover:bg-ink hover:text-white"
            >
              Resume
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" className="size-3.5 shrink-0 -translate-y-px">
                <path d="M8 2v8m-3-3 3 3 3-3M3 11v3h10v-3" />
              </svg>
            </a>
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((value) => !value)}
              className="group/menu flex h-[1.875rem] max-desktop:min-h-11 max-desktop:shrink-0 items-center gap-3 border border-ink px-3.5 font-brand text-label font-medium uppercase transition-colors duration-(--duration-base) ease-raster hover:bg-ink hover:text-white aria-expanded:bg-ink aria-expanded:text-white"
            >
              Menu
              <span aria-hidden className="tracking-[0.2em]">
                [
                <span className="inline-block transition-transform duration-(--duration-base) ease-raster group-aria-expanded/menu:rotate-45">
                  +
                </span>
                ]
              </span>
            </button>
          </div>
        </div>
      </header>

      <nav
        id="site-menu"
        aria-label="Sections"
        data-open={open || undefined}
        className="invisible fixed inset-x-0 top-(--topbar-height) bottom-0 z-30 overflow-y-auto max-desktop:overscroll-contain bg-paper opacity-0 transition-[opacity,visibility] duration-(--duration-base) ease-raster data-open:visible data-open:opacity-100"
      >
        <ol className="border-t border-ink px-(--gutter) pt-6 pb-10 max-desktop:pb-[max(2.5rem,env(safe-area-inset-bottom))] tablet:pt-10">
          {links.map((link, i) => (
            <li key={link.href} className="border-b border-ink">
              <a
                href={link.href}
                onClick={(event) => goTo(event, link.href)}
                className="group/link flex items-center gap-4 py-5 tablet:gap-8 tablet:py-6"
              >
                <span className="w-8 shrink-0 font-brand text-label text-ink/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 font-display text-[clamp(2rem,6vw,var(--text-title))] leading-(--text-title--line-height) font-medium tracking-(--text-title--letter-spacing) transition-colors duration-(--duration-fast) ease-raster group-hover/link:text-accent">
                  {link.label}
                </span>
                <span
                  aria-hidden
                  className="text-heading transition-[translate,color] duration-(--duration-fast) ease-raster group-hover/link:translate-x-1 group-hover/link:text-accent"
                >
                  →
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
