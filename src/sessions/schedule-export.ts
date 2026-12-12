import { parseCsv } from '@/sessions/csv'
import { MINUTES_PER_HOUR, SERVICES, type Session } from '@/sessions/types'

export type LeftOutRow = { row: number; reason: string }
export type ScheduleExport = { missingColumns: string[]; sessions: Session[]; leftOutRows: LeftOutRow[] }

export const COLUMN = {
  sessionId: 'session_id',
  date: 'date',
  clientId: 'client_id',
  plan: 'plan',
  service: 'service',
  providerId: 'provider_id',
  providerRole: 'provider_role',
  start: 'start_time',
  end: 'end_time',
  status: 'status',
} as const satisfies Record<keyof Session, string>

export const COLUMNS: readonly string[] = Object.values(COLUMN)
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const TIME_LABEL = { start: 'Start time', end: 'End time' } as const
const SERVICE_LIST = `${SERVICES.slice(0, -1).join(', ')} or ${SERVICES.at(-1)}`

const minuteOfDay = (time: string): number | null => {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time)
  return match ? Number(match[1]) * MINUTES_PER_HOUR + Number(match[2]) : null
}

const isDate = (date: string): boolean => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return false
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = (DAYS_IN_MONTH[month - 1] ?? 0) + (month === 2 && leap ? 1 : 0)
  return day >= 1 && day <= days
}

const notATime = (label: string, time: string): string => `${label} "${time}" is not a 24-hour time such as 9:30 or 14:00.`

const toSession = (fields: Record<string, string>, earlierRow: number | undefined): Session | string => {
  if (!isDate(fields[COLUMN.date])) return `Date "${fields[COLUMN.date]}" is not a date in the form YYYY-MM-DD.`
  const start = minuteOfDay(fields[COLUMN.start])
  if (start === null) return notATime(TIME_LABEL.start, fields[COLUMN.start])
  const end = minuteOfDay(fields[COLUMN.end])
  if (end === null) return notATime(TIME_LABEL.end, fields[COLUMN.end])
  if (end <= start) return `${TIME_LABEL.end} ${fields[COLUMN.end]} is not later than ${TIME_LABEL.start.toLowerCase()} ${fields[COLUMN.start]}.`
  const service = SERVICES.find((knownService) => knownService.toLowerCase() === fields[COLUMN.service].toLowerCase())
  if (!service) return `Service "${fields[COLUMN.service]}" is not ${SERVICE_LIST}.`
  if (!fields[COLUMN.clientId]) return 'The client is empty.'
  if (!fields[COLUMN.plan]) return 'The plan is empty.'
  if (earlierRow !== undefined) return `Session ${fields[COLUMN.sessionId]} repeats row ${earlierRow}.`
  return {
    sessionId: fields[COLUMN.sessionId],
    date: fields[COLUMN.date],
    clientId: fields[COLUMN.clientId],
    plan: fields[COLUMN.plan],
    service,
    providerId: fields[COLUMN.providerId],
    providerRole: fields[COLUMN.providerRole],
    start,
    end,
    status: fields[COLUMN.status],
  }
}

export const readScheduleExport = (text: string): ScheduleExport => {
  const { header, rows } = parseCsv(text)
  const missingColumns = COLUMNS.filter((column) => !header.includes(column))
  if (missingColumns.length) return { missingColumns, sessions: [], leftOutRows: [] }

  const sessions: Session[] = []
  const leftOutRows: LeftOutRow[] = []
  const firstRowOf = new Map<string, number>()
  // One record per line, so a row's number is its line in the file; a line with no values is not a row.
  rows.forEach((fields, index) => {
    if (Object.values(fields).every((value) => value === '')) return
    const row = index + 2
    const sessionId = fields[COLUMN.sessionId]
    const earlier = firstRowOf.get(sessionId)
    if (sessionId && earlier === undefined) firstRowOf.set(sessionId, row)
    const result = toSession(fields, earlier)
    if (typeof result === 'string') leftOutRows.push({ row, reason: result })
    else sessions.push(result)
  })
  return { missingColumns, sessions, leftOutRows }
}
