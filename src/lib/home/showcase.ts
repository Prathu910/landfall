import type { MonthKey, StateVisa } from "../data/types";
import type { CutoffColumns } from "../outlook/charts";
import type { QueueView } from "../outlook/queue-view";
import type { VisaCard } from "../outlook/visa-cards";
import type { ReportPayload } from "../report-issue/payload";
import { formatMonth } from "../report/copy";

/**
 * Crops of a real sample report for the homepage: each piece is taken from a
 * payload built at build time, so the homepage shows what the report shows.
 */

export type HeroVisa = Pick<
  VisaCard,
  | "visa"
  | "shape"
  | "top"
  | "stampWord"
  | "points"
  | "ink"
  | "label"
  | "title"
  | "caption"
>;

export type HeroCrop = {
  /** "Rahul's report." */
  title: string;
  who: string;
  headline: string;
  fact: string;
  visas: HeroVisa[];
};

export type ChartCrop<Data> = { data: Data; sentence: string };

export type LossItem = {
  date: string;
  title: string;
  detail: string;
  /** "70 → 65 points"; null for a test or assessment expiring. */
  change: string | null;
};

export type StateRow = { state: string; headline: string; detail: string };

export type StateCrop = {
  points: number;
  sentence: string;
  rows: StateRow[];
  /** States with published evidence that the crop leaves out. */
  more: number;
};

// The names facts.ts gives these counts (src/lib/outlook/facts.ts).
const AHEAD = "189 EOIs with a higher score";
const TIED = "189 EOIs tied at your points";

/** "Sample report · fictional profile, real Oct 2026 SkillSelect data". */
export function sampleLabel(asAt: MonthKey): string {
  return `Sample report · fictional profile, real ${formatMonth(asAt)} SkillSelect data`;
}

export function firstSentence(text: string): string {
  const match = /^(.+?\.)(\s|$)/.exec(text);
  return match ? match[1] : text;
}

export function labelsDiffer(visas: Pick<VisaCard, "label">[]): boolean {
  return new Set(visas.map((card) => card.label)).size > 1;
}

/** The report's opening: who it is for, its headline and the three visas. */
export function heroCrop(payload: ReportPayload): HeroCrop {
  const { view } = payload;
  return {
    title: view.headline.who,
    who: view.whoDetail,
    headline: view.headline.h1,
    fact: firstSentence(view.headline.fact),
    visas: view.visas.map((card) => ({
      visa: card.visa,
      shape: card.shape,
      top: card.top,
      stampWord: card.stampWord,
      points: card.points,
      ink: card.ink,
      label: card.label,
      title: card.title,
      caption: card.caption,
    })),
  };
}

function countText(payload: ReportPayload, name: string): string | null {
  const count = payload.view.facts.counts.find((c) => c.name === name);
  return count ? count.text : null;
}

/** The queue squares, with the counts above and tied in one sentence. */
export function queueCrop(payload: ReportPayload): ChartCrop<QueueView> | null {
  const { queue, facts, points } = payload.view;
  const ahead = countText(payload, AHEAD);
  const tied = countText(payload, TIED);
  if (!queue || ahead === null || tied === null) return null;
  const score = points.base;
  return {
    data: queue,
    sentence: `${ahead} ${facts.occupation} EOIs score above ${score} points, and ${tied} are tied at ${score}.`,
  };
}

/** The last six 189 cut-offs, and how often the points met them. */
export function cutoffCrop(
  payload: ReportPayload,
): ChartCrop<CutoffColumns> | null {
  const { cutoffs } = payload.view;
  if (!cutoffs) return null;
  const met = cutoffs.columns.filter(
    (column) => column.cutoff !== null && column.cutoff <= cutoffs.you,
  ).length;
  return {
    data: cutoffs,
    sentence: `${cutoffs.you} points met the 189 cut-off in ${met} of the ${cutoffs.columns.length} rounds shown.`,
  };
}

/** The first dated losses, as the report titles them. */
export function lossCrop(payload: ReportPayload, count: number): LossItem[] {
  return payload.view.improve.losses.slice(0, count).map((loss) => ({
    date: loss.date,
    title: loss.title,
    detail: loss.detail,
    change:
      loss.kind === "points"
        ? `${loss.from.points} → ${loss.to.points} points`
        : null,
  }));
}

/** The states that published invitations at or below the nominated points. */
export function stateCrop(
  payload: ReportPayload,
  visa: StateVisa,
  count: number,
): StateCrop {
  const card = payload.view.visas.find((v) => v.visa === visa);
  const tiles = payload.stateOutlook?.tilesByVisa[visa] ?? [];
  const rows = tiles.flatMap((tile) =>
    tile.lead
      ? [
          {
            state: tile.label,
            headline: tile.lead.headline,
            detail: tile.lead.detail,
          },
        ]
      : [],
  );
  const points = card ? card.points : payload.view.points.base;
  return {
    points,
    sentence: `With a ${visa} nomination, ${payload.profile.name} has ${points} points. The report shows what each state invited at or below that score, and checks the state rules we’ve verified.`,
    rows: rows.slice(0, count),
    more: Math.max(0, rows.length - count),
  };
}
