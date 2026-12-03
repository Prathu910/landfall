"use client";
import { Button } from "@mantine/core";
import { ctaAttrs } from "@/lib/analytics/cta";
import styles from "./home-controls.module.css";
import type { CtaLocation } from "@/lib/analytics/cta-locations";

export function HomeAction({
  href,
  children,
  secondary = false,
  track,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
  /** Counts clicks on this link as `cta_clicked` from this location. */
  track?: CtaLocation;
}) {
  return (
    <Button
      component="a"
      data-home-action={secondary ? "secondary" : "primary"}
      href={href}
      {...(track ? ctaAttrs(track) : {})}
      className={`${styles.action} ${secondary ? styles.secondary : styles.primary}`}
      radius="xl"
      size="lg"
    >
      {children}
    </Button>
  );
}
