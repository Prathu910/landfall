import Link from "next/link";
import { ChevronDown, Globe2, ShieldCheck } from "lucide-react";
import type { PointsResult } from "@/lib/migration";
import { PassportBackground } from "../report/passport-background";
import styles from "./check-points-preview.module.css";

// The four answers every score needs; until one is given there is no score.
const KEY_ANSWERS = 4;
const NONE = "–";

/** A live points tally, kept apart from the visa results that follow it. */
export function CheckPointsPreview({ result }: { result: PointsResult }) {
  const started = result.base > 0 || result.missing.length < KEY_ANSWERS;
  const shown = (points: number) => (started ? points : NONE);
  return (
    <aside className={styles.aside} aria-labelledby="points-preview-heading">
      <div className={styles.passport}>
        <PassportBackground />
        <div className={styles.top}>
          <span>
            <Globe2 size={17} aria-hidden /> MigrateLens
          </span>
          <span className={styles.live}>Live estimate</span>
        </div>
        <div className={styles.score}>
          <h2 id="points-preview-heading">
            {result.missing.length ? "Points so far" : "Your points"}
          </h2>
          <div
            className={styles.total}
            role="status"
            aria-label={
              started
                ? `${result.base} points before nomination`
                : "No points yet"
            }
          >
            <strong data-empty={started ? undefined : ""}>
              {shown(result.base)}
            </strong>
            <span>
              points
              <br />
              before nomination
            </span>
          </div>
          <p className={styles.caption}>
            {started
              ? "Updates as you answer."
              : "Shows here as soon as you answer."}
          </p>
        </div>
        <div className={styles.visas} aria-label="Estimated points by visa">
          <div>
            <span>189</span>
            <strong data-empty={started ? undefined : ""}>
              {shown(result.base)}
            </strong>
            <small>Independent</small>
          </div>
          <div>
            <span>190</span>
            <strong data-empty={started ? undefined : ""}>
              {shown(result.subclass190)}
            </strong>
            <small>With nomination</small>
          </div>
          <div>
            <span>491</span>
            <strong data-empty={started ? undefined : ""}>
              {shown(result.subclass491)}
            </strong>
            <small>With nomination or sponsorship</small>
          </div>
        </div>
        <p className={styles.visaNote}>
          A 190 nomination adds 5 points. A 491 nomination or family sponsorship
          adds 15. Neither is automatic.
        </p>
        <details className={styles.breakdown}>
          <summary>
            Where your points come from
            <ChevronDown size={16} aria-hidden />
          </summary>
          <dl>
            {result.categories.map((category) => (
              <div key={category.key}>
                <dt>{category.label}</dt>
                <dd>{category.points}</dd>
              </div>
            ))}
          </dl>
        </details>
        <p className={styles.note}>
          Points alone don’t decide an invitation. Your result compares them
          with published SkillSelect data for your occupation.
        </p>
      </div>
      <div className={styles.privacy}>
        <ShieldCheck size={18} aria-hidden />
        <p>
          Your points and result are worked out in this browser, and your
          answers stay here. We count anonymous page visits and which step of
          the check is reached, never your answers. Only if you ask for the full
          report do your answers and email go to our server to build it. See our{" "}
          <Link href="/privacy/">privacy policy</Link>.
        </p>
      </div>
    </aside>
  );
}
