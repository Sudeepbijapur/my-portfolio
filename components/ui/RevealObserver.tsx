"use client";

import { useEffect } from "react";

/**
 * Marks [data-reveal] elements with data-revealed as they scroll into view,
 * once each. The fade and rise themselves are CSS (globals.css). Setting
 * data-reveal-ready on <html> cancels the CSS failsafe that would otherwise
 * show everything after 3s.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    const pending = new Set<Element>();
    const show = (el: Element) => {
      el.setAttribute("data-revealed", "");
      observer.unobserve(el);
      pending.delete(el);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        let revealed = false;
        for (const entry of entries) {
          // Elements already above the viewport (a restored scroll position) show at once.
          if (!entry.isIntersecting && entry.boundingClientRect.bottom >= 0) continue;
          show(entry.target);
          revealed = true;
        }
        // An instant jump (scrolling without smooth scroll) can carry elements from below the
        // viewport to above it without their ever intersecting, so the observer never reports
        // them. Whenever something reveals, also show anything still pending above the viewport.
        if (revealed) {
          for (const el of [...pending]) if (el.getBoundingClientRect().bottom < 0) show(el);
        }
      },
      // Fires once an element's top is 8% of the viewport above the bottom edge.
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    document.querySelectorAll("[data-reveal]:not([data-revealed])").forEach((el) => {
      pending.add(el);
      observer.observe(el);
    });
    root.setAttribute("data-reveal-ready", "");
    return () => {
      observer.disconnect();
      root.removeAttribute("data-reveal-ready");
    };
  }, []);

  return null;
}
