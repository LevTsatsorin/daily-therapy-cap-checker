import styles from '../styles/RuleStatement.module.css'

export const RuleStatement = ({ note, sentences }: { note: string | null; sentences: readonly string[] }) => (
  <section className={styles.rules} aria-labelledby="rules-heading">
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
