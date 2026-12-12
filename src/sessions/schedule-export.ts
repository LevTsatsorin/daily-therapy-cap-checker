import { parseCsv } from '@/sessions/csv'
import { SERVICES, type Session } from '@/sessions/types'

export type LeftOutRow = { row: number; reason: string }
export type ScheduleExport = { missingColumns: string[]; sessions: Session[]; leftOutRows: LeftOutRow[] }

export const COLUMNS = ['session_id', 'date', 'client_id', 'plan', 'service', 'provider_id', 'provider_role', 'start_time', 'end_time', 'status']
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

const minuteOfDay = (time: string): number | null => {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

const isDate = (date: string): boolean => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return false
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = (DAYS_IN_MONTH[month - 1] ?? 0) + (month === 2 && leap ? 1 : 0)
  return day >= 1 && day <= days
}

const toSession = (fields: Record<string, string>, earlierRow: number | undefined): Session | string => {
  if (!isDate(fields.date)) return `Date "${fields.date}" is not a date in the form YYYY-MM-DD.`
  const start = minuteOfDay(fields.start_time)
  if (start === null) return `Start time "${fields.start_time}" is not a 24-hour time such as 9:30 or 14:00.`
  const end = minuteOfDay(fields.end_time)
  if (end === null) return `End time "${fields.end_time}" is not a 24-hour time such as 9:30 or 14:00.`
  if (end <= start) return `End time ${fields.end_time} is not later than start time ${fields.start_time}.`
  const service = SERVICES.find((knownService) => knownService.toLowerCase() === fields.service.toLowerCase())
  if (!service) return `Service "${fields.service}" is not Direct therapy, Supervision, Group session or Parent training.`
  if (!fields.client_id) return 'The client is empty.'
  if (!fields.plan) return 'The plan is empty.'
  if (earlierRow !== undefined) return `Session ${fields.session_id} repeats row ${earlierRow}.`
  return {
    sessionId: fields.session_id,
    date: fields.date,
    clientId: fields.client_id,
    plan: fields.plan,
    service,
    providerId: fields.provider_id,
    providerRole: fields.provider_role,
    start,
    end,
    status: fields.status,
  }
}

export const readScheduleExport = (text: string): ScheduleExport => {
  const { header, rows } = parseCsv(text)
  const missingColumns = COLUMNS.filter((column) => !header.includes(column))
  if (missingColumns.length) return { missingColumns, sessions: [], leftOutRows: [] }

  const sessions: Session[] = []
  const leftOutRows: LeftOutRow[] = []
  const firstRowOf = new Map<string, number>()
  rows.forEach((fields, index) => {
    const row = index + 2
    const earlier = firstRowOf.get(fields.session_id)
    if (fields.session_id && earlier === undefined) firstRowOf.set(fields.session_id, row)
    const result = toSession(fields, earlier)
    if (typeof result === 'string') leftOutRows.push({ row, reason: result })
    else sessions.push(result)
  })
  return { missingColumns, sessions, leftOutRows }
}
