import type { FC } from 'react'

import { moreLeftOutRows, type Phrase, type PhrasePart } from '@/report/format'
import type { LeftOutRow } from '@/sessions'

import { kinds, notice } from '@/report/styles/FileNotice.css'

const ROWS_IN_VIEW = 5

const items = (rows: readonly LeftOutRow[]) =>
  rows.map(({ row, reason }) => (
    <li key={row}>
      Row {row}: {reason}
    </li>
  ))

const phrasePart = (part: PhrasePart, index: number) =>
  typeof part === 'string' ? part : 'strong' in part ? <strong key={index}>{part.strong}</strong> : <code key={index}>{part.code}</code>

// Level 2 where the notice stands alone on the page, level 3 inside a section.
type FileNoticeProps = { kind: keyof typeof kinds; heading: string; level?: 2 | 3; body?: Phrase; leftOutRows?: readonly LeftOutRow[] }

export const FileNotice: FC<FileNoticeProps> = ({ kind, heading, level = 3, body, leftOutRows = [] }) => (
  <div className={`${notice} ${kinds[kind]}`} role={kind === 'error' ? 'alert' : 'status'}>
    {level === 2 ? <h2>{heading}</h2> : <h3>{heading}</h3>}
    {body && <p>{body.map(phrasePart)}</p>}
    {leftOutRows.length > 0 && <ul>{items(leftOutRows.slice(0, ROWS_IN_VIEW))}</ul>}
    {leftOutRows.length > ROWS_IN_VIEW && (
      <details>
        <summary>{moreLeftOutRows(leftOutRows.length - ROWS_IN_VIEW)}</summary>
        <ul>{items(leftOutRows.slice(ROWS_IN_VIEW))}</ul>
      </details>
    )}
  </div>
)
