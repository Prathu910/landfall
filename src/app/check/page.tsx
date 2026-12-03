import Link from "next/link";
import { ctaAttrs } from "@/lib/analytics/cta";
import type { Metadata } from "next";
import { ChevronRight, Check } from "lucide-react";
import { CheckFlow } from "@/components/check-flow";
import { CheckExplainer } from "@/components/check/check-explainer";
import { PASS_MARK, POINTS_TABLE } from "@/data/guide/points-table";
import { pointsInBrief } from "@/lib/guide/points-table";
import { formatDate } from "@/lib/migration";
import { loadManifest } from "@/lib/data/load-server";
import { monthEnd, reportSource } from "@/lib/data/report-source";
import { sitePageMetadata } from "@/lib/seo/page-meta";
import { CHECK_PAGE, sitePageJsonLd } from "@/lib/seo/site-pages";
import { JsonLd } from "@/components/seo/json-ld";
import styles from "./check-page.module.css";

export const metadata: Metadata = sitePageMetadata(CHECK_PAGE);

const FACTS = [
  "Free",
  "No email or account",
  "No documents",
  "Stays in your browser",
];

export default function CheckPage() {
  // Every occupation file shares the manifest's as-at month.
  const manifest = loadManifest();
  const dataDate = formatDate(monthEnd(manifest.asAt));
  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight size={12} aria-hidden />
          <span aria-current="page">Your points check</span>
        </nav>
        <header className={styles.heading}>
          <div>
            <p className={styles.context}>
              Points calculator · SkillSelect data as at {dataDate}
            </p>
            <h1>Check your points for the 189, 190 and 491</h1>
            <p className={styles.description}>
              Answer 4 short steps about your age, English, study and work.
              You&apos;ll see your points and a result for each visa, compared
              with published SkillSelect data for your occupation.
            </p>
            <ul className={styles.facts}>
              {FACTS.map((fact) => (
                <li key={fact}>
                  <Check size={14} aria-hidden />
                  {fact}
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.aside}>
            <div className={styles.offer}>
              <p>
                After your result you can get a full report for your occupation
                (
                <Link href="/sample/" {...ctaAttrs("check_intro")}>
                  see a sample
                </Link>
                ).
              </p>
            </div>
            <p className={styles.guideLink}>
              New to the process?{" "}
              <Link href="/guide/">Read the step-by-step PR guide</Link>
            </p>
          </div>
        </header>
        <CheckFlow source={reportSource(manifest.asAt, manifest)} />
        <CheckExplainer
          passMark={PASS_MARK}
          dataDate={dataDate}
          dataDateTime={monthEnd(manifest.asAt)}
          factors={pointsInBrief(POINTS_TABLE)}
        />
      </div>
      <JsonLd data={sitePageJsonLd(CHECK_PAGE)} />
    </main>
  );
}
