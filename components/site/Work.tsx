import { work, type Project } from "@/content/site";
import { DraftText, isVisible } from "@/lib/draft";
import { reveal } from "@/lib/reveal";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { DitherPlate } from "@/components/effects/DitherPlate";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Tag } from "@/components/ui/Tag";

/**
 * 02 · Selected Work (spec v5.1 B6): header, then four cards in two columns.
 * No detail pages yet; only the academic project links out.
 */
export function Work() {
  return (
    <Section id="work" tone="paper" aria-labelledby="work-heading">
      <Container className="py-16 tablet:py-20 desktop:py-30">
        <SectionHeader id="work" eyebrow={work.eyebrow} title={work.title} lead={work.lead} />
        <ul className="mt-12 grid gap-8 tablet:grid-cols-2">
          {work.projects.map((project, i) => (
            <li key={project.slug} {...reveal((i % 2) * 0.1)}>
              <WorkCard project={project} />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

function WorkCard({ project }: { project: Project }) {
  const showCategory = isVisible(project.category);
  return (
    <article className="group flex h-full flex-col border border-ink bg-paper transition-transform duration-(--duration-base) ease-raster hover:-translate-y-[3px] has-focus-visible:-translate-y-[3px]">
      <DitherPlate photo={project.photo} title={project.title} className="aspect-video border-b border-ink desktop:aspect-[656/320]">
        <Tag className="absolute top-3.5 left-3.5">
          {project.index}
          {isVisible(project.tag) && (
            <>
              <span aria-hidden>·</span>
              <DraftText copy={project.tag} />
            </>
          )}
        </Tag>
      </DitherPlate>

      <div className="flex flex-1 flex-col p-6">
        {/* Phones: the timeline sits above the title, so the title gets the full card width. */}
        <div className="flex flex-col-reverse gap-2 desktop:flex-row desktop:items-baseline desktop:justify-between desktop:gap-6">
          <h3 className="text-heading">{project.title}</h3>
          <span className="shrink-0 font-brand text-label text-ink/75 uppercase">{project.timeline}</span>
        </div>
        <DraftText as="p" copy={project.summary} className="mt-3 text-card text-muted" />

        <div className="mt-auto pt-3">
          <div className="flex min-h-[2.125rem] max-desktop:flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
            {showCategory ? (
              <DraftText copy={project.category} className="font-brand text-label text-muted uppercase" />
            ) : (
              <span />
            )}
            {project.link && (
              <a
                href={project.link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-brand text-label font-medium text-accent uppercase"
              >
                {project.link.label}
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
