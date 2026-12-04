"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@mantine/core";
import { ArrowLeft } from "lucide-react";
import { checkoutBeats } from "@/lib/checkout/beats";
import type { QuoteState } from "@/lib/checkout/handoff";
import { canBuy, offerAction } from "@/lib/checkout/teaser";
import type { OccupationCore } from "@/lib/data/types";
import type { Profile } from "@/lib/migration";
import type { FreeResult } from "@/lib/outlook/free-result";
import { CheckoutStep } from "../checkout/checkout-step";
import { FreeResultCard } from "../checkout/free-result-card";
import { ReportHandoff } from "../checkout/report-handoff";
import { getQuote } from "../checkout/transport";
import { checkoutConfig } from "../submissions/config";
import { track } from "../analytics/track";
import styles from "./check-result.module.css";

type Props = {
  free: FreeResult;
  sample: boolean;
  profile: Profile;
  asOf: string;
  /** The occupation's published record, once loaded. */
  core: OccupationCore | null;
  /** Null when the reader chose no occupation. */
  occupationName: string | null;
  whereLine: string;
  occupationsWithData: number;
  stateCount: number;
  onEdit: () => void;
};

/** The result's quote: the offer line shows the price and the real count. */
function useQuote(offered: boolean): QuoteState {
  const [quote, setQuote] = useState<QuoteState>({ kind: "loading" });
  useEffect(() => {
    if (!offered) return;
    let cancelled = false;
    getQuote()
      .then((next) => !cancelled && setQuote({ kind: "quoted", quote: next }))
      .catch(() => {
        // The button still leads on: the checkout asks again.
        if (!cancelled) setQuote({ kind: "failed" });
      });
    return () => {
      cancelled = true;
    };
  }, [offered]);
  return quote;
}

/** Counts each result shown by its kind and reason, never its contents. */
function useResultShown(free: FreeResult) {
  const reason = free.kind === "points-only" ? free.reason : undefined;
  useEffect(() => {
    if (free.kind === "loading") return;
    track("free_result_shown", { kind: free.kind, reason });
  }, [free.kind, reason]);
}

/** /check/'s last screen: the free result, then the checkout in place. */
export function CheckResult(props: Props) {
  const { sample, core } = props;
  const occupationName = props.occupationName ?? "";
  const root = useRef<HTMLDivElement>(null);
  const [checkout, setCheckout] = useState(false);
  // The server found no report to issue: the result says so, with no button.
  const [noData, setNoData] = useState(false);
  const free: FreeResult = noData
    ? {
        kind: "points-only",
        points: props.free.points,
        reason: "unavailable",
        note: null,
      }
    : props.free;
  const configured = checkoutConfig() !== null;
  const offered = canBuy(free) && !sample && configured;
  const quote = useQuote(offered);
  useResultShown(free);
  // Bring the result (or the checkout) to the top of the screen, past the
  // page's intro, and move focus to it as the steps do to each heading.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    root.current?.scrollIntoView({
      block: "start",
      behavior: reduce.matches ? "instant" : "smooth",
    });
    if (!checkout)
      root.current?.querySelector("h2")?.focus({ preventScroll: true });
  }, [checkout]);
  const onNoData = useCallback(() => {
    setNoData(true);
    setCheckout(false);
  }, []);
  if (checkout && core && free.kind === "stamps")
    return (
      <div ref={root} className={styles.result}>
        <CheckoutStep
          profile={props.profile}
          asOf={props.asOf}
          reader={{
            occupationName,
            points: free.points.base,
            onshore: props.profile.onshore,
          }}
          beats={checkoutBeats({
            occupationName,
            points: free.points.base,
            core,
            occupationsWithData: props.occupationsWithData,
            stateCount: props.stateCount,
          })}
          initialQuote={quote.kind === "quoted" ? quote.quote : null}
          onBack={() => setCheckout(false)}
          onNoData={onNoData}
        />
      </div>
    );
  return (
    <div ref={root} className={styles.result}>
      <Button
        className={styles.edit}
        variant="subtle"
        color="dark"
        leftSection={<ArrowLeft size={16} aria-hidden />}
        onClick={props.onEdit}
      >
        Edit my answers
      </Button>
      <FreeResultCard
        result={free}
        occupationName={props.occupationName}
        whereLine={props.whereLine}
      >
        <ReportHandoff
          result={free}
          occupationName={occupationName}
          core={core}
          quote={quote}
          action={offerAction(sample, configured)}
          onOpenCheckout={() => setCheckout(true)}
        />
      </FreeResultCard>
    </div>
  );
}
