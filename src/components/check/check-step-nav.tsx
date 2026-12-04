"use client";

import { Progress } from "@mantine/core";
import { Check, ScanLine } from "lucide-react";
import styles from "../check-flow.module.css";
import { STEPS } from "./check-steps";

/** The check's header: where the reader is, and buttons back to earlier steps. */
export function CheckStepNav({
  step,
  onStep,
}: {
  step: number;
  onStep: (step: number) => void;
}) {
  return (
    <>
      <div className={styles.stepMeta}>
        <span className={styles.checkLabel}>
          <ScanLine size={17} aria-hidden /> Free points check
        </span>
        <span>
          Step {step + 1} / {STEPS.length}
        </span>
      </div>
      <Progress
        value={((step + 1) / STEPS.length) * 100}
        size={4}
        radius="xl"
        color="ink"
        aria-label={`Step ${step + 1} of ${STEPS.length}`}
        className={styles.progress}
      />
      <div className={styles.steps} aria-label="Check progress">
        {STEPS.map(({ label }, index) => (
          <button
            type="button"
            aria-current={step === index ? "step" : undefined}
            className={
              step === index
                ? styles.activeStep
                : index < step
                  ? styles.completedStep
                  : ""
            }
            key={label}
            disabled={index > step}
            onClick={() => onStep(index)}
          >
            <span>{index < step ? <Check size={12} /> : index + 1}</span>
            <small>{label}</small>
          </button>
        ))}
      </div>
    </>
  );
}
