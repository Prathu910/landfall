import { describe, expect, it } from "vitest";
import { BANNED_COPY, REPORT_BANNED_COPY } from "./copy";
import { HEADINGS, queueSub } from "./headings";

const TEXTS = [...Object.values(HEADINGS), queueSub("October 2026")];

describe("report headings", () => {
  it.each(TEXTS)("%s passes the banned-copy rules", (text) => {
    expect(text).not.toMatch(REPORT_BANNED_COPY);
    expect(text).not.toMatch(BANNED_COPY);
  });

  it.each(TEXTS)("%s avoids the old patterns", (text) => {
    expect(text).not.toMatch(/^Your /);
    expect(text).not.toMatch(/\boutlook\b/i);
    expect(text).not.toMatch(/\bnot a\b/i);
    expect(text).not.toMatch(/Our read/);
  });

  it("dates the queue chart", () => {
    expect(queueSub("October 2026")).toBe(
      "189 EOIs for your occupation, by points, as at October 2026.",
    );
  });
});
