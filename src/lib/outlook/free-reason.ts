import { monthEnd } from "../data/report-source";
import type {
  Interval,
  OccupationCore,
  StateCode,
  StateVisa,
  Visa,
} from "../data/types";
import { formatDate, type PointsResult } from "../migration";
import { formatInterval } from "../pool";
import type { OutlookInput, ProfileOutlook } from "./evaluate-profile";
import { isOffList, MIN_POINTS, type Label189 } from "./label-189";
import type { StateLabel } from "./label-state";
import { capital, joinAnd, namedState, stateVisaOf, theState } from "./phrases";
import { listedBy } from "./stamp-face";

/**
 * The one line under each free-result stamp: why it reads as it does, from
 * the same evidence that chose the label. It never gives away the report's
 * queue counts (EOIs above the reader), and a masked count stays a range.
 */

type Round = OccupationCore["rounds189"][number];

/** "the last cut-off: 85" / "the last 3 cut-offs: 70, 75 and 75". */
function cutoffs(values: number[]): string {
  const list = joinAnd(values.map(String));
  return values.length === 1
    ? `the last cut-off: ${list}`
    : `the last ${values.length} cut-offs: ${list}`;
}

function againstCutoffs(v189: Label189, points: number): string {
  const l3 = v189.lastThree;
  switch (v189.label) {
    case "very-strong":
      return `${points} is above ${cutoffs(l3)}.`;
    case "strong":
      return `${points} meets ${cutoffs(l3)}.`;
    case "competitive": {
      const met = l3.filter((c) => c <= points).length;
      return `${points} meets ${met} of ${cutoffs(l3)}.`;
    }
    default:
      return `${points} is below ${cutoffs(l3)}.`;
  }
}

function notInvited(rounds: Round[]): string {
  const last = rounds.find((r) => r.cutoff !== null);
  if (!last) return "Not invited in any published 189 round.";
  return `Not invited in the last 4 rounds. It was last invited on ${formatDate(last.date)}, from ${last.cutoff} points.`;
}

/** The 189 line, from the label and the rounds that decided it. */
export function reason189(
  v189: Label189,
  points: PointsResult,
  rounds: Round[],
): string {
  if (isOffList(v189)) return "Not on the Home Affairs list for 189.";
  switch (v189.label) {
    case "not-eligible":
      return points.eligible === false
        ? v189.why
        : `You need ${MIN_POINTS - points.base} more points to reach the ${MIN_POINTS}-point pass mark.`;
    case "no-data":
      return v189.tooFew
        ? "Home Affairs publishes every 189 count for it as fewer than 20 (0 to 19)."
        : "No published 189 pool or round lists it.";
    case "not-invited":
      return notInvited(rounds);
    default:
      return againstCutoffs(v189, points.base);
  }
}

/** "327", "327 to 346", or "fewer than 20 (0 to 19)" for a masked count. */
function countWords(count: Interval): string {
  if (count.min === 0 && count.max > 0)
    return `fewer than ${count.max + 1} (0 to ${count.max})`;
  return formatInterval(count).replace("–", " to ");
}

const FLAGS: Record<
  NonNullable<StateLabel["flag"]>,
  (name: string) => string
> = {
  "rules-being-checked": (name) => `We're still checking ${name}'s rules.`,
  "needs-answers": (name) =>
    `Some of ${name}'s rules need answers the report asks for.`,
};

/** The named state's latest month-end count (a stock, never summed). */
function namedReason(state: StateLabel, points: number): string {
  const name = theState(state.state);
  const flag = state.flag ? ` ${FLAGS[state.flag](name)}` : "";
  if (!state.latest) {
    return `${capital(name)}'s published invitation counts in the last 6 months are all above ${points} points.${flag}`;
  }
  const { month, count } = state.latest;
  return `On ${formatDate(monthEnd(month))}, ${countWords(count)} EOIs at or below ${points} points held an invitation from ${name}.${flag}`;
}

function listReason(states: StateCode[]): string {
  const names = joinAnd(states.map(theState));
  return `On the list of ${names}, but no invitation counts are published to compare with.`;
}

function unnamedReason(input: OutlookInput, label: string): string {
  if (label === "not-open") return "No state's rules fit your answers.";
  if (label === "not-invited")
    return "No state open to you invited this occupation in the last 6 months.";
  return input.core
    ? "No state has published invitation data for the last 6 months."
    : "No state invitations are published for this occupation.";
}

function stateReason(
  input: OutlookInput,
  o: ProfileOutlook,
  visa: StateVisa,
): string {
  const visaLabel = stateVisaOf(o, visa);
  const label = visaLabel?.label ?? "no-data";
  const named = namedState(visaLabel);
  const points = visa === "190" ? o.points.subclass190 : o.points.subclass491;
  if (named) return namedReason(named, points);
  const listed = listedBy(o, visa, label);
  if (listed.length > 0) return listReason(listed);
  return unnamedReason(input, label);
}

/** One plain line under a free-result stamp; null when nothing honest can be said. */
export function freeReason(
  input: OutlookInput,
  o: ProfileOutlook,
  visa: Visa,
): string | null {
  if (visa === "189")
    return reason189(o.v189, o.points, input.core?.rounds189 ?? []);
  return stateReason(input, o, visa);
}
