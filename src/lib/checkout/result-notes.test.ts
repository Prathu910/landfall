import { describe, expect, it } from "vitest";
import { CUTOFF_NOTE, EOI_NOTE, resultNotes } from "./result-notes";

describe("resultNotes", () => {
  it("explains a cut-off and an EOI once, only when a reason uses them", () => {
    expect(
      resultNotes([
        "90 is above the last 3 cut-offs: 70, 75 and 75.",
        "On 31 Oct 2026, 327 EOIs at or below 95 points held an invitation from New South Wales.",
        null,
      ]),
    ).toEqual([CUTOFF_NOTE, EOI_NOTE]);
    expect(resultNotes(["Not on the Home Affairs list for 189."])).toEqual([]);
    expect(resultNotes(["85 meets the last cut-off: 85."])).toEqual([
      CUTOFF_NOTE,
    ]);
  });

  it("says what the words mean in plain terms", () => {
    expect(CUTOFF_NOTE).toBe(
      "A cut-off is the lowest score invited for the occupation in a 189 round.",
    );
    expect(EOI_NOTE).toBe(
      "An EOI is an Expression of Interest lodged in SkillSelect.",
    );
  });
});
