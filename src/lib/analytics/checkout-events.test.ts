import { describe, expect, it } from "vitest";
import {
  checkoutReducer,
  initialCheckout,
  type CheckoutEvent,
  type CheckoutState,
} from "../checkout/reducer";
import type { Quote } from "../orders/contract";
import { checkoutEvents } from "./checkout-events";
import { sanitiseProps } from "./sanitise";

const FOUNDING: Quote = {
  prices: { INR: 69900, USD: 1400 },
  founding: { enabled: true, remaining: 63, limit: 100 },
};
const PAID: Quote = {
  prices: { INR: 69900, USD: 1400 },
  founding: { enabled: true, remaining: 0, limit: 100 },
};
const CLAIM = "1b4e28ba-2fa1-11d2-883f-0016d3cca427";
const TOKEN = "a".repeat(43);
const ORDER = {
  kind: "razorpay",
  orderId: "order_Abc123",
  keyId: "rzp_test_key",
  amount: 69900,
  currency: "INR",
} as const;

/** Runs the events through the reducer and collects what each transition sends. */
function play(state: CheckoutState, ...actions: CheckoutEvent[]) {
  const sent: string[] = [];
  const props: unknown[] = [];
  let current = state;
  for (const action of actions) {
    const next = checkoutReducer(current, action);
    for (const item of checkoutEvents(current, action, next)) {
      sent.push(item.name);
      props.push(item.props);
    }
    current = next;
  }
  return { sent, props, state: current };
}

function filled(quote: Quote) {
  return play(
    initialCheckout(quote, "INR"),
    { type: "email", email: "aarav@gmail.com" },
    { type: "consent", consent: true },
    { type: "turnstile", token: "t" },
  ).state;
}

const codeSent = {
  type: "order",
  response: { kind: "code-sent", claimId: CLAIM, emailHint: "a•••@gmail.com" },
} as const;

describe("checkoutEvents", () => {
  it("sends nothing while the reader fills the receipt in", () => {
    expect(
      play(
        initialCheckout(FOUNDING, "INR"),
        { type: "email", email: "aarav@gmail.com" },
        { type: "consent", consent: true },
        { type: "turnstile", token: "t" },
        { type: "code", code: "12" },
      ).sent,
    ).toEqual([]);
  });

  it("follows a founding claim: submit, code sent, wrong code, resend, issued", () => {
    const { sent, props } = play(
      filled(FOUNDING),
      { type: "submit" },
      codeSent,
      { type: "code", code: "111111" },
      { type: "submit" },
      {
        type: "verify",
        response: { kind: "error", code: "wrong-code", triesLeft: 4 },
      },
      { type: "turnstile", token: "t2" },
      { type: "resend" },
      codeSent,
      { type: "code", code: "123456" },
      { type: "submit" },
      { type: "verify", response: { kind: "issued", token: TOKEN } },
    );
    expect(sent).toEqual([
      "checkout_submitted",
      "founding_code_sent",
      "founding_code_invalid",
      "founding_code_resent",
      "report_issued",
    ]);
    expect(props[0]).toEqual({ kind: "founding" });
    expect(props.at(-1)).toEqual({ kind: "founding" });
  });

  it("follows a payment: submit, Checkout opens, dismissed, paid", () => {
    const { sent, props } = play(
      filled(PAID),
      { type: "submit" },
      { type: "order", response: ORDER },
      { type: "razorpay-dismissed" },
      { type: "submit" },
      { type: "razorpay-success", paymentId: "pay_1", signature: "s" },
      { type: "confirm", response: { kind: "issued", token: TOKEN } },
    );
    expect(sent).toEqual([
      "checkout_submitted",
      "payment_opened",
      "payment_dismissed",
      "checkout_submitted",
      "payment_opened",
      "report_issued",
    ]);
    expect(props[0]).toEqual({ kind: "paid" });
    expect(props.at(-1)).toEqual({ kind: "paid" });
  });

  it("counts a refused signature and a script failure as failed payments", () => {
    const paying = play(
      filled(PAID),
      { type: "submit" },
      { type: "order", response: ORDER },
    ).state;
    expect(
      play(paying, { type: "failed", message: "Script failed" }).sent,
    ).toEqual(["payment_failed", "checkout_error"]);
    expect(
      play(
        paying,
        { type: "razorpay-success", paymentId: "pay_1", signature: "s" },
        { type: "confirm", response: { kind: "error", code: "signature" } },
      ).sent,
    ).toEqual(["payment_failed", "checkout_error"]);
  });

  it("names a founding wait, not an error", () => {
    const { sent } = play(
      filled(FOUNDING),
      { type: "submit" },
      { type: "order", response: { kind: "wait", seconds: 40 } },
    );
    expect(sent).toEqual(["checkout_submitted", "founding_wait"]);
  });

  it("reports an error by stage and code, never its message", () => {
    const { sent, props } = play(
      initialCheckout(FOUNDING, "INR"),
      { type: "email", email: "not an email" },
      { type: "submit" },
    );
    expect(sent).toEqual(["checkout_error"]);
    expect(props[0]).toEqual({ stage: "ready", code: "email" });
    const failed = play(
      filled(FOUNDING),
      { type: "submit" },
      { type: "failed", message: "aarav@gmail.com went wrong" },
    );
    expect(failed.props.at(-1)).toEqual({
      stage: "submitting",
      code: "message",
    });
    expect(JSON.stringify(failed.props)).not.toContain("aarav");
  });

  it("sends a currency change only when the currency changes", () => {
    expect(
      play(
        filled(FOUNDING),
        { type: "currency", currency: "USD" },
        { type: "currency", currency: "USD" },
      ).sent,
    ).toEqual(["checkout_currency_changed"]);
  });

  it("counts a payment confirmed later by email as issued", () => {
    const { sent } = play(
      filled(PAID),
      { type: "submit" },
      { type: "order", response: ORDER },
      { type: "razorpay-success", paymentId: "pay_1", signature: "s" },
      { type: "confirm", response: { kind: "error", code: "pending" } },
    );
    expect(sent.at(-1)).toBe("report_issued");
  });

  it("only ever produces props the catalogue accepts", () => {
    const { sent, props } = play(
      filled(FOUNDING),
      { type: "currency", currency: "USD" },
      { type: "submit" },
      codeSent,
      { type: "submit" },
    );
    sent.forEach((name, i) =>
      expect(sanitiseProps(name, props[i])).toEqual(props[i]),
    );
  });
});
