import { formatPrice } from "../checkout/currency";
import type { Currency, Quote } from "../orders/contract";

/**
 * The one description of the paid report, used by the homepage, the free
 * result, the checkout, /sample/ and the occupation pages (voice rules in
 * `.agents/skills/migratelens-voice/SKILL.md`). Keep it true to
 * `docs/REPORT-COVERAGE.md`.
 */
export const REPORT_CONTENTS = [
  {
    id: "visas",
    text: "A result for each of the 189, 190 and 491, the route that suits your score and an estimated wait",
  },
  {
    id: "queue",
    text: "How many EOIs for your occupation score above you, and how many share your score",
  },
  { id: "cutoffs", text: "Your occupation's last six 189 cut-offs" },
  {
    id: "states",
    text: "What each state invited at or below your points for the 190 and 491, with its rules where we've checked them",
  },
  {
    id: "dates",
    text: "The dates that will cost you points, and the changes that would move your result",
  },
  { id: "pdf", text: "A PDF to keep, and 7 days to correct your answers" },
] as const;

export type ReportContent = (typeof REPORT_CONTENTS)[number];

/**
 * The list for one occupation: the 189 cut-offs item goes when the occupation
 * has no 189 round in the published data, so the list never promises it.
 */
export function reportContentsFor(core: {
  rounds189: readonly unknown[];
}): readonly ReportContent[] {
  if (core.rounds189.length > 0) return REPORT_CONTENTS;
  return REPORT_CONTENTS.filter((item) => item.id !== "cutoffs");
}

/** From the refund policy (`src/lib/legal/copy.ts`, "Refunds and liability"). */
export const REFUND_LINE = "Full refund within 7 days of issue.";

export type ReportOffer =
  | { kind: "founding"; remaining: number; limit: number; later: string }
  | { kind: "paid"; price: string };

/** What the report costs this reader now. Prices and counts come only from the quote. */
export function reportOffer(quote: Quote, currency: Currency): ReportOffer {
  const usd = quote.prices.USD;
  const price =
    currency === "USD" && usd !== null
      ? formatPrice(usd, "USD")
      : formatPrice(quote.prices.INR, "INR");
  const { enabled, remaining, limit } = quote.founding;
  if (enabled && remaining > 0)
    return { kind: "founding", remaining, limit, later: price };
  return { kind: "paid", price };
}

export function offerSentence(offer: ReportOffer): string {
  if (offer.kind === "paid") return `Full report: ${offer.price}.`;
  return `Full report free for the first ${offer.limit} (${offer.remaining} left), then ${offer.later}.`;
}
