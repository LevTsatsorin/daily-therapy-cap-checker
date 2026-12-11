import type { FC } from 'react'

import type { DayResult } from '@/daily-cap'
import { formatDate, formatDuration, formatTime, notCountedNote, sessionsInTimeOrder, timeToComeOff } from '@/report/format'

import { detail, notCounted, sessions } from '@/report/styles/DayDetail.css'

type DayDetailProps = { day: DayResult }

export const DayDetail: FC<DayDetailProps> = ({ day }) => (
  <div className={detail}>
    <p>{timeToComeOff(day)}</p>
    <table className={sessions}>
      <caption>
        Sessions for {day.clientId} on {formatDate(day.date)}, in time order
      </caption>
      <thead>
        <tr>
          <th scope="col">Service</th>
          <th scope="col">Provider</th>
          <th scope="col">Start</th>
          <th scope="col">End</th>
          <th scope="col">Length</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {sessionsInTimeOrder(day).map(({ session, notCounted: reason }, index) => (
          <tr key={`${index} ${session.sessionId}`}>
            <td>{session.service}</td>
            <td data-label="Provider">
              {session.providerId}, {session.providerRole}
            </td>
            <td data-label="Start">{formatTime(session.start)}</td>
            <td data-label="End">{formatTime(session.end)}</td>
            <td data-label="Length">{formatDuration(session.end - session.start)}</td>
            <td data-label="Status">
              {session.status}
              {reason && <span className={notCounted}>{notCountedNote(reason)}</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
