import { describe, expect, it } from "vitest";
import type { Quote } from "../orders/contract";
import { BANNED_COPY } from "../report/copy";
import { initialCheckout } from "./reducer";
import { receiptView } from "./receipt-view";

const FOUNDING: Quote = {
  prices: { INR: 69900, USD: 1400 },
  founding: { enabled: true, remaining: 63, limit: 100 },
};
const PAID: Quote = {
  prices: { INR: 69900, USD: null },
  founding: { enabled: false, remaining: 63, limit: 100 },
};
const READER = {
  occupationName: "Software Engineer",
  points: 75,
  onshore: false,
};

describe("receiptView", () => {
  it("shows skeleton rows until the quote arrives", () => {
    const view = receiptView(initialCheckout(null, "INR"), READER);
    expect(view.kind).toBe("pending");
  });

  it("founding: the free line, the real count and the email code, said first", () => {
    const view = receiptView(initialCheckout(FOUNDING, "INR"), READER);
    if (view.kind !== "quoted") throw new Error("expected a quote");
    expect(view.item).toEqual({
      title: "Full report",
      detail: "Software Engineer · 75 points · offshore",
      price: "₹699",
    });
    expect(view.discount).toEqual({
      title: "Free for the first 100",
      detail: "No card or payment needed",
      amount: "−₹699",
    });
    expect(view.total).toBe("₹0");
    expect(view.seats).toEqual({
      text: "63 of 100 left",
      remaining: 63,
      limit: 100,
      taken: 0.37,
    });
    expect(view.button).toEqual({
      label: "Get my free report",
      note: "63 of 100 free places left",
    });
    expect(view.emailNote).toBe(
      "We'll email a 6-digit code to this address to check it's yours. Type it in here and your report opens. No account or password.",
    );
    expect(view.trust).toEqual([
      "Full refund within 7 days of issue.",
      "Opens on screen in seconds, PDF by email",
      "Questions? hello@migratelens.com",
    ]);
    expect(view.usdSwitch).toBe(true);
  });

  it("founding, once the code is sent: the button confirms it", () => {
    const state = {
      ...initialCheckout(FOUNDING, "INR"),
      status: "code" as const,
    };
    const view = receiptView(state, READER);
    if (view.kind !== "quoted") throw new Error("expected a quote");
    expect(view.button.label).toBe("Confirm code and open my report");
  });

  it("paid: the price as total, how payment works and the Razorpay line", () => {
    const view = receiptView(initialCheckout(PAID, "USD"), {
      ...READER,
      onshore: true,
    });
    if (view.kind !== "quoted") throw new Error("expected a quote");
    expect(view.item.detail).toBe("Software Engineer · 75 points · onshore");
    expect(view.discount).toBeNull();
    expect(view.seats).toBeNull();
    // USD is off in this quote, so the switch hides and INR is charged.
    expect(view.usdSwitch).toBe(false);
    expect(view.total).toBe("₹699");
    expect(view.button).toEqual({
      label: "Pay ₹699",
      note: "UPI, cards or netbanking, through Razorpay",
    });
    expect(view.emailNote).toBe(
      "After you pay, your report opens here. The PDF and a private link to it go to this address.",
    );
    expect(view.trust[0]).toBe("Secure payment by Razorpay");
  });

  it("keeps to the copy rules", () => {
    for (const quote of [FOUNDING, PAID]) {
      const view = receiptView(initialCheckout(quote, "INR"), READER);
      if (view.kind !== "quoted") throw new Error("expected a quote");
      const text = [
        view.item.title,
        view.item.detail,
        view.discount?.title ?? "",
        view.discount?.detail ?? "",
        view.button.label,
        view.button.note,
        view.emailNote,
        ...view.trust,
      ].join(" ");
      expect(text).not.toMatch(BANNED_COPY);
      expect(text).not.toMatch(/ticket|admit|founding/i);
    }
  });
});
