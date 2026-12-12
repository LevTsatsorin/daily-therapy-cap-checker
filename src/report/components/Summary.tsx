import type { FC } from 'react'

import type { OverCapTotals } from '@/daily-cap'
import { formatAmount, formatDuration, LABEL } from '@/report/format'

import { note, summary } from '@/report/styles/Summary.css'

type SummaryProps = { totals: OverCapTotals; amountNote: string }

export const Summary: FC<SummaryProps> = ({ totals, amountNote }) => (
  <dl className={summary} aria-live="polite">
    <div>
      <dt>{LABEL.clientDaysOverTheCap}</dt>
      <dd>{totals.daysOver}</dd>
    </div>
    <div>
      <dt>{LABEL.timeOverTheCap}</dt>
      <dd>{formatDuration(totals.overMinutes)}</dd>
    </div>
    <div>
      <dt>{LABEL.amountOverTheCap}</dt>
      <dd>{formatAmount(totals.overCents)}</dd>
      <dd className={note}>{amountNote}</dd>
    </div>
  </dl>
)
