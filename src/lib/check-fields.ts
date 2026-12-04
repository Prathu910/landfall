/**
 * The points check's answers that can stop a step, by a fixed id. Validation
 * names the field it blocked on; analytics may send the id, never the value.
 */
export const CHECK_FIELDS = [
  "dob",
  "occupation",
  "english",
  "qualification",
  "english_date",
  "partner",
  "assessment_date",
  "eoi_date",
  "professional_year_date",
] as const;

export type CheckField = (typeof CHECK_FIELDS)[number];
