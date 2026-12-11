import type { FC } from 'react'

import { FileNotice } from '@/report/components/FileNotice'
import { COLUMNS } from '@/sessions'

import { columnList, columns, fileChoice, help, input, stays } from '@/report/styles/FileChoice.css'

type FileChoiceProps = { error: string | null; onChoose: (file: File) => void }

export const FileChoice: FC<FileChoiceProps> = ({ error, onChoose }) => (
  <section className={fileChoice} aria-labelledby="file-heading">
    <h2 id="file-heading">Check an upcoming schedule</h2>
    <p id="file-help" className={help}>
      Choose a CSV export of sessions from the scheduling tool.
    </p>
    <label htmlFor="schedule-export">Schedule export (CSV)</label>
    <input
      id="schedule-export"
      className={input}
      type="file"
      accept=".csv,text/csv"
      aria-describedby="file-help file-stays"
      onClick={(event) => {
        event.currentTarget.value = ''
      }}
      onChange={(event) => {
        const file = event.target.files?.[0]
        if (file) onChoose(file)
      }}
    />
    <p id="file-stays" className={stays}>
      The file stays on this computer: it is read in this browser and sent nowhere.
    </p>
    {error && <FileNotice kind="error" message={error} />}
    <details className={columns}>
      <summary>Which columns the file needs</summary>
      <p>All ten, in any order:</p>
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
