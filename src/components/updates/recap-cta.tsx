import Link from "next/link";
import { ctaAttrs } from "@/lib/analytics/cta";
import { RecapBand, type BandTone } from "./recap-band";
import { OfferLine } from "@/components/offer/offer-line";
import styles from "./recap-cta.module.css";
import type { CtaLocation } from "@/lib/analytics/cta-locations";

const HEADING_ID = "recap-cta-heading";

const DEFAULTS = {
  heading: "How many EOIs for your occupation score above you?",
  text: "The free check gives your points and a result for each of the 189, 190 and 491, with no email. The full report counts the EOIs above your score for your occupation and sets your points beside its last six 189 cut-offs.",
};

/**
 * The step from the page's figures to the free points check, with the live
 * report offer. The recap uses the defaults; a state page names its state.
 */
export function RecapCta({
  tone,
  id,
  heading = DEFAULTS.heading,
  text = DEFAULTS.text,
  headingId = HEADING_ID,
  track = "recap_cta",
}: {
  tone: BandTone;
  id?: string;
  heading?: string;
  text?: string;
  headingId?: string;
  /** Where its links are counted from (`cta_clicked`). */
  track?: CtaLocation;
}) {
  return (
    <RecapBand id={id} tone={tone} labelledBy={headingId}>
      <div className={styles.cta}>
        <h2 id={headingId} className={styles.heading}>
          {heading}
        </h2>
        <p className={styles.text}>{text}</p>
        <OfferLine className={styles.offer} />
        <div className={styles.actions}>
          <Link href="/check/" className={styles.primary} {...ctaAttrs(track)}>
            Check my points <span aria-hidden="true">↗</span>
          </Link>
          <Link
            href="/sample/"
            className={styles.secondary}
            {...ctaAttrs(track)}
          >
            See a sample report
          </Link>
        </div>
      </div>
    </RecapBand>
  );
}
