import { describe, expect, it } from "vitest";
import { analyticsConfig, doNotTrack } from "./config";
import { createTracker, type Sent } from "./tracker";

function setup(options: { enabled?: boolean; path?: string; cap?: number }) {
  let path = options.path ?? "/check/";
  const tracker = createTracker({
    enabled: options.enabled ?? true,
    pathname: () => path,
    cap: options.cap,
  });
  const sent: Sent[] = [];
  return {
    tracker,
    sent,
    attach: () => tracker.attach((item) => sent.push(item)),
    go: (next: string) => {
      path = next;
    },
  };
}

describe("createTracker", () => {
  it("queues events until the library loads, then flushes them in order", () => {
    const { tracker, sent, attach } = setup({});
    tracker.track("check_started", { prefilled_occupation: false });
    tracker.pageview("https://migratelens.com/check/");
    expect(sent).toEqual([]);
    attach();
    tracker.track("check_step_completed", { step: 1 });
    expect(sent).toEqual([
      {
        kind: "event",
        name: "check_started",
        props: { prefilled_occupation: false },
      },
      { kind: "pageview", href: "https://migratelens.com/check/" },
      { kind: "event", name: "check_step_completed", props: { step: 1 } },
    ]);
  });

  it("keeps at most the cap in memory before load", () => {
    const { tracker, sent, attach } = setup({ cap: 3 });
    for (let i = 0; i < 10; i += 1) tracker.track("quote_failed");
    attach();
    expect(sent).toHaveLength(3);
  });

  it("does nothing at all when analytics is off", () => {
    const { tracker, sent, attach } = setup({ enabled: false });
    tracker.track("quote_failed");
    tracker.pageview("https://migratelens.com/");
    attach();
    tracker.track("quote_failed");
    expect(sent).toEqual([]);
    expect(tracker.pending()).toBe(0);
  });

  it("sends nothing while the page is /report/", () => {
    const { tracker, sent, attach, go } = setup({ path: "/report/" });
    attach();
    tracker.track("report_issued", { kind: "paid" });
    tracker.pageview("https://migratelens.com/report/");
    expect(sent).toEqual([]);
    go("/check/");
    tracker.track("quote_failed");
    expect(sent).toHaveLength(1);
  });

  it("drops a queued event if the page became /report/ before load", () => {
    const { tracker, sent, attach, go } = setup({});
    tracker.track("quote_failed");
    go("/report/");
    attach();
    expect(sent).toEqual([]);
  });

  it("sends a prebuilt event as given", () => {
    const { tracker, sent, attach } = setup({});
    attach();
    tracker.trackEvent({ name: "report_issued", props: { kind: "paid" } });
    expect(sent).toEqual([
      { kind: "event", name: "report_issued", props: { kind: "paid" } },
    ]);
  });

  it("sends a once-per-page event only once", () => {
    const { tracker, sent, attach } = setup({});
    attach();
    tracker.trackOnce("quote_failed");
    tracker.trackOnce("quote_failed");
    tracker.trackOnce("guide_tool_used", { tool: "quick_check" });
    tracker.trackOnce("guide_tool_used", { tool: "quick_check" });
    tracker.trackOnce("guide_tool_used", { tool: "path_picker" });
    expect(sent.map((item) => item.kind === "event" && item.props)).toEqual([
      {},
      { tool: "quick_check" },
      { tool: "path_picker" },
    ]);
  });
});

describe("track's types", () => {
  it("accept only the catalogue's events and props", () => {
    const { tracker, sent } = setup({ enabled: false });
    // @ts-expect-error a step is required
    tracker.track("check_step_completed");
    // @ts-expect-error 5 is not a step
    tracker.track("check_step_completed", { step: 5 });
    tracker.track("check_started", {
      prefilled_occupation: true,
      // @ts-expect-error no prop outside the catalogue
      occupation: "261313",
    });
    // @ts-expect-error not an event
    tracker.track("my_event");
    tracker.track("cta_clicked", {
      // @ts-expect-error a location is a fixed id, not text
      location: "Software Engineer",
      target: "check",
    });
    expect(sent).toEqual([]);
  });
});

describe("analyticsConfig", () => {
  it("is off without a project key", () => {
    expect(analyticsConfig(undefined, undefined)).toBeNull();
    expect(analyticsConfig("", "https://eu.i.posthog.com")).toBeNull();
    expect(analyticsConfig("secret", undefined)).toBeNull();
  });

  it("defaults to the EU host and accepts https or this machine", () => {
    expect(analyticsConfig("phc_abc", undefined)).toEqual({
      key: "phc_abc",
      host: "https://eu.i.posthog.com",
    });
    expect(analyticsConfig("phc_abc", "https://eu.i.posthog.com/")).toEqual({
      key: "phc_abc",
      host: "https://eu.i.posthog.com",
    });
    expect(analyticsConfig("phc_abc", "http://127.0.0.1:4555")?.host).toBe(
      "http://127.0.0.1:4555",
    );
    expect(analyticsConfig("phc_abc", "http://evil.example")).toBeNull();
    expect(analyticsConfig("phc_abc", "nonsense")).toBeNull();
  });
});

describe("doNotTrack", () => {
  it("is on for a Do Not Track or Global Privacy Control signal", () => {
    expect(doNotTrack({ doNotTrack: "1" })).toBe(true);
    expect(doNotTrack({ doNotTrack: "yes" })).toBe(true);
    expect(doNotTrack({ globalPrivacyControl: true })).toBe(true);
    expect(doNotTrack({ doNotTrack: "0" })).toBe(false);
    expect(doNotTrack({})).toBe(false);
  });
});
