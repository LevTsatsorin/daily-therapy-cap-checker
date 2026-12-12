import type { FC } from 'react'

import { FileNotice } from '@/report/components/FileNotice'
import { COLUMNS } from '@/sessions'

import { columnList, columns, fileChoice, input, label, stays } from '@/report/styles/FileChoice.css'

type FileChoiceProps = { error: string | null; onChoose: (file: File) => void }

export const FileChoice: FC<FileChoiceProps> = ({ error, onChoose }) => (
  <section className={fileChoice} aria-labelledby="file-heading">
    <h2 id="file-heading">Check an upcoming schedule</h2>
    <label htmlFor="schedule-export" className={label}>
      CSV export from the scheduling tool
    </label>
    <input
      id="schedule-export"
      className={input}
      type="file"
      accept=".csv,text/csv"
      aria-describedby="file-stays"
      onClick={(event) => {
        event.currentTarget.value = ''
      }}
      onChange={(event) => {
        const file = event.target.files?.[0]
        if (file) onChoose(file)
      }}
    />
    <p id="file-stays" className={stays}>
      The file stays on this computer.
    </p>
    {error && <FileNotice kind="error" message={error} />}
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
