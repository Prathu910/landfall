import { monthEnd } from "../data/report-source";
import type { OccupationCore } from "../data/types";
import { formatDate } from "../migration";
import { handoffQuestion } from "./handoff";
import { reportContentsFor, type ReportContent } from "../offer/report-offer";

export type BeatFact = { value: number; label: string };
export type CheckoutBeats = {
  /** The reader's question, the same one the free result asked. */
  question: string;
  /** "31 Oct 2026": the month end of the reader's occupation record. */
  dataDate: string;
  facts: BeatFact[];
  /** What the report shows for this occupation (`reportContentsFor`). */
  contents: readonly ReportContent[];
};

type Input = {
  occupationName: string;
  points: number;
  core: OccupationCore;
  /** From the occupation index, never a literal. */
  occupationsWithData: number;
  /** The states and territories in the state rule data. */
  stateCount: number;
};

/** Every as-at month the record holds: the history the report reads. */
function historyMonths(core: OccupationCore): number {
  const counts = Object.values(core.statusHistory).map(
    (months) => Object.keys(months ?? {}).length,
  );
  return Math.max(0, ...counts);
}

/**
 * The checkout's left column: the reader's question, then the published
 * data the report reads. Counts come from the reader's own occupation
 * record and the index; there is no fixed number here.
 */
export function checkoutBeats(input: Input): CheckoutBeats {
  const { core } = input;
  return {
    question: handoffQuestion(input),
    dataDate: formatDate(monthEnd(core.asAt)),
    contents: reportContentsFor(core),
    facts: [
      { value: historyMonths(core), label: "months of SkillSelect data" },
      {
        value: input.occupationsWithData,
        label: "occupations with published data",
      },
      { value: core.rounds189.length, label: "189 rounds read" },
      { value: input.stateCount, label: "states and territories" },
    ],
  };
}
