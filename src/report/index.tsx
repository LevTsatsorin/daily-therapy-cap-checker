import { type FC, useMemo, useRef, useState } from 'react'

import { checkDailyCap, daysOverCap, PLAN_RULES, RATE_CENTS_PER_HOUR, totalsOverCap } from '@/daily-cap'
import { FileChoice } from '@/report/components/FileChoice'
import { FileNotice } from '@/report/components/FileNotice'
import { OverCapTable } from '@/report/components/OverCapTable'
import { ALL_PLANS, PlanFilter } from '@/report/components/PlanFilter'
import { RuleStatement } from '@/report/components/RuleStatement'
import { Summary } from '@/report/components/Summary'
import {
  amountNote,
  dailyCapDefinition,
  fileNotRead,
  formatDateRange,
  LABEL,
  leftOutWarning,
  missingColumnsMessage,
  noSessionsInFile,
  noSessionsRead,
  nothingOverTheCap,
  NOTICE_HEADING,
  type Phrase,
  plansNotCheckedNotice,
  ruleStatement,
  supervisionNote,
} from '@/report/format'
import { DEFAULT_SORT, nextSort } from '@/report/sort'
import { readScheduleExport, type ScheduleExport } from '@/sessions'

import '@/report/styles/theme.css'
import { definition, intro, nothingOver, page, results, resultsHead, source } from '@/report/styles/Report.css'

const RESULTS_HEADING_ID = 'results-heading'

const rules = ruleStatement(PLAN_RULES, RATE_CENTS_PER_HOUR)
const note = supervisionNote(PLAN_RULES)
const capDefinition = dailyCapDefinition(PLAN_RULES)
const amountExplained = amountNote(RATE_CENTS_PER_HOUR)

type ShownFile = { name: string | null; scheduleExport: ScheduleExport }

type ReportProps = { sampleData: string }

export const Report: FC<ReportProps> = ({ sampleData }) => {
  const [file, setFile] = useState<ShownFile>(() => ({ name: null, scheduleExport: readScheduleExport(sampleData) }))
  const [notRead, setNotRead] = useState<Phrase | null>(null)
  const [plan, setPlan] = useState(ALL_PLANS)
  const [sort, setSort] = useState(DEFAULT_SORT)
  const [openDays, setOpenDays] = useState<ReadonlySet<string>>(new Set())

  const check = useMemo(() => checkDailyCap(file.scheduleExport.sessions), [file])
  const daysOver = useMemo(() => daysOverCap(check.days), [check])
  const plans = useMemo(() => [...new Set(daysOver.map((day) => day.plan))].sort(), [daysOver])
  const shown = useMemo(() => (plan === ALL_PLANS ? daysOver : daysOver.filter((day) => day.plan === plan)), [daysOver, plan])
  const totals = useMemo(() => totalsOverCap(shown), [shown])
  const dates = useMemo(() => formatDateRange(file.scheduleExport.sessions.map((session) => session.date)), [file])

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
    setSort(DEFAULT_SORT)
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
      <h1>Daily cap checker</h1>

      <div className={intro}>
        <FileChoice error={notRead} onChoose={chooseFile} />
        <RuleStatement note={note} sentences={rules} />
      </div>

      {sessions.length === 0 ? (
        leftOutRows.length > 0 ? (
          <FileNotice kind="error" heading={NOTICE_HEADING.fileNotRead} level={2} body={noSessionsRead(fileName, leftOutRows.length)} leftOutRows={leftOutRows} />
        ) : (
          <FileNotice kind="error" heading={NOTICE_HEADING.fileNotRead} level={2} body={noSessionsInFile(fileName)} />
        )
      ) : (
        <section className={results} aria-labelledby={RESULTS_HEADING_ID}>
          <div className={resultsHead}>
            <div>
              <h2 id={RESULTS_HEADING_ID}>Over the cap</h2>
              <p className={definition}>{capDefinition}</p>
              <p className={source} role="status">
                {file.name ?? 'Sample data'} <span aria-hidden="true">·</span> {dates}
              </p>
            </div>
            {daysOver.length > 0 && <PlanFilter plans={plans} selected={plan} onChange={setPlan} />}
          </div>

          {leftOutRows.length > 0 && <FileNotice kind="warning" heading={leftOutWarning(leftOutRows.length)} leftOutRows={leftOutRows} />}
          {check.plansNotChecked.length > 0 && (
            <FileNotice kind="warning" heading={NOTICE_HEADING.notChecked} body={plansNotCheckedNotice(check.plansNotChecked, check.sessionsNotChecked)} />
          )}

          {daysOver.length > 0 ? (
            <>
              <Summary totals={totals} amountNote={amountExplained} />
              <OverCapTable
                days={shown}
                caption={plan === ALL_PLANS ? LABEL.clientDaysOverTheCap : `${plan} ${LABEL.clientDaysOverTheCap.toLowerCase()}`}
                sort={sort}
                onSort={(column) => setSort((current) => nextSort(current, column))}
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
