import { describe, expect, it } from "vitest";
import fixture from "../report-issue/__fixtures__/engine-input-261313.json";
import type { OccupationCore } from "../data/types";
import type { Quote } from "../orders/contract";
import { BANNED_COPY } from "../report/copy";
import {
  GET_REPORT,
  handoffOffer,
  handoffOfferKind,
  handoffQuestion,
  maskedNote,
} from "./handoff";

const SE = (fixture.data as unknown as { core: OccupationCore }).core;
const MASKED: OccupationCore = {
  ...SE,
  pool: {
    "189": { total: "<20", byScore: { "80": "<20", "85": "<20" } },
    "190": { total: "<20", byScore: { "85": "<20" } },
  },
};
const QUOTE: Quote = {
  prices: { INR: 69900, USD: null },
  founding: { enabled: true, remaining: 98, limit: 100 },
};
const PAID: Quote = {
  ...QUOTE,
  founding: { enabled: true, remaining: 0, limit: 100 },
};

describe("handoffQuestion", () => {
  it("names the exact 189 pool, the occupation and the reader's points", () => {
    expect(
      handoffQuestion({
        occupationName: "Software Engineer",
        points: 85,
        core: SE,
      }),
    ).toBe(
      "How many of the 9,464 Software Engineer EOIs in the 189 pool score above your 85 points?",
    );
  });

  it("never prints a masked pool as a number", () => {
    expect(
      handoffQuestion({ occupationName: "Cook", points: 70, core: MASKED }),
    ).toBe("How many Cook EOIs in the 189 pool score above your 70 points?");
  });

  it("asks what would change the result when no 189 pool is published", () => {
    expect(
      handoffQuestion({
        occupationName: "Cook",
        points: 70,
        core: { ...SE, pool: {} },
      }),
    ).toBe("What would change your result for Cook at 70 points?");
  });
});

describe("maskedNote", () => {
  it("says the report shows ranges when every pool count is under 20", () => {
    expect(maskedNote("Cook", MASKED)).toBe(
      "Home Affairs publishes every Cook count as fewer than 20, so the report shows each one as a range from 0 to 19.",
    );
  });

  it("says nothing when any count is published", () => {
    expect(maskedNote("Software Engineer", SE)).toBeNull();
    expect(maskedNote("Cook", { ...SE, pool: {} })).toBeNull();
  });
});

describe("handoffOffer", () => {
  it("waits for the quote, keeping the line's place", () => {
    expect(handoffOffer({ kind: "loading" }, "INR")).toEqual({
      kind: "pending",
    });
  });

  it("founding: the real count, the later price, no payment and the email code", () => {
    expect(handoffOffer({ kind: "quoted", quote: QUOTE }, "INR")).toEqual({
      kind: "ready",
      sentence: "Full report free for the first 100 (98 left), then ₹699.",
      refund: "Full refund within 7 days of issue.",
      next: "No payment. We'll email you a 6-digit code to confirm it's you, then your report opens here.",
    });
  });

  it("paid: the price and how payment works", () => {
    expect(handoffOffer({ kind: "quoted", quote: PAID }, "INR")).toEqual({
      kind: "ready",
      sentence: "Full report: ₹699.",
      refund: "Full refund within 7 days of issue.",
      next: "Pay by UPI, card or netbanking through Razorpay. Your report opens here and the PDF comes by email.",
    });
  });

  it("a failed quote still leads on, with no price", () => {
    const failed = handoffOffer({ kind: "failed" }, "INR");
    expect(failed).toEqual({
      kind: "failed",
      text: "We couldn't load the price just now. The next step tries again.",
    });
  });

  it("keeps to the copy rules", () => {
    const lines = [
      GET_REPORT,
      handoffQuestion({ occupationName: "Cook", points: 70, core: SE }),
      maskedNote("Cook", MASKED) ?? "",
    ];
    for (const quote of [QUOTE, PAID]) {
      const offer = handoffOffer({ kind: "quoted", quote }, "INR");
      if (offer.kind === "ready")
        lines.push(offer.sentence, offer.refund, offer.next);
    }
    for (const line of lines) {
      expect(line).not.toMatch(BANNED_COPY);
      expect(line).not.toMatch(/people|applicants|%|section|ticket|admit/i);
    }
  });
});

describe("handoffOfferKind", () => {
  it("names the offer the reader saw, with no price or count", () => {
    expect(handoffOfferKind({ kind: "loading" })).toBe("pending");
    expect(handoffOfferKind({ kind: "failed" })).toBe("failed");
    expect(handoffOfferKind({ kind: "quoted", quote: QUOTE })).toBe("founding");
    expect(handoffOfferKind({ kind: "quoted", quote: PAID })).toBe("paid");
  });
});
