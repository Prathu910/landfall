import { describe, expect, it } from "vitest";
import { emptyProfile } from "./migration";
import { sampleReportProfile } from "./sample";
import { answersError, stepError, stepProblem } from "./check-validation";

const AS_OF = "2026-11-17";

describe("stepError", () => {
  it("asks for each step's missing answers", () => {
    expect(stepError(0, emptyProfile, AS_OF)).toMatch(/date of birth/);
    expect(stepError(1, emptyProfile, AS_OF)).toMatch(/English level/);
    expect(stepError(2, emptyProfile, AS_OF)).toMatch(/partner category/);
  });

  it("refuses future dates", () => {
    const future = { ...sampleReportProfile, eoiDate: "2027-01-01" };
    expect(stepError(2, future, AS_OF)).toMatch(/cannot be in the future/);
  });
});

describe("stepProblem", () => {
  it("names the field that blocked the step by its fixed id", () => {
    expect(stepProblem(0, emptyProfile, AS_OF)?.field).toBe("dob");
    const noOccupation = { ...sampleReportProfile, occupation: "" };
    expect(stepProblem(0, noOccupation, AS_OF)?.field).toBe("occupation");
    expect(stepProblem(1, emptyProfile, AS_OF)?.field).toBe("english");
    const noQualification = {
      ...sampleReportProfile,
      qualification: "unknown" as const,
    };
    expect(stepProblem(1, noQualification, AS_OF)?.field).toBe("qualification");
    const futureTest = { ...sampleReportProfile, englishDate: "2027-01-01" };
    expect(stepProblem(1, futureTest, AS_OF)?.field).toBe("english_date");
    expect(stepProblem(2, emptyProfile, AS_OF)?.field).toBe("partner");
    const futureEoi = { ...sampleReportProfile, eoiDate: "2027-01-01" };
    expect(stepProblem(2, futureEoi, AS_OF)?.field).toBe("eoi_date");
    const futureAssessment = {
      ...sampleReportProfile,
      assessmentDate: "2027-01-01",
    };
    expect(stepProblem(2, futureAssessment, AS_OF)?.field).toBe(
      "assessment_date",
    );
  });

  it("keeps the message stepError shows", () => {
    expect(stepProblem(2, emptyProfile, AS_OF)?.message).toBe(
      stepError(2, emptyProfile, AS_OF),
    );
    expect(stepProblem(2, sampleReportProfile, AS_OF)).toBeNull();
  });
});

describe("answersError", () => {
  it("passes complete answers and reports the first problem", () => {
    expect(answersError(sampleReportProfile, AS_OF)).toBeNull();
    expect(
      answersError({ ...sampleReportProfile, partner: "unknown" }, AS_OF),
    ).toMatch(/partner/);
  });
});
