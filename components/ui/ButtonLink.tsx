import type { ComponentPropsWithoutRef, ReactNode } from "react";

type ButtonLinkProps = Omit<ComponentPropsWithoutRef<"a">, "children"> & {
  variant?: "primary" | "secondary";
  /** Stretch to the full width of the container (Contact's "Send an Email"). */
  block?: boolean;
  children: ReactNode;
};

/** Rest and hover fills. The two variants swap fills on hover (spec v5.1 D, "Buttons"). */
const variants = {
  primary:
    "border-ink bg-ink text-white hover:bg-paper hover:text-ink focus-visible:bg-paper focus-visible:text-ink",
  secondary:
    "border-ink bg-transparent text-ink hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white",
} as const;

/**
 * Square button-style link. On hover or keyboard focus the label slides up
 * and a copy slides in from below while the fill swaps, in 260ms with the
 * reference's easing. Under reduced motion the global rule makes it instant.
 */
export function ButtonLink({
  variant = "primary",
  block = false,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const classes = [
    "group/button inline-flex h-10 items-center justify-center border px-4.5 font-display text-label font-semibold uppercase",
    "transition-colors duration-(--duration-base) ease-raster",
    variants[variant],
    block ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const slide =
    "block transition-transform duration-(--duration-base) ease-raster motion-reduce:transition-none";
  return (
    <a className={classes} {...props}>
      <span className="relative block overflow-hidden">
        <span
          className={`${slide} group-hover/button:-translate-y-full group-focus-visible/button:-translate-y-full`}
        >
          {children}
        </span>
        <span
          aria-hidden
          className={`${slide} absolute inset-0 translate-y-full group-hover/button:translate-y-0 group-focus-visible/button:translate-y-0`}
        >
          {children}
        </span>
      </span>
    </a>
  );
}
