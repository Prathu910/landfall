import Link from "next/link";
import { HOME_COPY, type HomeQuestion } from "@/lib/home/copy";
import section from "./home-section.module.css";
import styles from "./home-questions.module.css";

function Answer({ answer }: { answer: HomeQuestion["answer"] }) {
  return (
    <p className={styles.answer}>
      {answer.map((segment) =>
        typeof segment === "string" ? (
          segment
        ) : (
          <Link key={segment.href} href={segment.href}>
            {segment.text}
          </Link>
        ),
      )}
    </p>
  );
}

/** The homepage questions, each closed until opened. */
export function HomeQuestions({ questions }: { questions: HomeQuestion[] }) {
  return (
    <section
      id="faq"
      className={`${section.band} ${styles.band}`}
      aria-labelledby="faq-h"
    >
      <div className={`${section.wrap} ${styles.inner}`}>
        <h2 id="faq-h" className={section.h2}>
          {HOME_COPY.questions.h2}
        </h2>
        <div className={styles.list}>
          {questions.map((item) => (
            <details key={item.id} className={styles.item}>
              <summary className={styles.summary}>{item.question}</summary>
              <Answer answer={item.answer} />
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
