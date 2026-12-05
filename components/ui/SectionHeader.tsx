import { DraftText, isVisible, type Copy } from "@/lib/draft";
import { reveal, revealDelay } from "@/lib/reveal";
import { Eyebrow } from "./Eyebrow";

type SectionHeaderProps = {
  id: string;
  eyebrow: string;
  title: Copy;
  lead?: Copy;
  /** Right-aligned meta label (the reference's "DESIGN × ENGINEERING"). */
  meta?: Copy;
  tone?: "light" | "dark";
  /** Draw the 1px rule under the header, as in the Work and Skills sections. */
  rule?: boolean;
};

/**
 * Eyebrow, title, lead and optional meta label. If the title draft is hidden,
 * the eyebrow becomes the section heading, so the outline keeps one heading
 * per section.
 */
export function SectionHeader({
  id,
  eyebrow,
  title,
  lead,
  meta,
  tone = "light",
  rule = true,
}: SectionHeaderProps) {
  const dark = tone === "dark";
  const headingId = `${id}-heading`;
  const showTitle = isVisible(title);
  return (
    <header
      className={[
        "grid gap-y-6 pb-9 desktop:grid-cols-[minmax(0,1fr)_auto] desktop:items-end desktop:gap-x-12",
        rule ? (dark ? "border-b border-white/15" : "border-b border-ink") : "",
      ].join(" ")}
    >
      <div>
        <Eyebrow as={showTitle ? "p" : "h2"} id={showTitle ? undefined : headingId} tone={dark ? "onDark" : "muted"} {...reveal()}>
          {eyebrow}
        </Eyebrow>
        {showTitle && (
          <DraftText
            as="h2"
            id={headingId}
            copy={title}
            words
            {...revealDelay(0.08)}
            className={`mt-4 text-title ${dark ? "text-white" : "text-ink"}`}
          />
        )}
        <DraftText
          as="p"
          copy={lead}
          className={`mt-5 max-w-[45rem] text-lead ${dark ? "text-muted-soft" : "text-muted"}`}
          {...reveal(0.2)}
        />
      </div>
      <DraftText
        as="p"
        copy={meta}
        className={`font-display text-label uppercase desktop:pb-1.5 ${dark ? "text-accent" : "text-ink/75"}`}
        {...reveal(0.3)}
      />
    </header>
  );
}
