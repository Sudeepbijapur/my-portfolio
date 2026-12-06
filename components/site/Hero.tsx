import { hero, person } from "@/content/site";
import { DraftText, isVisible, RevealWords, wordCount } from "@/lib/draft";
import { reveal, revealDelay } from "@/lib/reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Ticker } from "@/components/ui/Ticker";
import { HeroField } from "@/components/effects/HeroField";

/**
 * Hero (spec v5.1 B2–B4): surface background, eyebrow, H1, lead, two square
 * buttons, the interactive 1-bit field (HeroField) with its dithered edge
 * into the left-scrolling ticker. The heading reveals word by word on load.
 */
export function Hero() {
  const headline = hero.headline.filter(isVisible);
  const ticker = hero.ticker.filter(isVisible);

  return (
    <section id="top" aria-labelledby="hero-heading" className="relative overflow-hidden bg-surface">
      <HeroField edge={ticker.length > 0}>
        {/* Thin vertical rule on the right gutter, seen in the recording. */}
        <span
          aria-hidden
          data-hero-rule=""
          className="absolute top-11 right-(--gutter) bottom-0 hidden w-px bg-ink desktop:block"
        />

        {/*
          Desktop height is about 730px plus the ticker, measured from the recording.
          Phones: tighter spacing above the lead. The field's torus sits behind the content, so it adds no height.
        */}
        <div className="relative flex flex-col px-(--gutter) pt-12 pb-20 desktop:min-h-[45.5rem] desktop:pt-[3.25rem]">
          <div {...reveal()}>
            <Eyebrow tone="strong">{hero.eyebrow}</Eyebrow>
          </div>

          <h1 id="hero-heading" className="mt-10 text-[clamp(2.75rem,7vw,var(--text-display))] leading-(--text-display--line-height) tracking-(--text-display--letter-spacing) tablet:mt-14">
            {headline.length > 0 ? (
              headline.map((line, i) => (
                <DraftText
                  key={line.text}
                  copy={line}
                  words={headline.slice(0, i).reduce((n, prev) => n + wordCount(prev), 0)}
                  className="block"
                  {...revealDelay(0.1)}
                />
              ))
            ) : (
              <span data-reveal="words" className="block" {...revealDelay(0.1)}>
                <RevealWords text={person.name} />
              </span>
            )}
          </h1>

          <DraftText
            as="p"
            copy={hero.lead}
            className="mt-8 max-w-[46rem] text-lead text-ink/85 tablet:mt-12 desktop:max-w-[28rem]"
            {...reveal(0.35)}
          />

          <div className="mt-8 flex flex-wrap gap-2.5" {...reveal(0.45)}>
            <ButtonLink href={hero.primaryCta.href} data-hero-cta="primary">
              {hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink href={hero.secondaryCta.href} variant="secondary" data-hero-cta="secondary">
              {hero.secondaryCta.label}
            </ButtonLink>
          </div>
        </div>

        {/* Room for the dithered edge, which the field draws in its bottom 28px. */}
        {ticker.length > 0 && <div aria-hidden className="h-6" />}
      </HeroField>

      {ticker.length > 0 && (
        <Ticker className="flex h-10 items-center bg-ink font-display text-label font-bold whitespace-nowrap text-white uppercase">
          {ticker.map((item) => (
            <li key={item.text} className="flex items-center gap-x-12 pr-12">
              <DraftText copy={item} />
              <span aria-hidden className="text-accent">✳</span>
            </li>
          ))}
        </Ticker>
      )}
    </section>
  );
}
