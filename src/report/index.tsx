import './styles/theme.css'
import { useMemo, useState } from 'react'
import { checkDailyCap, PLAN_RULES, RATE_CENTS_PER_HOUR, totalsOverCap } from '../daily-cap'
import { readScheduleExport } from '../sessions'
import { ruleStatement, supervisionNote } from './format'
import { OverCapTable } from './components/OverCapTable'
import { ALL_PLANS, PlanFilter } from './components/PlanFilter'
import { masthead, page, results, resultsHead, sampleNote } from './styles/Report.css'
import { RuleStatement } from './components/RuleStatement'
import { Summary } from './components/Summary'

const rules = ruleStatement(PLAN_RULES, RATE_CENTS_PER_HOUR)
const note = supervisionNote(PLAN_RULES)

export const Report = ({ sampleData }: { sampleData: string }) => {
  const daysOver = useMemo(
    () => checkDailyCap(readScheduleExport(sampleData).sessions).days.filter((day) => day.overMinutes > 0),
    [sampleData],
  )
  const plans = useMemo(() => [...new Set(daysOver.map((day) => day.plan))].sort(), [daysOver])
  const [plan, setPlan] = useState(ALL_PLANS)
  const shown = useMemo(() => (plan === ALL_PLANS ? daysOver : daysOver.filter((day) => day.plan === plan)), [daysOver, plan])
  const totals = useMemo(() => totalsOverCap(shown), [shown])

  return (
    <main className={page}>
      <header className={masthead}>
        <h1>Daily cap checker</h1>
        <p>Every client-day over its plan’s daily cap, with the time and amount the plan will refuse.</p>
      </header>

      <p className={sampleNote}>
        <strong>Sample data.</strong> Four weeks of past sessions, showing what the check would have caught.
      </p>

      <RuleStatement note={note} sentences={rules} />

      <section className={results} aria-labelledby="results-heading">
        <div className={resultsHead}>
          <h2 id="results-heading">Over the cap</h2>
          <PlanFilter plans={plans} selected={plan} onChange={setPlan} />
        </div>

        <Summary totals={totals} />

        <OverCapTable days={shown} caption={plan === ALL_PLANS ? 'Client-days over the cap' : `${plan} client-days over the cap`} />
      </section>
    </main>
  )
}
