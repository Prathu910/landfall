import type { Metadata } from "next";
import Link from "next/link";
import { Info, MapPinned } from "lucide-react";
import { stateRuleData } from "@/components/data/state-rule-data";
import shell from "@/components/info-page/info-page.module.css";
import { PageHead } from "@/components/info-page/page-head";
import { StateCard } from "@/components/states/state-card";
import { StateMap } from "@/components/states/state-map";
import { statePrograms } from "@/data/states";
import { buildStateCards } from "@/lib/states-page/state-cards";
import { STATE_PAGES, statePage, statePath } from "@/lib/state-page/slug";
import { SITE_URL } from "@/lib/site";
import { sitePageMetadata } from "@/lib/seo/page-meta";
import { sitePageJsonLd, statesPage } from "@/lib/seo/site-pages";
import { JsonLd } from "@/components/seo/json-ld";
import styles from "./states-page.module.css";

const PROGRAM_YEAR = stateRuleData.rules.programYear.replace("-", "–");

const PAGE = statesPage(PROGRAM_YEAR);

export const metadata: Metadata = sitePageMetadata(PAGE);

export default function StatesPage() {
  const cards = buildStateCards(statePrograms, stateRuleData);
  return (
    <main id="main" className={shell.page}>
      <div className={shell.inner}>
        <PageHead
          crumb="States"
          eyebrow="190 and 491 nomination"
          icon={MapPinned}
          title="State and territory nomination programs"
          intro="Each state and territory chooses who it nominates for the 190 and 491 with its own rules, occupation lists and selection process, apart from your federal points."
          meta={[
            `${cards.length} states and territories`,
            `${PROGRAM_YEAR} program year`,
          ]}
        />
        <div className={styles.layout}>
          <aside className={styles.side}>
            <div className={styles.mapPanel}>
              <StateMap />
            </div>
            <nav
              className={styles.jump}
              aria-label="Jump to a state or territory"
            >
              {cards.map((card) => (
                <a key={card.code} href={`#${card.anchor}`}>
                  <abbr title={card.name}>{card.code}</abbr>
                </a>
              ))}
            </nav>
            <div className={styles.notice}>
              <Info size={17} aria-hidden />
              <div>
                <p>
                  Each card sums up a state’s published program, with the date
                  we checked it. Places, streams and opening dates can change,
                  and the official page has the current rules.
                </p>
                <p>
                  To see whether your occupation is on each state’s list, open
                  its <Link href="/occupations/">occupation page</Link>.
                </p>
              </div>
            </div>
          </aside>
          <div className={styles.cards}>
            {cards.map((card) => (
              <StateCard
                key={card.code}
                card={card}
                dataLink={{
                  href: statePath(card.code),
                  text: `${statePage(card.code).searchName} 190 and 491 invitation data, last 12 months`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <JsonLd
        data={sitePageJsonLd(PAGE, {
          items: STATE_PAGES.map((page) => ({
            name: `${page.fullName} 190 and 491 invitation data`,
            url: SITE_URL + statePath(page.code),
          })),
        })}
      />
    </main>
  );
}
