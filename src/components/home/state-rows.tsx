import type { StateCrop } from "@/lib/home/showcase";
import styles from "./state-rows.module.css";

/** Each state's published 190 invitations at or below the nominated points. */
export function StateRows({ crop }: { crop: StateCrop }) {
  return (
    <>
      <table className={styles.table}>
        <caption className={styles.caption}>
          190 invitations at or below {crop.points} points
        </caption>
        <thead>
          <tr>
            <th scope="col">State</th>
            <th scope="col">Published invitations</th>
          </tr>
        </thead>
        <tbody>
          {crop.rows.map((row) => (
            <tr key={row.state}>
              <th scope="row">{row.state}</th>
              <td>
                <b>{row.headline}</b> <span>{row.detail}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {crop.more > 0 && (
        <p className={styles.more}>
          The report lists {crop.more} more{" "}
          {crop.more === 1 ? "state" : "states"}.
        </p>
      )}
    </>
  );
}
