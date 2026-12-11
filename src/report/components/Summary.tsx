import type { OverCapTotals } from '../../daily-cap'
import { formatAmount, formatDuration } from '../format'
import styles from '../styles/Summary.module.css'

export const Summary = ({ totals }: { totals: OverCapTotals }) => (
  <dl className={styles.summary} aria-live="polite">
    <div>
      <dt>Client-days over the cap</dt>
      <dd>{totals.daysOver}</dd>
    </div>
    <div>
      <dt>Time over the cap</dt>
      <dd>{formatDuration(totals.overMinutes)}</dd>
    </div>
    <div>
      <dt>Amount over the cap</dt>
      <dd>{formatAmount(totals.overCents)}</dd>
    </div>
  </dl>
)
