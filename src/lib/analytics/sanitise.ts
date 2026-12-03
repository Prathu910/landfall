/**
 * The last check before anything leaves the browser: only catalogue events
 * and pageviews, only the props the catalogue allows, and URLs cut to origin
 * and path (plus a valid `?occupation=` code, the one allowed parameter).
 * Never a hash, so the /report/ token can't leave even by mistake.
 */
import { EVENTS, isEventName, type PropSpec } from "./events";
import { isExcludedPath } from "./paths";

export { isExcludedPath };

type Value = string | number | boolean;
export type CleanProps = Record<string, Value>;

/** What posthog-js hands its before_send hook (a structural subset). */
export type Capture = {
  uuid: string;
  event: string;
  properties: Record<string, unknown>;
  $set?: Record<string, unknown>;
  $set_once?: Record<string, unknown>;
  $unset?: string[];
  timestamp?: Date;
};

/** The page the capture comes from. */
export type Page = { href: string; origin: string };

const OCCUPATION_CODE = /^\d{6}$/;

/** The library's own properties we keep: no title, no user agent, no campaign tags. */
const LIBRARY_PROPS = new Set([
  "token",
  "distinct_id",
  "$lib",
  "$lib_version",
  "$insert_id",
  "$time",
  "$session_id",
  "$window_id",
  "$pageview_id",
  "$os",
  "$os_version",
  "$browser",
  "$browser_version",
  "$device_type",
  "$screen_height",
  "$screen_width",
  "$viewport_height",
  "$viewport_width",
  "$browser_language",
  "$timezone",
  "$process_person_profile",
  "$is_identified",
  "$host",
]);
const URL_PROPS = new Set(["$current_url"]);
const PATH_PROPS = new Set(["$pathname"]);
const REFERRER_PROPS = new Set(["$referrer"]);
const DOMAIN_PROPS = new Set(["$referring_domain"]);

export function sanitiseUrl(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const code = url.searchParams.get("occupation");
  const query = code && OCCUPATION_CODE.test(code) ? `?occupation=${code}` : "";
  return `${url.origin}${url.pathname}${query}`;
}

/** Our own pages keep their clean URL; another site keeps only its origin. */
export function sanitiseReferrer(value: string, origin: string): string | null {
  if (value === "$direct") return value;
  const clean = sanitiseUrl(value);
  if (!clean) return null;
  const referrer = new URL(clean);
  return referrer.origin === origin ? clean : referrer.origin;
}

function valid(spec: PropSpec, value: unknown): value is Value {
  if (spec.type === "boolean") return typeof value === "boolean";
  return (spec.values as readonly unknown[]).includes(value);
}

/** The catalogue's props for this event, or null if it isn't one or a value fails. */
export function sanitiseProps(name: string, props: unknown): CleanProps | null {
  if (!isEventName(name)) return null;
  const given =
    typeof props === "object" && props !== null
      ? (props as Record<string, unknown>)
      : {};
  const specs: Record<string, PropSpec> = EVENTS[name];
  const clean: CleanProps = {};
  for (const [key, spec] of Object.entries(specs)) {
    const value = given[key];
    if (value === undefined && spec.optional) continue;
    if (valid(spec, value)) clean[key] = value;
    else if (!spec.optional) return null;
  }
  return clean;
}

function libraryValue(
  key: string,
  value: unknown,
  origin: string,
): Value | null {
  if (typeof value !== "string")
    return typeof value === "number" || typeof value === "boolean"
      ? value
      : null;
  if (URL_PROPS.has(key)) return sanitiseUrl(value);
  if (REFERRER_PROPS.has(key)) return sanitiseReferrer(value, origin);
  if (PATH_PROPS.has(key) || DOMAIN_PROPS.has(key))
    return value.split(/[?#]/)[0];
  return value;
}

function isLibraryProp(key: string): boolean {
  return [LIBRARY_PROPS, URL_PROPS, PATH_PROPS, REFERRER_PROPS, DOMAIN_PROPS]
    .map((set) => set.has(key))
    .includes(true);
}

/** Library props that are allowed, cleaned; null if one points at /report/. */
function libraryProps(
  properties: Record<string, unknown>,
  origin: string,
): CleanProps | null {
  const clean: CleanProps = {};
  for (const [key, raw] of Object.entries(properties)) {
    if (!isLibraryProp(key)) continue;
    const value = libraryValue(key, raw, origin);
    if (value === null) continue;
    if (URL_PROPS.has(key) || PATH_PROPS.has(key)) {
      const path = String(value).startsWith("/")
        ? String(value)
        : new URL(String(value)).pathname;
      if (isExcludedPath(path)) return null;
    }
    clean[key] = value;
  }
  return clean;
}

/**
 * posthog-js's before_send: the event cleaned, or null to drop it. Person
 * properties ($set, $set_once) are never sent.
 */
export function sanitiseCapture(capture: Capture, page: Page): Capture | null {
  if (isExcludedPath(new URL(page.href).pathname)) return null;
  const { event, properties } = capture;
  const own =
    event === "$pageview" ? {} : sanitiseProps(event, pickOwn(properties));
  if (!own) return null;
  const library = libraryProps(properties, page.origin);
  if (!library) return null;
  return {
    uuid: capture.uuid,
    event,
    properties: { ...own, ...library },
    ...(capture.timestamp ? { timestamp: capture.timestamp } : {}),
  };
}

/** The non-library props, which only the catalogue may allow. */
function pickOwn(properties: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(properties).filter(([key]) => !isLibraryProp(key)),
  );
}
