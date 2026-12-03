import type { ReportOutlookView } from "@/lib/outlook/view";
import { HEADINGS, queueSub } from "@/lib/report/headings";
import { CutoffColumns } from "./cutoff-columns";
import { QueueSquares } from "./queue-squares";
import section from "./section.module.css";

/**
 * The last six cut-offs beside the queue; each has a dashed empty state. The
 * printed copy passes `print`: no anchor, the narrow charts and its own
 * page-break class.
 */
export function ChartsSection({
  view,
  print = false,
  className = "",
}: {
  view: ReportOutlookView;
  print?: boolean;
  className?: string;
}) {
  // Undefined draws both sizes for the screen's breakpoints.
  const narrow = print ? true : undefined;
  return (
    <section
      id={print ? undefined : "charts"}
      className={`${section.band} ${className}`}
    >
      <div className={section.two}>
        <div>
          <h2 className={section.h3}>{HEADINGS.cutoffs}</h2>
          <p className={section.sub}>{HEADINGS.cutoffsSub}</p>
          {view.cutoffs ? (
            <CutoffColumns data={view.cutoffs} narrow={narrow} />
          ) : (
            <p className={section.empty}>{view.cutoffsEmpty}</p>
          )}
        </div>
        <div>
          <h2 className={section.h3}>{view.queue?.title ?? HEADINGS.queue}</h2>
          <p className={section.sub}>{queueSub(view.dataMonth)}</p>
          {view.queue ? (
            <QueueSquares data={view.queue} narrow={narrow} />
          ) : (
            <p className={section.empty}>{view.queueEmpty}</p>
          )}
        </div>
      </div>
    </section>
  );
}
