import { type FC, useMemo, useState } from 'react'

import { checkDailyCap, PLAN_RULES, RATE_CENTS_PER_HOUR, totalsOverCap } from '@/daily-cap'
import { OverCapTable } from '@/report/components/OverCapTable'
import { ALL_PLANS, PlanFilter } from '@/report/components/PlanFilter'
import { RuleStatement } from '@/report/components/RuleStatement'
import { Summary } from '@/report/components/Summary'
import { ruleStatement, supervisionNote } from '@/report/format'
import { readScheduleExport } from '@/sessions'

import '@/report/styles/theme.css'
import { masthead, page, results, resultsHead, sampleNote } from '@/report/styles/Report.css'

const rules = ruleStatement(PLAN_RULES, RATE_CENTS_PER_HOUR)
const note = supervisionNote(PLAN_RULES)

type ReportProps = { sampleData: string }

export const Report: FC<ReportProps> = ({ sampleData }) => {
  const daysOver = useMemo(
    () => checkDailyCap(readScheduleExport(sampleData).sessions).days.filter((day) => day.overMinutes > 0),
    [sampleData],
  )
  const plans = useMemo(() => [...new Set(daysOver.map((day) => day.plan))].sort(), [daysOver])
  const [plan, setPlan] = useState(ALL_PLANS)
  const shown = useMemo(() => (plan === ALL_PLANS ? daysOver : daysOver.filter((day) => day.plan === plan)), [daysOver, plan])
  const totals = useMemo(() => totalsOverCap(shown), [shown])
  const [openDays, setOpenDays] = useState<ReadonlySet<string>>(new Set())
  const toggleDay = (key: string) =>
    setOpenDays((open) => {
      const next = new Set(open)
      if (!next.delete(key)) next.add(key)
      return next
    })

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

        <OverCapTable
          days={shown}
          caption={plan === ALL_PLANS ? 'Client-days over the cap' : `${plan} client-days over the cap`}
          openDays={openDays}
          onToggle={toggleDay}
        />
      </section>
    </main>
  )
}
