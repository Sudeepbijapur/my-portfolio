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
          Below desktop, sizes follow the reference's tablet and phone layouts (heading 60px / 42px, lead
          17px / 16px, at most 500px wide), with a rule under the buttons; the rule comes out of the bottom
          padding, so the height is unchanged. The field's torus sits behind the content and adds no height.
        */}
        <div className="relative flex flex-col px-(--gutter) pt-12 pb-16 tablet:pb-12 desktop:min-h-[45.5rem] desktop:pt-[3.25rem] desktop:pb-20">
          <div {...reveal()}>
            <Eyebrow tone="strong">{hero.eyebrow}</Eyebrow>
          </div>

          <h1 id="hero-heading" className="mt-10 text-[2.625rem] leading-(--text-display--line-height) tracking-(--text-display--letter-spacing) tablet:mt-14 tablet:text-[3.75rem] desktop:text-display">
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
            className="mt-8 max-w-[31.25rem] text-[1rem]/[1.55] tracking-[-0.012em] text-ink/85 tablet:text-[1.0625rem] desktop:mt-12 desktop:max-w-[28rem] desktop:text-lead"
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

          {/* Below desktop: a rule under the buttons, as in the reference (it turns white in the flash). */}
          <span aria-hidden data-hero-rule="" className="mt-3 h-px bg-ink tablet:mt-8 desktop:hidden" {...reveal(0.5)} />
        </div>

        {/* Room for the dithered edge, which the field draws in its bottom 28px. */}
        {ticker.length > 0 && <div aria-hidden className="h-6" />}
      </HeroField>

      {ticker.length > 0 && (
        <Ticker className="flex h-12 items-center bg-ink font-brand text-label font-bold whitespace-nowrap text-white uppercase">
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
