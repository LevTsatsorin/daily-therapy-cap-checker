import type { FC } from 'react'

import { moreLeftOutRows } from '@/report/format'
import type { LeftOutRow } from '@/sessions'

import { kinds, notice } from '@/report/styles/FileNotice.css'

const ROWS_IN_VIEW = 5

const items = (rows: readonly LeftOutRow[]) =>
  rows.map(({ row, reason }) => (
    <li key={row}>
      Row {row}: {reason}
    </li>
  ))

type FileNoticeProps = { kind: keyof typeof kinds; message: string; leftOutRows?: readonly LeftOutRow[] }

export const FileNotice: FC<FileNoticeProps> = ({ kind, message, leftOutRows = [] }) => (
  <div className={`${notice} ${kinds[kind]}`} role={kind === 'error' ? 'alert' : 'status'}>
    <p>{message}</p>
    {leftOutRows.length > 0 && <ul>{items(leftOutRows.slice(0, ROWS_IN_VIEW))}</ul>}
    {leftOutRows.length > ROWS_IN_VIEW && (
      <details>
        <summary>{moreLeftOutRows(leftOutRows.length - ROWS_IN_VIEW)}</summary>
        <ul>{items(leftOutRows.slice(ROWS_IN_VIEW))}</ul>
      </details>
    )}
  </div>
)
