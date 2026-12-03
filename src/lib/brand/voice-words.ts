/**
 * Words and retired phrases that make copy read as machine-written
 * (`.agents/skills/migratelens-voice/SKILL.md`, founder delegation 3 Dec 2026).
 * `src/app/voice-words.test.ts` keeps them out of the site's source.
 */
export const AI_WORDS = [
  "unlock",
  "seamless",
  "seamlessly",
  "empower",
  "journey",
  "delve",
  "leverage",
  "robust",
  "comprehensive",
  "insight",
  "insights",
  "landscape",
  "tailored",
  "pivotal",
  "crucial",
  "elevate",
  "effortless",
  "effortlessly",
  "cutting-edge",
  "game-changer",
  "harness",
  "navigate the",
  "in today's",
] as const;

/** Lines from the old site that the 3 Dec 2026 rebuild retired. */
export const RETIRED_PHRASES = [
  "ADMIT ONE",
  "Your Australian PR picture",
  "Your Australian outlook",
  "Put your points on the map",
  "A score is only part of the story",
  "Get your own stamp",
  "Four people, four kinds of result",
  "more sections, written for your",
] as const;

export type VoiceHit = { line: number; value: string };

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const WORDS = new RegExp(`\\b(${AI_WORDS.map(escape).join("|")})\\b`, "gi");
const PHRASES = new RegExp(`(${RETIRED_PHRASES.map(escape).join("|")})`, "gi");

/** Every AI word or retired phrase in a source file, with its line. */
export function findVoiceHits(source: string): VoiceHit[] {
  return source.split("\n").flatMap((text, index) =>
    [...text.matchAll(WORDS), ...text.matchAll(PHRASES)].map((match) => ({
      line: index + 1,
      value: match[0],
    })),
  );
}
