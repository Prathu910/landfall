import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./home-button.module.css";

/** A link styled as a button: server-rendered, so it ships no JavaScript. */
export function HomeButton({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <Link href={href} className={`${styles.button} ${styles[variant]}`}>
      {children}
    </Link>
  );
}
