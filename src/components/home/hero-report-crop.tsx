import Link from "next/link";
import { ctaAttrs } from "@/lib/analytics/cta";
import { VisaStamp } from "@/components/report/visa-stamp";
import theme from "@/components/report/report-theme.module.css";
import type { HeroCrop } from "@/lib/home/showcase";
import styles from "./hero-report-crop.module.css";

// Each stamp tilts a little differently, as in the report (visa-row.tsx).
const TILTS = [-4, 5, -2];

/**
 * The opening of a real sample report, built at build time: its headline and
 * one result for each visa. The paper fades at the bottom because the report
 * goes on.
 */
export function HeroReportCrop({
  crop,
  label,
}: {
  crop: HeroCrop;
  label: string;
}) {
  return (
    <figure className={styles.crop}>
      <figcaption className={styles.label}>{label}</figcaption>
      <div className={`${theme.theme} ${styles.sheet}`}>
        <p className={styles.who}>
          <b>{crop.title}</b> {crop.who}
        </p>
        <p className={styles.headline}>{crop.headline}</p>
        <p className={styles.fact}>{crop.fact}</p>
        <ul className={styles.visas}>
          {crop.visas.map((card, index) => (
            <li key={card.visa} className={styles.visa}>
              <div className={styles.stamp}>
                <VisaStamp
                  shape={card.shape}
                  top={card.top}
                  word={card.stampWord}
                  points={card.points}
                  label={card.ink}
                  rotate={TILTS[index] ?? 0}
                />
              </div>
              <p className={styles.caption}>
                <b>{card.title}</b>
                <span>{card.caption}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
      <Link
        className={styles.more}
        href="/sample/"
        {...ctaAttrs("home_hero_crop")}
      >
        Read this sample report <span aria-hidden="true">→</span>
      </Link>
    </figure>
  );
}
