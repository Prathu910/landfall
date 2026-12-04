import { describe, expect, it } from "vitest";
import { BANNED_COPY } from "../report/copy";
import { HOME_COPY, homeQuestions, type Segment } from "./copy";

/** Words and patterns the voice rules list as reading like AI copy. */
const AI_PATTERNS =
  /\b(outlook|journey|pathways?|picture|unlock|seamless|empower|navigate|delve|leverage|robust|comprehensive|insights|landscape|tailored|crucial|pivotal)\b|%|per cent/i;

function texts(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(texts);
  if (value && typeof value === "object")
    return Object.values(value).flatMap(texts);
  return [];
}

function segmentText(segments: Segment[]): string {
  return segments
    .map((segment) => (typeof segment === "string" ? segment : segment.text))
    .join("");
}

const questions = homeQuestions("October 2026");
const all = [
  ...texts(HOME_COPY),
  ...questions.flatMap((q) => [q.question, segmentText(q.answer)]),
];

describe("homepage copy", () => {
  it("uses none of the homepage's banned words", () => {
    for (const text of all) expect(text).not.toMatch(BANNED_COPY);
  });

  it("avoids the patterns that read as machine-written", () => {
    for (const text of all) expect(text).not.toMatch(AI_PATTERNS);
  });

  it("never opens a heading with “Your”", () => {
    const headings = [
      HOME_COPY.hero.h1,
      HOME_COPY.report.h2,
      ...Object.values(HOME_COPY.report.crops).map((crop) => crop.h3),
      HOME_COPY.round.h2,
      HOME_COPY.steps.h2,
      HOME_COPY.founder.h2,
      HOME_COPY.final.h2,
    ];
    for (const heading of headings) expect(heading).not.toMatch(/^Your /);
  });

  it("keeps the founder anonymous and names no agency", () => {
    const note = texts(HOME_COPY.founder).join(" ");
    expect(note).not.toMatch(/Y-?Axis/i);
    expect(note).toMatch(/\bI\b/);
  });

  it("types no price and no founding count", () => {
    for (const text of all) {
      expect(text).not.toMatch(/₹|\$|\bINR\b|\bUSD\b/);
      expect(text).not.toMatch(/\b100\b/);
    }
  });
});

describe("homeQuestions", () => {
  it("dates the data in the sources answer", () => {
    const sources = questions.find((q) => q.id === "data");
    expect(segmentText(sources?.answer ?? [])).toContain("to October 2026");
  });

  it("answers what the report costs and whether this is advice", () => {
    const ids = questions.map((q) => q.id);
    expect(ids).toContain("cost");
    expect(ids).toContain("advice");
  });

  it("links the methodology and the privacy policy", () => {
    const hrefs = questions.flatMap((q) =>
      q.answer.flatMap((segment) =>
        typeof segment === "string" ? [] : [segment.href],
      ),
    );
    expect(hrefs).toContain("/methodology/");
    expect(hrefs).toContain("/privacy/");
  });

  it("has one disclaimer: only the advice answer says “advice”", () => {
    const advice = questions.filter((q) =>
      /\badvice\b/i.test(segmentText(q.answer)),
    );
    expect(advice.map((q) => q.id)).toEqual(["advice"]);
  });
});
