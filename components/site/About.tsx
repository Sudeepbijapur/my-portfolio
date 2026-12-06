import { about } from "@/content/site";
import { DraftText, isVisible } from "@/lib/draft";
import { reveal, revealDelay } from "@/lib/reveal";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { DitherPortrait } from "@/components/effects/DitherPortrait";
import { Eyebrow } from "@/components/ui/Eyebrow";

/**
 * 01 · About (spec v5.1 B5): the abstract portrait on the left (500×478 on
 * desktop, as measured on the reference); eyebrow, title, gray lead and large statement on the right.
 * The portrait is the dithered abstract render with the lens and click cycle.
 */
export function About() {
  const showTitle = isVisible(about.title);
  return (
    <Section id="about" tone="paper" rule={false} aria-labelledby="about-heading">
      <Container className="grid gap-12 py-16 tablet:py-20 desktop:grid-cols-[500px_minmax(0,1fr)] desktop:items-center desktop:gap-x-[3.5625rem] desktop:py-30">
        <div {...reveal()}>
          <DitherPortrait
            caption={about.portraitCaption}
            modeLabels={about.portraitModes}
            modeNames={about.portraitModeNames}
            className="aspect-[500/478] w-full max-w-[500px] border border-ink/10"
          />
        </div>

        <div>
          <Eyebrow as={showTitle ? "p" : "h2"} id={showTitle ? undefined : "about-heading"} {...reveal(0.1)}>
            {about.eyebrow}
          </Eyebrow>
          {showTitle && (
            <DraftText as="h2" id="about-heading" copy={about.title} words className="mt-4 text-title" {...revealDelay(0.18)} />
          )}
          <DraftText as="p" copy={about.lead} className="mt-5 max-w-[42rem] text-lead text-muted" {...reveal(0.3)} />
          <DraftText as="p" copy={about.statement} className="mt-5 max-w-[42rem] font-display text-statement font-medium" {...reveal(0.4)} />
        </div>
      </Container>
    </Section>
  );
}
