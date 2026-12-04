import { HOME_COPY } from "@/lib/home/copy";
import { HomeButton } from "./home-button";
import section from "./home-section.module.css";
import styles from "./home-final.module.css";

const COPY = HOME_COPY.final;

/** The closing call to action. */
export function HomeFinal() {
  return (
    <section className={styles.band} aria-labelledby="final-h">
      <div className={section.wrap}>
        <div className={styles.inner}>
          <div>
            <h2 id="final-h" className={section.h2}>
              {COPY.h2}
            </h2>
            <p className={styles.text}>{COPY.text}</p>
          </div>
          <div className={styles.actions}>
            <HomeButton href="/check/" track="home_final">
              {HOME_COPY.hero.primary}
            </HomeButton>
            <HomeButton href="/sample/" variant="secondary" track="home_final">
              {HOME_COPY.hero.secondary}
            </HomeButton>
          </div>
        </div>
      </div>
    </section>
  );
}
