import type { FC } from 'react'

import { COLUMNS } from '@/sessions'

import { fileChoice, help, input, shown } from '@/report/styles/FileChoice.css'

type FileChoiceProps = { fileName: string | null; onChoose: (file: File) => void }

export const FileChoice: FC<FileChoiceProps> = ({ fileName, onChoose }) => (
  <section className={fileChoice} aria-labelledby="file-heading">
    <h2 id="file-heading">Check an upcoming schedule</h2>
    <p id="file-help" className={help}>
      Choose a CSV export of sessions from the scheduling tool. It needs these columns, in any order:{' '}
      {COLUMNS.map((column, index) => (
        <span key={column}>
          {index > 0 && ', '}
          <code>{column}</code>
        </span>
      ))}
      . The file stays on this computer: it is read in this browser and sent nowhere.
    </p>
    <label htmlFor="schedule-export">Schedule export (CSV)</label>
    <input
      id="schedule-export"
      className={input}
      type="file"
      accept=".csv,text/csv"
      aria-describedby="file-help"
      onClick={(event) => {
        event.currentTarget.value = ''
      }}
      onChange={(event) => {
        const file = event.target.files?.[0]
        if (file) onChoose(file)
      }}
    />
    <p className={shown} role="status">
      {fileName === null ? (
        <>
          <strong>Sample data.</strong> Four weeks of past sessions, showing what the check would have caught.
        </>
      ) : (
        <>
          Showing the schedule export <strong>{fileName}</strong>.
        </>
      )}
    </p>
  </section>
)
