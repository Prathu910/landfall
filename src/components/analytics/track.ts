/**
 * `track()` for every client component: typed against the event catalogue
 * (`src/lib/analytics/events.ts`), a no-op without `NEXT_PUBLIC_POSTHOG_KEY`,
 * under Do Not Track and on /report/. Calls made before posthog-js loads
 * wait in memory; `analytics.tsx` loads it and attaches the sender.
 */
import { analyticsConfig, doNotTrack } from "../../lib/analytics/config";
import { createTracker } from "../../lib/analytics/tracker";

// next.config.ts defines the key as "" when unset, so without one the
// minifier drops this branch and the config code with it.
export const ANALYTICS = process.env.NEXT_PUBLIC_POSTHOG_KEY
  ? analyticsConfig(
      process.env.NEXT_PUBLIC_POSTHOG_KEY,
      process.env.NEXT_PUBLIC_POSTHOG_HOST,
    )
  : null;

type PrivacyNavigator = Navigator & { globalPrivacyControl?: boolean };

function browserAllows(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as PrivacyNavigator;
  return !doNotTrack({
    doNotTrack: nav.doNotTrack,
    globalPrivacyControl: nav.globalPrivacyControl,
  });
}

/** On only with a key, in a browser that hasn't asked not to be tracked. */
export const trackingOn = ANALYTICS !== null && browserAllows();

const tracker = createTracker({
  enabled: trackingOn,
  pathname: () => window.location.pathname,
});

export const track = tracker.track;
export const trackOnce = tracker.trackOnce;
export const trackEvent = tracker.trackEvent;
export const trackPageview = tracker.pageview;
export const attachSender = tracker.attach;
