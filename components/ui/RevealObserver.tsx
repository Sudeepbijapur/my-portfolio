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
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Also reveal anything a fast jump (an anchor link, Home/End) skipped past.
          const passed = entry.boundingClientRect.bottom < 0;
          if (!entry.isIntersecting && !passed) continue;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }
      },
      // Fires once an element's top is 8% of the viewport above the bottom edge.
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    document.querySelectorAll("[data-reveal]:not([data-revealed])").forEach((el) => observer.observe(el));
    root.setAttribute("data-reveal-ready", "");
    return () => {
      observer.disconnect();
      root.removeAttribute("data-reveal-ready");
    };
  }, []);

  return null;
}
