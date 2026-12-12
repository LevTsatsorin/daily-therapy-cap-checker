import type { FC, MouseEvent, ReactNode } from 'react'

import type { DayResult } from '@/daily-cap'
import { DayDetail } from '@/report/components/DayDetail'
import { formatAmount, formatDate, formatDuration, LABEL, sessionsFor } from '@/report/format'

import { dayButton, dayRow, detailCell, num, openDay, scroll, table } from '@/report/styles/OverCapTable.css'
import { visuallyHidden } from '@/report/styles/theme.css'

const CAPTION_ID = 'days-caption'

type DayRow = { open: boolean; detailId: string }

// A numeric cell is right-aligned and shows its label on a narrow screen.
type DayColumn = { label: string; numeric?: true; cell: (day: DayResult, row: DayRow) => ReactNode }

const DAY_COLUMNS: readonly DayColumn[] = [
  {
    label: 'Date',
    cell: (day, { open, detailId }) => (
      <button type="button" className={dayButton} aria-expanded={open} aria-controls={detailId} aria-label={sessionsFor(day)}>
        <time dateTime={day.date}>{formatDate(day.date)}</time>
      </button>
    ),
  },
  { label: 'Client', cell: (day) => day.clientId },
  { label: LABEL.plan, cell: (day) => day.plan },
  { label: LABEL.countedTime, numeric: true, cell: (day) => formatDuration(day.countedMinutes) },
  { label: LABEL.timeOverTheCap, numeric: true, cell: (day) => formatDuration(day.overMinutes) },
  { label: LABEL.amountOverTheCap, numeric: true, cell: (day) => formatAmount(day.overCents) },
]

const dayKey = (day: DayResult): string => `${day.date} ${day.clientId} ${day.plan}`

// A click that ends a text selection in the row is not a toggle; the button always is.
const isToggle = (event: MouseEvent): boolean =>
  (event.target instanceof Element && event.target.closest('button') !== null) || window.getSelection()?.isCollapsed !== false

type OverCapTableProps = {
  days: readonly DayResult[]
  caption: string
  openDays: ReadonlySet<string>
  onToggle: (key: string) => void
}

export const OverCapTable: FC<OverCapTableProps> = ({ days, caption, openDays, onToggle }) => (
  <div className={scroll} role="region" aria-labelledby={CAPTION_ID} tabIndex={0}>
    <table className={table}>
      <caption id={CAPTION_ID} className={visuallyHidden}>
        {caption}, earliest date first
      </caption>
      <thead>
        <tr>
          {DAY_COLUMNS.map(({ label, numeric }) => (
            <th key={label} scope="col" className={numeric ? num : undefined}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      {days.map((day, index) => {
        const key = dayKey(day)
        const row = { open: openDays.has(key), detailId: `day-detail-${index}` }
        return (
          <tbody key={key} className={row.open ? openDay : undefined}>
            <tr className={dayRow} onClick={(event) => isToggle(event) && onToggle(key)}>
              {DAY_COLUMNS.map(({ label, numeric, cell }) => (
                <td key={label} className={numeric ? num : undefined} data-label={numeric ? label : undefined}>
                  {cell(day, row)}
                </td>
              ))}
            </tr>
            {row.open && (
              <tr id={row.detailId}>
                <td colSpan={DAY_COLUMNS.length} className={detailCell}>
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
