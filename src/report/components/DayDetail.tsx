import type { FC } from 'react'

import type { DayResult } from '@/daily-cap'
import { countedTimeAndCap, countsTowardCap, formatDate, formatDuration, formatTime, overTheCap, sessionsInTimeOrder, timeToComeOff } from '@/report/format'

import { action, detail, figures, notCounted, over, result, sessions } from '@/report/styles/DayDetail.css'

type DayDetailProps = { day: DayResult }

export const DayDetail: FC<DayDetailProps> = ({ day }) => (
  <div className={detail}>
    <p className={result}>
      <strong className={over}>{overTheCap(day)}</strong> <span className={figures}>{countedTimeAndCap(day)}</span>
    </p>
    <p className={action}>{timeToComeOff(day)}</p>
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
          <th scope="col">Counts toward the cap</th>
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
            <td data-label="Status">{session.status}</td>
            <td data-label="Counts toward the cap" className={reason === null ? undefined : notCounted}>
              {countsTowardCap(reason)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
