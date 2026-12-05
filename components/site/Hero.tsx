import { hero, person } from "@/content/site";
import { DraftText, isVisible } from "@/lib/draft";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Eyebrow } from "@/components/ui/Eyebrow";

/**
 * Hero (spec v5.1 B2–B4): surface background, eyebrow, H1, lead, two square
 * buttons, a static dot field on the right, the dithered edge, and the ticker.
 * Phase 5 replaces the static field with the interactive canvas
 * (cursor, ripple, cobalt flash, drag, scroll).
 */
export function Hero() {
  const headline = hero.headline.filter(isVisible);
  const ticker = hero.ticker.filter(isVisible);

  return (
    <section id="top" aria-labelledby="hero-heading" className="relative overflow-hidden bg-surface">
      <HeroFieldPlaceholder />
      {/* Thin vertical rule on the right gutter, seen in the recording. */}
      <span aria-hidden className="absolute top-11 right-(--gutter) bottom-0 hidden w-px bg-ink desktop:block" />

      {/* Desktop height is about 730px plus the ticker, measured from the recording. */}
      <div className="relative flex flex-col px-(--gutter) pt-12 pb-20 desktop:min-h-[45.5rem] desktop:pt-[3.25rem]">
        <Eyebrow tone="strong">{hero.eyebrow}</Eyebrow>

        <h1 id="hero-heading" className="mt-14 text-[clamp(2.75rem,7vw,var(--text-display))] leading-(--text-display--line-height) tracking-(--text-display--letter-spacing)">
          {headline.length > 0
            ? headline.map((line) => (
                <DraftText key={line.text} copy={line} className="block" />
              ))
            : person.name}
        </h1>

        <DraftText
          as="p"
          copy={hero.lead}
          className="mt-12 max-w-[28rem] text-lead text-ink/85"
        />

        <div className="mt-8 flex flex-wrap gap-2.5">
          <ButtonLink href={hero.primaryCta.href}>{hero.primaryCta.label}</ButtonLink>
          <ButtonLink href={hero.secondaryCta.href} variant="secondary">
            {hero.secondaryCta.label}
          </ButtonLink>
        </div>
      </div>

      {ticker.length > 0 && <TickerEdgePlaceholder />}
      {ticker.length > 0 && (
        <div className="bg-ink text-white">
          <ul className="flex h-10 items-center gap-x-12 overflow-hidden px-(--gutter) font-display text-label font-bold whitespace-nowrap uppercase">
            {[...ticker, ...ticker].map((item, i) => (
              <li
                key={`${item.text}-${i}`}
                aria-hidden={i >= ticker.length || undefined}
                className="flex items-center gap-x-12"
              >
                <DraftText copy={item} />
                <span aria-hidden className="text-accent">✳</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/**
 * Static stand-in for the dithered torus: a dot grid masked into a ring
 * centred at 72% of the width, fading out toward the text.
 */
function HeroFieldPlaceholder() {
  return (
    <div
      aria-hidden
      className="dot-texture pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] text-ink tablet:block"
      style={{
        maskImage:
          "radial-gradient(closest-side circle at 55% 50%, transparent 52%, #000 60%, #000 82%, transparent 100%), linear-gradient(90deg, transparent, #000 35%)",
        maskComposite: "intersect",
        WebkitMaskComposite: "source-in",
      }}
    />
  );
}

/** Static stand-in for the dithered edge where the field dissolves into the ticker. */
function TickerEdgePlaceholder() {
  return (
    <div
      aria-hidden
      className="dot-texture-dense h-6 text-ink"
      style={{ maskImage: "linear-gradient(180deg, transparent, #000)" }}
    />
  );
}
