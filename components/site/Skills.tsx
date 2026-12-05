import { skills } from "@/content/site";
import { DraftText, isVisible } from "@/lib/draft";
import { reveal } from "@/lib/reveal";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Accordion } from "@/components/ui/Accordion";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** 03 · Skills & Stack (spec v5.1 B7): surface background, boxed accordion, tools footnote. */
export function Skills() {
  return (
    <Section id="skills" tone="surface" aria-labelledby="skills-heading">
      <Container className="py-16 tablet:py-20 desktop:py-30">
        <SectionHeader id="skills" eyebrow={skills.eyebrow} title={skills.title} lead={skills.lead} />
        <div className="mt-13" {...reveal(0.1)}>
          <Accordion
            variant="boxed"
            rows={skills.items.map((item) => ({
              index: item.index,
              title: item.title,
              meta: item.meta,
              content: isVisible(item.body) ? <DraftText as="p" copy={item.body} /> : undefined,
            }))}
          />
        </div>
        <p className="mt-6 font-display text-label text-ink/70 uppercase" {...reveal(0.2)}>{skills.tools}</p>
      </Container>
    </Section>
  );
}
