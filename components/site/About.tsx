import { about } from "@/content/site";
import { DraftText, isVisible } from "@/lib/draft";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { AbstractPlate } from "@/components/ui/AbstractPlate";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Tag } from "@/components/ui/Tag";

/**
 * 01 · About (spec v5.1 B5): the abstract portrait on the left (about 434px
 * wide on desktop); eyebrow, title, gray lead and large statement on the right.
 * The portrait lens and click cycle arrive in Phase 4.
 */
export function About() {
  const showTitle = isVisible(about.title);
  return (
    <Section id="about" tone="paper" rule={false} aria-labelledby="about-heading">
      <Container className="grid gap-12 py-16 tablet:py-20 desktop:grid-cols-[434px_minmax(0,1fr)] desktop:items-center desktop:gap-x-[3.6875rem] desktop:py-30">
        <AbstractPlate variant="portrait" corners={false} className="aspect-[4/5] w-full max-w-[434px] border border-ink/10">
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
            <Tag variant="boxed" className="border-0">{about.portraitCaption}</Tag>
            <Tag variant="ink">
              <span aria-hidden className="size-1.5 bg-white/40" />
              {about.portraitMode}
            </Tag>
          </div>
        </AbstractPlate>

        <div>
          <Eyebrow as={showTitle ? "p" : "h2"} id={showTitle ? undefined : "about-heading"}>
            {about.eyebrow}
          </Eyebrow>
          {showTitle && (
            <DraftText as="h2" id="about-heading" copy={about.title} className="mt-4 text-title" />
          )}
          <DraftText as="p" copy={about.lead} className="mt-5 max-w-[42rem] text-lead text-muted" />
          <DraftText as="p" copy={about.statement} className="mt-5 max-w-[42rem] font-display text-statement font-medium" />
        </div>
      </Container>
    </Section>
  );
}
