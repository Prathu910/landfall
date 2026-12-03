"use client";

import { Button } from "@mantine/core";
import { LockKeyhole } from "lucide-react";
import { TRY_SAMPLE_ANSWERS } from "@/lib/check-actions";
import styles from "../check-flow.module.css";

/** Under the form: what the check needs, the sample answers and clearing. */
export function CheckFlowFooter({
  sampleRun,
  onTrySample,
  onClear,
}: {
  sampleRun: boolean;
  onTrySample: () => void;
  onClear: () => void;
}) {
  return (
    <>
      <div className={styles.below}>
        <span>
          <LockKeyhole size={13} aria-hidden /> No email or documents needed.
        </span>
        <Button variant="subtle" size="xs" color="ink" onClick={onTrySample}>
          {TRY_SAMPLE_ANSWERS}
        </Button>
      </div>
      <Button
        className={styles.clear}
        variant="subtle"
        color="gray"
        size="xs"
        onClick={onClear}
      >
        {sampleRun ? "Start a new check" : "Clear my answers from this device"}
      </Button>
    </>
  );
}
