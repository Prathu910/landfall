import type { LossItem } from "@/lib/home/showcase";
import styles from "./loss-list.module.css";

/** The report's dated losses, as it titles them, oldest first. */
export function LossList({ losses }: { losses: LossItem[] }) {
  return (
    <ol className={styles.list}>
      {losses.map((loss) => (
        <li key={loss.date} className={styles.item}>
          <b className={styles.title}>{loss.title}</b>
          <span className={styles.detail}>{loss.detail}</span>
          {loss.change && <span className={styles.change}>{loss.change}</span>}
        </li>
      ))}
    </ol>
  );
}
