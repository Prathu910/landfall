import Link from "next/link";
import { ctaAttrs } from "@/lib/analytics/cta";
import { ArrowUpRight } from "lucide-react";
import { loadManifest } from "@/lib/data/load-server";
import { LEGAL_PAGES, LEGAL_SLUGS } from "@/lib/legal/copy";
import { formatMonth } from "@/lib/report/copy";
import { Brand } from "./brand/brand";
import styles from "./site-footer.module.css";

const TOOLS = [
  { href: "/check/", label: "Check my points" },
  { href: "/sample/", label: "Sample report" },
  { href: "/occupations/", label: "Occupations" },
  { href: "/occupations/189-cut-offs/", label: "189 cut-offs" },
  { href: "/states/", label: "States" },
] as const;

const READING = [
  { href: "/guide/", label: "PR guide: 189, 190, 491" },
  { href: "/updates/", label: "Monthly updates" },
  { href: "/news/", label: "Visa news" },
  { href: "/about/", label: "About MigrateLens" },
  { href: "/methodology/", label: "Method and sources" },
  { href: "/feedback/", label: "Feedback" },
] as const;

export function SiteFooter() {
  const { asAt } = loadManifest();
  return (
    <footer className={`site-footer ${styles.footer}`}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.identity}>
            <Brand reversed />
            <p>
              Points checks and SkillSelect invitation data for the 189, 190 and
              491 visas.
            </p>
            <p className={styles.snapshot}>
              Published SkillSelect snapshot{" "}
              <strong>
                <time dateTime={asAt}>{formatMonth(asAt)}</time>
              </strong>
            </p>
          </div>
          <nav className={styles.links} aria-label="Footer navigation">
            <div>
              <h2>Check and compare</h2>
              {TOOLS.map(({ href, label }) => (
                <Link key={href} href={href} {...ctaAttrs("footer")}>
                  {label}
                </Link>
              ))}
            </div>
            <div>
              <h2>Read</h2>
              {READING.map(({ href, label }) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
              <a
                href="https://www.mara.gov.au/"
                target="_blank"
                rel="noreferrer"
              >
                Find a registered{" "}
                <span className={styles.nowrap}>
                  agent
                  <ArrowUpRight size={14} aria-hidden />
                </span>
              </a>
            </div>
          </nav>
        </div>
        <div className={styles.bottom}>
          <nav className={styles.legal} aria-label="Policies">
            {LEGAL_SLUGS.map((slug) => (
              <Link key={slug} href={`/${slug}/`}>
                {LEGAL_PAGES[slug].crumb}
              </Link>
            ))}
          </nav>
          <p>
            MigrateLens gives general information from published data. We are
            not registered migration agents and don&apos;t give migration
            advice.
          </p>
          <span>© {new Date().getFullYear()} MigrateLens</span>
        </div>
      </div>
    </footer>
  );
}
