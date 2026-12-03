/**
 * The in-page side of analytics, before and after posthog-js loads: calls
 * made early wait in memory (up to a cap) and flush once the library is
 * attached. Off without a key, and silent while the page is /report/.
 */
import type { AnyEvent, EventName, EventProps, TrackArgs } from "./events";
import { isExcludedPath } from "./paths";

export type Sent =
  | { kind: "event"; name: EventName; props: EventProps<EventName> | object }
  | { kind: "pageview"; href: string };

export type Sink = (item: Sent) => void;

type Options = {
  enabled: boolean;
  /** The current path, read at every call. */
  pathname: () => string;
  /** How many calls wait in memory before the library loads. */
  cap?: number;
};

export type Tracker = {
  track: <E extends EventName>(name: E, ...args: TrackArgs<E>) => void;
  /** An event already built, such as one from `checkoutEvents`. */
  trackEvent: (event: AnyEvent) => void;
  /** As `track`, but at most once per page load for this name and props. */
  trackOnce: <E extends EventName>(name: E, ...args: TrackArgs<E>) => void;
  pageview: (href: string) => void;
  attach: (sink: Sink) => void;
  pending: () => number;
};

export function createTracker({
  enabled,
  pathname,
  cap = 50,
}: Options): Tracker {
  const queue: Sent[] = [];
  const sentOnce = new Set<string>();
  let sink: Sink | null = null;

  function send(item: Sent) {
    if (!enabled || isExcludedPath(pathname())) return;
    if (sink) sink(item);
    else if (queue.length < cap) queue.push(item);
  }

  function track<E extends EventName>(name: E, ...args: TrackArgs<E>) {
    send({ kind: "event", name, props: args[0] ?? {} });
  }

  return {
    track,
    trackEvent(event) {
      send({ kind: "event", name: event.name, props: event.props });
    },
    trackOnce(name, ...args) {
      const key = `${name}:${JSON.stringify(args[0] ?? {})}`;
      if (!enabled || sentOnce.has(key)) return;
      sentOnce.add(key);
      track(name, ...args);
    },
    pageview(href) {
      send({ kind: "pageview", href });
    },
    attach(next) {
      if (!enabled) return;
      sink = next;
      const waiting = queue.splice(0);
      // Calls queued before the reader opened /report/ stay unsent.
      if (isExcludedPath(pathname())) return;
      waiting.forEach((item) => next(item));
    },
    pending: () => queue.length,
  };
}
