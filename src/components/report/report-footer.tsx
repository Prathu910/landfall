import styles from "./report-footer.module.css";

/**
 * The report's one disclaimer (spec 5.9); the view writes it. Its first
 * sentence is set in bold.
 */
export function ReportFooter({ text }: { text: string }) {
  const stop = text.indexOf(". ");
  const lead = stop < 0 ? text : text.slice(0, stop + 1);
  return (
    <footer className={styles.footer}>
      <b>{lead}</b>
      {text.slice(lead.length)}
    </footer>
  );
}
