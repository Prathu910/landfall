import Link from "next/link";
import { ctaAttrs } from "@/lib/analytics/cta";
import { OfferLine } from "@/components/offer/offer-line";
import { CutoffColumns } from "@/components/report/cutoff-columns";
import { QueueSquares } from "@/components/report/queue-squares";
import { HOME_COPY } from "@/lib/home/copy";
import type { HomeShowcase } from "@/lib/home/load-showcase";
import { REPORT_CONTENTS } from "@/lib/offer/report-offer";
import { HomeButton } from "./home-button";
import { LossList } from "./loss-list";
import { ReportCrop } from "./report-crop";
import { StateRows } from "./state-rows";
import section from "./home-section.module.css";
import styles from "./report-showcase.module.css";

const COPY = HOME_COPY.report;

/**
 * Real sections of one sample report, each under the question it answers,
 * then the full contents and the live offer. On wide screens the contents
 * and offer stay in view beside the crops.
 */
export function ReportShowcase({ showcase }: { showcase: HomeShowcase }) {
  const { crops } = COPY;
  return (
    <section
      id="report"
      className={`${section.band} ${styles.band}`}
      aria-labelledby="report-h"
    >
      <div className={`${section.wrap} ${styles.grid}`}>
        <header className={styles.head}>
          <h2 id="report-h" className={section.h2}>
            {COPY.h2}
          </h2>
          <p className={styles.intro}>
            <span className={styles.label}>{showcase.label}</span>
            {showcase.detailName}’s report: {showcase.detailWho}
          </p>
        </header>
        <div className={styles.crops}>
          {showcase.queue && (
            <ReportCrop
              question={crops.queue.h3}
              sentence={showcase.queue.sentence}
            >
              <QueueSquares data={showcase.queue.data} />
            </ReportCrop>
          )}
          {showcase.cutoffs && (
            <ReportCrop
              question={crops.cutoffs.h3}
              sentence={showcase.cutoffs.sentence}
            >
              <CutoffColumns data={showcase.cutoffs.data} />
            </ReportCrop>
          )}
          {showcase.losses.length > 0 && (
            <ReportCrop
              question={crops.losses.h3}
              sentence={crops.losses.sentence}
            >
              <LossList losses={showcase.losses} />
            </ReportCrop>
          )}
          {showcase.states.rows.length > 0 && (
            <ReportCrop
              question={crops.states.h3}
              sentence={showcase.states.sentence}
            >
              <StateRows crop={showcase.states} />
            </ReportCrop>
          )}
        </div>
        <aside className={styles.offer} aria-labelledby="contents-h">
          <h3 id="contents-h" className={section.h3}>
            {COPY.listHeading}
          </h3>
          <ul className={styles.contents}>
            {REPORT_CONTENTS.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ul>
          <OfferLine className={styles.offerLine} />
          <div className={styles.actions}>
            <HomeButton href="/check/" track="home_showcase">
              {HOME_COPY.hero.primary}
            </HomeButton>
            <Link
              className={styles.sample}
              href="/sample/"
              {...ctaAttrs("home_showcase")}
            >
              {COPY.sampleLink}
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
