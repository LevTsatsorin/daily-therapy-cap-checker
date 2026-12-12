import type { FC } from 'react'

import { FileNotice } from '@/report/components/FileNotice'
import { NOTICE_HEADING, type Phrase } from '@/report/format'
import { COLUMNS } from '@/sessions'

import { columnList, columns, fileChoice, input, label, stays } from '@/report/styles/FileChoice.css'

const HEADING_ID = 'file-heading'
const INPUT_ID = 'schedule-export'
const STAYS_ID = 'file-stays'

type FileChoiceProps = { error: Phrase | null; onChoose: (file: File) => void }

export const FileChoice: FC<FileChoiceProps> = ({ error, onChoose }) => (
  <section className={fileChoice} aria-labelledby={HEADING_ID}>
    <h2 id={HEADING_ID}>Check an upcoming schedule</h2>
    <label htmlFor={INPUT_ID} className={label}>
      CSV export from the scheduling tool
    </label>
    <input
      id={INPUT_ID}
      className={input}
      type="file"
      accept=".csv,text/csv"
      aria-describedby={STAYS_ID}
      onClick={(event) => {
        event.currentTarget.value = ''
      }}
      onChange={(event) => {
        const file = event.target.files?.[0]
        if (file) onChoose(file)
      }}
    />
    <p id={STAYS_ID} className={stays}>
      The file stays on this computer.
    </p>
    {error && <FileNotice kind="error" heading={NOTICE_HEADING.fileNotRead} body={error} />}
    <details className={columns}>
      <summary>Which columns the file needs</summary>
      <p>In any order:</p>
      <ul className={columnList}>
        {COLUMNS.map((column) => (
          <li key={column}>
            <code>{column}</code>
          </li>
        ))}
      </ul>
    </details>
  </section>
)
