import type { ReactNode } from "react";

export type AccordionRow = {
  index: string;
  title: string;
  meta: string;
  content?: ReactNode;
};

type AccordionProps = {
  rows: AccordionRow[];
  /**
   * "boxed": 1px border all round, open row filled white (Skills).
   * "ruled": rules between rows only, no fill (Experience).
   */
  variant: "boxed" | "ruled";
};

/**
 * Accordion built on native <details>, with the first row open: keyboard
 * and screen reader support come from the browser, and it works without
 * JavaScript. Rows open and close over 0.3s where the browser can animate
 * <details> (globals.css, .accordion-item); elsewhere they open instantly.
 */
export function Accordion({ rows, variant }: AccordionProps) {
  const boxed = variant === "boxed";
  return (
    <div className={boxed ? "border border-ink" : "border-t border-ink"}>
      {rows.map((row, i) => (
        <details
          key={row.index}
          open={i === 0}
          className={[
            "accordion-item group transition-colors duration-(--duration-accordion) ease-raster",
            // Boxed: the outer border closes the last row. Ruled: every row ends with a rule.
            i < rows.length - 1 || !boxed ? "border-b border-ink" : "",
            boxed ? "open:bg-white" : "",
          ].join(" ")}
        >
          <summary className="grid cursor-pointer list-none grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 px-2.5 tablet:grid-cols-[2.75rem_minmax(0,1fr)_auto] py-6 desktop:py-7 [&::-webkit-details-marker]:hidden">
            <span className="font-display text-label text-ink/70">{row.index}</span>
            <span>
              <span className="block font-display text-heading text-balance">{row.title}</span>
              <span className="mt-1.5 block font-display text-label font-medium tracking-[0.02em] text-ink/80 normal-case">
                {keepSeparators(row.meta)}
              </span>
            </span>
            <AccordionIcon />
          </summary>
          {row.content && (
            <div className="pr-4 pb-7 pl-[3.375rem] text-body text-muted tablet:pr-14 tablet:pl-[3.875rem]">{row.content}</div>
          )}
        </details>
      ))}
    </div>
  );
}

/**
 * Keeps each " · " separator on the line before the item that follows it, so a
 * wrapped list never starts a line with a dot.
 */
function keepSeparators(text: string) {
  return text.replaceAll(" · ", " · ");
}

/**
 * Open: cobalt diamond with a white ×. Closed: outlined square with +.
 * The two states cross-fade, with the square turning into the diamond.
 */
function AccordionIcon() {
  const swap = "transition-[opacity,rotate,scale] duration-(--duration-accordion) ease-raster";
  return (
    <span aria-hidden className="relative mr-1 grid size-8 place-items-center">
      {/* Closed: outlined square with + */}
      <span
        className={`${swap} absolute grid size-5.5 place-items-center border border-ink bg-white group-open:scale-75 group-open:rotate-45 group-open:opacity-0`}
      >
        <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M5 0v10M0 5h10" />
        </svg>
      </span>
      {/* Open: cobalt diamond with a white × */}
      <span
        className={`${swap} absolute grid size-[1.375rem] scale-75 place-items-center bg-accent opacity-0 group-open:scale-100 group-open:rotate-45 group-open:opacity-100`}
      >
        <svg viewBox="0 0 10 10" className="size-2.5 -rotate-45 text-white" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M1 1l8 8M9 1l-8 8" />
        </svg>
      </span>
    </span>
  );
}
