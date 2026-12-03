import { HOME_COPY } from "@/lib/home/copy";
import section from "./home-section.module.css";
import styles from "./founder-note.module.css";

const COPY = HOME_COPY.founder;

/** Why the site exists, in the founder's words. Anonymous by choice (docs/STRATEGY.md). */
export function FounderNote() {
  return (
    <section className={styles.band} aria-labelledby="founder-h">
      <div className={`${section.wrap} ${styles.inner}`}>
        <p className={styles.eyebrow}>{COPY.eyebrow}</p>
        <h2 id="founder-h" className={section.h2}>
          {COPY.h2}
        </h2>
        <div className={styles.note}>
          {COPY.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className={styles.signature}>{COPY.signature}</p>
        </div>
      </div>
    </section>
  );
}
