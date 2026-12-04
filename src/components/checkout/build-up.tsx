import Link from "next/link";
import { ctaAttrs } from "@/lib/analytics/cta";
import { Check } from "lucide-react";
import type { CheckoutBeats } from "@/lib/checkout/beats";
import { NOT_ADVICE } from "@/lib/orders/seller";
import styles from "./build-up.module.css";

/** The checkout's left column: what the report shows, then where its numbers come from. */
export function BuildUp({ beats }: { beats: CheckoutBeats }) {
  return (
    <div className={styles.beats}>
      <section className={styles.beat} aria-labelledby="beat-get">
        <p className={styles.n}>What the report shows</p>
        <h3 id="beat-get" className={styles.title}>
          {beats.question}
        </h3>
        <p className={styles.lead}>It answers that, and also shows:</p>
        <ul className={styles.items}>
          {beats.contents.map((item) => (
            <li key={item.id}>
              <Check size={18} aria-hidden />
              {item.text}
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.beat} aria-labelledby="beat-into">
        <p className={styles.n}>Where the numbers come from</p>
        <h3 id="beat-into" className={styles.title}>
          Home Affairs SkillSelect data as at {beats.dataDate}
        </h3>
        <dl className={styles.facts}>
          {beats.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value.toLocaleString("en-AU")}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.lead}>
          Where Home Affairs hides a count under 20, the report shows it as a
          range from 0 to 19.
        </p>
        <p className={styles.note}>
          {NOT_ADVICE}{" "}
          <Link href="/sample/" {...ctaAttrs("checkout_sample")}>
            See a full sample report
          </Link>
        </p>
      </section>
    </div>
  );
}
