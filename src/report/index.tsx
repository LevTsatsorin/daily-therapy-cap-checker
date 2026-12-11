import { type FC, useMemo, useRef, useState } from 'react'

import { checkDailyCap, daysOverCap, PLAN_RULES, RATE_CENTS_PER_HOUR, totalsOverCap } from '@/daily-cap'
import { FileChoice } from '@/report/components/FileChoice'
import { FileNotice } from '@/report/components/FileNotice'
import { OverCapTable } from '@/report/components/OverCapTable'
import { ALL_PLANS, PlanFilter } from '@/report/components/PlanFilter'
import { RuleStatement } from '@/report/components/RuleStatement'
import { Summary } from '@/report/components/Summary'
import {
  fileNotRead,
  leftOutWarning,
  missingColumnsMessage,
  noSessionsInFile,
  noSessionsRead,
  nothingOverTheCap,
  plansNotCheckedNotice,
  ruleStatement,
  supervisionNote,
} from '@/report/format'
import { readScheduleExport, type ScheduleExport } from '@/sessions'

import '@/report/styles/theme.css'
import { intro, masthead, nothingOver, page, results, resultsHead, source } from '@/report/styles/Report.css'

const rules = ruleStatement(PLAN_RULES, RATE_CENTS_PER_HOUR)
const note = supervisionNote(PLAN_RULES)

type ShownFile = { name: string | null; scheduleExport: ScheduleExport }

type ReportProps = { sampleData: string }

export const Report: FC<ReportProps> = ({ sampleData }) => {
  const [file, setFile] = useState<ShownFile>(() => ({ name: null, scheduleExport: readScheduleExport(sampleData) }))
  const [notRead, setNotRead] = useState<string | null>(null)
  const [plan, setPlan] = useState(ALL_PLANS)
  const [openDays, setOpenDays] = useState<ReadonlySet<string>>(new Set())

  const check = useMemo(() => checkDailyCap(file.scheduleExport.sessions), [file])
  const daysOver = useMemo(() => daysOverCap(check.days), [check])
  const plans = useMemo(() => [...new Set(daysOver.map((day) => day.plan))].sort(), [daysOver])
  const shown = useMemo(() => (plan === ALL_PLANS ? daysOver : daysOver.filter((day) => day.plan === plan)), [daysOver, plan])
  const totals = useMemo(() => totalsOverCap(shown), [shown])

  const latestRead = useRef(0)
  const chooseFile = async (chosen: File) => {
    latestRead.current += 1
    const read = latestRead.current
    const text = await chosen.text().catch(() => null)
    if (read !== latestRead.current) return
    if (text === null) {
      setNotRead(fileNotRead(chosen.name))
      return
    }
    const scheduleExport = readScheduleExport(text)
    if (scheduleExport.missingColumns.length > 0) {
      setNotRead(missingColumnsMessage(chosen.name, scheduleExport.missingColumns))
      return
    }
    setNotRead(null)
    setFile({ name: chosen.name, scheduleExport })
    setPlan(ALL_PLANS)
    setOpenDays(new Set())
  }
  const toggleDay = (key: string) =>
    setOpenDays((open) => {
      const next = new Set(open)
      if (!next.delete(key)) next.add(key)
      return next
    })

  const { sessions, leftOutRows } = file.scheduleExport
  const fileName = file.name ?? ''

  return (
    <main className={page}>
      <header className={masthead}>
        <h1>Daily cap checker</h1>
        <p>Every client-day over its plan’s daily cap, with the time and amount the plan will refuse.</p>
      </header>

      <div className={intro}>
        <FileChoice error={notRead} onChoose={chooseFile} />
        <RuleStatement note={note} sentences={rules} />
      </div>

      {sessions.length === 0 ? (
        leftOutRows.length > 0 ? (
          <FileNotice kind="error" message={noSessionsRead(fileName, leftOutRows.length)} leftOutRows={leftOutRows} />
        ) : (
          <FileNotice kind="error" message={noSessionsInFile(fileName)} />
        )
      ) : (
        <section className={results} aria-labelledby="results-heading">
          <div className={resultsHead}>
            <div>
              <h2 id="results-heading">Over the cap</h2>
              <p className={source} role="status">
                {file.name === null ? (
                  <>
                    <strong>Sample data.</strong> Four weeks of past sessions, showing what the check would have caught.
                  </>
                ) : (
                  <>
                    Showing the schedule export <strong>{file.name}</strong>.
                  </>
                )}
              </p>
            </div>
            {daysOver.length > 0 && <PlanFilter plans={plans} selected={plan} onChange={setPlan} />}
          </div>

          {leftOutRows.length > 0 && <FileNotice kind="warning" message={leftOutWarning(leftOutRows.length)} leftOutRows={leftOutRows} />}
          {check.plansNotChecked.length > 0 && <FileNotice kind="note" message={plansNotCheckedNotice(check.plansNotChecked)} />}

          {daysOver.length > 0 ? (
            <>
              <Summary totals={totals} />
              <OverCapTable
                days={shown}
                caption={plan === ALL_PLANS ? 'Client-days over the cap' : `${plan} client-days over the cap`}
                openDays={openDays}
                onToggle={toggleDay}
              />
            </>
          ) : (
            <p className={nothingOver} role="status">
              {nothingOverTheCap(check.days.length)}
            </p>
          )}
        </section>
      )}
    </main>
  )
}
