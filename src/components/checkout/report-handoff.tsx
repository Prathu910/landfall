"use client";

import Link from "next/link";
import { useId } from "react";
import { ArrowRight, Check } from "lucide-react";
import { defaultCurrency } from "@/lib/checkout/currency";
import {
  GET_REPORT,
  handoffOffer,
  handoffOfferKind,
  handoffQuestion,
  maskedNote,
  type QuoteState,
} from "@/lib/checkout/handoff";
import {
  CONTACT_LINE,
  resultLine,
  type OfferAction,
} from "@/lib/checkout/teaser";
import type { OccupationCore } from "@/lib/data/types";
import { reportContentsFor } from "@/lib/offer/report-offer";
import type { FreeResult } from "@/lib/outlook/free-result";
import { ctaAttrs } from "@/lib/analytics/cta";
import { track } from "../analytics/track";
import { useSeenOnce } from "../analytics/use-seen-once";
import { ReportButton } from "./report-button";
import styles from "./report-handoff.module.css";

type Props = {
  result: FreeResult;
  occupationName: string;
  /** The occupation's published record, once loaded. */
  core: OccupationCore | null;
  quote: QuoteState;
  action: OfferAction;
  onOpenCheckout: () => void;
};

function OfferAndButton(props: {
  quote: QuoteState;
  onOpenCheckout: () => void;
}) {
  const nextId = useId();
  const { quote } = props;
  const usd = quote.kind === "quoted" && quote.quote.prices.USD !== null;
  const currency = defaultCurrency(
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    usd,
  );
  const offer = handoffOffer(quote, currency);
  return (
    <div className={styles.action}>
      {offer.kind === "pending" && (
        <div className={styles.offerSkeleton} aria-hidden="true" />
      )}
      {offer.kind === "failed" && (
        <p className={styles.offer} role="status">
          {offer.text}
        </p>
      )}
      {offer.kind === "ready" && (
        <p className={styles.offer} aria-live="polite">
          <strong>{offer.sentence}</strong> {offer.refund}
        </p>
      )}
      <ReportButton
        label={GET_REPORT}
        onClick={() => {
          track("report_cta_clicked", { location: "handoff" });
          props.onOpenCheckout();
        }}
        describedBy={offer.kind === "ready" ? nextId : undefined}
      />
      {offer.kind === "ready" && (
        <p id={nextId} className={styles.next}>
          {offer.next}
        </p>
      )}
    </div>
  );
}

function Contents({ core }: { core: OccupationCore }) {
  return (
    <ul className={styles.contents}>
      {reportContentsFor(core).map((item) => (
        <li key={item.id}>
          <Check size={18} aria-hidden />
          {item.text}
        </li>
      ))}
    </ul>
  );
}

/**
 * The hand-off to the full report: the reader's own question, named but not
 * answered, the one shared list of contents, the live offer and one button.
 */
export function ReportHandoff(props: Props) {
  const { result, occupationName, core } = props;
  const full = result.kind === "stamps" && core !== null;
  const seen = useSeenOnce<HTMLDivElement>(
    () =>
      track("report_handoff_viewed", {
        offer: handoffOfferKind(props.quote),
        action: props.action,
      }),
    full,
  );
  if (result.kind !== "stamps" || !core)
    return (
      <div className={styles.handoff}>
        <p className={styles.heading} role="status">
          {result.kind === "stamps"
            ? "Loading published data…"
            : resultLine(result)}
        </p>
        {result.kind === "points-only" && result.note && (
          <p className={styles.next}>{result.note}</p>
        )}
      </div>
    );
  const points = result.points.base;
  const masked = maskedNote(occupationName, core);
  return (
    <div className={styles.handoff} ref={seen}>
      <p className={styles.kicker}>Full report</p>
      <h3 className={styles.heading}>
        {handoffQuestion({ occupationName, points, core })}
      </h3>
      <p className={styles.lead}>
        The full report answers that from published SkillSelect data. It shows:
      </p>
      <Contents core={core} />
      {masked && <p className={styles.masked}>{masked}</p>}
      {props.action === "button" && (
        <OfferAndButton
          quote={props.quote}
          onOpenCheckout={props.onOpenCheckout}
        />
      )}
      {props.action === "sample" && (
        <Link
          href="/sample/"
          className={styles.sampleLink}
          {...ctaAttrs("handoff_sample")}
        >
          See the full sample report <ArrowRight size={16} aria-hidden />
        </Link>
      )}
      {props.action === "contact" && (
        <p className={styles.next}>
          {CONTACT_LINE.before}
          <a href={`mailto:${CONTACT_LINE.email}`}>{CONTACT_LINE.email}</a>
        </p>
      )}
    </div>
  );
}
