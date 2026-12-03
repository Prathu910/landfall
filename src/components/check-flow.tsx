"use client";

import { clearSavedProfile } from "@/lib/profile-storage";
import { useState, useRef } from "react";
import { START_OVER } from "@/lib/check-actions";
import { stepProblem } from "@/lib/check-validation";
import { Alert, Button } from "@mantine/core";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { emptyProfile, calculatePoints, type Profile } from "@/lib/migration";
import { sampleReportProfile } from "@/lib/sample";
import { resetStateRelativeAnswers } from "@/lib/state-answers";
import type { ReportSource } from "@/lib/data/report-source";
import { snapshotCoverage } from "@/lib/data/coverage";
import { publishedOccupationCode } from "@/lib/data/occupation-url";
import { whereLine } from "@/lib/checkout/teaser";
import { buildFreeResult } from "@/lib/outlook/free-result";
import { occupationIndex } from "./data/occupation-index";
import { occupationState, toReportOccupation } from "./data/report-occupation";
import { stateRuleData } from "./data/state-rule-data";
import {
  useOccupationCore,
  useOccupationDetail,
} from "./data/use-occupation-core";
import { CheckFlowFooter } from "./check/check-flow-footer";
import { CheckFlowTheme } from "./check/check-flow-theme";
import { CheckStepFields } from "./check/check-step-fields";
import { CheckStepNav } from "./check/check-step-nav";
import { STEPS } from "./check/check-steps";
import { CheckResult } from "./check/check-result";
import { CheckPointsPreview } from "./check/check-points-preview";
import { useCheckStorage } from "./check/use-check-storage";
import { useCheckTracking } from "./check/use-check-tracking";
import styles from "./check-flow.module.css";

const OCCUPATIONS_WITH_DATA = snapshotCoverage(occupationIndex).withData;
const STATE_COUNT = new Set(stateRuleData.rules.rules.map((r) => r.state)).size;

export function CheckFlow({ source }: { source: ReportSource }) {
  const [profile, setProfile] = useState<Profile>({ ...emptyProfile });
  const [step, setStep] = useState(0);
  const [sampleRun, setSampleRun] = useState(false);
  const [asOf, setAsOf] = useState("2026-11-17");
  const [save, setSave] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const reduceMotion = useReducedMotion();
  const tracking = useCheckTracking();
  useCheckStorage({
    profile,
    setProfile,
    save,
    setSave,
    sampleRun,
    setAsOf,
  });
  const result = calculatePoints(profile, asOf);
  // Fetched as soon as an occupation is chosen, so the report is usually ready.
  const publishedCode = publishedOccupationCode(
    profile.occupation,
    occupationIndex,
  );
  const occupation = toReportOccupation(
    useOccupationCore(publishedCode, occupationIndex),
    useOccupationDetail(publishedCode, occupationIndex),
  );
  const indexed = occupationIndex.find((o) => o.code === profile.occupation);
  const occupationName = indexed?.name ?? "Other · points check only";
  // Every answer goes through here, so the opt-in saving effect applies to all
  // and answers about the state you live in, or about the occupation, reset
  // when that changes.
  const updateMany = (patch: Partial<Profile>) => {
    tracking.started();
    setProfile((p) => resetStateRelativeAnswers(p, { ...p, ...patch }));
    setError("");
  };
  const update = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    updateMany({ [key]: value });
  const changeStep = (next: number) => {
    if (next === step) return;
    setStep(next);
    setError("");
  };
  const clear = () => {
    tracking.cleared();
    setError("");
    setSampleRun(false);
    setProfile({ ...emptyProfile });
    setSave(false);
    setShowResult(false);
    changeStep(0);
    clearSavedProfile(localStorage);
  };
  const next = () => {
    tracking.started();
    const problem = stepProblem(step, profile, asOf);
    if (problem) {
      tracking.invalid(step, problem.field);
      return setError(problem.message);
    }
    tracking.completed(step);
    if (step === 3) {
      // The result scrolls itself into view (check-result.tsx).
      setShowResult(true);
    } else changeStep(step + 1);
  };
  if (showResult)
    return (
      <CheckResult
        free={buildFreeResult({
          profile,
          asOf,
          rules: stateRuleData,
          occupation: occupationState(
            profile.occupation,
            occupation,
            occupationIndex,
          ),
        })}
        sample={sampleRun}
        profile={profile}
        asOf={asOf}
        core={occupation.status === "ready" ? occupation.core : null}
        occupationsWithData={OCCUPATIONS_WITH_DATA}
        stateCount={STATE_COUNT}
        occupationName={indexed?.name ?? null}
        whereLine={whereLine(
          occupationName,
          profile.onshore,
          source.snapshotDate,
        )}
        onEdit={() => {
          tracking.editAnswers();
          setShowResult(false);
          changeStep(3);
        }}
      />
    );
  return (
    <CheckFlowTheme>
      <div className={styles.layout}>
        <div>
          <form
            data-points-check
            className={styles.card}
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              next();
            }}
          >
            <fieldset className={styles.fieldset}>
              <CheckStepNav step={step} onStep={changeStep} />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: reduceMotion ? 0 : 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: reduceMotion ? 0 : -10 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                  onAnimationComplete={() =>
                    heading.current?.focus({ preventScroll: true })
                  }
                >
                  <h2 className={styles.title} tabIndex={-1} ref={heading}>
                    {STEPS[step].title}
                  </h2>
                  <p className={styles.intro}>{STEPS[step].intro}</p>
                  <div className={styles.fields}>
                    <CheckStepFields
                      step={step}
                      profile={profile}
                      update={update}
                      asOf={asOf}
                      result={result}
                      occupationName={occupationName}
                      save={save}
                      sampleRun={sampleRun}
                      onSave={(on) => {
                        setSave(on);
                        tracking.saved(on);
                      }}
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
              {error && (
                <Alert
                  role="alert"
                  color="red"
                  variant="light"
                  radius="md"
                  mt="lg"
                >
                  {error}
                </Alert>
              )}
              <div className={styles.actions}>
                <Button
                  type="button"
                  variant="subtle"
                  color="dark"
                  leftSection={
                    step > 0 ? <ArrowLeft size={16} /> : <RotateCcw size={15} />
                  }
                  onClick={() => (step > 0 ? changeStep(step - 1) : clear())}
                >
                  {step > 0 ? "Back" : START_OVER}
                </Button>
                <Button
                  type="submit"
                  size="md"
                  color="ink"
                  radius="md"
                  rightSection={<ArrowRight size={17} />}
                >
                  {step === 3
                    ? sampleRun
                      ? "See the sample result"
                      : "See my free result"
                    : "Continue"}
                </Button>
              </div>
            </fieldset>
          </form>
          <CheckFlowFooter
            sampleRun={sampleRun}
            onClear={clear}
            onTrySample={() => {
              tracking.started();
              tracking.sampleUsed();
              setError("");
              setSave(false);
              setSampleRun(true);
              setProfile({ ...sampleReportProfile });
              changeStep(0);
            }}
          />
        </div>
        <CheckPointsPreview result={result} />
      </div>
    </CheckFlowTheme>
  );
}
