import { approach } from "@/content/site";
import { DraftText, isVisible } from "@/lib/draft";
import { reveal } from "@/lib/reveal";
import { PointerBar } from "@/components/ui/PointerBar";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** The section is entirely DRAFT copy, so production hides it until it's approved. */
export const isApproachVisible = () => isVisible(approach.title);

/**
 * 04 · Approach (spec v5.1 B8): dark section, header with a cobalt meta label,
 * three cards. The cobalt bar rests on column 1 and follows the pointer.
 */
export function Approach() {
  if (!isApproachVisible()) return null;
  return (
    <Section id="approach" tone="dark" rule={false} aria-labelledby="approach-heading">
      <Container className="py-16 tablet:py-20 desktop:py-30">
        <SectionHeader
          id="approach"
          tone="dark"
          eyebrow={approach.eyebrow}
          title={approach.title}
          lead={approach.lead}
          meta={approach.meta}
        />
        <PointerBar
          columns={approach.steps.length}
          className="mt-13 grid border border-white/10 desktop:grid-cols-3"
        >
          {approach.steps.map((step, i) => (
            <li
              key={step.title.text}
              data-column={i}
              {...reveal(i * 0.1)}
              className={[
                "bg-dark-card p-6",
                i > 0 ? "border-t border-white/10 desktop:border-t-0 desktop:border-l" : "",
              ].join(" ")}
            >
              <DraftText as="p" copy={step.eyebrow} className="font-display text-label text-accent uppercase" />
              <DraftText as="h3" copy={step.title} className="mt-4 text-heading text-white" />
              <DraftText as="p" copy={step.body} className="mt-4 text-card text-muted-soft" />
              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-6 text-card text-muted-soft">
                {step.points.map((point) => (
                  <li key={point.text}>
                    <span aria-hidden>+ </span>
                    <DraftText copy={point} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </PointerBar>
      </Container>
    </Section>
  );
}
