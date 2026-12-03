import Link from "next/link";
import { HOME_COPY } from "@/lib/home/copy";
import section from "./home-section.module.css";
import styles from "./how-it-works.module.css";

const COPY = HOME_COPY.steps;

/** The three steps from the free check to the full report. */
export function HowItWorks() {
  return (
    <section
      className={`${section.band} ${styles.band}`}
      aria-labelledby="steps-h"
    >
      <div className={section.wrap}>
        <h2 id="steps-h" className={section.h2}>
          {COPY.h2}
        </h2>
        <ol className={styles.steps}>
          {COPY.items.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.number} aria-hidden="true">
                {index + 1}
              </span>
              <h3 className={section.h3}>{step.title}</h3>
              <p className={styles.text}>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className={styles.guide}>
          {COPY.guidePrompt}{" "}
          <Link href="/guide/">
            {COPY.guideLink} <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
