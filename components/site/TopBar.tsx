import { person } from "@/content/site";

/**
 * Fixed top bar (spec v5.1 B1): cobalt square, wordmark, role, MENU [ + ].
 * No availability label. The menu itself comes in Phase 6 and is UNVERIFIED
 * against the reference, so the button doesn't open anything yet.
 */
export function TopBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-hairline bg-paper/95 backdrop-blur-sm">
      <div className="flex h-(--topbar-height) items-center justify-between px-(--gutter)">
        <a href="#top" className="flex items-center gap-3">
          <span aria-hidden className="size-2 bg-accent" />
          <span className="font-brand text-[0.9375rem] font-bold tracking-[-0.005em] uppercase">
            {person.name}
          </span>
          <span className="hidden font-display text-label text-muted uppercase tablet:inline">
            {person.role}
          </span>
        </a>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded="false"
          className="flex h-[1.875rem] items-center gap-3 border border-ink px-3.5 font-display text-label font-medium uppercase transition-colors duration-(--duration-base) ease-raster hover:bg-ink hover:text-white"
        >
          Menu <span aria-hidden className="tracking-[0.2em]">[+]</span>
        </button>
      </div>
    </header>
  );
}
