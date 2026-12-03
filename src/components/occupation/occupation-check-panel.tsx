import { ArrowUpRight } from "lucide-react";
import { ctaAttrs } from "@/lib/analytics/cta";
import { fullReportHref } from "@/components/home/try-it-href";
import { OfferLine } from "@/components/offer/offer-line";
import type { OccupationCore } from "@/lib/data/types";
import { TRY_IT_POINTS, buildTryIt } from "@/lib/home/try-it";
import { occupationReportItems } from "@/lib/occupation-page/report-items";
import { OccupationCheck, type PointPreview } from "./occupation-check";
import styles from "./occupation-check.module.css";

function previewsFor(
  core: OccupationCore,
  listed189: boolean | null,
): PointPreview[] {
  return TRY_IT_POINTS.map((points) => {
    const view = buildTryIt(core, points, listed189);
    if (view.kind === "none") return { points, view };
    const { kind, higher, same, note, source } = view;
    return { points, view: { kind, higher, same, note, source } };
  });
}

/**
 * The check card: what the free check gives, a 189 pool preview, and what
 * the full report adds for this occupation, with the live offer.
 */
export function OccupationCheckPanel({
  core,
  listed189,
  figuresFrom,
}: {
  core: OccupationCore;
  /** The federal list's 189 flag; null when it can't be read. */
  listed189: boolean | null;
  /** The data month, for an occupation that has dropped out of the data. */
  figuresFrom?: string;
}) {
  const { code, name } = core;
  const previews = previewsFor(core, listed189);
  const noPool = previews.every((p) => p.view.kind === "none");
  const report = occupationReportItems(core, listed189);
  return (
    <section className={styles.card} aria-labelledby="occupation-check-heading">
      <h2 id="occupation-check-heading">Check your points for {name}</h2>
      <p className={styles.lead}>
        Free, with no email. {name} is filled in for you, and you get your
        points and a result for each of the 189, 190 and 491.
      </p>
      {noPool ? (
        previews[0].view.kind === "none" && (
          <p className={styles.note}>{previews[0].view.message}.</p>
        )
      ) : (
        <OccupationCheck previews={previews} />
      )}
      {figuresFrom && <p className={styles.note}>Figures from {figuresFrom}</p>}
      <a
        href={fullReportHref(code)}
        className={styles.cta}
        {...ctaAttrs("occupation_card")}
      >
        Check my points <ArrowUpRight size={19} aria-hidden="true" />
      </a>
      <div className={styles.report}>
        <h3>The full report adds</h3>
        <ul>
          {report.items.map((item) => (
            <li key={item.id}>{item.text}</li>
          ))}
        </ul>
        {report.thinData && <p className={styles.note}>{report.thinData}</p>}
        <OfferLine className={styles.offer} />
      </div>
    </section>
  );
}
