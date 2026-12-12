import { type FC, type MouseEvent, type ReactNode, useSyncExternalStore } from 'react'

import type { DayResult } from '@/daily-cap'
import { DayDetail } from '@/report/components/DayDetail'
import { formatAmount, formatDate, formatDuration, LABEL, sessionsFor } from '@/report/format'
import { compareDays, DAY_COLUMN, type DayColumnId, type DaySort, DEFAULT_SORT, SORT_DIRECTION, type SortValue } from '@/report/sort'

import { dayButton, dayRow, detailCell, num, openDay, scroll, sortButton, sortMark, table } from '@/report/styles/OverCapTable.css'
import { narrowScreen, visuallyHidden } from '@/report/styles/theme.css'

const CAPTION_ID = 'days-caption'

type DayRow = { open: boolean; detailId: string }

// A numeric cell is right-aligned and shows its label on a narrow screen.
type DayColumn = { id: DayColumnId; label: string; numeric?: true; sortBy: (day: DayResult) => SortValue; cell: (day: DayResult, row: DayRow) => ReactNode }

const DAY_COLUMNS: readonly DayColumn[] = [
  {
    id: DAY_COLUMN.date,
    label: 'Date',
    sortBy: (day) => day.date,
    cell: (day, { open, detailId }) => (
      <button type="button" className={dayButton} aria-expanded={open} aria-controls={detailId} aria-label={sessionsFor(day)}>
        <time dateTime={day.date}>{formatDate(day.date)}</time>
      </button>
    ),
  },
  { id: DAY_COLUMN.client, label: 'Client', sortBy: (day) => day.clientId, cell: (day) => day.clientId },
  { id: DAY_COLUMN.plan, label: LABEL.plan, sortBy: (day) => day.plan, cell: (day) => day.plan },
  { id: DAY_COLUMN.countedTime, label: LABEL.countedTime, numeric: true, sortBy: (day) => day.countedMinutes, cell: (day) => formatDuration(day.countedMinutes) },
  { id: DAY_COLUMN.timeOverTheCap, label: LABEL.timeOverTheCap, numeric: true, sortBy: (day) => day.overMinutes, cell: (day) => formatDuration(day.overMinutes) },
  { id: DAY_COLUMN.amountOverTheCap, label: LABEL.amountOverTheCap, numeric: true, sortBy: (day) => day.overCents, cell: (day) => formatAmount(day.overCents) },
]

export const sortDays = (days: readonly DayResult[], { column, direction }: DaySort): DayResult[] => {
  const sortBy = DAY_COLUMNS.find(({ id }) => id === column)?.sortBy
  return sortBy ? days.toSorted(compareDays(sortBy, direction)) : [...days]
}

const dayKey = (day: DayResult): string => `${day.date} ${day.clientId} ${day.plan}`

// A click that ends a text selection in the row is not a toggle; the button always is.
const isToggle = (event: MouseEvent): boolean =>
  (event.target instanceof Element && event.target.closest('button') !== null) || window.getSelection()?.isCollapsed !== false

// The cards on a narrow screen stay in date order and offer no sorting.
const watchNarrowScreen = (onChange: () => void) => {
  const query = window.matchMedia(narrowScreen)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isNarrowScreen = (): boolean => window.matchMedia(narrowScreen).matches

type OverCapTableProps = {
  days: readonly DayResult[]
  caption: string
  sort: DaySort
  onSort: (column: DayColumnId) => void
  openDays: ReadonlySet<string>
  onToggle: (key: string) => void
}

export const OverCapTable: FC<OverCapTableProps> = ({ days, caption, sort, onSort, openDays, onToggle }) => {
  const sortable = !useSyncExternalStore(watchNarrowScreen, isNarrowScreen)
  const order = sortable ? sort : DEFAULT_SORT
  return (
    <div className={scroll} role="region" aria-labelledby={CAPTION_ID} tabIndex={0}>
      <table className={table}>
        <caption id={CAPTION_ID} className={visuallyHidden}>
          {caption}
        </caption>
        <thead>
          <tr>
            {DAY_COLUMNS.map(({ id, label, numeric }) => (
              <th key={id} scope="col" className={numeric ? num : undefined} aria-sort={order.column === id ? order.direction : undefined}>
                {sortable ? (
                  <button type="button" className={sortButton} onClick={() => onSort(id)}>
                    {label}
                    {order.column === id && (
                      <span aria-hidden="true" className={sortMark}>
                        {order.direction === SORT_DIRECTION.descending ? '↓' : '↑'}
                      </span>
                    )}
                  </button>
                ) : (
                  label
                )}
              </th>
            ))}
          </tr>
        </thead>
        {sortDays(days, order).map((day, index) => {
          const key = dayKey(day)
          const row = { open: openDays.has(key), detailId: `day-detail-${index}` }
          return (
            <tbody key={key} className={row.open ? openDay : undefined}>
              <tr className={dayRow} onClick={(event) => isToggle(event) && onToggle(key)}>
                {DAY_COLUMNS.map(({ id, label, numeric, cell }) => (
                  <td key={id} className={numeric ? num : undefined} data-label={numeric ? label : undefined}>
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
}
