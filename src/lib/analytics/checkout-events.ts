/**
 * The analytics events one checkout transition means. `use-checkout.ts`
 * calls this once per real transition (never per render), so each event
 * fires once. Nothing here reads the email, code, price or token.
 */
import { foundingOpen } from "../checkout/selectors";
import type { CheckoutEvent, CheckoutState } from "../checkout/state";
import type { AnyEvent } from "./events";

function event<E extends AnyEvent>(item: E): E {
  return item;
}

function submitted(prev: CheckoutState, next: CheckoutState): AnyEvent[] {
  const started =
    prev.status === "ready" &&
    (next.status === "submitting" || next.status === "paying");
  if (!started) return [];
  const kind = foundingOpen(next) ? "founding" : "paid";
  return [event({ name: "checkout_submitted", props: { kind } })];
}

function codeEvents(
  prev: CheckoutState,
  action: CheckoutEvent,
  next: CheckoutState,
): AnyEvent[] {
  if (action.type === "order" && action.response.kind === "code-sent")
    return [
      prev.claimId
        ? event({ name: "founding_code_resent", props: {} })
        : event({ name: "founding_code_sent", props: {} }),
    ];
  if (action.type === "verify" && prev.status === "verifying") {
    const response = action.response;
    if (
      response.kind === "error" &&
      (response.code === "wrong-code" || response.code === "invalid")
    )
      return [event({ name: "founding_code_invalid", props: {} })];
  }
  if (next.error?.code === "wait" && next.error !== prev.error)
    return [event({ name: "founding_wait", props: {} })];
  return [];
}

function paymentEvents(
  prev: CheckoutState,
  action: CheckoutEvent,
  next: CheckoutState,
): AnyEvent[] {
  if (next.status === "paying" && prev.status !== "paying")
    return [event({ name: "payment_opened", props: {} })];
  if (action.type === "razorpay-dismissed" && prev.status === "paying")
    return [event({ name: "payment_dismissed", props: {} })];
  const scriptFailed = action.type === "failed" && prev.status === "paying";
  const refused =
    action.type === "confirm" &&
    prev.status === "confirming" &&
    next.error?.code === "signature";
  if (scriptFailed || refused)
    return [event({ name: "payment_failed", props: {} })];
  return [];
}

function issued(prev: CheckoutState, next: CheckoutState): AnyEvent[] {
  if (next.status === prev.status) return [];
  if (next.status === "issued") {
    const kind = prev.status === "confirming" ? "paid" : "founding";
    return [event({ name: "report_issued", props: { kind } })];
  }
  // A payment Razorpay hasn't confirmed yet: the report follows by email.
  if (next.status === "issued-by-email")
    return [event({ name: "report_issued", props: { kind: "paid" } })];
  return [];
}

/** A new error, except the ones that have their own event. */
function errorEvents(prev: CheckoutState, next: CheckoutState): AnyEvent[] {
  const error = next.error;
  if (!error || error === prev.error) return [];
  if (error.code === "wait" || error.code === "wrong-code") return [];
  return [
    event({
      name: "checkout_error",
      props: { stage: prev.status, code: error.code },
    }),
  ];
}

export function checkoutEvents(
  prev: CheckoutState,
  action: CheckoutEvent,
  next: CheckoutState,
): AnyEvent[] {
  if (next === prev) return [];
  const currency =
    action.type === "currency" && next.currency !== prev.currency
      ? [
          event({
            name: "checkout_currency_changed",
            props: { currency: next.currency },
          }),
        ]
      : [];
  return [
    ...currency,
    ...submitted(prev, next),
    ...codeEvents(prev, action, next),
    ...paymentEvents(prev, action, next),
    ...errorEvents(prev, next),
    ...issued(prev, next),
  ];
}
