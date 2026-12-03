import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { findVoiceHits } from "../lib/brand/voice-words";

const ROOT = process.cwd();
/** The word list itself, and tests that quote old copy on purpose. */
const SKIP = /(\.test\.tsx?$|src\/lib\/brand\/voice-words\.ts$)/;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe("findVoiceHits", () => {
  it("finds AI words as whole words, in any case, with their line", () => {
    const source = 'const a = "Unlock your future";\nconst b = "unlocked";';
    expect(findVoiceHits(source)).toEqual([{ line: 1, value: "Unlock" }]);
  });
  it("finds retired phrases", () => {
    expect(findVoiceHits("<p>ADMIT ONE</p>")).toEqual([
      { line: 1, value: "ADMIT ONE" },
    ]);
  });
  it("leaves plain copy alone", () => {
    expect(findVoiceHits("How many EOIs score above your 80 points?")).toEqual(
      [],
    );
  });
});

describe("site source", () => {
  it("has no AI words or retired phrases in pages, components or copy", () => {
    const hits = [
      ...walk(join(ROOT, "src")),
      ...walk(join(ROOT, "scripts/social")),
    ]
      .map((path) => relative(ROOT, path))
      .filter((file) => /\.(tsx?|mdx?)$/.test(file) && !SKIP.test(file))
      .flatMap((file) =>
        findVoiceHits(readFileSync(join(ROOT, file), "utf8")).map(
          (hit) => `${file}:${hit.line} ${hit.value}`,
        ),
      );
    expect(hits).toEqual([]);
  });
});
