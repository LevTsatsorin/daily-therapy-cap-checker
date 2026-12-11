import type { FC } from 'react'

import type { OverCapTotals } from '@/daily-cap'
import { formatAmount, formatDuration } from '@/report/format'

import { summary } from '@/report/styles/Summary.css'

type SummaryProps = { totals: OverCapTotals }

export const Summary: FC<SummaryProps> = ({ totals }) => (
  <dl className={summary} aria-live="polite">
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
