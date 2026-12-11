import { parseCsv } from './csv'
import { SERVICES, type Session } from './types'

export type LeftOutRow = { row: number; reason: string }
export type ScheduleExport = { missingColumns: string[]; sessions: Session[]; leftOutRows: LeftOutRow[] }

const COLUMNS = ['session_id', 'date', 'client_id', 'plan', 'service', 'provider_id', 'provider_role', 'start_time', 'end_time', 'status']
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

export function readScheduleExport(text: string): ScheduleExport {
  const { header, rows } = parseCsv(text)
  const missingColumns = COLUMNS.filter((c) => !header.includes(c))
  if (missingColumns.length) return { missingColumns, sessions: [], leftOutRows: [] }

  const sessions: Session[] = []
  const leftOutRows: LeftOutRow[] = []
  const firstRowOf = new Map<string, number>()
  rows.forEach((fields, i) => {
    const row = i + 2
    const earlier = firstRowOf.get(fields.session_id)
    if (fields.session_id && earlier === undefined) firstRowOf.set(fields.session_id, row)
    const result = toSession(fields, earlier)
    if (typeof result === 'string') leftOutRows.push({ row, reason: result })
    else sessions.push(result)
  })
  return { missingColumns, sessions, leftOutRows }
}

function toSession(r: Record<string, string>, earlierRow: number | undefined): Session | string {
  if (!isDate(r.date)) return `Date "${r.date}" is not a date in the form YYYY-MM-DD.`
  const start = minuteOfDay(r.start_time)
  if (start === null) return `Start time "${r.start_time}" is not a 24-hour time such as 9:30 or 14:00.`
  const end = minuteOfDay(r.end_time)
  if (end === null) return `End time "${r.end_time}" is not a 24-hour time such as 9:30 or 14:00.`
  if (end <= start) return `End time ${r.end_time} is not later than start time ${r.start_time}.`
  const service = SERVICES.find((s) => s.toLowerCase() === r.service.toLowerCase())
  if (!service) return `Service "${r.service}" is not Direct therapy, Supervision, Group session or Parent training.`
  if (!r.client_id) return 'The client is empty.'
  if (!r.plan) return 'The plan is empty.'
  if (earlierRow !== undefined) return `Session ${r.session_id} repeats row ${earlierRow}.`
  return {
    sessionId: r.session_id,
    date: r.date,
    clientId: r.client_id,
    plan: r.plan,
    service,
    providerId: r.provider_id,
    providerRole: r.provider_role,
    start,
    end,
    status: r.status,
  }
}

function minuteOfDay(time: string): number | null {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time)
  return m ? Number(m[1]) * 60 + Number(m[2]) : null
}

function isDate(date: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!m) return false
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = (DAYS_IN_MONTH[month - 1] ?? 0) + (month === 2 && leap ? 1 : 0)
  return day >= 1 && day <= days
}
