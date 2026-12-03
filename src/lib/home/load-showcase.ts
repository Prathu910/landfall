/**
 * SERVER ONLY (reads the frozen sample with `fs`). Builds the homepage's
 * sample report crops at build time, the way /sample/ builds its reports, so
 * no client code ever ships the report builder.
 */
import {
  loadSampleCore,
  loadSampleDetail,
  loadSampleMeta,
} from "../data/load-server";
import { reportSource } from "../data/report-source";
import { EXAMPLE_PROFILES, type ExampleId } from "../outlook/examples";
import type { StateRuleData } from "../report/state-outlook-view";
import { buildReportPayload } from "../report-issue/build";
import type { ReportPayload } from "../report-issue/payload";
import { SAMPLE_AS_OF } from "../sample";
import {
  cutoffCrop,
  heroCrop,
  lossCrop,
  queueCrop,
  sampleLabel,
  stateCrop,
  type ChartCrop,
  type HeroCrop,
  type LossItem,
  type StateCrop,
} from "./showcase";
import type { CutoffColumns } from "../outlook/charts";
import type { QueueView } from "../outlook/queue-view";

/** Rahul, a Software Engineer at 85: 189 closed, the states still inviting. */
export const HERO_EXAMPLE: ExampleId = "notinv";
/** Priya, a nurse at 70: on the edge for 189, so every section has something to show. */
export const DETAIL_EXAMPLE: ExampleId = "middle";

export type HomeShowcase = {
  label: string;
  hero: HeroCrop;
  detailName: string;
  detailWho: string;
  queue: ChartCrop<QueueView> | null;
  cutoffs: ChartCrop<CutoffColumns> | null;
  losses: LossItem[];
  states: StateCrop;
};

export function samplePayload(
  id: ExampleId,
  rules: StateRuleData,
): ReportPayload {
  const profile = EXAMPLE_PROFILES[id];
  const core = loadSampleCore(profile.occupation);
  return buildReportPayload({
    profile,
    asOf: SAMPLE_AS_OF,
    core,
    detail: loadSampleDetail(profile.occupation),
    rules,
    source: reportSource(core.asAt, loadSampleMeta()),
    meta: null,
  });
}

export function loadHomeShowcase(rules: StateRuleData): HomeShowcase {
  const hero = samplePayload(HERO_EXAMPLE, rules);
  const detail = samplePayload(DETAIL_EXAMPLE, rules);
  return {
    label: sampleLabel(loadSampleMeta().asAt),
    hero: heroCrop(hero),
    detailName: detail.profile.name,
    detailWho: detail.view.whoDetail,
    queue: queueCrop(detail),
    cutoffs: cutoffCrop(detail),
    losses: lossCrop(detail, 2),
    states: stateCrop(detail, "190", 4),
  };
}
