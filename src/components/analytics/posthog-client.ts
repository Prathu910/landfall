/**
 * Loaded on its own, after the page has loaded and gone idle, only when
 * analytics is on. The slim build without external scripts: no autocapture,
 * replay, surveys, toolbar or remote config code is in the bundle at all,
 * and the options below keep every such feature off.
 */
import posthog from "posthog-js/dist/module.slim.no-external";
import type { AnalyticsConfig } from "../../lib/analytics/config";
import {
  sanitiseCapture,
  sanitiseProps,
  sanitiseUrl,
  type Capture,
} from "../../lib/analytics/sanitise";
import type { Sink } from "../../lib/analytics/tracker";

function currentPage() {
  return { href: window.location.href, origin: window.location.origin };
}

function beforeSend(capture: Capture | null): Capture | null {
  return capture ? sanitiseCapture(capture, currentPage()) : null;
}

export function startPosthog(config: AnalyticsConfig): Sink {
  posthog.init(config.key, {
    api_host: config.host,
    // Cookieless and nothing stored: a new anonymous id each page load.
    persistence: "memory",
    person_profiles: "identified_only",
    autocapture: false,
    rageclick: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_exceptions: false,
    capture_performance: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_product_tours: true,
    disable_conversations: true,
    disable_web_experiments: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    disable_scroll_properties: true,
    disableDeviceModel: true,
    disable_capture_url_hashes: true,
    mask_personal_data_properties: true,
    save_campaign_params: false,
    respect_dnt: true,
    before_send: beforeSend,
  });
  return (item) => {
    if (item.kind === "pageview") {
      const url = sanitiseUrl(item.href);
      if (!url) return;
      posthog.capture("$pageview", {
        $current_url: url,
        $pathname: new URL(url).pathname,
      });
      return;
    }
    const props = sanitiseProps(item.name, item.props);
    if (!props) return;
    // The checkout leaves for /report/ right after this one: send it now.
    const options =
      item.name === "report_issued" ? { send_instantly: true } : undefined;
    posthog.capture(item.name, props, options);
  };
}
