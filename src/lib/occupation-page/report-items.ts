import type { OccupationCore } from "../data/types";
import { REPORT_CONTENTS } from "../offer/report-offer";
import { isIndexable } from "./meta";

type ContentId = (typeof REPORT_CONTENTS)[number]["id"];
export type ReportItem = { id: ContentId; text: string };

const MAX_ITEMS = 3;

function shared(id: ContentId): ReportItem {
  const item = REPORT_CONTENTS.find((c) => c.id === id);
  if (!item) throw new Error(`No report content ${id}`);
  return { id, text: item.text };
}

/**
 * What the full report adds for one occupation, for its page's check card:
 * up to three items of the one report description (`REPORT_CONTENTS`), with
 * the occupation named where the item is about it. The 189 items go when the
 * Home Affairs list doesn't have the occupation for 189.
 */
export function occupationReportItems(
  core: OccupationCore,
  /** The federal list's 189 flag; null when it can't be read. */
  listed189: boolean | null,
): { items: ReportItem[]; thinData: string | null } {
  const { name } = core;
  const open189 = listed189 !== false;
  const items: ReportItem[] = [];
  if (open189 && core.pool["189"])
    items.push({
      id: "queue",
      text: `How many ${name} EOIs score above you, and how many share your score`,
    });
  if (open189 && core.rounds189.length > 0)
    items.push({
      id: "cutoffs",
      text: `The last six 189 cut-offs for ${name}`,
    });
  items.push(shared("states"), shared("dates"));
  const thinData = isIndexable(core)
    ? null
    : `Home Affairs publishes every ${name} count as “fewer than 20”, so the report shows them as ranges of 0 to 19.`;
  return { items: items.slice(0, MAX_ITEMS), thinData };
}
