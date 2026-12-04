/** PostHog's EU cloud: the founder's default (3 Dec 2026). */
export const DEFAULT_HOST = "https://eu.i.posthog.com";

export type AnalyticsConfig = { key: string; host: string };

/**
 * The public project key and host from the build, or null: without a
 * `phc_` key analytics is off and posthog-js is never downloaded.
 */
export function analyticsConfig(
  key: string | undefined,
  host: string | undefined,
): AnalyticsConfig | null {
  if (!key || !key.startsWith("phc_")) return null;
  const raw = (host || DEFAULT_HOST).replace(/\/$/, "");
  try {
    const url = new URL(raw);
    const local =
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(url.hostname);
    if (url.protocol !== "https:" && !local) return null;
    return { key, host: raw };
  } catch {
    return null;
  }
}

type Signals = { doNotTrack?: string | null; globalPrivacyControl?: boolean };

/** The browser asks not to be tracked (Do Not Track or Global Privacy Control). */
export function doNotTrack(signals: Signals): boolean {
  return (
    signals.doNotTrack === "1" ||
    signals.doNotTrack === "yes" ||
    signals.globalPrivacyControl === true
  );
}
