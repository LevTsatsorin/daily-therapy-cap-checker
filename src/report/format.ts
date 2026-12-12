import { type CapRule, type DayResult, NOT_COUNTED, type NotCounted } from '@/daily-cap'
import { MINUTES_PER_HOUR, SERVICE, type Service } from '@/sessions'

export const LABEL = {
  plan: 'Plan',
  countedTime: 'Counted time',
  dailyCap: 'Daily cap',
  clientDaysOverTheCap: 'Client-days over the cap',
  timeOverTheCap: 'Time over the cap',
  amountOverTheCap: 'Amount over the cap',
} as const

export const CENTS_PER_DOLLAR = 100

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const dayMonthFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const dayMonthYearFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const dollarsNoZeroCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger' })
const list = new Intl.ListFormat('en', { type: 'conjunction' })
const either = new Intl.ListFormat('en', { type: 'disjunction' })

export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR)
  const min = minutes % MINUTES_PER_HOUR
  if (hours === 0) return `${min} min`
  return min === 0 ? `${hours} h` : `${hours} h ${min} min`
}

const twoDigits = (value: number): string => String(value).padStart(2, '0')

export const formatTime = (minuteOfDay: number): string => `${twoDigits(Math.floor(minuteOfDay / MINUTES_PER_HOUR))}:${twoDigits(minuteOfDay % MINUTES_PER_HOUR)}`

export const formatAmount = (cents: number): string => dollars.format(cents / CENTS_PER_DOLLAR)

const utcDate = (isoDate: string): Date => new Date(`${isoDate}T00:00:00Z`)

export const formatDate = (isoDate: string): string => dateFormat.format(utcDate(isoDate)).replace(',', '')

export const formatDateRange = (isoDates: readonly string[]): string => {
  const sorted = isoDates.toSorted()
  const first = sorted.at(0)
  const last = sorted.at(-1)
  if (first === undefined || last === undefined) return ''
  const lastText = dayMonthYearFormat.format(utcDate(last))
  if (first === last) return lastText
  if (first.slice(0, 7) === last.slice(0, 7)) return `${Number(first.slice(8))}–${lastText}`
  if (first.slice(0, 4) === last.slice(0, 4)) return `${dayMonthFormat.format(utcDate(first))} – ${lastText}`
  return `${dayMonthYearFormat.format(utcDate(first))} – ${lastText}`
}

const onlyServicesCount = (services: readonly Service[]): string => `only ${list.format(services)} ${services.length === 1 ? 'counts' : 'count'}`

const hourlyRate = (rateCentsPerHour: number): string => `${dollarsNoZeroCents.format(rateCentsPerHour / CENTS_PER_DOLLAR)} an hour`

export const ruleStatement = (rules: Readonly<Record<string, CapRule>>, rateCentsPerHour: number): string[] => {
  const groups = new Map<string, { plans: string[]; rule: CapRule }>()
  for (const [plan, rule] of Object.entries(rules)) {
    const key = `${rule.capMinutes} ${rule.countedServices.join('|')}`
    const group = groups.get(key) ?? { plans: [], rule }
    group.plans.push(plan)
    groups.set(key, group)
  }
  const capped = [...groups.values()].filter((group) => group.rule.capMinutes !== null)
  const uncapped = [...groups.values()].filter((group) => group.rule.capMinutes === null).flatMap((group) => group.plans)
  const sentences: string[] = []
  for (const { plans, rule } of capped) {
    const one = plans.length === 1
    sentences.push(
      `${list.format(plans)} ${one ? 'has' : 'have'} a daily cap of ${formatDuration(rule.capMinutes ?? 0)}: the most therapy time the plan pays for one client on one date.`,
      `On ${one ? 'this plan' : 'these plans'} ${onlyServicesCount(rule.countedServices)} toward the daily cap.`,
    )
  }
  if (capped.some((group) => group.rule.countedServices.includes(SERVICE.supervision))) {
    sentences.push('Each session counts in full, so a supervisor’s time inside a therapist’s session counts as well.')
  }
  sentences.push('Cancelled sessions do not count.')
  if (uncapped.length > 0) {
    sentences.push(
      `${list.format(uncapped)} ${uncapped.length === 1 ? 'has' : 'have'} no daily cap, so client-days on ${uncapped.length === 1 ? 'it' : 'them'} are never listed, however long.`,
    )
  }
  sentences.push(`Time over the cap is valued at the hourly rate, ${hourlyRate(rateCentsPerHour)}.`)
  return sentences
}

export const supervisionNote = (rules: Readonly<Record<string, CapRule>>): string | null => {
  const capped = Object.entries(rules).filter(([, rule]) => rule.capMinutes !== null)
  const plans = capped.filter(([, rule]) => rule.countedServices.includes(SERVICE.supervision)).map(([plan]) => plan)
  if (plans.length === 0) return null
  const where = plans.length === capped.length ? 'On plans with a daily cap' : `On ${list.format(plans)}`
  return `${where}, a supervisor’s time inside a therapist’s session counts on top of the therapist’s time, so a client-day can count more hours than passed on the clock.`
}

export const dailyCapDefinition = (rules: Readonly<Record<string, CapRule>>): string => {
  const caps = new Set(Object.values(rules).flatMap((rule) => (rule.capMinutes === null ? [] : [rule.capMinutes])))
  const [cap] = caps
  const sameCap = caps.size === 1 && cap !== undefined ? ` (${formatDuration(cap)})` : ''
  return `${LABEL.dailyCap}: the most therapy time a plan pays for one client on one date${sameCap}.`
}

export const amountNote = (rateCentsPerHour: number): string => `what the plans will refuse, at ${hourlyRate(rateCentsPerHour)}`

export type DaySession = DayResult['sessions'][number]

export const sessionsFor = (day: DayResult): string => `Sessions for ${day.clientId} on ${formatDate(day.date)}`

export const sessionsInTimeOrder = (day: DayResult): DaySession[] =>
  day.sessions.toSorted((left, right) => left.session.start - right.session.start || left.session.end - right.session.end)

export const timeToComeOff = (day: DayResult): [time: string, rest: string] => {
  const services = [...new Set(day.sessions.filter(({ notCounted }) => notCounted === null).map(({ session }) => session.service))].sort()
  return [formatDuration(day.overMinutes), ` must come off this day: shorten or move ${either.format(services)}.`]
}

const NOT_COUNTED_LABEL: Record<NotCounted, (countedServices: readonly Service[]) => string> = {
  [NOT_COUNTED.cancelled]: () => 'cancelled',
  [NOT_COUNTED.service]: onlyServicesCount,
}

const NOT_COUNTED_TEXT = 'not counted'

// A session that does not count: the short mark, the reason, and the mark with its reason.
export const sessionCountedTime = (
  { session, notCounted }: DaySession,
  countedServices: readonly Service[],
): [text: string, reason: string | null, withReason: string | null] => {
  if (notCounted === null) return [formatDuration(session.end - session.start), null, null]
  const reason = NOT_COUNTED_LABEL[notCounted](countedServices)
  return [NOT_COUNTED_TEXT, reason, `${NOT_COUNTED_TEXT}: ${reason}`]
}

export const dayTotals = (day: DayResult): [label: string, value: string][] => [
  [LABEL.countedTime, formatDuration(day.countedMinutes)],
  [LABEL.dailyCap, `\u2212 ${formatDuration(day.capMinutes)}`],
  ['Over the cap', formatDuration(day.overMinutes)],
]

const counted = (amount: number, one: string, many: string): string => `${amount} ${amount === 1 ? one : many}`

// Text with the parts a notice emphasises: plan names in bold, file and column names as code.
export type PhrasePart = string | { strong: string } | { code: string }
export type Phrase = readonly PhrasePart[]

export const NOTICE_HEADING = { fileNotRead: 'File not read', notChecked: 'Not checked' } as const

const RESULTS_UNCHANGED = 'The results shown have not changed.'

const listOf = (items: readonly string[], part: (item: string) => PhrasePart): PhrasePart[] =>
  list.formatToParts(items).map((listPart) => (listPart.type === 'element' ? part(listPart.value) : listPart.value))

export const rowsLeftOut = (rows: number): string => `${counted(rows, 'row was', 'rows were')} left out`

export const leftOutWarning = (rows: number): string => `${rowsLeftOut(rows)} of the check, so client-days over the cap may be missing.`

export const noSessionsRead = (fileName: string, rows: number): Phrase => [
  'No sessions could be read from ',
  { code: fileName },
  `, so nothing was checked: ${rowsLeftOut(rows)}.`,
]

export const fileNotRead = (fileName: string): Phrase => [{ code: fileName }, ` could not be read. ${RESULTS_UNCHANGED}`]

export const noSessionsInFile = (fileName: string): Phrase => [{ code: fileName }, ' has no sessions: it holds the column names and no rows, so nothing was checked.']

export const missingColumnsMessage = (fileName: string, columns: readonly string[]): Phrase => [
  { code: fileName },
  ' has no ',
  ...listOf(columns, (column) => ({ code: column })),
  ` ${columns.length === 1 ? 'column' : 'columns'}. ${RESULTS_UNCHANGED}`,
]

export const plansNotCheckedNotice = (plans: readonly string[], sessions: number): Phrase => [
  `${counted(sessions, 'session', 'sessions')} on `,
  ...listOf(plans, (plan) => ({ strong: plan })),
  `: ${plans.length === 1 ? 'it has' : 'they have'} no cap rule.`,
]

export const nothingOverTheCap = (checked: number): string =>
  checked === 0
    ? 'No client-day on a plan with a daily cap was in the file, so nothing was checked against a daily cap.'
    : `No client-day is over the cap. ${counted(checked, 'client-day on a plan with a daily cap was', 'client-days on plans with a daily cap were')} checked.`

export const moreLeftOutRows = (rows: number): string => counted(rows, 'more left-out row', 'more left-out rows')
