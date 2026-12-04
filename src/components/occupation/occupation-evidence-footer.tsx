import Link from "next/link";
import { ctaAttrs } from "@/lib/analytics/cta";
import { formatDate } from "@/lib/migration";
import styles from "./occupation-evidence-footer.module.css";

export function OccupationEvidenceFooter({
  code,
  name,
  reportAdds,
  sourceText,
  checkedAt,
  sources,
  snapshotId,
  federalCheckedAt,
}: {
  code: string;
  name: string;
  /** The first thing the full report adds for this occupation. */
  reportAdds: string;
  sourceText: string;
  checkedAt: string;
  snapshotId: string;
  federalCheckedAt?: string;
  sources: { dashboard: string; currentRounds: string };
}) {
  return (
    <>
      <aside className={styles.bottomCta}>
        <div>
          <h2>See your own result for {name}</h2>
          <p>
            The free check gives your points and a result for each of the 189,
            190 and 491, with no email. The full report adds{" "}
            {reportAdds.charAt(0).toLowerCase() + reportAdds.slice(1)}.
          </p>
        </div>
        <Link
          href={`/check/?occupation=${code}`}
          {...ctaAttrs("occupation_evidence")}
        >
          Check my points <span aria-hidden="true">→</span>
        </Link>
      </aside>
      <footer className={styles.sources}>
        <h2>Sources</h2>
        <p>
          {sourceText}. Last updated{" "}
          <time dateTime={checkedAt}>{formatDate(checkedAt)}</time>.
        </p>
        <p>
          <a href={sources.dashboard} target="_blank" rel="noreferrer">
            Official SkillSelect dashboard ↗
          </a>
          <a href={sources.currentRounds} target="_blank" rel="noreferrer">
            Home Affairs invitation rounds ↗
          </a>
          <Link href="/methodology/">How we read the data</Link>
        </p>
        <p>
          {federalCheckedAt && (
            <>
              Home Affairs occupation list checked{" "}
              <time dateTime={federalCheckedAt}>
                {formatDate(federalCheckedAt)}
              </time>
              .{" "}
            </>
          )}
          The state links in the table go to each program’s official page, and
          its rules can change.
        </p>
        <p>Snapshot ID: {snapshotId}</p>
      </footer>
    </>
  );
}
