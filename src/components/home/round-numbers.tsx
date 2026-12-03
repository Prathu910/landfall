import Link from "next/link";
import { HOME_COPY } from "@/lib/home/copy";
import type { RoundBand } from "@/lib/home/round-band";
import section from "./home-section.module.css";
import styles from "./round-numbers.module.css";

const COPY = HOME_COPY.round;

/** The newest 189 round in large numbers, dated and sourced, from the recap facts. */
export function RoundNumbers({ band }: { band: RoundBand }) {
  return (
    <section className={styles.band} aria-labelledby="round-h">
      <div className={section.wrap}>
        <p className={section.eyebrow}>
          189 round of <time dateTime={band.date}>{band.dateText}</time>
        </p>
        <h2 id="round-h" className={section.h2}>
          {COPY.h2}
        </h2>
        <dl className={styles.stats}>
          {band.stats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt className={styles.label}>{stat.label}</dt>
              <dd className={styles.value}>{stat.value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.source}>{COPY.source}</p>
        <ul className={styles.links}>
          <li>
            <Link href={band.recap.href}>{band.recap.text}</Link>
          </li>
          <li>
            <Link href="/occupations/189-cut-offs/">{COPY.cutoffs}</Link>
          </li>
          <li>
            <Link href="/occupations/">{COPY.occupations}</Link>
          </li>
          <li>
            <Link href="/states/">{COPY.states}</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
