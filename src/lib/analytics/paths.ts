/**
 * /report/ sends nothing at all (founder rule, 3 Dec 2026): its hash holds
 * the reader's report token. Kept apart from the catalogue so every page's
 * first-load code stays small.
 */
export function isExcludedPath(pathname: string): boolean {
  return pathname === "/report" || pathname.startsWith("/report/");
}
