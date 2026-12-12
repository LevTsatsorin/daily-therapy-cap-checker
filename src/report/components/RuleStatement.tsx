import type { FC } from 'react'

import { rules } from '@/report/styles/RuleStatement.css'

const HEADING_ID = 'rules-heading'

type RuleStatementProps = { note: string | null; sentences: readonly string[] }

export const RuleStatement: FC<RuleStatementProps> = ({ note, sentences }) => (
  <section className={rules} aria-labelledby={HEADING_ID}>
    <h2 id={HEADING_ID}>How the check counts</h2>
    {note && <p>{note}</p>}
    <details>
      <summary>All rules the check uses</summary>
      <ul>
        {sentences.map((sentence) => (
          <li key={sentence}>{sentence}</li>
        ))}
      </ul>
    </details>
  </section>
)
