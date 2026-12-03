/**
 * The site's main calls to action carry `data-track-cta="<location>"`; one
 * click listener (`components/analytics/analytics.tsx`) turns a click into
 * `cta_clicked`. Server components only add the attribute, so their pages
 * ship no extra JavaScript.
 */
import { CTA_LOCATIONS, type CtaLocation } from "./cta-locations";
import type { AnyEvent } from "./events";

export const CTA_ATTRIBUTE = "data-track-cta";

export function ctaAttrs(location: CtaLocation): {
  "data-track-cta": CtaLocation;
} {
  return { [CTA_ATTRIBUTE]: location };
}

function isLocation(value: string): value is CtaLocation {
  return (CTA_LOCATIONS as readonly string[]).includes(value);
}

function target(href: string, origin: string): "check" | "sample" | null {
  try {
    const url = new URL(href, origin);
    if (url.origin !== origin) return null;
    if (url.pathname === "/check/") return "check";
    if (url.pathname === "/sample/") return "sample";
  } catch {
    /* Not a link we count. */
  }
  return null;
}

/** The event for a click on a marked link, or null if it isn't one we count. */
export function ctaClick(
  location: string | null,
  href: string,
  origin: string,
): Extract<AnyEvent, { name: "cta_clicked" }> | null {
  if (!location || !isLocation(location)) return null;
  const to = target(href, origin);
  return to ? { name: "cta_clicked", props: { location, target: to } } : null;
}
