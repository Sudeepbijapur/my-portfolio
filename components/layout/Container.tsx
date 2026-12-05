import type { ComponentPropsWithoutRef, ElementType } from "react";

type ContainerProps<T extends ElementType> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

/**
 * Horizontal gutters shared by every section: 20px on phone, 32px on tablet,
 * 48px on desktop (set by --gutter in globals.css).
 * The reference fills the full width at about 1280px. Behavior on wider
 * screens hasn't been seen, so content isn't capped yet (unverified).
 */
export function Container<T extends ElementType = "div">({
  as,
  className,
  ...props
}: ContainerProps<T>) {
  const Component = as ?? "div";
  const classes = ["w-full px-(--gutter)", className].filter(Boolean).join(" ");
  return <Component className={classes} {...props} />;
}
