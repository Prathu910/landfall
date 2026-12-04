"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { CTA_ATTRIBUTE, ctaClick } from "../../lib/analytics/cta";
import { isExcludedPath } from "../../lib/analytics/paths";
import {
  ANALYTICS,
  attachSender,
  track,
  trackPageview,
  trackingOn,
} from "./track";

/** Runs once the page has loaded and the browser is idle (or after 3 s). */
function afterLoadAndIdle(run: () => void): () => void {
  let cancelled = false;
  let idle: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const go = () => {
    if (!cancelled) run();
  };
  const schedule = () => {
    if ("requestIdleCallback" in window)
      idle = window.requestIdleCallback(go, { timeout: 3000 });
    else timer = setTimeout(go, 1500);
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", schedule);
    if (idle !== undefined) window.cancelIdleCallback(idle);
    if (timer !== undefined) clearTimeout(timer);
  };
}

/** One listener for every `data-track-cta` link on the site. */
function onCtaClick(event: MouseEvent) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const link = target.closest<HTMLAnchorElement>(`a[${CTA_ATTRIBUTE}]`);
  if (!link) return;
  const click = ctaClick(
    link.getAttribute(CTA_ATTRIBUTE),
    link.href,
    window.location.origin,
  );
  if (click) track(click.name, click.props);
}

let loading = false;

/**
 * Mounted once in the root providers. Renders nothing; without a PostHog key
 * it does nothing either, and posthog-js is never downloaded.
 */
export function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    if (trackingOn) trackPageview(window.location.href);
  }, [pathname]);
  useEffect(() => {
    if (!trackingOn) return;
    document.addEventListener("click", onCtaClick, true);
    return () => document.removeEventListener("click", onCtaClick, true);
  }, []);
  // /report/ never even loads the library; leaving it for another page does.
  const excluded = isExcludedPath(pathname ?? "/");
  useEffect(() => {
    if (!trackingOn || !ANALYTICS || excluded || loading) return;
    const config = ANALYTICS;
    return afterLoadAndIdle(() => {
      if (loading || isExcludedPath(window.location.pathname)) return;
      loading = true;
      // A build-time constant: without a key webpack never sees this import,
      // so no posthog-js chunk is even emitted.
      if (process.env.NEXT_PUBLIC_POSTHOG_KEY)
        import("./posthog-client")
          .then(({ startPosthog }) => attachSender(startPosthog(config)))
          .catch(() => {
            // Analytics never breaks the page: calls stay queued and unsent.
          });
    });
  }, [excluded]);
  return null;
}
