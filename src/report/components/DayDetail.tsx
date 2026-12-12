import type { FC } from 'react'

import type { DayResult } from '@/daily-cap'
import { dayTotals, formatDate, formatTime, sessionCountedTime, sessionsInTimeOrder, timeToComeOff } from '@/report/format'

import { action, countedTime, notCounted, sessions } from '@/report/styles/DayDetail.css'
import { visuallyHidden } from '@/report/styles/theme.css'

type DayDetailProps = { day: DayResult }

export const DayDetail: FC<DayDetailProps> = ({ day }) => {
  const [lead, time, rest] = timeToComeOff(day)
  return (
    <div>
      <p className={action}>
        {lead}
        <strong>{time}</strong>
        {rest}
      </p>
      <table className={sessions}>
        <caption>
          <span aria-hidden="true">Sessions</span>
          <span className={visuallyHidden}>
            Sessions for {day.clientId} on {formatDate(day.date)}, in time order
          </span>
        </caption>
        <thead>
          <tr>
            <th scope="col">Service</th>
            <th scope="col">Provider</th>
            <th scope="col">Start</th>
            <th scope="col">End</th>
            <th scope="col">Status</th>
            <th scope="col" className={countedTime}>
              Counted time
            </th>
          </tr>
        </thead>
        <tbody>
          {sessionsInTimeOrder(day).map((daySession, index) => (
            <tr key={`${index} ${daySession.session.sessionId}`}>
              <td>{daySession.session.service}</td>
              <td data-label="Provider">
                {daySession.session.providerId}, {daySession.session.providerRole}
              </td>
              <td data-label="Start">{formatTime(daySession.session.start)}</td>
              <td data-label="End">{formatTime(daySession.session.end)}</td>
              <td data-label="Status">{daySession.session.status}</td>
              <td data-label="Counted time" className={daySession.notCounted === null ? countedTime : `${countedTime} ${notCounted}`}>
                {sessionCountedTime(daySession)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          {dayTotals(day).map(([label, value]) => (
            <tr key={label}>
              <th scope="row" colSpan={5}>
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
