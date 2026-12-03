import { formatDate } from "../migration";
import { SELLER } from "../orders/seller";
import type { FreeResult } from "../outlook/free-result";

type StampsResult = Extract<FreeResult, { kind: "stamps" }>;

/** Only an occupation with published data can be bought (spec decision 11). */
export function canBuy(result: FreeResult): boolean {
  return result.kind === "stamps";
}

/** How the hand-off ends: the sample's link, the button, or only a contact line. */
export type OfferAction = "sample" | "button" | "contact";

/**
 * A build without the checkout's backend configured (no Supabase URL or
 * Turnstile key) never shows a button that can only fail: the free result
 * stays, with the contact line (ruling R12).
 */
export function offerAction(sample: boolean, configured: boolean): OfferAction {
  if (sample) return "sample";
  return configured ? "button" : "contact";
}

/** The contact line, split around the address so it can be a mailto link. */
export const CONTACT_LINE = {
  before: "The full report isn't available to buy here yet. Questions? ",
  email: SELLER.email,
};

/**
 * The hand-off's line when there is nothing to buy. A failed fetch or a
 * load in progress never reads as "no data" (CLAUDE.md, ruling R2).
 */
export function resultLine(result: Exclude<FreeResult, StampsResult>): string {
  if (result.kind === "loading") return "Loading published data…";
  switch (result.reason) {
    case "no-occupation":
      return "Choose an occupation to see a result for each visa and get a full report.";
    case "load-failed":
      return "We couldn't load the published data. Reload to try again.";
    default:
      return "A full report isn't available for this occupation yet.";
  }
}

/** "Software Engineer · offshore · data as at 31 Oct 2026", under the result. */
export function whereLine(
  occupationName: string,
  onshore: boolean,
  snapshotDate: string,
): string {
  const where = onshore ? "in Australia" : "offshore";
  return `${occupationName} · ${where} · data as at ${formatDate(snapshotDate)}`;
}
