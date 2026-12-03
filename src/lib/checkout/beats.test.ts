import { describe, expect, it } from "vitest";
import fixture from "../report-issue/__fixtures__/engine-input-261313.json";
import type { OccupationCore } from "../data/types";
import { BANNED_COPY } from "../report/copy";
import { checkoutBeats } from "./beats";
import { handoffQuestion } from "./handoff";

const SE = (fixture.data as unknown as { core: OccupationCore }).core;
const READER = {
  occupationName: "Software Engineer",
  points: 75,
  occupationsWithData: 479,
  stateCount: 8,
};

describe("checkoutBeats", () => {
  it("asks the reader's own question, as the free result did", () => {
    const beats = checkoutBeats({ ...READER, core: SE });
    expect(beats.question).toBe(
      handoffQuestion({
        occupationName: "Software Engineer",
        points: 75,
        core: SE,
      }),
    );
    expect(beats.question).toBe(
      "How many of the 9,464 Software Engineer EOIs in the 189 pool score above your 75 points?",
    );
  });

  it("dates the data by the occupation record's month end", () => {
    expect(checkoutBeats({ ...READER, core: SE }).dataDate).toBe("31 Oct 2026");
  });

  it("counts the data that goes into it, never a literal", () => {
    const beats = checkoutBeats({ ...READER, core: SE });
    const months = Math.max(
      ...Object.values(SE.statusHistory).map((h) => Object.keys(h).length),
    );
    expect(beats.facts).toEqual([
      { value: months, label: "months of SkillSelect data" },
      { value: 479, label: "occupations with published data" },
      { value: SE.rounds189.length, label: "189 rounds read" },
      { value: 8, label: "states and territories" },
    ]);
  });

  it("never prints a masked count as a number", () => {
    const masked: OccupationCore = {
      ...SE,
      pool: { "189": { total: "<20", byScore: {} } },
      rounds189: [],
    };
    const beats = checkoutBeats({ ...READER, core: masked });
    expect(beats.question).toBe(
      "How many Software Engineer EOIs in the 189 pool score above your 75 points?",
    );
    expect(beats.facts[2]).toEqual({ value: 0, label: "189 rounds read" });
  });

  it("keeps to the copy rules", () => {
    const beats = checkoutBeats({ ...READER, core: SE });
    for (const line of [beats.question, ...beats.facts.map((f) => f.label)])
      expect(line).not.toMatch(BANNED_COPY);
  });
});
