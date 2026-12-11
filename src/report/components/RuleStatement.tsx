import type { FC } from 'react'

import { rules } from '@/report/styles/RuleStatement.css'

type RuleStatementProps = { note: string | null; sentences: readonly string[] }

export const RuleStatement: FC<RuleStatementProps> = ({ note, sentences }) => (
  <section className={rules} aria-labelledby="rules-heading">
    <h2 id="rules-heading">How the check counts</h2>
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
