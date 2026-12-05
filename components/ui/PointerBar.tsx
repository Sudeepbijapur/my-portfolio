"use client";

import { useState, type PointerEvent, type ReactNode } from "react";

type PointerBarProps = {
  /** Number of columns; the bar is one column wide. */
  columns: number;
  className?: string;
  /** The <li> columns. Each needs data-column="0", "1", … */
  children: ReactNode;
};

/**
 * List of columns with a cobalt bar on its top edge (Approach, spec v5.1 D).
 * The bar rests on column 1 and slides to the column under a mouse or pen
 * pointer, returning to column 1 when the pointer leaves. Touch input leaves
 * it in place. The bar is decorative, so it is hidden from assistive
 * technology, and shows only where the columns sit side by side (desktop).
 */
export function PointerBar({ columns, className, children }: PointerBarProps) {
  const [active, setActive] = useState(0);

  const onPointerOver = (event: PointerEvent<HTMLOListElement>) => {
    if (event.pointerType === "touch") return;
    const column = (event.target as Element).closest<HTMLElement>("[data-column]");
    if (column) setActive(Number(column.dataset.column));
  };

  return (
    <ol
      className={["relative", className].filter(Boolean).join(" ")}
      onPointerOver={onPointerOver}
      onPointerLeave={() => setActive(0)}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-px left-0 z-10 hidden h-[3px] bg-accent transition-transform duration-(--duration-slide) ease-raster desktop:block"
        style={{ width: `${100 / columns}%`, transform: `translateX(${active * 100}%)` }}
      />
      {children}
    </ol>
  );
}
