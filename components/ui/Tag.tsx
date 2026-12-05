import type { ComponentPropsWithoutRef } from "react";

type TagProps = ComponentPropsWithoutRef<"span"> & {
  /** "boxed": white with a 1px border. "accent": filled cobalt. "ink": filled black. */
  variant?: "boxed" | "accent" | "ink";
};

const variants = {
  boxed: "border border-ink bg-white text-ink",
  accent: "bg-accent text-white",
  ink: "bg-ink text-white",
} as const;

/** Square-cornered label, e.g. "01 · BACKEND & OCR" or "FULL 1-BIT". */
export function Tag({ variant = "boxed", className, ...props }: TagProps) {
  const classes = [
    "inline-flex items-center gap-1.5 px-2.5 py-1.5 font-display text-micro font-semibold uppercase",
    variants[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <span className={classes} {...props} />;
}
