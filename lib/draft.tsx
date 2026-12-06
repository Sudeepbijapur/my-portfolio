import { Fragment, type ComponentPropsWithoutRef, type CSSProperties, type ElementType } from "react";

/**
 * Copy waiting for approval. Spec v5.1, section A: DRAFT copy has
 * `approved: false` and doesn't render in production until it's approved.
 */
export type Copy = {
  text: string;
  approved: boolean;
};

/** Mark copy as a draft. Switch it to approved() once it's been approved. */
export const draft = (text: string): Copy => ({ text, approved: false });

/** Copy that has been approved for the public site. */
export const approved = (text: string): Copy => ({ text, approved: true });

/**
 * Drafts are visible in `next dev`. In a production build they're hidden
 * unless SHOW_DRAFTS=1 is set, which is for previewing only, never deployment.
 */
export const SHOW_DRAFTS =
  process.env.NODE_ENV !== "production" || process.env.SHOW_DRAFTS === "1";

/** True if this copy should render. */
export function isVisible(copy: Copy | undefined): copy is Copy {
  return Boolean(copy && (copy.approved || SHOW_DRAFTS));
}

type DraftTextProps<T extends ElementType> = {
  as?: T;
  copy: Copy | undefined;
  /**
   * Reveal the text word by word (see globals.css). A number offsets the
   * stagger, for headings split over several lines.
   */
  words?: boolean | number;
} & Omit<ComponentPropsWithoutRef<T>, "children">;

/**
 * Renders a piece of copy, or nothing if it's an unapproved draft and
 * drafts are hidden. Visible drafts get a dashed outline (data-draft) so
 * they're easy to spot while reviewing.
 */
export function DraftText<T extends ElementType = "span">({
  as,
  copy,
  words,
  ...props
}: DraftTextProps<T>) {
  if (!isVisible(copy)) return null;
  const Component = as ?? "span";
  const split = words !== undefined && words !== false;
  return (
    <Component
      data-draft={copy.approved ? undefined : ""}
      data-reveal={split ? "words" : undefined}
      {...props}
    >
      {split ? <RevealWords text={copy.text} start={typeof words === "number" ? words : 0} /> : copy.text}
    </Component>
  );
}

/** Number of words in a piece of copy, for offsetting the next line's stagger. */
export const wordCount = (copy: Copy) => copy.text.split(/\s+/).filter(Boolean).length;

/**
 * Text split into words for the word-by-word reveal. Screen readers get the
 * whole text once; the animated words are hidden from them.
 */
export function RevealWords({ text, start = 0 }: { text: string; start?: number }) {
  const parts = text.split(/\s+/).filter(Boolean);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {parts.map((word, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="reveal-word" style={{ "--word": start + i } as CSSProperties}>
              {word}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
