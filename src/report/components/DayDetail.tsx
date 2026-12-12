import type { FC, ReactNode } from 'react'

import { type DayResult, ruleFor } from '@/daily-cap'
import {
  type DaySession,
  dayTotals,
  formatTime,
  LABEL,
  sessionCountedTime,
  sessionsFor,
  sessionsInTimeOrder,
  timeToComeOff,
} from '@/report/format'
import type { Service } from '@/sessions'

import { action, countedTime, notCounted, notCountedFull, notCountedShort, sessions } from '@/report/styles/DayDetail.css'
import { visuallyHidden } from '@/report/styles/theme.css'

// Screen readers get the full text once; the short text shows the reason on hover; a narrow screen shows the full text.
const countedTimeCell = (daySession: DaySession, countedServices: readonly Service[]): ReactNode => {
  const [text, reason] = sessionCountedTime(daySession, countedServices)
  if (reason === null) return text
  const full = `${text}: ${reason}`
  return (
    <>
      <span className={notCountedShort} title={full} aria-hidden="true">
        {text}
      </span>
      <span className={notCountedFull}>{full}</span>
    </>
  )
}

type SessionColumn = { label: string; numeric?: true; cell: (daySession: DaySession, countedServices: readonly Service[]) => ReactNode }

// The first cell is the session card's title on a narrow screen, so it carries no data-label.
const SESSION_COLUMNS: readonly SessionColumn[] = [
  { label: 'Service', cell: ({ session }) => session.service },
  {
    label: 'Provider',
    cell: ({ session }) => (
      <>
        {session.providerId}, {session.providerRole}
      </>
    ),
  },
  { label: 'Start', cell: ({ session }) => formatTime(session.start) },
  { label: 'End', cell: ({ session }) => formatTime(session.end) },
  { label: 'Status', cell: ({ session }) => session.status },
  { label: LABEL.countedTime, numeric: true, cell: countedTimeCell },
]

const numericClass = (daySession: DaySession): string => (daySession.notCounted === null ? countedTime : `${countedTime} ${notCounted}`)

type DayDetailProps = { day: DayResult }

export const DayDetail: FC<DayDetailProps> = ({ day }) => {
  const [time, rest] = timeToComeOff(day)
  const countedServices = ruleFor(day.plan)?.countedServices ?? []
  return (
    <div>
      <p className={action}>
        <strong>{time}</strong>
        {rest}
      </p>
      <table className={sessions}>
        <caption>
          <span aria-hidden="true">Sessions</span>
          <span className={visuallyHidden}>{sessionsFor(day)}, in time order</span>
        </caption>
        <thead>
          <tr>
            {SESSION_COLUMNS.map(({ label, numeric }) => (
              <th key={label} scope="col" className={numeric ? countedTime : undefined}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sessionsInTimeOrder(day).map((daySession, index) => (
            <tr key={`${index} ${daySession.session.sessionId}`}>
              {SESSION_COLUMNS.map(({ label, numeric, cell }, column) => (
                <td key={label} data-label={column === 0 ? undefined : label} className={numeric ? numericClass(daySession) : undefined}>
                  {cell(daySession, countedServices)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          {dayTotals(day).map(([label, value]) => (
            <tr key={label}>
              <th scope="row" colSpan={SESSION_COLUMNS.length - 1}>
                {label}
              </th>
              <td className={countedTime}>{value}</td>
            </tr>
          ))}
        </tfoot>
      </table>
    </div>
  )
}
