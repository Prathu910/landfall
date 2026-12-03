import type { Metadata } from "next";
import { BookOpenCheck } from "lucide-react";
import { OccupationFaq } from "@/components/occupation/occupation-faq";
import shell from "@/components/info-page/info-page.module.css";
import { PageHead } from "@/components/info-page/page-head";
import { MethodContents } from "@/components/methodology/method-contents";
import Link from "next/link";
import { methodSources } from "@/components/methodology/method-content";
import { METHOD_TERM_IDS, glossaryTerms } from "@/lib/guide/glossary";
import { MethodPrivacy } from "@/components/methodology/method-privacy";
import { occupationIndex } from "@/components/data/occupation-index";
import { MethodSources } from "@/components/methodology/method-sources";
import styles from "@/components/methodology/methodology.module.css";
import { coverageSentence, snapshotCoverage } from "@/lib/data/coverage";
import { loadManifest } from "@/lib/data/load-server";
import { monthEnd } from "@/lib/data/report-source";
import { methodologyFaq } from "@/lib/methodology/faq";
import { METHOD_LIMITS, METHOD_LINES } from "@/lib/outlook/method";
import { faqPageLd } from "@/lib/seo/json-ld";
import { longDayText } from "@/lib/updates/format";
import { sitePageMetadata } from "@/lib/seo/page-meta";
import { METHODOLOGY_PAGE, sitePageJsonLd } from "@/lib/seo/site-pages";
import { JsonLd } from "@/components/seo/json-ld";
const manifest = loadManifest();
const TERMS = glossaryTerms(manifest.sources).filter((t) =>
  METHOD_TERM_IDS.includes(t.id),
);
const FAQ = methodologyFaq(
  monthEnd(manifest.asAt),
  manifest.occupations.length,
);
export const metadata: Metadata = sitePageMetadata(METHODOLOGY_PAGE);
/** "Strong: your points…" with the label name in ink; the text is unchanged. */
function LabelRule({ line }: { line: string }) {
  const split = line.indexOf(": ");
  if (split < 0) return line;
  return (
    <>
      <strong>{line.slice(0, split)}</strong>
      {line.slice(split)}
    </>
  );
}
export default function MethodologyPage() {
  return (
    <main id="main" className={shell.page}>
      <div className={shell.inner}>
        <PageHead
          crumb="Methodology"
          eyebrow="How MigrateLens works"
          icon={BookOpenCheck}
          title="Methodology and limitations"
          intro={
            <>
              Where our numbers come from and how we work out points and dates.
              Sources checked on{" "}
              <time dateTime={manifest.checkedAt}>
                {longDayText(manifest.checkedAt)}
              </time>
              .
            </>
          }
        />
        <div className={styles.layout}>
          <MethodContents />
          <div className={styles.content}>
            <MethodSources
              sources={methodSources(manifest.sources.dashboard)}
              coverage={coverageSentence(snapshotCoverage(occupationIndex))}
            />
            <section id="pool" className={styles.section}>
              <h2>How to read the pool</h2>
              <p>
                Occupation pages and reports show submitted EOIs by occupation
                and points for the 189, 190 and state-nominated 491, as at{" "}
                {longDayText(monthEnd(manifest.asAt))}. The 190 and 491 pools
                are national totals, and states don’t invite from them in points
                order. “EOIs above your score” adds the published rows above it,
                and EOIs at your score are counted separately.
              </p>
              <p>
                Home Affairs publishes counts below 20 as “&lt;20”. We keep each
                one as a range of 0 to 19 and add the ranges, so a total can be
                a range too. That range comes only from the masking; it isn’t a
                statistical margin. Chart bars are drawn at the top of the
                range.
              </p>
              <p>
                Charts usually show scores from 65 to 110 and stretch to take in
                a score you pick outside that. Scores off the chart still count
                in every total, including scores below 65. Report totals use the
                occupation totals Home Affairs publishes; a total made by adding
                score rows can be a wider range. One person can submit several
                EOIs, so a count of EOIs can include the same person more than
                once.
              </p>
              <p>
                We can’t give your exact place in the queue. EOIs with equal
                points are ordered by date of effect, and the data only shows
                the month each EOI was submitted. We import twelve monthly 189
                occupation totals, from November 2025 to October 2026. A change
                between two months can’t be split into invitations, new EOIs,
                withdrawals, expiries or score changes. Six invitation rounds
                are matched by occupation; when a round has no row for an
                occupation, we show “Not listed” and never count it as zero
                invitations.
              </p>
            </section>
            <section id="points" className={styles.section}>
              <h2>How we calculate points and dates</h2>
              <p>
                The calculator applies the current Home Affairs points table to
                your answers. Work experience points are capped at 20, and only
                your highest qualification counts. Nomination or sponsorship
                points count only once a state or relative actually nominates or
                sponsors you.
              </p>
              <p>
                You choose your English level. We don’t check test component
                scores, how the test was taken or its registration conditions.
                Your answers confirm your work and study, and we never see your
                documents.
              </p>
              <p>
                The timeline shows the birthdays that change your age points and
                the evidence dates you give. A skills assessment counts until
                the earlier of the expiry on the letter and three years. An EOI
                lasts two years from submission. A 29 February anniversary falls
                on 28 February in other years; if a deadline hangs on that day,
                confirm it for your own case.
              </p>
              <p>
                Dates more than three years ahead are left out. We don’t project
                future work points, a partner’s age or policy dates that aren’t
                confirmed. The “what if” comparisons add one qualifying
                credential or the next work band, keeping the 20-point cap, and
                show only the new total. They assume no completion dates or
                costs, and no invitation date is ever certain.
              </p>
            </section>
            <section id="limitations" className={styles.section}>
              <h2>What we can’t tell you</h2>
              {METHOD_LIMITS.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p>How the report picks each label:</p>
              <ul>
                {METHOD_LINES.map((line) => (
                  <li key={line}>
                    <LabelRule line={line} />
                  </li>
                ))}
              </ul>
              <p>
                The state summaries describe each program as it is published.
                They don’t test every state rule against your case, and the
                current WA and NT cohort rules still need checking. We use no
                crowd-sourced data and give no personal chance of an invitation.
              </p>
              <p>
                The 491 is provisional, and the permanent 191 that can follow it
                has its own conditions. For advice on your own case, use the{" "}
                <a
                  href="https://www.mara.gov.au/"
                  target="_blank"
                  rel="noreferrer"
                >
                  OMARA register
                </a>{" "}
                to find a registered migration agent.
              </p>
            </section>
            <section id="definitions" className={styles.section}>
              <h2>Useful definitions</h2>
              <dl className={styles.definitions}>
                {TERMS.map((term) => (
                  <div key={term.id}>
                    <dt>
                      <strong>{term.term}</strong>
                    </dt>
                    <dd>{term.definition}</dd>
                  </div>
                ))}
              </dl>
              <p>
                Every term, with its source, is in the{" "}
                <Link href="/guide/glossary/">glossary</Link>.
              </p>
            </section>
            <MethodPrivacy />
            <section id="questions" className={styles.section}>
              <h2>Common questions</h2>
              <OccupationFaq items={FAQ} />
            </section>
          </div>
        </div>
      </div>
      <JsonLd data={[...sitePageJsonLd(METHODOLOGY_PAGE), faqPageLd(FAQ)]} />
    </main>
  );
}
