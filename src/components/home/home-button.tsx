import Link from "next/link";
import { ctaAttrs } from "../../lib/analytics/cta";
import type { ReactNode } from "react";
import type { CtaLocation } from "../../lib/analytics/cta-locations";
import styles from "./home-button.module.css";

/** A link styled as a button: server-rendered, so it ships no JavaScript. */
export function HomeButton({
  href,
  children,
  variant = "primary",
  track,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  /** Counts clicks on this link as `cta_clicked` from this location. */
  track?: CtaLocation;
}) {
  return (
    <Link
      href={href}
      className={`${styles.button} ${styles[variant]}`}
      {...(track ? ctaAttrs(track) : {})}
    >
      {children}
    </Link>
  );
}
