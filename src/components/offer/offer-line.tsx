"use client";

import { useEffect, useState, type ReactNode } from "react";
import { defaultCurrency } from "@/lib/checkout/currency";
import {
  REFUND_LINE,
  offerSentence,
  reportOffer,
  type ReportOffer,
} from "@/lib/offer/report-offer";
import { getQuote } from "../checkout/transport";
import styles from "./offer-line.module.css";

type State = { kind: "loading" } | { kind: "failed" } | ReportOffer;

/** One quote request per page view, shared by every OfferLine on the page. */
let sharedQuote: ReturnType<typeof getQuote> | null = null;
function quoteOnce(): ReturnType<typeof getQuote> {
  sharedQuote ??= getQuote().catch((error: unknown) => {
    sharedQuote = null;
    throw error;
  });
  return sharedQuote;
}

/**
 * The report's price and the real founding count, from the live quote. The
 * line keeps its height while it loads, so nothing below it moves.
 */
export function OfferLine({
  className,
  fallback,
}: {
  className?: string;
  /** Shown when the quote can't load; defaults to a link to the sample. */
  fallback?: ReactNode;
}) {
  const [state, setState] = useState<State>({ kind: "loading" });
  useEffect(() => {
    let cancelled = false;
    quoteOnce()
      .then((quote) => {
        if (cancelled) return;
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const currency = defaultCurrency(timeZone, quote.prices.USD !== null);
        setState(reportOffer(quote, currency));
      })
      .catch(() => {
        if (!cancelled) setState({ kind: "failed" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const classes = [styles.line, className].filter(Boolean).join(" ");
  if (state.kind === "loading")
    return <p className={classes} aria-hidden="true" />;
  if (state.kind === "failed")
    return (
      <p className={classes}>
        {fallback ?? (
          <>
            See what the full report shows in the{" "}
            <a href="/sample/">sample report</a>.
          </>
        )}
      </p>
    );
  return (
    <p className={classes} aria-live="polite">
      <strong>{offerSentence(state)}</strong> {REFUND_LINE}
    </p>
  );
}
