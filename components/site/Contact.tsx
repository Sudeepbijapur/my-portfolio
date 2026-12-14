import { contact, person } from "@/content/site";
import { DraftText, isVisible } from "@/lib/draft";
import { reveal, revealDelay } from "@/lib/reveal";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Tag } from "@/components/ui/Tag";

/**
 * Contact (spec v5.1 B11, decisions D6 and D7): two-column box with a 1px
 * border. The left column has the location tag, title, lead and direct inbox.
 * The right column has numbered link rows and a mailto: button. No form, no
 * backend, no availability label.
 */
export function Contact() {
  const showTitle = isVisible(contact.title);
  return (
    <Section id="contact" tone="surface" rule={false} aria-labelledby="contact-heading">
      <Container className="py-16 tablet:py-20 desktop:py-30">
        <div className="grid border border-ink desktop:grid-cols-[533fr_636fr]" {...reveal()}>
          <div className="flex flex-col gap-12 bg-paper p-6 desktop:p-9">
            <div>
              <Tag variant="accent">{contact.tag}</Tag>
              {showTitle ? (
                <DraftText as="h2" id="contact-heading" copy={contact.title} words className="mt-4 max-w-[26rem] text-title" {...revealDelay(0.15)} />
              ) : (
                <h2 id="contact-heading" className="sr-only">Contact</h2>
              )}
              <DraftText as="p" copy={contact.lead} className="mt-4 max-w-[27rem] text-lead text-muted" />
            </div>
            <div className="mt-auto">
              <p className="font-brand text-label text-ink/75 uppercase">{contact.inboxLabel}</p>
              <a
                href={`mailto:${person.email}`}
                className="mt-1.5 inline-block font-display text-[clamp(1.0625rem,5vw,var(--text-email))] leading-(--text-email--line-height) font-semibold tracking-(--text-email--letter-spacing) [overflow-wrap:anywhere] underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-(--duration-fast) ease-raster hover:decoration-accent"
              >
                {person.email}
              </a>
            </div>
          </div>

          <div className="border-t border-ink bg-white p-6 desktop:border-t-0 desktop:border-l desktop:p-9">
            <ul className="space-y-5">
              {contact.links.map((link) => {
                const external = !link.href.startsWith("mailto:");
                return (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group/row block"
                    >
                      <span className="block font-brand text-label font-medium text-ink/80 uppercase">
                        {link.index}. {link.label}
                      </span>
                      {/* Hover and focus: cobalt border with a soft cobalt ring, like the reference's focused fields. */}
                      <span className="mt-2 flex min-h-11 desktop:h-11 max-desktop:py-2 items-center justify-between gap-4 border border-ink px-3 text-small text-ink transition-[border-color,box-shadow] duration-(--duration-fast) ease-raster group-hover/row:border-accent group-hover/row:shadow-[0_0_0_3px_rgb(0_71_255/0.15)] group-focus-visible/row:border-accent group-focus-visible/row:shadow-[0_0_0_3px_rgb(0_71_255/0.35)]">
                        <span className="min-w-0 max-desktop:[overflow-wrap:anywhere] desktop:truncate">{link.value}</span>
                        <span
                          aria-hidden
                          className="transition-[translate,color] duration-(--duration-fast) ease-raster group-hover/row:translate-x-1 group-hover/row:text-accent group-focus-visible/row:translate-x-1 group-focus-visible/row:text-accent"
                        >
                          →
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <ButtonLink href={contact.cta.href} block className="mt-8 h-11">
              {contact.cta.label}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </Section>
  );
}
