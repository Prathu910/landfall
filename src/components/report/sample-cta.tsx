import { Check } from "lucide-react";
import { HomeAction } from "@/components/home/controls/home-action";
import { OfferLine } from "@/components/offer/offer-line";
import { REPORT_CONTENTS } from "@/lib/offer/report-offer";
import styles from "./sample-cta.module.css";

/**
 * The sample page's close (screen only): the free check that leads to your
 * own report, the live offer from the quote beside the button, and what the
 * report contains.
 */
export function SampleCta() {
  return (
    <section
      className={`${styles.cta} no-print`}
      aria-labelledby="sample-cta-title"
    >
      <div className={styles.copy}>
        <h2 id="sample-cta-title">Get this report for your own points</h2>
        <p className={styles.lead}>
          Start with the free check: your points and a result for each of the
          189, 190 and 491. From there you can get the full report for your
          occupation and score.
        </p>
        <OfferLine
          className={styles.price}
          fallback="You'll see the price after the free check, before you pay."
        />
        <HomeAction href="/check/" track="sample_cta">
          Check my points, free
        </HomeAction>
        <p className={styles.note}>
          The free check needs no email, and it doesn’t send your answers
          anywhere.
        </p>
      </div>
      <div className={styles.contents}>
        <h3 className={styles.listTitle}>The full report shows</h3>
        <ul className={styles.list}>
          {REPORT_CONTENTS.map((item) => (
            <li key={item.id}>
              <Check size={18} aria-hidden className={styles.tick} />
              {item.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
