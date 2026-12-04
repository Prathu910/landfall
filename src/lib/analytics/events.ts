/**
 * Every analytics event the site may send, with the only properties each may
 * carry. Founder rule (3 Dec 2026): events carry no answers. A property is a
 * boolean, a value from a fixed list, or a step number, so nothing a reader
 * types or chooses about themselves (name, date of birth, email, points,
 * occupation, states, result, price or report token) can be sent. The
 * sanitiser (`sanitise.ts`) drops anything this catalogue does not allow.
 */
import { CHECK_FIELDS } from "../check-fields";
import { CTA_LOCATIONS, type CtaLocation } from "./cta-locations";
import type { CheckoutError, CheckoutStatus } from "../checkout/state";

type BooleanSpec = { type: "boolean"; optional?: true };
type EnumSpec = { type: "enum"; values: readonly string[]; optional?: true };
type StepSpec = { type: "step"; values: readonly number[]; optional?: true };
export type PropSpec = BooleanSpec | EnumSpec | StepSpec;

const flag = { type: "boolean" } as const;
const step = { type: "step", values: [1, 2, 3, 4] } as const;
function oneOf<const T extends readonly string[]>(values: T) {
  return { type: "enum", values } as const;
}
function maybeOneOf<const T extends readonly string[]>(values: T) {
  return { type: "enum", values, optional: true } as const;
}

export { CTA_LOCATIONS, type CtaLocation };

/** The /sample/ tabs; the test holds them equal to `EXAMPLES`. */
export const SAMPLE_TABS = ["strong", "middle", "notinv", "none"] as const;

export const CHECKOUT_STAGES = [
  "ready",
  "submitting",
  "code",
  "verifying",
  "paying",
  "confirming",
  "issued",
  "issued-by-email",
  "error",
] as const satisfies readonly CheckoutStatus[];

/** The checkout's error codes: "message" stands for any text, never sent. */
export const CHECKOUT_ERROR_CODES = [
  "consent",
  "email",
  "human",
  "code-format",
  "founding-full",
  "founding-used",
  "price-changed",
  "usd-off",
  "busy",
  "invalid",
  "verification",
  "expired",
  "locked",
  "signature",
  "confirm-busy",
  "no-data",
  "wrong-code",
  "wait",
  "message",
] as const satisfies readonly CheckoutError["code"][];

// Both lists must name every checkout status and error code.
type Missing<All, Listed> = Exclude<All, Listed> extends never ? true : false;
const STAGES_COMPLETE: Missing<
  CheckoutStatus,
  (typeof CHECKOUT_STAGES)[number]
> = true;
const CODES_COMPLETE: Missing<
  CheckoutError["code"],
  (typeof CHECKOUT_ERROR_CODES)[number]
> = true;
void STAGES_COMPLETE;
void CODES_COMPLETE;

const kind = oneOf(["founding", "paid"]);

export const EVENTS = {
  check_started: { prefilled_occupation: flag },
  check_step_completed: { step },
  check_step_invalid: { step, field: oneOf(CHECK_FIELDS) },
  check_sample_answers_used: {},
  check_answers_saved_locally: {},
  check_answers_cleared: {},
  check_edit_answers: {},
  free_result_shown: {
    kind: oneOf(["stamps", "points-only"]),
    reason: maybeOneOf([
      "no-occupation",
      "unavailable",
      "dropped",
      "load-failed",
    ]),
  },
  report_handoff_viewed: {
    offer: oneOf(["founding", "paid", "failed", "pending"]),
    action: oneOf(["button", "sample", "contact"]),
  },
  report_cta_clicked: { location: oneOf(["handoff"]) },
  cta_clicked: {
    location: oneOf(CTA_LOCATIONS),
    target: oneOf(["check", "sample"]),
  },
  checkout_opened: {},
  checkout_currency_changed: { currency: oneOf(["INR", "USD"]) },
  checkout_submitted: { kind },
  founding_code_sent: {},
  founding_code_resent: {},
  founding_code_invalid: {},
  founding_wait: {},
  payment_opened: {},
  payment_dismissed: {},
  payment_failed: {},
  checkout_error: {
    stage: oneOf(CHECKOUT_STAGES),
    code: maybeOneOf(CHECKOUT_ERROR_CODES),
  },
  report_issued: { kind },
  quote_failed: {},
  sample_tab_selected: { tab: oneOf(SAMPLE_TABS) },
  guide_tool_used: {
    tool: oneOf(["path_picker", "quick_check", "cost_estimator"]),
  },
  feedback_submitted: {},
  theme_changed: { theme: oneOf(["light", "dark", "auto"]) },
} as const satisfies Record<string, Record<string, PropSpec>>;

export type EventName = keyof typeof EVENTS;

type ValueOf<S> = S extends { type: "boolean" }
  ? boolean
  : S extends { values: readonly (infer V)[] }
    ? V
    : never;
type Required<P> = {
  [K in keyof P as P[K] extends { optional: true } ? never : K]: ValueOf<P[K]>;
};
type Optional<P> = {
  [K in keyof P as P[K] extends { optional: true } ? K : never]?: ValueOf<P[K]>;
};
type Flatten<T> = { [K in keyof T]: T[K] };

/** The props an event takes, derived from its specs. */
export type EventProps<E extends EventName> = Flatten<
  Required<(typeof EVENTS)[E]> & Optional<(typeof EVENTS)[E]>
>;

/** `track(name)` for an event without required props, `track(name, props)` otherwise. */
export type TrackArgs<E extends EventName> =
  Record<string, never> extends EventProps<E>
    ? [props?: EventProps<E>]
    : [props: EventProps<E>];

export type AnyEvent = {
  [E in EventName]: { name: E; props: EventProps<E> };
}[EventName];

export function isEventName(name: string): name is EventName {
  return Object.prototype.hasOwnProperty.call(EVENTS, name);
}
