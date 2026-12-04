import { describe, expect, it } from "vitest";
import type { LatestRound } from "../updates/latest-round";
import { buildRoundBand } from "./round-band";

const round: LatestRound = {
  date: "2026-10-15",
  invited: 20000,
  occupations: 159,
  lowest: 65,
  highest: 100,
  atLowest: 44,
  month: "2026-10",
};

describe("buildRoundBand", () => {
  it("dates the round and links its recap", () => {
    const band = buildRoundBand(round);
    expect(band.date).toBe("2026-10-15");
    expect(band.dateText).toBe("15 Oct 2026");
    expect(band.recap).toEqual({
      href: "/updates/2026-10/",
      text: "Read the October 2026 round recap",
    });
  });

  it("shows the round's real numbers, largest first", () => {
    expect(buildRoundBand(round).stats).toEqual([
      { value: "20,000", label: "EOIs invited" },
      { value: "159", label: "occupations listed" },
      { value: "65", label: "points, the lowest cut-off (44 occupations)" },
      { value: "100", label: "points, the highest cut-off" },
    ]);
  });

  it("leaves out the EOI total when the round table had no 189 row", () => {
    const stats = buildRoundBand({ ...round, invited: null }).stats;
    expect(stats.map((stat) => stat.label)).not.toContain("EOIs invited");
  });

  it("shows one cut-off when every occupation had the same", () => {
    const stats = buildRoundBand({
      ...round,
      highest: 65,
      atLowest: 159,
    }).stats;
    expect(stats.at(-1)).toEqual({
      value: "65",
      label: "points, the cut-off for every occupation",
    });
  });

  it("writes one occupation in the singular", () => {
    const stats = buildRoundBand({
      ...round,
      atLowest: 1,
      occupations: 1,
    }).stats;
    expect(stats[1].label).toBe("occupation listed");
    expect(stats[2].label).toBe("points, the lowest cut-off (1 occupation)");
  });
});
