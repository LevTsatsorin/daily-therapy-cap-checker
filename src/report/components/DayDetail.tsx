import type { FC, MouseEvent, ReactNode } from 'react'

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

import { action, countedTime, DISMISSED, notCounted, notCountedFull, notCountedMark, notCountedShort, notCountedTip, sessions } from '@/report/styles/DayDetail.css'
import { visuallyHidden } from '@/report/styles/theme.css'

// Escape hides the reason until the pointer or focus leaves the mark.
const dismissWhileHovered = ({ currentTarget: mark }: MouseEvent<HTMLElement>) => {
  const onEscape = (event: KeyboardEvent) => {
    // The day closed under the pointer, so mouseleave never came.
    if (!mark.isConnected) document.removeEventListener('keydown', onEscape)
    else if (event.key === 'Escape') mark.setAttribute(DISMISSED, '')
  }
  document.addEventListener('keydown', onEscape)
  mark.addEventListener(
    'mouseleave',
    () => {
      document.removeEventListener('keydown', onEscape)
      mark.removeAttribute(DISMISSED)
    },
    { once: true },
  )
}

// Screen readers get the full text once. On a wide screen the short mark shows the reason at once on hover or focus; the cards show the full text.
const countedTimeCell = (daySession: DaySession, countedServices: readonly Service[], wide: boolean): ReactNode => {
  const [text, reason, withReason] = sessionCountedTime(daySession, countedServices)
  if (withReason === null) return text
  return (
    <span
      className={notCountedMark}
      tabIndex={wide ? 0 : undefined}
      onMouseEnter={dismissWhileHovered}
      onKeyDown={(event) => event.key === 'Escape' && event.currentTarget.setAttribute(DISMISSED, '')}
      onBlur={(event) => event.currentTarget.removeAttribute(DISMISSED)}
    >
      <span className={notCountedShort} aria-hidden="true">
        {text}
      </span>
      <span className={notCountedFull}>{withReason}</span>
      <span className={notCountedTip} aria-hidden="true">
        {reason}
      </span>
    </span>
  )
}

type SessionColumn = { label: string; numeric?: true; cell: (daySession: DaySession, countedServices: readonly Service[], wide: boolean) => ReactNode }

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

type DayDetailProps = { day: DayResult; wide: boolean }

export const DayDetail: FC<DayDetailProps> = ({ day, wide }) => {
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
                  {cell(daySession, countedServices, wide)}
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
