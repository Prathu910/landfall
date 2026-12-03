/**
 * The report's section headings and their one-line subtitles, shared by the
 * screen report and its print layout. Headings ask the reader's question
 * (voice rules, `.agents/skills/migratelens-voice/SKILL.md`).
 */
export const HEADINGS = {
  read: "In short",
  visas: "Which visa fits your score?",
  visasSub:
    "Each stamp shows that visa's result today, at the points you'd have for it.",
  cutoffs: "What did the last six 189 rounds need?",
  cutoffsSub:
    "The lowest score each round invited for your occupation, oldest first.",
  /** Only when there is no queue view to title the chart. */
  queue: "How many EOIs score above you?",
  route: "What would we do next?",
  routeSub:
    "The steps in order, and the dates when you lose points or a document expires.",
  improve: "What would change your result?",
  protect: "What could cost you points?",
  evidence: "The evidence, round by round and state by state",
  evidenceHint:
    "Every 189 round since 2022, the pool by points, EOIs like yours and each state's invitations",
  rounds: "Every 189 round since 2022",
  roundsSub: "Cut-offs for your occupation, newest first.",
  pool: "How many 189 EOIs wait at each score?",
  appendixSub:
    "The published figures behind every label and estimate in this report.",
  points: "Every point we counted",
  pointsSub: "The answers you gave, and the points each one earns.",
  method: "How we choose each label",
} as const;

/** "189 EOIs for your occupation, by points, as at October 2026." */
export function queueSub(dataMonth: string): string {
  return `189 EOIs for your occupation, by points, as at ${dataMonth}.`;
}
