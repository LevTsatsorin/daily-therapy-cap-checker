import { useMemo, useState } from 'react'
import { checkDailyCap, PLAN_RULES, RATE_CENTS_PER_HOUR, totalsOverCap } from '../daily-cap'
import { readScheduleExport } from '../sessions'
import { formatAmount, formatDate, formatDuration, ruleStatement, supervisionNote } from './format'
import './report.css'

const ALL_PLANS = ''
const rules = ruleStatement(PLAN_RULES, RATE_CENTS_PER_HOUR)
const note = supervisionNote(PLAN_RULES)

export function Report({ sampleData }: { sampleData: string }) {
  const daysOver = useMemo(
    () => checkDailyCap(readScheduleExport(sampleData).sessions).days.filter((d) => d.overMinutes > 0),
    [sampleData],
  )
  const plans = useMemo(() => [...new Set(daysOver.map((d) => d.plan))].sort(), [daysOver])
  const [plan, setPlan] = useState(ALL_PLANS)
  const shown = useMemo(() => (plan === ALL_PLANS ? daysOver : daysOver.filter((d) => d.plan === plan)), [daysOver, plan])
  const totals = useMemo(() => totalsOverCap(shown), [shown])

  return (
    <main>
      <header className="masthead">
        <h1>Daily cap checker</h1>
        <p>Every client-day over its plan’s daily cap, with the time and amount the plan will refuse.</p>
      </header>

      <p className="sample-note">
        <strong>Sample data.</strong> Four weeks of past sessions, showing what the check would have caught.
      </p>

      <section className="rules" aria-labelledby="rules-heading">
        <h2 id="rules-heading">How the check counts</h2>
        {note && <p>{note}</p>}
        <details>
          <summary>All rules the check uses</summary>
          <ul>
            {rules.map((sentence) => (
              <li key={sentence}>{sentence}</li>
            ))}
          </ul>
        </details>
      </section>

      <section className="results" aria-labelledby="results-heading">
        <div className="results-head">
          <h2 id="results-heading">Over the cap</h2>
          <div className="plan-filter">
            <label htmlFor="plan">Plan</label>
            <select id="plan" value={plan} onChange={(e) => setPlan(e.target.value)}>
              <option value={ALL_PLANS}>All plans</option>
              {plans.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <dl className="summary" aria-live="polite">
          <div>
            <dt>Client-days over the cap</dt>
            <dd>{totals.daysOver}</dd>
          </div>
          <div>
            <dt>Time over the cap</dt>
            <dd>{formatDuration(totals.overMinutes)}</dd>
          </div>
          <div>
            <dt>Amount over the cap</dt>
            <dd>{formatAmount(totals.overCents)}</dd>
          </div>
        </dl>

        <div className="table-scroll" role="region" aria-labelledby="days-caption" tabIndex={0}>
          <table>
            <caption id="days-caption">
              {plan === ALL_PLANS ? 'Client-days over the cap' : `${plan} client-days over the cap`}, earliest date first
            </caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Client</th>
                <th scope="col">Plan</th>
                <th scope="col" className="num">Counted time</th>
                <th scope="col" className="num">Time over the cap</th>
                <th scope="col" className="num">Amount over the cap</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((d) => (
                <tr key={`${d.date} ${d.clientId} ${d.plan}`}>
                  <td>
                    <time dateTime={d.date}>{formatDate(d.date)}</time>
                  </td>
                  <td>{d.clientId}</td>
                  <td>{d.plan}</td>
                  <td className="num" data-label="Counted time">{formatDuration(d.countedMinutes)}</td>
                  <td className="num" data-label="Time over the cap">{formatDuration(d.overMinutes)}</td>
                  <td className="num" data-label="Amount over the cap">{formatAmount(d.overCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
