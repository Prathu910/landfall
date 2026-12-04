import { ArrowRight } from "lucide-react";
import styles from "./report-button.module.css";

type Props = {
  label: string;
  onClick?: () => void;
  type?: "button" | "submit";
  busy?: boolean;
  /** The id of the line under the button that says what happens next. */
  describedBy?: string;
};

/** The free result's and the receipt's one primary button. */
export function ReportButton({
  label,
  onClick,
  type = "button",
  busy = false,
  describedBy,
}: Props) {
  return (
    <button
      type={type}
      className={styles.button}
      onClick={onClick}
      disabled={busy}
      aria-busy={busy || undefined}
      aria-describedby={describedBy}
    >
      {label}
      {busy ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        <ArrowRight size={18} aria-hidden />
      )}
    </button>
  );
}
