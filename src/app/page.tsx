import type { Metadata } from "next";
import { stateRuleData } from "@/components/data/state-rule-data";
import { loadManifest } from "@/lib/data/load-server";
import { monthEnd } from "@/lib/data/report-source";
import { homeQuestions } from "@/lib/home/copy";
import { loadHomeShowcase } from "@/lib/home/load-showcase";
import { buildRoundBand } from "@/lib/home/round-band";
import { formatLongMonth } from "@/lib/report/copy";
import { latestRoundLine } from "@/lib/updates/latest-round";
import { loadLatestRound } from "@/lib/updates/load-server";
import { FounderNote } from "@/components/home/founder-note";
import { HomeFinal } from "@/components/home/home-final";
import { HomeHero } from "@/components/home/home-hero";
import { HomeQuestions } from "@/components/home/home-questions";
import { HowItWorks } from "@/components/home/how-it-works";
import { ReportShowcase } from "@/components/home/report-showcase";
import { RoundNumbers } from "@/components/home/round-numbers";
import { sitePageMetadata } from "@/lib/seo/page-meta";
import { HOME_PAGE, sitePageJsonLd } from "@/lib/seo/site-pages";
import { JsonLd } from "@/components/seo/json-ld";
import styles from "./home.module.css";

export const metadata: Metadata = sitePageMetadata(HOME_PAGE);

export default function Home() {
  const { asAt } = loadManifest();
  const dataMonth = formatLongMonth(asAt);
  // The sample reports are built here, at build time; the page ships no builder.
  const showcase = loadHomeShowcase(stateRuleData);
  const round = loadLatestRound();
  return (
    <main id="main" className={styles.home}>
      <HomeHero
        crop={showcase.hero}
        label={showcase.label}
        dataMonth={dataMonth}
        dataDate={monthEnd(asAt)}
        roundLine={round ? latestRoundLine(round) : null}
      />
      <ReportShowcase showcase={showcase} />
      {round && <RoundNumbers band={buildRoundBand(round)} />}
      <HowItWorks />
      <FounderNote />
      <HomeQuestions questions={homeQuestions(dataMonth)} />
      <HomeFinal />
      <JsonLd data={sitePageJsonLd(HOME_PAGE)} />
    </main>
  );
}
