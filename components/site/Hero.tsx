import { hero, person } from "@/content/site";
import { DraftText, isVisible, RevealWords, wordCount } from "@/lib/draft";
import { reveal, revealDelay } from "@/lib/reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Ticker } from "@/components/ui/Ticker";
import { HeroField } from "@/components/effects/HeroField";
import styles from "./Hero.module.css";

/** Editorial hero; copy and accessible word reveals remain server rendered. */
export function Hero() {
  const headline = hero.headline.filter(isVisible);
  const ticker = hero.ticker.filter(isVisible);

  return (
    <section id="top" aria-labelledby="hero-heading" className={`${styles.hero} relative overflow-hidden bg-surface`}>
      <HeroField edge={ticker.length > 0}>
        <div aria-hidden className={styles.frame}>
          <span data-hero-rule="" className={styles.topRule} />
          <span data-hero-rule="" className={styles.sideRule} />
          <span className={styles.registration} />
        </div>

        <div className={styles.content}>
          <h1 id="hero-heading" className={styles.headline}>
            {headline.length > 0 ? (
              headline.map((line, i) => (
                <DraftText
                  key={line.text}
                  copy={line}
                  words={headline.slice(0, i).reduce((n, prev) => n + wordCount(prev), 0)}
                  className={styles.line}
                  {...revealDelay(0.12)}
                />
              ))
            ) : (
              <span data-reveal="words" className={styles.line} {...revealDelay(0.12)}>
                <RevealWords text={person.name} />
              </span>
            )}
          </h1>

          <div className={styles.support}>
            <DraftText
              as="p"
              copy={hero.lead}
              className={styles.lead}
              {...reveal(0.48)}
            />

            <div className={styles.actions} {...reveal(0.6)}>
              <ButtonLink href={hero.primaryCta.href} data-hero-cta="primary">
                {hero.primaryCta.label}
              </ButtonLink>
              <ButtonLink href={hero.secondaryCta.href} variant="secondary" data-hero-cta="secondary">
                {hero.secondaryCta.label}
              </ButtonLink>
            </div>
          </div>
          <span aria-hidden data-hero-rule="" className={styles.bottomRule} {...reveal(0.68)} />
        </div>

        {/* Room for the dithered edge, which the field draws in its bottom 44px. */}
        {ticker.length > 0 && <div aria-hidden className={styles.edge} />}
      </HeroField>

      {ticker.length > 0 && (
        <Ticker className={`${styles.ticker} flex h-12 items-center bg-ink font-brand text-label font-bold whitespace-nowrap text-white uppercase`}>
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
