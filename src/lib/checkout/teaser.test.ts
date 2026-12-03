import { describe, expect, it } from "vitest";
import { scenarioInput } from "../outlook/__fixtures__/scenario-input";
import { buildFreeResult } from "../outlook/free-result";
import type { FreeResult } from "../outlook/free-result";
import { BANNED_COPY } from "../report/copy";
import {
  canBuy,
  CONTACT_LINE,
  offerAction,
  resultLine,
  whereLine,
} from "./teaser";

function freeResult(id: "strong" | "nodata"): FreeResult {
  const { core, detail, ...rest } = scenarioInput(id);
  return buildFreeResult({
    ...rest,
    occupation: core
      ? { status: "ready", core, detail }
      : { status: "unavailable" },
  });
}

function noStamps(result: FreeResult) {
  if (result.kind === "stamps") throw new Error(result.kind);
  return result;
}

function stampsOf(result: FreeResult) {
  if (result.kind !== "stamps") throw new Error(result.kind);
  return result;
}

describe("canBuy", () => {
  it("no-data occupation gets no checkout", () => {
    expect(canBuy(freeResult("nodata"))).toBe(false);
    expect(canBuy(freeResult("strong"))).toBe(true);
  });

  it("offers no checkout while the data loads", () => {
    const { profile, asOf, rules } = scenarioInput("strong");
    const loading = buildFreeResult({
      profile,
      asOf,
      rules,
      occupation: { status: "loading" },
    });
    expect(loading.kind).toBe("loading");
    expect(canBuy(loading)).toBe(false);
  });
});

describe("resultLine", () => {
  const points = stampsOf(freeResult("strong")).points;

  it("says a report isn't available for an occupation without data", () => {
    expect(resultLine(noStamps(freeResult("nodata")))).toBe(
      "A full report isn't available for this occupation yet.",
    );
  });

  it("never reads a failed load or the loading state as no data", () => {
    expect(
      resultLine({
        kind: "points-only",
        points,
        reason: "load-failed",
        note: null,
      }),
    ).toBe("We couldn't load the published data. Reload to try again.");
    expect(resultLine({ kind: "loading", points })).toBe(
      "Loading published data…",
    );
  });

  it("asks for an occupation on a points-only check", () => {
    expect(
      resultLine({
        kind: "points-only",
        points,
        reason: "no-occupation",
        note: null,
      }),
    ).toBe(
      "Choose an occupation to see a result for each visa and get a full report.",
    );
  });
});

describe("the free result's copy", () => {
  it("uses none of the banned report wording", () => {
    const points = stampsOf(freeResult("strong")).points;
    const lines = [
      resultLine(noStamps(freeResult("nodata"))),
      resultLine({ kind: "loading", points }),
      ...(["no-occupation", "load-failed", "dropped"] as const).map((reason) =>
        resultLine({ kind: "points-only", points, reason, note: null }),
      ),
    ];
    for (const line of lines) expect(line).not.toMatch(BANNED_COPY);
  });
});

describe("whereLine", () => {
  it("names the occupation, where the reader is and the data date", () => {
    expect(whereLine("Software Engineer", false, "2026-10-31")).toBe(
      "Software Engineer · offshore · data as at 31 Oct 2026",
    );
    expect(whereLine("Cook", true, "2026-10-31")).toBe(
      "Cook · in Australia · data as at 31 Oct 2026",
    );
  });
});

describe("offerAction", () => {
  it("shows the button only when the checkout is configured (R12)", () => {
    expect(offerAction(false, true)).toBe("button");
    expect(offerAction(false, false)).toBe("contact");
    expect(offerAction(true, true)).toBe("sample");
    expect(offerAction(true, false)).toBe("sample");
  });

  it("names the contact address and keeps to the copy rules", () => {
    expect(CONTACT_LINE.email).toBe("hello@migratelens.com");
    expect(CONTACT_LINE.before).not.toMatch(BANNED_COPY);
    expect(CONTACT_LINE.before).not.toMatch(/[₹$]\s?\d/);
  });
});
