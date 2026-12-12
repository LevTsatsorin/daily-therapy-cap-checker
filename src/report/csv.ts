import type { DayResult } from '@/daily-cap'
import { CENTS_PER_DOLLAR } from '@/report/format'
import { COLUMN } from '@/sessions'

const LINE_END = '\r\n'

// Date, client and plan keep the schedule export's column names.
const HEADER = [COLUMN.date, COLUMN.clientId, COLUMN.plan, 'counted_minutes', 'minutes_over_the_cap', 'amount_over_the_cap']

// A spreadsheet runs a value that starts like this as a formula (OWASP CSV injection), so it gets a leading apostrophe.
const FORMULA_START = /^[=+\-@\t\r]/

const field = (value: string): string => (/[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value)

const text = (value: string): string => field(FORMULA_START.test(value) ? `'${value}` : value)

const dollars = (cents: number): string => `${Math.floor(cents / CENTS_PER_DOLLAR)}.${String(cents % CENTS_PER_DOLLAR).padStart(2, '0')}`

const row = (day: DayResult): string =>
  [day.date, text(day.clientId), text(day.plan), String(day.countedMinutes), String(day.overMinutes), dollars(day.overCents)].join(',')

export const daysCsv = (days: readonly DayResult[]): string => [HEADER.join(','), ...days.map(row)].map((line) => `${line}${LINE_END}`).join('')

export const daysCsvFileName = (days: readonly DayResult[]): string => {
  const dates = days.map((day) => day.date).toSorted()
  const first = dates.at(0)
  const last = dates.at(-1)
  const range = first === undefined || last === undefined ? '' : first === last ? `-${first}` : `-${first}-to-${last}`
  return `over-the-cap${range}.csv`
}
