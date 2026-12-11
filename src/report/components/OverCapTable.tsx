import type { FC } from 'react'

import type { DayResult } from '@/daily-cap'
import { formatAmount, formatDate, formatDuration } from '@/report/format'

import { num, scroll, table } from '@/report/styles/OverCapTable.css'

type OverCapTableProps = { days: readonly DayResult[]; caption: string }

export const OverCapTable: FC<OverCapTableProps> = ({ days, caption }) => (
  <div className={scroll} role="region" aria-labelledby="days-caption" tabIndex={0}>
    <table className={table}>
      <caption id="days-caption">{caption}, earliest date first</caption>
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Client</th>
          <th scope="col">Plan</th>
          <th scope="col" className={num}>Counted time</th>
          <th scope="col" className={num}>Time over the cap</th>
          <th scope="col" className={num}>Amount over the cap</th>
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
            <td className={num} data-label="Counted time">{formatDuration(day.countedMinutes)}</td>
            <td className={num} data-label="Time over the cap">{formatDuration(day.overMinutes)}</td>
            <td className={num} data-label="Amount over the cap">{formatAmount(day.overCents)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
