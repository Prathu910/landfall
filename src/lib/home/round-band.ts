import type { LatestRound } from "../updates/latest-round";
import { dayText, formatLongMonth, formatNumber } from "../updates/format";

export type RoundStat = { value: string; label: string };

/** The homepage's "latest round in numbers" band, from the recap facts. */
export type RoundBand = {
  /** YYYY-MM-DD. */
  date: string;
  /** "15 Oct 2026". */
  dateText: string;
  stats: RoundStat[];
  recap: { href: string; text: string };
};

function plural(count: number, unit: string): string {
  return `${formatNumber(count)} ${count === 1 ? unit : `${unit}s`}`;
}

function cutoffStats(round: LatestRound): RoundStat[] {
  if (round.lowest === round.highest) {
    return [
      {
        value: String(round.lowest),
        label: "points, the cut-off for every occupation",
      },
    ];
  }
  return [
    {
      value: String(round.lowest),
      label: `points, the lowest cut-off (${plural(round.atLowest, "occupation")})`,
    },
    { value: String(round.highest), label: "points, the highest cut-off" },
  ];
}

export function buildRoundBand(round: LatestRound): RoundBand {
  const invited: RoundStat[] =
    round.invited === null
      ? []
      : [{ value: formatNumber(round.invited), label: "EOIs invited" }];
  return {
    date: round.date,
    dateText: dayText(round.date),
    stats: [
      ...invited,
      {
        value: formatNumber(round.occupations),
        label:
          round.occupations === 1 ? "occupation listed" : "occupations listed",
      },
      ...cutoffStats(round),
    ],
    recap: {
      href: `/updates/${round.month}/`,
      text: `Read the ${formatLongMonth(round.month)} round recap`,
    },
  };
}
