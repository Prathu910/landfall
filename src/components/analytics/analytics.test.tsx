import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeButton } from "../home/home-button";
import { Analytics } from "./analytics";
import { ANALYTICS, track, trackingOn } from "./track";

describe("Analytics", () => {
  it("adds nothing to the server HTML", () => {
    expect(renderToStaticMarkup(<Analytics />)).toBe("");
  });

  it("is off in a build without a PostHog key", () => {
    expect(process.env.NEXT_PUBLIC_POSTHOG_KEY).toBeUndefined();
    expect(ANALYTICS).toBeNull();
    expect(trackingOn).toBe(false);
    expect(() => track("quote_failed")).not.toThrow();
  });
});

describe("a tracked call to action", () => {
  it("carries its location as a data attribute, and nothing without one", () => {
    expect(
      renderToStaticMarkup(
        <HomeButton href="/check/" track="home_hero">
          Check my points
        </HomeButton>,
      ),
    ).toContain('data-track-cta="home_hero"');
    expect(
      renderToStaticMarkup(<HomeButton href="/check/">Check</HomeButton>),
    ).not.toContain("data-track-cta");
  });
});
