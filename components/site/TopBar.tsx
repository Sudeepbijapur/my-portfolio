import { person, sectionLinks } from "@/content/site";
import { isApproachVisible } from "./Approach";
import { SiteMenu } from "./SiteMenu";

/**
 * Fixed top bar (spec v5.1 B1): cobalt square, wordmark, role, MENU [ + ].
 * No availability label. The menu lists the section links; Approach is left
 * out while that section is hidden (its copy is still a draft).
 */
export function TopBar() {
  const links = sectionLinks.filter((link) => link.href !== "#approach" || isApproachVisible());
  return (
    <SiteMenu
      links={links}
      brand={
        <a href="#top" className="flex items-center gap-3">
          <span aria-hidden className="size-2 bg-accent" />
          <span className="font-brand text-[0.9375rem] font-bold tracking-[-0.005em] uppercase">
            {person.name}
          </span>
          <span className="hidden font-display text-label text-muted uppercase tablet:inline">
            {person.role}
          </span>
        </a>
      }
    />
  );
}
