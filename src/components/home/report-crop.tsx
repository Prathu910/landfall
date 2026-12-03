import type { ReactNode } from "react";
import theme from "@/components/report/report-theme.module.css";
import section from "./home-section.module.css";
import styles from "./report-crop.module.css";

/** One real section of the sample report: the reader's question, the crop, one sentence. */
export function ReportCrop({
  question,
  sentence,
  children,
}: {
  question: string;
  sentence: string;
  children: ReactNode;
}) {
  return (
    <article className={styles.crop}>
      <h3 className={section.h3}>{question}</h3>
      <div className={`${theme.theme} ${styles.sheet}`}>{children}</div>
      <p className={styles.sentence}>{sentence}</p>
    </article>
  );
}
