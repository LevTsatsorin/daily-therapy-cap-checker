import type { DayResult } from '../../daily-cap'
import { formatAmount, formatDate, formatDuration } from '../format'
import styles from '../styles/OverCapTable.module.css'

export const OverCapTable = ({ days, caption }: { days: readonly DayResult[]; caption: string }) => (
  <div className={styles.scroll} role="region" aria-labelledby="days-caption" tabIndex={0}>
    <table className={styles.table}>
      <caption id="days-caption">{caption}, earliest date first</caption>
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Client</th>
          <th scope="col">Plan</th>
          <th scope="col" className={styles.num}>Counted time</th>
          <th scope="col" className={styles.num}>Time over the cap</th>
          <th scope="col" className={styles.num}>Amount over the cap</th>
        </tr>
      </thead>
      <tbody>
        {days.map((day) => (
          <tr key={`${day.date} ${day.clientId} ${day.plan}`}>
            <td>
              <time dateTime={day.date}>{formatDate(day.date)}</time>
            </td>
            <td>{day.clientId}</td>
            <td>{day.plan}</td>
            <td className={styles.num} data-label="Counted time">{formatDuration(day.countedMinutes)}</td>
            <td className={styles.num} data-label="Time over the cap">{formatDuration(day.overMinutes)}</td>
            <td className={styles.num} data-label="Amount over the cap">{formatAmount(day.overCents)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
