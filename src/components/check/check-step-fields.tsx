"use client";

import { Alert } from "@mantine/core";
import type { PointsResult } from "@/lib/migration";
import { CheckReviewStep } from "../check-review-step";
import { CheckProfileStep } from "./check-profile-step";
import { CheckStudyStep } from "./check-study-step";
import { CheckWorkStep } from "./check-work-step";
import type { CheckStepProps } from "./types";

type Props = CheckStepProps & {
  step: number;
  result: PointsResult;
  occupationName: string;
  save: boolean;
  sampleRun: boolean;
  onSave: (save: boolean) => void;
};

/** The fields of the current step. */
export function CheckStepFields(props: Props) {
  const { step, profile, update, asOf } = props;
  if (step === 0)
    return <CheckProfileStep profile={profile} update={update} asOf={asOf} />;
  if (step === 1)
    return <CheckStudyStep profile={profile} update={update} asOf={asOf} />;
  if (step === 2)
    return <CheckWorkStep profile={profile} update={update} asOf={asOf} />;
  return (
    <CheckReviewStep
      profile={profile}
      result={props.result}
      asOf={asOf}
      occupationName={props.occupationName}
      save={props.save}
      allowSave={!props.sampleRun}
      onSave={props.onSave}
    >
      {props.sampleRun && (
        <Alert color="ink">
          You’re looking at sample answers, and nothing is saved. Use “Start a
          new check” below to work out your own result.
        </Alert>
      )}
    </CheckReviewStep>
  );
}
