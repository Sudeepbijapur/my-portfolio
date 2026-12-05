import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

/**
 * Temporary Phase 1 page for checking the base layout and design tokens.
 * Phase 2 replaces it with the real sections.
 * It shows only facts from the resume (name and title), no draft copy.
 */
export default function Home() {
  return (
    <main id="main">
      <Section tone="surface" rule={false}>
        <Container className="py-24 desktop:py-30">
          <p className="flex items-center gap-2.5 font-display text-label font-medium uppercase">
            <span aria-hidden className="size-2 bg-accent" />
            Sudeep Bijapur · Software Engineer
          </p>
          <h1 className="mt-10 font-display text-[clamp(2.75rem,7vw,var(--text-display))] leading-(--text-display--line-height) tracking-(--text-display--letter-spacing)">
            Sudeep Bijapur
          </h1>
          <p className="mt-6 max-w-[34rem] text-lead text-muted">Software Engineer · Bangalore, Karnataka</p>
        </Container>
      </Section>
    </main>
  );
}
