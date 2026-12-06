import type { ReactNode } from "react";
import { footer, person, sectionLinks } from "@/content/site";
import { DraftText } from "@/lib/draft";
import { Container } from "@/components/layout/Container";
import { isApproachVisible } from "./Approach";

/**
 * Footer (spec v5.1 B12): four columns (wordmark and tagline, INDEX,
 * LOCATION, CONNECT), a rule, then © on the left and the socials centered.
 */
export function Footer() {
  const index = sectionLinks.filter((link) => link.href !== "#approach" || isApproachVisible());
  return (
    <footer className="border-t border-ink bg-paper">
      <Container className="pt-16 pb-8 desktop:pt-24">
        <div className="grid gap-10 tablet:grid-cols-2 desktop:grid-cols-4">
          <div>
            <p className="font-brand text-[1.375rem] font-bold tracking-[-0.01em] uppercase">{person.name}</p>
            <DraftText as="p" copy={footer.tagline} className="mt-3 max-w-[16rem] text-card text-muted" />
          </div>
          <FooterColumn title="Index">
            {index.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="inline-block transition-colors duration-(--duration-fast) ease-raster hover:text-accent pointer-coarse:py-1">{link.label}</a>
              </li>
            ))}
          </FooterColumn>
          <FooterColumn title="Location">
            <li>{person.location}</li>
          </FooterColumn>
          <FooterColumn title="Connect">
            <li>
              <a href={`mailto:${person.email}`} className="inline-block transition-colors duration-(--duration-fast) ease-raster hover:text-accent pointer-coarse:py-1">Email</a>
            </li>
          </FooterColumn>
        </div>

        <div className="mt-14 grid gap-4 border-t border-hairline pt-6 font-display text-label text-ink/75 tablet:grid-cols-3 tablet:items-center">
          <p>{footer.copyright}</p>
          <ul className="flex gap-3 tablet:justify-center">
            <li>
              <a href={person.github} target="_blank" rel="noopener noreferrer" className="inline-block transition-colors duration-(--duration-fast) ease-raster hover:text-accent pointer-coarse:py-1">GitHub</a>
            </li>
            <li aria-hidden>·</li>
            <li>
              <a href={person.linkedin} target="_blank" rel="noopener noreferrer" className="inline-block transition-colors duration-(--duration-fast) ease-raster hover:text-accent pointer-coarse:py-1">LinkedIn</a>
            </li>
          </ul>
        </div>
      </Container>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-display text-label font-medium text-ink/70 uppercase">{title}</p>
      <ul className="mt-2 space-y-1 text-small text-ink/85">{children}</ul>
    </div>
  );
}
