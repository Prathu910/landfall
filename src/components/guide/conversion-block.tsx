import Link from "next/link";
import { ctaAttrs } from "@/lib/analytics/cta";
import styles from "./conversion-block.module.css";

/**
 * "65 is only the pass mark": the step from the guide to the personal
 * check. A general statement; it names no agency or adviser.
 */
export function ConversionBlock({ checkHref }: { checkHref: string }) {
  return (
    <div className={styles.block}>
      <p className={styles.lede}>
        You’ll often hear that 65 points means you’re ready to apply.
      </p>
      <p className={styles.mark}>
        <span>65 is only</span> <span>the pass mark.</span>
      </p>
      <p className={styles.text}>
        Many occupations are invited only above 65. The free check puts your
        points next to your occupation’s published SkillSelect data.
      </p>
      <div className={styles.actions}>
        <Link
          className={styles.primary}
          href={checkHref}
          {...ctaAttrs("guide_quick_check")}
        >
          Check my points <span aria-hidden="true">→</span>
        </Link>
        <Link
          className={styles.secondary}
          href="/sample/"
          {...ctaAttrs("guide_quick_check")}
        >
          See a sample report
        </Link>
      </div>
    </div>
  );
}
