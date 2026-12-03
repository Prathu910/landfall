import { describe, expect, it } from "vitest";
import { calculatePoints, formatDate } from "../migration";
import { BANNED_COPY } from "../report/copy";
import { scenarioInput } from "./__fixtures__/scenario-input";
import { SCENARIOS, type ScenarioId } from "./__fixtures__/scenarios";
import { evaluateProfile } from "./evaluate-profile";
import { freeReason, reason189 } from "./free-reason";
import type { Label189 } from "./label-189";

function reasons(id: ScenarioId): (string | null)[] {
  const input = scenarioInput(id);
  const o = evaluateProfile(input);
  return (["189", "190", "491"] as const).map((visa) =>
    freeReason(input, o, visa),
  );
}

const POINTS = calculatePoints(SCENARIOS.strong, "2026-11-21");
const BASE: Label189 = {
  label: "strong",
  tooFew: false,
  offList: false,
  lastThree: [],
  ahead: null,
  tied: null,
  why: "",
};
const at = (base: number) => ({ ...POINTS, base, eligible: true });

describe("freeReason: 189, from the cut-offs that decided the label", () => {
  it("compares the reader's points with the last listed cut-offs", () => {
    expect(reasons("strong")[0]).toBe(
      "90 is above the last 3 cut-offs: 70, 75 and 75.",
    );
    expect(reasons("middle")[0]).toBe(
      "70 meets 1 of the last 3 cut-offs: 70, 75 and 75.",
    );
    expect(reasons("long")[0]).toBe(
      "80 is below the last 3 cut-offs: 90, 85 and 85.",
    );
  });

  it("says when the occupation was last invited, by round date and cut-off", () => {
    const input = scenarioInput("notinv");
    const last = input.core!.rounds189.find((r) => r.cutoff !== null)!;
    expect(reasons("notinv")[0]).toBe(
      `Not invited in the last 4 rounds. It was last invited on ${formatDate(last.date)}, from ${last.cutoff} points.`,
    );
  });

  it("counts the points still needed below the pass mark", () => {
    expect(reasons("below")[0]).toBe(
      "You need 5 more points to reach the 65-point pass mark.",
    );
  });

  it("covers the list, the basics and thin data", () => {
    expect(
      reason189({ ...BASE, label: "not-open", offList: true }, at(80), []),
    ).toBe("Not on the Home Affairs list for 189.");
    const old = { ...POINTS, eligible: false };
    expect(
      reason189(
        {
          ...BASE,
          label: "not-eligible",
          why: "Your English test has expired.",
        },
        old,
        [],
      ),
    ).toBe("Your English test has expired.");
    expect(
      reason189({ ...BASE, label: "no-data", tooFew: true }, at(80), []),
    ).toBe(
      "Home Affairs publishes every 189 count for it as fewer than 20 (0 to 19).",
    );
    expect(reason189({ ...BASE, label: "no-data" }, at(80), [])).toBe(
      "No published 189 pool or round lists it.",
    );
    expect(
      reason189({ ...BASE, label: "not-invited" }, at(80), [
        { date: "2026-10-15", cutoff: null },
      ]),
    ).toBe("Not invited in any published 189 round.");
  });

  it("names one or two cut-offs without a count word", () => {
    expect(
      reason189({ ...BASE, label: "strong", lastThree: [85] }, at(85), []),
    ).toBe("85 meets the last cut-off: 85.");
    expect(
      reason189(
        { ...BASE, label: "long-wait", lastThree: [90, 85] },
        at(80),
        [],
      ),
    ).toBe("80 is below the last 2 cut-offs: 90 and 85.");
  });
});

describe("freeReason: 190 and 491, from one month-end count", () => {
  it("names the state, the date and the count at or below the reader's points", () => {
    const [, r190, r491] = reasons("strong");
    expect(r190).toBe(
      "On 31 Oct 2026, 327 to 346 EOIs at or below 95 points held an invitation from New South Wales.",
    );
    expect(r491).toBe(
      "On 31 Oct 2026, 98 to 136 EOIs at or below 105 points held an invitation from Victoria. We're still checking Victoria's rules.",
    );
  });

  it("keeps a masked count as a range that may be zero", () => {
    expect(reasons("middle")[2]).toBe(
      "On 31 Oct 2026, fewer than 20 (0 to 19) EOIs at or below 85 points held an invitation from the Northern Territory. We're still checking the Northern Territory's rules.",
    );
    expect(reasons("long")[2]).toContain("fewer than 39 (0 to 38) EOIs");
  });

  it("says plainly when no state open to the reader invited the occupation", () => {
    const [, r190, r491] = reasons("none");
    expect(r190).toBe(
      "No state open to you invited this occupation in the last 6 months.",
    );
    expect(r491).toBe(r190);
  });
});

describe("freeReason copy", () => {
  it("never says people, never gives a percentage and stays short", () => {
    const ids = Object.keys(SCENARIOS).filter((id) => id !== "nodata");
    for (const id of ids as ScenarioId[]) {
      for (const line of reasons(id)) {
        if (line === null) continue;
        expect(line).not.toMatch(BANNED_COPY);
        expect(line).not.toMatch(/%|per cent|people|applicants/i);
        const first = line.split(". ")[0];
        expect(first.split(" ").length, line).toBeLessThanOrEqual(25);
      }
    }
  });
});
