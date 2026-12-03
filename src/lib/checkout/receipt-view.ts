import { REFUND_LINE } from "../offer/report-offer";
import { SELLER } from "../orders/seller";
import { formatPrice } from "./currency";
import {
  activeCurrency,
  foundingOpen,
  quotedAmount,
  type CheckoutState,
} from "./reducer";

/** The receipt's submit button and the line under it. */
export type ReceiptButton = { label: string; note: string };

/** The receipt, worded from the quote alone: no price literal anywhere. */
export type ReceiptView =
  | { kind: "pending" }
  | {
      kind: "quoted";
      usdSwitch: boolean;
      item: { title: string; detail: string; price: string };
      discount: { title: string; detail: string; amount: string } | null;
      total: string;
      seats: {
        text: string;
        remaining: number;
        limit: number;
        /** The share of places already taken, 0 to 1, for the meter. */
        taken: number;
      } | null;
      button: ReceiptButton;
      /** Said before the email field: what the email is for, and what comes next. */
      emailNote: string;
      trust: string[];
    };

export type Reader = {
  occupationName: string;
  points: number;
  onshore: boolean;
};

const TRUST = [
  REFUND_LINE,
  "Opens on screen in seconds, PDF by email",
  `Questions? ${SELLER.email}`,
];

const EMAIL_NOTES = {
  founding:
    "We'll email a 6-digit code to this address to check it's yours. Type it in here and your report opens. No account or password.",
  paid: "After you pay, your report opens here. The PDF and a private link to it go to this address.",
};

function foundingLabel(s: CheckoutState): string {
  return s.status === "code" || s.status === "verifying"
    ? "Confirm code and open my report"
    : "Get my free report";
}

export function receiptView(s: CheckoutState, reader: Reader): ReceiptView {
  const amount = quotedAmount(s);
  if (!s.quote || amount === null) return { kind: "pending" };
  const currency = activeCurrency(s);
  const price = formatPrice(amount, currency);
  const { remaining, limit } = s.quote.founding;
  const item = {
    title: "Full report",
    detail: `${reader.occupationName} · ${reader.points} points · ${reader.onshore ? "onshore" : "offshore"}`,
    price,
  };
  const shared = {
    kind: "quoted" as const,
    usdSwitch: s.quote.prices.USD !== null,
    item,
  };
  if (foundingOpen(s))
    return {
      ...shared,
      discount: {
        title: `Free for the first ${limit}`,
        detail: "No card or payment needed",
        amount: `−${price}`,
      },
      total: formatPrice(0, currency),
      seats: {
        text: `${remaining} of ${limit} left`,
        remaining,
        limit,
        taken: Math.min(1, Math.max(0, (limit - remaining) / limit)),
      },
      button: {
        label: foundingLabel(s),
        note: `${remaining} of ${limit} free places left`,
      },
      emailNote: EMAIL_NOTES.founding,
      trust: TRUST,
    };
  return {
    ...shared,
    discount: null,
    total: price,
    seats: null,
    button: {
      label: `Pay ${price}`,
      note: "UPI, cards or netbanking, through Razorpay",
    },
    emailNote: EMAIL_NOTES.paid,
    trust: ["Secure payment by Razorpay", ...TRUST],
  };
}
