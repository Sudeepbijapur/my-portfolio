import type { CSSProperties, ReactNode } from "react";
import type { PlateVariant } from "@/content/site";

/*
 * Abstract grayscale renders (spec v5.1, decision D1). Phase 2 draws them as
 * static CSS gradients. In Phase 4 they become the base image that the loupe
 * and the FULL 1-BIT toggle dither.
 */
const renders: Record<PlateVariant | "portrait", CSSProperties> = {
  // Horizontal bands, like rows of a scanned document.
  bands: {
    backgroundColor: "#d9d9d6",
    backgroundImage: [
      "radial-gradient(120% 90% at 78% 20%, rgb(255 255 255 / 0.75), transparent 60%)",
      "linear-gradient(180deg, transparent 0 22%, #2a2a2c 22% 23%, transparent 23% 100%)",
      "repeating-linear-gradient(180deg, #8d8d8f 0 6px, transparent 6px 18px)",
      "linear-gradient(90deg, #c4c4c1 0 28%, #ebebe8 28% 100%)",
    ].join(","),
    backgroundSize: "100% 100%, 100% 100%, 62% 54%, 100% 100%",
    backgroundPosition: "0 0, 0 0, 74% 70%, 0 0",
    backgroundRepeat: "no-repeat",
  },
  // Concentric rings around an off-centre point.
  rings: {
    backgroundColor: "#cfcfcc",
    backgroundImage: [
      "radial-gradient(70% 70% at 30% 75%, rgb(255 255 255 / 0.6), transparent 70%)",
      "repeating-radial-gradient(circle at 62% 46%, #232325 0 3px, transparent 3px 22px)",
      "radial-gradient(circle at 62% 46%, #f2f2ef 0 30%, #a9a9a6 70%)",
    ].join(","),
  },
  // A grid of blocks, like stacked records.
  grid: {
    backgroundColor: "#e4e4e1",
    backgroundImage: [
      "radial-gradient(90% 80% at 20% 15%, rgb(255 255 255 / 0.7), transparent 60%)",
      "linear-gradient(90deg, rgb(17 17 17 / 0.85) 0 2px, transparent 2px)",
      "linear-gradient(180deg, rgb(17 17 17 / 0.85) 0 2px, transparent 2px)",
      "linear-gradient(135deg, #9b9b98, #e9e9e6)",
    ].join(","),
    backgroundSize: "100% 100%, 48px 48px, 48px 48px, 100% 100%",
  },
  // Diagonal strips, like a seating layout seen at an angle.
  diagonal: {
    backgroundColor: "#d6d6d3",
    backgroundImage: [
      "radial-gradient(80% 90% at 85% 85%, rgb(255 255 255 / 0.7), transparent 65%)",
      "repeating-linear-gradient(135deg, #3a3a3c 0 14px, #e8e8e5 14px 40px)",
    ].join(","),
  },
  // A lit sphere on a soft ground, standing in for the portrait.
  portrait: {
    backgroundColor: "#e2e2df",
    backgroundImage: [
      "radial-gradient(circle at 42% 36%, #fafaf8 0 6%, #bdbdba 30%, #4a4a4c 58%, transparent 59%)",
      "radial-gradient(120% 60% at 50% 105%, #1d1d1f 0 45%, transparent 46%)",
      "linear-gradient(180deg, #f2f2ef, #c9c9c6)",
    ].join(","),
  },
};

type AbstractPlateProps = {
  variant: PlateVariant | "portrait";
  className?: string;
  /** Tags and other overlays drawn on top of the render. */
  children?: ReactNode;
  /** Draw the four corner squares (they turn cobalt when the card is hovered). */
  corners?: boolean;
};

export function AbstractPlate({ variant, className, children, corners = true }: AbstractPlateProps) {
  return (
    <div className={["relative overflow-hidden", className].filter(Boolean).join(" ")}>
      <div aria-hidden className="absolute inset-0 grayscale" style={renders[variant]} />
      {corners && (
        <>
          <span aria-hidden className="absolute top-2 left-2 size-1.5 bg-ink transition-colors group-hover:bg-accent" />
          <span aria-hidden className="absolute top-2 right-2 size-1.5 bg-ink transition-colors group-hover:bg-accent" />
          <span aria-hidden className="absolute bottom-2 left-2 size-1.5 bg-ink transition-colors group-hover:bg-accent" />
          <span aria-hidden className="absolute right-2 bottom-2 size-1.5 bg-ink transition-colors group-hover:bg-accent" />
        </>
      )}
      {children}
    </div>
  );
}
