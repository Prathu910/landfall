import type { Route } from "@/lib/outlook/route";
import { HEADINGS } from "@/lib/report/headings";
import { RouteLine } from "./route-line";
import { RouteList } from "./route-list";
import section from "./section.module.css";
import styles from "./route-section.module.css";

/**
 * The steps in order, with dated risks between them. On paper (`printWidth`)
 * only the horizontal line is drawn, at a width that fits A4, and the page
 * keeps one #route.
 */
export function RouteSection({
  route,
  printWidth,
  className = "",
}: {
  route: Route;
  printWidth?: number;
  className?: string;
}) {
  const print = printWidth !== undefined;
  return (
    <section
      id={print ? undefined : "route"}
      className={`${section.band} ${className}`}
    >
      <h2 className={section.h2}>{HEADINGS.route}</h2>
      <p className={section.sub}>{HEADINGS.routeSub}</p>
      {print ? (
        <RouteLine route={route} width={printWidth} />
      ) : (
        <>
          <div className={styles.line}>
            <RouteLine route={route} />
          </div>
          <div className={styles.list}>
            <RouteList route={route} />
          </div>
        </>
      )}
    </section>
  );
}
