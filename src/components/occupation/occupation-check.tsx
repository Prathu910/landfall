"use client";

import { Select } from "@mantine/core";
import { useState } from "react";
import { TRY_IT_DEFAULT, type TryItView } from "@/lib/home/try-it";
import styles from "./occupation-check.module.css";

export type PointPreview = {
  points: number;
  view:
    | Pick<
        Extract<TryItView, { kind: "data" }>,
        "kind" | "higher" | "same" | "note" | "source"
      >
    | Extract<TryItView, { kind: "none" }>;
};

/**
 * The score picker and its 189 pool counts. Every score is precomputed on
 * the server; no occupation dataset is sent to the browser.
 */
export function OccupationCheck({ previews }: { previews: PointPreview[] }) {
  const [points, setPoints] = useState(TRY_IT_DEFAULT);
  const view = previews.find((preview) => preview.points === points)?.view;
  return (
    <>
      <Select
        label="Try a score in the 189 pool"
        data={previews.map(({ points }) => ({
          value: String(points),
          label: `${points} points`,
        }))}
        value={String(points)}
        onChange={(value) => value && setPoints(Number(value))}
        allowDeselect={false}
        size="md"
        maxDropdownHeight={240}
        classNames={{
          input: styles.input,
          label: styles.label,
          option: styles.option,
        }}
      />
      <div className={styles.results} aria-live="polite" aria-atomic="true">
        {view?.kind === "data" ? (
          <>
            <dl>
              <div>
                <dt>EOIs above {points} points</dt>
                <dd>{view.higher}</dd>
              </div>
              <div>
                <dt>EOIs at {points} points</dt>
                <dd>{view.same}</dd>
              </div>
            </dl>
            <p className={styles.note}>
              {view.note} {view.source}
            </p>
          </>
        ) : (
          <p className={styles.note}>
            {view?.message ?? "No published 189 data for this occupation."}
          </p>
        )}
      </div>
    </>
  );
}
