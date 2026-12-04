"use client";

import { useMemo, useRef } from "react";
import type { CheckField } from "@/lib/check-fields";
import { track } from "../analytics/track";

type Step = 1 | 2 | 3 | 4;

/** The form's step index (0–3) as the funnel's step number (1–4). */
function stepNumber(index: number): Step {
  return Math.min(Math.max(index + 1, 1), 4) as Step;
}

function prefilledOccupation(): boolean {
  return new URLSearchParams(window.location.search).has("occupation");
}

/**
 * The points check's funnel events: steps, field ids and switches only,
 * never an answer. `check_started` fires on the first interaction with the
 * form, once per visit to /check/.
 */
export function useCheckTracking() {
  const started = useRef(false);
  return useMemo(
    () => ({
      started() {
        if (started.current) return;
        started.current = true;
        track("check_started", { prefilled_occupation: prefilledOccupation() });
      },
      completed(index: number) {
        track("check_step_completed", { step: stepNumber(index) });
      },
      invalid(index: number, field: CheckField) {
        track("check_step_invalid", { step: stepNumber(index), field });
      },
      sampleUsed() {
        track("check_sample_answers_used");
      },
      saved(on: boolean) {
        if (on) track("check_answers_saved_locally");
      },
      cleared() {
        track("check_answers_cleared");
      },
      editAnswers() {
        track("check_edit_answers");
      },
    }),
    [],
  );
}
