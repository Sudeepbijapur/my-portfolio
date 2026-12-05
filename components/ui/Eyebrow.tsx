import type { ComponentPropsWithoutRef, ElementType } from "react";

type EyebrowProps<T extends ElementType> = {
  as?: T;
  /** "muted" is gray text (section labels); "strong" is ink text (hero). */
  tone?: "muted" | "strong" | "onDark";
} & ComponentPropsWithoutRef<T>;

const toneClass = {
  muted: "text-ink/75",
  strong: "text-ink font-medium",
  onDark: "text-muted-soft",
} as const;

/** Cobalt square followed by an uppercase, tracked label, e.g. "■ 01 · ABOUT". */
export function Eyebrow<T extends ElementType = "p">({
  as,
  tone = "muted",
  className,
  children,
  ...props
}: EyebrowProps<T>) {
  const Component = as ?? "p";
  const classes = [
    "flex items-center gap-2.5 font-display text-label uppercase",
    toneClass[tone],
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Component className={classes} {...props}>
      <span aria-hidden className="size-1.5 shrink-0 bg-accent" />
      <span>{children}</span>
    </Component>
  );
}
