import { describe, expect, it } from "vitest";
import type { Quote } from "../orders/contract";
import {
  REPORT_CONTENTS,
  REFUND_LINE,
  offerSentence,
  reportContentsFor,
  reportOffer,
} from "./report-offer";

const quote = (over: Partial<Quote> = {}): Quote => ({
  prices: { INR: 69900, USD: null },
  founding: { enabled: true, remaining: 98, limit: 100 },
  ...over,
});

describe("reportOffer", () => {
  it("offers a founding report while places remain, with the later price", () => {
    expect(reportOffer(quote(), "INR")).toEqual({
      kind: "founding",
      remaining: 98,
      limit: 100,
      later: "₹699",
    });
  });

  it("switches to the paid price when the founding places run out", () => {
    const full = quote({
      founding: { enabled: true, remaining: 0, limit: 100 },
    });
    expect(reportOffer(full, "INR")).toEqual({ kind: "paid", price: "₹699" });
  });

  it("switches to the paid price when the founding offer is turned off", () => {
    const off = quote({
      founding: { enabled: false, remaining: 40, limit: 100 },
    });
    expect(reportOffer(off, "INR")).toEqual({ kind: "paid", price: "₹699" });
  });

  it("falls back to rupees when US dollars are switched off", () => {
    expect(reportOffer(quote(), "USD")).toMatchObject({ later: "₹699" });
  });

  it("uses the dollar price when it is on", () => {
    const usd = quote({ prices: { INR: 69900, USD: 1400 } });
    expect(reportOffer(usd, "USD")).toMatchObject({ later: "$14" });
  });
});

describe("offerSentence", () => {
  it("names the real count left and the later price", () => {
    expect(
      offerSentence({
        kind: "founding",
        remaining: 98,
        limit: 100,
        later: "₹699",
      }),
    ).toBe("Full report free for the first 100 (98 left), then ₹699.");
  });

  it("says 1 place, not 1 places", () => {
    expect(
      offerSentence({
        kind: "founding",
        remaining: 1,
        limit: 100,
        later: "₹699",
      }),
    ).toBe("Full report free for the first 100 (1 left), then ₹699.");
  });

  it("states the paid price plainly", () => {
    expect(offerSentence({ kind: "paid", price: "₹699" })).toBe(
      "Full report: ₹699.",
    );
  });
});

describe("report copy", () => {
  it("lists six things the report contains, with no percentages or people", () => {
    expect(REPORT_CONTENTS).toHaveLength(6);
    for (const item of REPORT_CONTENTS) {
      expect(item.text).not.toMatch(
        /%|per cent|people|applicants|best|should/i,
      );
    }
  });

  it("matches the refund policy's 7 days", () => {
    expect(REFUND_LINE).toBe("Full refund within 7 days of issue.");
  });
});

describe("reportContentsFor", () => {
  it("keeps every item when the occupation has 189 rounds", () => {
    expect(reportContentsFor({ rounds189: [{}] })).toBe(REPORT_CONTENTS);
  });

  it("drops the 189 cut-offs when the occupation has no 189 round", () => {
    const ids = reportContentsFor({ rounds189: [] }).map((item) => item.id);
    expect(ids).not.toContain("cutoffs");
    expect(ids).toHaveLength(REPORT_CONTENTS.length - 1);
  });
});
