"use client";

import { useId, type ReactNode } from "react";
import { resultNotes } from "@/lib/checkout/result-notes";
import type { FreeResult } from "@/lib/outlook/free-result";
import { VisaStamp } from "../report/visa-stamp";
import styles from "./free-result-card.module.css";

const TITLES = {
  "189": "189 Skilled Independent",
  "190": "190 Skilled Nominated",
  "491": "491 Skilled Work Regional",
} as const;
// Each stamp tilts a little differently, as in the report's visa row.
const TILTS = [-4, 3, -2];

type Props = {
  result: FreeResult;
  /** Null when the reader chose no occupation. */
  occupationName: string | null;
  whereLine: string;
  /** The hand-off to the full report, beside the result. */
  children: ReactNode;
};

function VisaRows({
  result,
}: {
  result: Extract<FreeResult, { kind: "stamps" }>;
}) {
  const notes = resultNotes(result.stamps.map((s) => s.reason));
  return (
    <>
      <ul className={styles.visas}>
        {result.stamps.map((stamp, i) => (
          <li key={stamp.visa} className={styles.visa}>
            <div className={styles.stamp}>
              <VisaStamp
                shape={stamp.shape}
                top={stamp.top}
                word={stamp.stampWord}
                points={stamp.points}
                label={stamp.ink}
                rotate={TILTS[i] ?? 0}
              />
            </div>
            <div>
              <h3 className={styles.visaName}>{TITLES[stamp.visa]}</h3>
              {stamp.reason && <p className={styles.reason}>{stamp.reason}</p>}
            </div>
          </li>
        ))}
      </ul>
      {notes.length > 0 && (
        <p className={styles.notes}>
          {notes.map((note) => (
            <span key={note}>{note} </span>
          ))}
        </p>
      )}
    </>
  );
}

/** The free result: the reader's points and one line per visa, then the hand-off. */
export function FreeResultCard(props: Props) {
  const { result, occupationName } = props;
  const headingId = useId();
  const { points } = result;
  const heading = occupationName
    ? `${occupationName}, ${points.base} points`
    : `${points.base} points`;
  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <div className={styles.main}>
        <p className={styles.kicker}>Free result</p>
        <h2 id={headingId} className={styles.title} tabIndex={-1}>
          {heading}
        </h2>
        <p className={styles.points}>
          Before nomination. {points.subclass190} with a 190 nomination,{" "}
          {points.subclass491} with a 491.
        </p>
        {result.kind === "stamps" && <VisaRows result={result} />}
        <p className={styles.where}>{props.whereLine}</p>
      </div>
      <div className={styles.side}>{props.children}</div>
    </section>
  );
}
