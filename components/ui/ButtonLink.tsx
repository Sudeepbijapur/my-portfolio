import type { ComponentPropsWithoutRef } from "react";

type ButtonLinkProps = ComponentPropsWithoutRef<"a"> & {
  variant?: "primary" | "secondary";
  /** Stretch to the full width of the container (Contact's "Send an Email"). */
  block?: boolean;
};

const variants = {
  primary: "border-ink bg-ink text-white",
  secondary: "border-ink bg-transparent text-ink",
} as const;

/**
 * Square button-style link. Phase 2 is static; the two-label slide and the
 * fill swap on hover arrive in Phase 3.
 */
export function ButtonLink({
  variant = "primary",
  block = false,
  className,
  ...props
}: ButtonLinkProps) {
  const classes = [
    "inline-flex h-10 items-center justify-center border px-4.5 font-display text-label font-semibold uppercase",
    variants[variant],
    block ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <a className={classes} {...props} />;
}
