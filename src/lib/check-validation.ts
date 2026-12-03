import type { CheckField } from "./check-fields";
import { calculatePoints, type Profile } from "./migration";

/** What stops a step: the field, by its fixed id, and the message shown. */
export type StepProblem = { field: CheckField; message: string };

const DATE_OF_BIRTH = "Enter a valid date of birth, on or before today.";
const ENGLISH_AND_STUDY =
  "Choose your English level and highest qualification.";
const FUTURE_DATES =
  "Assessment, EOI and completion dates cannot be in the future.";

function profileProblem(profile: Profile, asOf: string): StepProblem | null {
  const missing = calculatePoints(profile, asOf).missing;
  if (!profile.dob || missing.includes("Date of birth"))
    return { field: "dob", message: DATE_OF_BIRTH };
  if (!profile.occupation)
    return {
      field: "occupation",
      message: "Choose your occupation, or select points check only.",
    };
  return null;
}

function studyProblem(profile: Profile, asOf: string): StepProblem | null {
  if (profile.english === "unknown")
    return { field: "english", message: ENGLISH_AND_STUDY };
  if (profile.qualification === "unknown")
    return { field: "qualification", message: ENGLISH_AND_STUDY };
  if (profile.englishDate > asOf)
    return {
      field: "english_date",
      message: "Your English test date cannot be in the future.",
    };
  return null;
}

function workProblem(profile: Profile, asOf: string): StepProblem | null {
  if (profile.partner === "unknown")
    return {
      field: "partner",
      message: "Choose the partner category that describes you.",
    };
  if (profile.assessmentDate > asOf)
    return { field: "assessment_date", message: FUTURE_DATES };
  if (profile.eoiDate > asOf)
    return { field: "eoi_date", message: FUTURE_DATES };
  if (profile.professionalYear && profile.professionalYearDate > asOf)
    return { field: "professional_year_date", message: FUTURE_DATES };
  return null;
}

/**
 * The check form's first problem for one step (0 profile, 1 English and
 * study, 2 work and details), or null when the step is complete.
 */
export function stepProblem(
  step: number,
  profile: Profile,
  asOf: string,
): StepProblem | null {
  if (step === 0) return profileProblem(profile, asOf);
  if (step === 1) return studyProblem(profile, asOf);
  if (step === 2) return workProblem(profile, asOf);
  return null;
}

/**
 * The message for a step's first problem, or null. /check/ runs it per step;
 * "Edit answers" on /report/ runs all three.
 */
export function stepError(
  step: number,
  profile: Profile,
  asOf: string,
): string | null {
  return stepProblem(step, profile, asOf)?.message ?? null;
}

/** The first problem across the three answer steps, or null. */
export function answersError(profile: Profile, asOf: string): string | null {
  for (const step of [0, 1, 2]) {
    const error = stepError(step, profile, asOf);
    if (error) return error;
  }
  return null;
}
