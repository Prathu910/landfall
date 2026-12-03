import { OfferLine } from "@/components/offer/offer-line";
import { HOME_COPY } from "@/lib/home/copy";
import type { HeroCrop } from "@/lib/home/showcase";
import { HeroReportCrop } from "./hero-report-crop";
import { HomeButton } from "./home-button";
import section from "./home-section.module.css";
import styles from "./home-hero.module.css";

const COPY = HOME_COPY.hero;

/**
 * What this is, the main button and the offer, then a real crop of a sample
 * report. The heading and lede come first in the page, so the text, not the
 * crop, is the largest paint.
 */
export function HomeHero({
  crop,
  label,
  dataMonth,
  dataDate,
  roundLine,
}: {
  crop: HeroCrop;
  label: string;
  /** "October 2026". */
  dataMonth: string;
  /** The snapshot's last day, YYYY-MM-DD. */
  dataDate: string;
  /** The newest 189 round, from the recap facts; null when there is none. */
  roundLine: string | null;
}) {
  return (
    <section className={styles.hero} aria-labelledby="home-heading">
      <div className={`${section.wrap} ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={section.eyebrow}>{COPY.eyebrow}</p>
          <h1 id="home-heading" className={styles.h1}>
            {COPY.h1}
          </h1>
          <p className={styles.lede}>{COPY.lede.join(" ")}</p>
          <div className={styles.actions}>
            <HomeButton href="/check/" track="home_hero">
              {COPY.primary}
            </HomeButton>
            <HomeButton href="/sample/" variant="secondary" track="home_hero">
              {COPY.secondary}
            </HomeButton>
          </div>
          <OfferLine className={styles.offer} />
          <p className={styles.founder}>{COPY.founder}</p>
          <p className={styles.proof}>
            {COPY.dataLine} <time dateTime={dataDate}>{dataMonth}</time>.
            {roundLine && ` ${roundLine}`}
          </p>
        </div>
        <HeroReportCrop crop={crop} label={label} />
      </div>
    </section>
  );
}
