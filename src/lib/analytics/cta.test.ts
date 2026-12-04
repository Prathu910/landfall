import { describe, expect, it } from "vitest";
import { ctaAttrs, ctaClick } from "./cta";

const ORIGIN = "https://migratelens.com";

describe("ctaAttrs", () => {
  it("marks a link with its fixed location", () => {
    expect(ctaAttrs("home_hero")).toEqual({ "data-track-cta": "home_hero" });
  });
});

describe("ctaClick", () => {
  it("names the location and whether the link goes to the check or the sample", () => {
    expect(ctaClick("home_hero", "/check/", ORIGIN)).toEqual({
      name: "cta_clicked",
      props: { location: "home_hero", target: "check" },
    });
    expect(ctaClick("home_final", `${ORIGIN}/sample/`, ORIGIN)?.props).toEqual({
      location: "home_final",
      target: "sample",
    });
    expect(
      ctaClick("occupation_card", "/check/?occupation=261313", ORIGIN)?.props,
    ).toEqual({ location: "occupation_card", target: "check" });
  });

  it("ignores other links, other sites and unknown locations", () => {
    expect(ctaClick("home_hero", "/guide/", ORIGIN)).toBeNull();
    expect(
      ctaClick("home_hero", "https://other.site/check/", ORIGIN),
    ).toBeNull();
    expect(ctaClick("Software Engineer", "/check/", ORIGIN)).toBeNull();
    expect(ctaClick(null, "/check/", ORIGIN)).toBeNull();
  });
});
