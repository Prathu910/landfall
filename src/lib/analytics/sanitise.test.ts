import { describe, expect, it } from "vitest";
import {
  isExcludedPath,
  sanitiseCapture,
  sanitiseProps,
  sanitiseReferrer,
  sanitiseUrl,
} from "./sanitise";

const SITE = "https://migratelens.com";

describe("sanitiseProps", () => {
  it("keeps the catalogue's props and drops everything else", () => {
    expect(
      sanitiseProps("check_step_invalid", {
        step: 1,
        field: "dob",
        dob: "1990-01-01",
        occupation: "261313",
        points: 85,
      }),
    ).toEqual({ step: 1, field: "dob" });
  });

  it("refuses a value outside the fixed list", () => {
    expect(sanitiseProps("check_step_completed", { step: 5 })).toBeNull();
    expect(
      sanitiseProps("cta_clicked", { location: "Software Engineer" }),
    ).toBeNull();
    expect(
      sanitiseProps("free_result_shown", { kind: "stamps", reason: "85" }),
    ).toEqual({ kind: "stamps" });
  });

  it("refuses a missing required prop and a mistyped boolean", () => {
    expect(sanitiseProps("checkout_submitted", {})).toBeNull();
    expect(
      sanitiseProps("check_started", { prefilled_occupation: "261313" }),
    ).toBeNull();
  });

  it("refuses names outside the catalogue", () => {
    expect(sanitiseProps("$autocapture", {})).toBeNull();
    expect(sanitiseProps("my_email", { email: "a@b.co" })).toBeNull();
  });

  it("accepts an event with no props", () => {
    expect(sanitiseProps("quote_failed", undefined)).toEqual({});
    expect(sanitiseProps("quote_failed", { extra: "x" })).toEqual({});
  });
});

describe("sanitiseUrl", () => {
  it("keeps only the origin and path", () => {
    expect(sanitiseUrl(`${SITE}/check/?name=Aarav&utm_source=x#top`)).toBe(
      `${SITE}/check/`,
    );
  });

  it("keeps a valid ?occupation= code and nothing else", () => {
    expect(sanitiseUrl(`${SITE}/check/?occupation=261313&dob=1990`)).toBe(
      `${SITE}/check/?occupation=261313`,
    );
    expect(sanitiseUrl(`${SITE}/check/?occupation=a%40b.co`)).toBe(
      `${SITE}/check/`,
    );
  });

  it("never keeps a hash, so a report token can't leave", () => {
    expect(sanitiseUrl(`${SITE}/report/#secret-token`)).toBe(`${SITE}/report/`);
  });

  it("returns null for something that isn't a URL", () => {
    expect(sanitiseUrl("not a url")).toBeNull();
  });
});

describe("sanitiseReferrer", () => {
  it("keeps a page of ours as a clean URL and another site as its origin", () => {
    expect(sanitiseReferrer(`${SITE}/sample/?x=1#y`, SITE)).toBe(
      `${SITE}/sample/`,
    );
    expect(
      sanitiseReferrer("https://www.google.com/search?q=my+dob", SITE),
    ).toBe("https://www.google.com");
    expect(sanitiseReferrer("$direct", SITE)).toBe("$direct");
    expect(sanitiseReferrer("junk", SITE)).toBeNull();
  });
});

describe("isExcludedPath", () => {
  it("excludes /report/ and anything under it", () => {
    expect(isExcludedPath("/report/")).toBe(true);
    expect(isExcludedPath("/report")).toBe(true);
    expect(isExcludedPath("/report/x")).toBe(true);
    expect(isExcludedPath("/reports-guide/")).toBe(false);
    expect(isExcludedPath("/check/")).toBe(false);
  });
});

describe("sanitiseCapture", () => {
  const page = { href: `${SITE}/check/?occupation=261313`, origin: SITE };

  function capture(event: string, properties: Record<string, unknown>) {
    return {
      uuid: "u",
      event,
      properties,
      $set: { email: "a@b.co" },
      $set_once: { $initial_current_url: `${SITE}/report/#token` },
    };
  }

  it("sends a catalogue event with library basics and clean URLs", () => {
    const result = sanitiseCapture(
      capture("check_step_completed", {
        step: 2,
        token: "phc_test",
        distinct_id: "id",
        $lib: "web",
        $browser: "Chrome",
        $current_url: `${SITE}/check/?occupation=261313&name=x#h`,
        $pathname: "/check/",
        $referrer: "https://www.google.com/search?q=x",
        $raw_user_agent: "UA",
        title: "Check · 85 points",
        utm_source: "reel",
        dob: "1990-01-01",
      }),
      page,
    );
    expect(result).toEqual({
      uuid: "u",
      event: "check_step_completed",
      properties: {
        step: 2,
        token: "phc_test",
        distinct_id: "id",
        $lib: "web",
        $browser: "Chrome",
        $current_url: `${SITE}/check/?occupation=261313`,
        $pathname: "/check/",
        $referrer: "https://www.google.com",
      },
    });
  });

  it("allows a pageview and drops every event the catalogue lacks", () => {
    expect(sanitiseCapture(capture("$pageview", {}), page)?.event).toBe(
      "$pageview",
    );
    for (const event of [
      "$autocapture",
      "$pageleave",
      "$identify",
      "$set",
      "$web_vitals",
      "$exception",
      "$opt_in",
    ])
      expect(sanitiseCapture(capture(event, {}), page)).toBeNull();
  });

  it("drops an event whose props fail the catalogue", () => {
    expect(
      sanitiseCapture(capture("report_issued", { kind: "x" }), page),
    ).toBeNull();
  });

  it("sends nothing from /report/", () => {
    const report = { href: `${SITE}/report/#token`, origin: SITE };
    expect(sanitiseCapture(capture("$pageview", {}), report)).toBeNull();
  });

  it("drops a URL property that points at /report/", () => {
    const result = sanitiseCapture(
      capture("quote_failed", { $current_url: `${SITE}/report/#t` }),
      page,
    );
    expect(result).toBeNull();
  });
});
