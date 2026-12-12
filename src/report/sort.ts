import type { DayResult } from '@/daily-cap'

export const DAY_COLUMN = {
  date: 'date',
  client: 'client',
  plan: 'plan',
  countedTime: 'countedTime',
  timeOverTheCap: 'timeOverTheCap',
  amountOverTheCap: 'amountOverTheCap',
} as const

export type DayColumnId = (typeof DAY_COLUMN)[keyof typeof DAY_COLUMN]

export const SORT_DIRECTION = { ascending: 'ascending', descending: 'descending' } as const

export type SortDirection = (typeof SORT_DIRECTION)[keyof typeof SORT_DIRECTION]

export type DaySort = { column: DayColumnId; direction: SortDirection }


export const DEFAULT_SORT: DaySort = { column: DAY_COLUMN.date, direction: SORT_DIRECTION.ascending }

export const nextSort = (sort: DaySort, column: DayColumnId): DaySort => ({
  column,
  direction: sort.column === column && sort.direction === SORT_DIRECTION.ascending ? SORT_DIRECTION.descending : SORT_DIRECTION.ascending,
})

type SortValue = string | number

// What each column sorts by.
const SORT_VALUE: Record<DayColumnId, (day: DayResult) => SortValue> = {
  [DAY_COLUMN.date]: (day) => day.date,
  [DAY_COLUMN.client]: (day) => day.clientId,
  [DAY_COLUMN.plan]: (day) => day.plan,
  [DAY_COLUMN.countedTime]: (day) => day.countedMinutes,
  [DAY_COLUMN.timeOverTheCap]: (day) => day.overMinutes,
  [DAY_COLUMN.amountOverTheCap]: (day) => day.overCents,
}

// Numbers inside text compare by value, so C-9 comes before C-10.
const collator = new Intl.Collator('en', { numeric: true })

const compareValues = (left: SortValue, right: SortValue): number =>
  typeof left === 'number' && typeof right === 'number' ? left - right : collator.compare(String(left), String(right))

const compareText = (left: string, right: string): number => (left < right ? -1 : left > right ? 1 : 0)

// Ties keep date, then client, then plan order in either direction; the plain text comparison separates C-007 from C-7.
const compareDays =
  (sortBy: (day: DayResult) => SortValue, direction: SortDirection) =>
  (left: DayResult, right: DayResult): number => {
    const sorted = compareValues(sortBy(left), sortBy(right))
    return (
      (direction === SORT_DIRECTION.descending ? -sorted : sorted) ||
      compareText(left.date, right.date) ||
      collator.compare(left.clientId, right.clientId) ||
      compareText(left.clientId, right.clientId) ||
      compareText(left.plan, right.plan)
    )
  }

export const sortDays = (days: readonly DayResult[], { column, direction }: DaySort): DayResult[] => days.toSorted(compareDays(SORT_VALUE[column], direction))
