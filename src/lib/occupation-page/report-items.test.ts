import { describe, expect, it } from "vitest";
import { coreFixture } from "../data/__fixtures__/occupation";
import type { OccupationCore } from "../data/types";
import { REPORT_CONTENTS } from "../offer/report-offer";
import { BANNED_COPY } from "../report/copy";
import { occupationReportItems } from "./report-items";

const IDS: string[] = REPORT_CONTENTS.map((item) => item.id);

function core(patch: Partial<OccupationCore>): OccupationCore {
  return { ...coreFixture, name: "Software Engineer", ...patch };
}

const withPool = core({
  pool: { "189": { total: "9464", byScore: { "80": "1338", "85": "<20" } } },
});
const allMasked = core({
  pool: { "189": { total: "<20", byScore: { "80": "<20" } } },
});

describe("occupationReportItems", () => {
  it("names the occupation in the queue and cut-off items when 189 is open to it", () => {
    const { items } = occupationReportItems(withPool, true);
    expect(items.map((i) => i.id)).toEqual(["queue", "cutoffs", "states"]);
    expect(items[0].text).toBe(
      "How many Software Engineer EOIs score above you, and how many share your score",
    );
    expect(items[1].text).toBe(
      "The last six 189 cut-offs for Software Engineer",
    );
  });

  it("drops the 189 items off the Home Affairs 189 list", () => {
    const { items } = occupationReportItems(withPool, false);
    expect(items.map((i) => i.id)).toEqual(["states", "dates"]);
  });

  it("keeps the 189 items when the federal list can't be read", () => {
    const { items } = occupationReportItems(withPool, null);
    expect(items[0].id).toBe("queue");
  });

  it("drops the queue item without a published 189 pool", () => {
    const { items } = occupationReportItems(core({ pool: {} }), true);
    expect(items.map((i) => i.id)).toEqual(["cutoffs", "states", "dates"]);
  });

  it("says the report shows ranges when every count is under 20", () => {
    expect(occupationReportItems(allMasked, true).thinData).toBe(
      "Home Affairs publishes every Software Engineer count as “fewer than 20”, so the report shows them as ranges of 0 to 19.",
    );
    expect(occupationReportItems(withPool, true).thinData).toBeNull();
  });

  it("only uses items from the one report description, in plain copy", () => {
    for (const listed of [true, false, null]) {
      for (const c of [withPool, allMasked, core({ pool: {} })]) {
        const { items, thinData } = occupationReportItems(c, listed);
        expect(items.length).toBeGreaterThanOrEqual(2);
        expect(items.length).toBeLessThanOrEqual(3);
        for (const item of items) {
          expect(IDS).toContain(item.id);
          expect(item.text).not.toMatch(BANNED_COPY);
        }
        if (thinData) expect(thinData).not.toMatch(BANNED_COPY);
      }
    }
  });

  it("copies the shared wording for the items it doesn't rephrase", () => {
    const { items } = occupationReportItems(withPool, false);
    for (const item of items) {
      expect(item.text).toBe(
        REPORT_CONTENTS.find((c) => c.id === item.id)?.text,
      );
    }
  });
});
