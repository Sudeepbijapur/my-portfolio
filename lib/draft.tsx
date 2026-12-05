import type { ComponentPropsWithoutRef, ElementType } from "react";

/**
 * Copy waiting for approval. Spec v5.1, section A: DRAFT copy has
 * `approved: false` and doesn't render in production until it's approved.
 */
export type Copy = {
  text: string;
  approved: boolean;
};

/** Mark copy as a draft. Change `approved` to true once it's been approved. */
export const draft = (text: string): Copy => ({ text, approved: false });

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
} & Omit<ComponentPropsWithoutRef<T>, "children">;

/**
 * Renders a piece of copy, or nothing if it's an unapproved draft and
 * drafts are hidden. Visible drafts get a dashed outline (data-draft) so
 * they're easy to spot while reviewing.
 */
export function DraftText<T extends ElementType = "span">({
  as,
  copy,
  ...props
}: DraftTextProps<T>) {
  if (!isVisible(copy)) return null;
  const Component = as ?? "span";
  return (
    <Component data-draft={copy.approved ? undefined : ""} {...props}>
      {copy.text}
    </Component>
  );
}
