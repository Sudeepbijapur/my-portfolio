import { experience } from "@/content/site";
import { DraftText, isVisible } from "@/lib/draft";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Accordion } from "@/components/ui/Accordion";
import { Eyebrow } from "@/components/ui/Eyebrow";

/**
 * 05 · Experience (spec v5.1 B9): title and lead on the left; accordion with
 * rules only on the right, first row open. The right column lines up with
 * About's text column on desktop.
 */
export function Experience() {
  const showTitle = isVisible(experience.title);
  return (
    <Section id="experience" tone="paper" aria-labelledby="experience-heading">
      <Container className="grid gap-12 py-16 tablet:py-20 desktop:grid-cols-[434px_minmax(0,1fr)] desktop:gap-x-[3.6875rem] desktop:py-30">
        <div>
          <Eyebrow as={showTitle ? "p" : "h2"} id={showTitle ? undefined : "experience-heading"}>
            {experience.eyebrow}
          </Eyebrow>
          {showTitle && (
            <DraftText as="h2" id="experience-heading" copy={experience.title} className="mt-4 text-title" />
          )}
          <DraftText as="p" copy={experience.lead} className="mt-5 text-lead text-muted" />
        </div>
        <Accordion
          variant="ruled"
          rows={experience.items.map((item) => ({
            index: item.index,
            title: item.title,
            meta: item.meta,
            content: (
              <>
                {item.facts.map((fact) => (
                  <p key={fact}>{fact}</p>
                ))}
              </>
            ),
          }))}
        />
      </Container>
    </Section>
  );
}
