import type { OccupationCore } from "../data/types";
import { REFUND_LINE, offerSentence, reportOffer } from "../offer/report-offer";
import type { Currency, Quote } from "../orders/contract";

/**
 * The free result's hand-off to the full report: the reader's own question,
 * named but not answered (research: no blurred teasers), the one shared list
 * of contents, and the live offer from the quote the result already fetched.
 */

/** The hand-off's only button. */
export const GET_REPORT = "Get my full report";

type Reader = {
  occupationName: string;
  /** Points before nomination, as the 189 pool counts them. */
  points: number;
  core: OccupationCore;
};

/** The 189 pool's total as a number, or null when masked or unpublished. */
function exactPool(core: OccupationCore): number | null {
  const total = core.pool["189"]?.total;
  if (total === undefined || total === "<20") return null;
  const n = Number(total);
  return Number.isFinite(n) ? n : null;
}

/** The question the report answers for this reader, with real numbers only. */
export function handoffQuestion({
  occupationName,
  points,
  core,
}: Reader): string {
  if (!core.pool["189"])
    return `What would change your result for ${occupationName} at ${points} points?`;
  const pool = exactPool(core);
  const which =
    pool === null
      ? `How many ${occupationName} EOIs`
      : `How many of the ${pool.toLocaleString("en-AU")} ${occupationName} EOIs`;
  return `${which} in the 189 pool score above your ${points} points?`;
}

/**
 * When every published pool count is "<20" the report can only show ranges,
 * so the hand-off says so before anyone asks for it (research: a near-empty
 * report after a promising preview loses trust).
 */
export function maskedNote(
  occupationName: string,
  core: OccupationCore,
): string | null {
  const pools = Object.values(core.pool);
  if (pools.length === 0) return null;
  const masked = pools.every(
    (pool) =>
      pool.total === "<20" &&
      Object.values(pool.byScore).every((count) => count === "<20"),
  );
  return masked
    ? `Home Affairs publishes every ${occupationName} count as fewer than 20, so the report shows each one as a range from 0 to 19.`
    : null;
}

/** The result's quote: still loading, failed, or in hand. */
export type QuoteState =
  { kind: "loading" } | { kind: "failed" } | { kind: "quoted"; quote: Quote };

export type HandoffOffer =
  | { kind: "pending" }
  | { kind: "failed"; text: string }
  | { kind: "ready"; sentence: string; refund: string; next: string };

const NEXT = {
  founding:
    "No payment. We'll email you a 6-digit code to confirm it's you, then your report opens here.",
  paid: "Pay by UPI, card or netbanking through Razorpay. Your report opens here and the PDF comes by email.",
} as const;

/** The offer under the contents, and what happens after the button. */
export function handoffOffer(
  state: QuoteState,
  currency: Currency,
): HandoffOffer {
  if (state.kind === "loading") return { kind: "pending" };
  if (state.kind === "failed")
    return {
      kind: "failed",
      text: "We couldn't load the price just now. The next step tries again.",
    };
  const offer = reportOffer(state.quote, currency);
  return {
    kind: "ready",
    sentence: offerSentence(offer),
    refund: REFUND_LINE,
    next: NEXT[offer.kind],
  };
}

/** Which offer the hand-off shows, for analytics: a kind, never a price. */
export function handoffOfferKind(
  state: QuoteState,
): "founding" | "paid" | "failed" | "pending" {
  if (state.kind === "loading") return "pending";
  if (state.kind === "failed") return "failed";
  return reportOffer(state.quote, "INR").kind;
}
