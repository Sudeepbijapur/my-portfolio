import type { ComponentPropsWithoutRef } from "react";

/** Section backgrounds from spec v5.1, section B. */
const tones = {
  paper: "bg-paper text-ink",
  surface: "bg-surface text-ink",
  dark: "bg-dark text-white",
  ink: "bg-ink text-white",
} as const;

export type SectionTone = keyof typeof tones;

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  tone?: SectionTone;
  /** Draw the full-width 1px rule that separates sections. Defaults to true. */
  rule?: boolean;
};

export function Section({
  tone = "paper",
  rule = true,
  className,
  ...props
}: SectionProps) {
  const classes = [tones[tone], rule ? "border-t border-ink" : "", className]
    .filter(Boolean)
    .join(" ");
  return <section className={classes} {...props} />;
}
