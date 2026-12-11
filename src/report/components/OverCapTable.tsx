import type { FC } from 'react'

import type { DayResult } from '@/daily-cap'
import { DayDetail } from '@/report/components/DayDetail'
import { formatAmount, formatDate, formatDuration } from '@/report/format'

import { dayButton, detailCell, num, scroll, table } from '@/report/styles/OverCapTable.css'

const dayKey = (day: DayResult): string => `${day.date} ${day.clientId} ${day.plan}`

type OverCapTableProps = {
  days: readonly DayResult[]
  caption: string
  openDays: ReadonlySet<string>
  onToggle: (key: string) => void
}

export const OverCapTable: FC<OverCapTableProps> = ({ days, caption, openDays, onToggle }) => (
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
      {days.map((day, index) => {
        const key = dayKey(day)
        const open = openDays.has(key)
        const detailId = `day-detail-${index}`
        return (
          <tbody key={key}>
            <tr>
              <td>
                <button
                  type="button"
                  className={dayButton}
                  aria-expanded={open}
                  aria-controls={detailId}
                  aria-label={`Sessions for ${day.clientId} on ${formatDate(day.date)}`}
                  onClick={() => onToggle(key)}
                >
                  <time dateTime={day.date}>{formatDate(day.date)}</time>
                </button>
              </td>
              <td>{day.clientId}</td>
              <td>{day.plan}</td>
              <td className={num} data-label="Counted time">{formatDuration(day.countedMinutes)}</td>
              <td className={num} data-label="Time over the cap">{formatDuration(day.overMinutes)}</td>
              <td className={num} data-label="Amount over the cap">{formatAmount(day.overCents)}</td>
            </tr>
            {open && (
              <tr id={detailId}>
                <td colSpan={6} className={detailCell}>
                  <DayDetail day={day} />
                </td>
              </tr>
            )}
          </tbody>
        )
      })}
    </table>
  </div>
)
