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
 * Static accordion built on native <details>, with the first row open.
 * It works without JavaScript; the animated open and close arrives in Phase 3.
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
            "group",
            // Boxed: the outer border closes the last row. Ruled: every row ends with a rule.
            i < rows.length - 1 || !boxed ? "border-b border-ink" : "",
            boxed ? "open:bg-white" : "",
          ].join(" ")}
        >
          <summary className="grid cursor-pointer list-none grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-3 px-2.5 py-6 desktop:py-7 [&::-webkit-details-marker]:hidden">
            <span className="font-display text-label text-ink/70">{row.index}</span>
            <span>
              <span className="block font-display text-heading">{row.title}</span>
              <span className="mt-1.5 block font-display text-label font-medium tracking-[0.02em] text-ink/80 normal-case">
                {row.meta}
              </span>
            </span>
            <AccordionIcon />
          </summary>
          {row.content && (
            <div className="pr-14 pb-7 pl-[3.875rem] text-body text-muted">{row.content}</div>
          )}
        </details>
      ))}
    </div>
  );
}

/** Open: cobalt diamond with a white ×. Closed: outlined square with +. */
function AccordionIcon() {
  return (
    <span aria-hidden className="relative mr-1 grid size-8 place-items-center">
      {/* Closed: outlined square with + */}
      <span className="absolute grid size-5.5 place-items-center border border-ink bg-white group-open:hidden">
        <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M5 0v10M0 5h10" />
        </svg>
      </span>
      {/* Open: cobalt diamond with a white × */}
      <span className="absolute hidden size-[1.375rem] rotate-45 bg-accent group-open:block" />
      <svg viewBox="0 0 10 10" className="absolute hidden size-2.5 text-white group-open:block" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M1 1l8 8M9 1l-8 8" />
      </svg>
    </span>
  );
}
