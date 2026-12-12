import { describe, expect, it } from 'vitest'

import { readScheduleExport, type Session } from '@/sessions'
import sampleData from '@data/sessions.csv?raw'

const ROW = {
  session_id: 'S-1',
  date: '2026-11-02',
  client_id: 'C-002',
  plan: 'Pecan Valley Care',
  service: 'Direct therapy',
  provider_id: 'T-19',
  provider_role: 'Therapist',
  start_time: '08:00',
  end_time: '15:30',
  status: 'Completed',
}
const HEADER = Object.keys(ROW).join(',')

const SESSION: Session = {
  sessionId: 'S-1',
  date: '2026-11-02',
  clientId: 'C-002',
  plan: 'Pecan Valley Care',
  service: 'Direct therapy',
  providerId: 'T-19',
  providerRole: 'Therapist',
  start: 480,
  end: 930,
  status: 'Completed',
}

const scheduleExport = (...rows: Partial<typeof ROW>[]): string => {
  const lines = rows.map((row, index) => Object.values({ ...ROW, session_id: `S-${index + 1}`, ...row }).join(','))
  return [HEADER, ...lines].join('\n') + '\n'
}

describe('readScheduleExport', () => {
  it('valid file: every row becomes a session', () => {
    expect(readScheduleExport(scheduleExport({}, { service: 'Supervision', start_time: '9:05', end_time: '10:00' }))).toEqual({
      missingColumns: [],
      sessions: [SESSION, { ...SESSION, sessionId: 'S-2', service: 'Supervision', start: 545, end: 600 }],
      leftOutRows: [],
    })
  })

  it('trims values and header names', () => {
    const text = `${HEADER.replace(',plan,', ', plan ,')}\n${Object.values({ ...ROW, plan: '  Pecan Valley Care ', status: ' Completed ' }).join(',')}`
    expect(readScheduleExport(text).sessions).toEqual([SESSION])
  })

  it('matches service ignoring case and keeps its usual spelling', () => {
    expect(readScheduleExport(scheduleExport({ service: 'DIRECT THERAPY' })).sessions).toEqual([SESSION])
  })

  it('extra columns are ignored', () => {
    const text = `${HEADER},notes\n${Object.values(ROW).join(',')},parent called`
    expect(readScheduleExport(text)).toEqual({ missingColumns: [], sessions: [SESSION], leftOutRows: [] })
  })

  it('missing column: names the missing column and reads no sessions', () => {
    const text = `${HEADER.replace(',plan,', ',')}\n${Object.values({ ...ROW, plan: '' }).join(',').replace(',,', ',')}`
    expect(readScheduleExport(text)).toEqual({ missingColumns: ['plan'], sessions: [], leftOutRows: [] })
  })

  it('date not YYYY-MM-DD is left out', () => {
    expect(readScheduleExport(scheduleExport({ date: '2026-11-2' }, { date: '2026-13-01' }, { date: '2026-02-29' }, { date: '2028-02-29' })).leftOutRows).toEqual([
      { row: 2, reason: 'Date "2026-11-2" is not a date in the form YYYY-MM-DD.' },
      { row: 3, reason: 'Date "2026-13-01" is not a date in the form YYYY-MM-DD.' },
      { row: 4, reason: 'Date "2026-02-29" is not a date in the form YYYY-MM-DD.' },
    ])
  })

  it('time not H:MM or HH:MM in 24-hour form is left out', () => {
    expect(readScheduleExport(scheduleExport({ start_time: '24:00' }, { end_time: '9:60' }, { start_time: 'noon' })).leftOutRows).toEqual([
      { row: 2, reason: 'Start time "24:00" is not a 24-hour time such as 9:30 or 14:00.' },
      { row: 3, reason: 'End time "9:60" is not a 24-hour time such as 9:30 or 14:00.' },
      { row: 4, reason: 'Start time "noon" is not a 24-hour time such as 9:30 or 14:00.' },
    ])
  })

  it('end time not later than start time is left out', () => {
    expect(readScheduleExport(scheduleExport({ end_time: '07:30' }, { end_time: '08:00' })).leftOutRows).toEqual([
      { row: 2, reason: 'End time 07:30 is not later than start time 08:00.' },
      { row: 3, reason: 'End time 08:00 is not later than start time 08:00.' },
    ])
  })

  it('service not one of the four is left out', () => {
    expect(readScheduleExport(scheduleExport({ service: 'Speech therapy' })).leftOutRows).toEqual([
      { row: 2, reason: 'Service "Speech therapy" is not Direct therapy, Supervision, Group session or Parent training.' },
    ])
  })

  it('empty client_id is left out', () => {
    expect(readScheduleExport(scheduleExport({ client_id: '' })).leftOutRows).toEqual([{ row: 2, reason: 'The client is empty.' }])
  })

  it('empty plan is left out', () => {
    expect(readScheduleExport(scheduleExport({ plan: '' })).leftOutRows).toEqual([{ row: 2, reason: 'The plan is empty.' }])
  })

  it('duplicate session: the first is used and the second is left out', () => {
    expect(readScheduleExport(scheduleExport({}, { session_id: 'S-1', plan: 'Other plan' }))).toEqual({
      missingColumns: [],
      sessions: [SESSION],
      leftOutRows: [{ row: 3, reason: 'Session S-1 repeats row 2.' }],
    })
  })

  it('bad row among good rows: 99 sessions and 1 left-out row with its row number', () => {
    const rows = [...Array(100).keys()].map((index) => (index === 41 ? { end_time: '07:00' } : {}))
    const result = readScheduleExport(scheduleExport(...rows))
    expect(result.sessions).toHaveLength(99)
    expect(result.leftOutRows).toEqual([{ row: 43, reason: 'End time 07:00 is not later than start time 08:00.' }])
  })

  it('dates in another format: no usable session', () => {
    const result = readScheduleExport(scheduleExport({ date: '11/2/2026' }, { date: '11/3/2026' }))
    expect(result.sessions).toEqual([])
    expect(result.leftOutRows.map((leftOutRow) => leftOutRow.row)).toEqual([2, 3])
  })

  it('empty file: ten columns and no sessions', () => {
    expect(readScheduleExport(`${HEADER}\r\n`)).toEqual({ missingColumns: [], sessions: [], leftOutRows: [] })
  })

  it('a row cut short by a line break inside a quoted field is left out', () => {
    const text = `${HEADER}\n${Object.values({ ...ROW, plan: '"Pecan\nValley Care"' }).join(',')}\n`
    const result = readScheduleExport(text)
    expect(result.sessions).toEqual([])
    expect(result.leftOutRows.map((leftOutRow) => leftOutRow.row)).toEqual([2, 3])
  })

  it('sample data gives 1,501 sessions and no left-out rows', () => {
    const result = readScheduleExport(sampleData)
    expect(result.sessions).toHaveLength(1501)
    expect(result.leftOutRows).toEqual([])
    expect(result.missingColumns).toEqual([])
  })
})

describe('blank lines in the file', () => {
  const line = (sessionId: string, more: Partial<typeof ROW> = {}): string => Object.values({ ...ROW, session_id: sessionId, ...more }).join(',')
  const sessionIds = (text: string) => readScheduleExport(text).sessions.map((session) => session.sessionId)

  it('an empty line between two rows is skipped without a warning', () => {
    const text = `${HEADER}\n${line('S-1')}\n\n${line('S-2')}\n`
    expect(sessionIds(text)).toEqual(['S-1', 'S-2'])
    expect(readScheduleExport(text).leftOutRows).toEqual([])
  })

  it('several empty lines at the end are skipped without a warning', () => {
    expect(readScheduleExport(`${HEADER}\n${line('S-1')}\n\n\n\n`)).toEqual({ missingColumns: [], sessions: [SESSION], leftOutRows: [] })
  })

  it.each([
    ['only commas', ',,,,,,,,,'],
    ['only spaces', '    '],
    ['commas and spaces', ' , ,  , '],
  ])('a line of %s is skipped without a warning', (_kind, blank) => {
    const text = `${HEADER}\n${line('S-1')}\n${blank}\n${line('S-2')}\n`
    expect(sessionIds(text)).toEqual(['S-1', 'S-2'])
    expect(readScheduleExport(text).leftOutRows).toEqual([])
  })

  it('CRLF blank lines are skipped without a warning', () => {
    const text = `${HEADER}\r\n${line('S-1')}\r\n\r\n${line('S-2')}\r\n\r\n\r\n`
    expect(sessionIds(text)).toEqual(['S-1', 'S-2'])
    expect(readScheduleExport(text).leftOutRows).toEqual([])
  })

  it('a row left out after a blank line keeps its line number in the file: line 5', () => {
    const text = `${HEADER}\n${line('S-1')}\n\n${line('S-2')}\n${line('S-3', { start_time: '10:00', end_time: '09:00' })}\n`
    expect(readScheduleExport(text).leftOutRows).toEqual([{ row: 5, reason: 'End time 09:00 is not later than start time 10:00.' }])
  })

  it('a repeated session after blank lines names both rows by their line numbers in the file', () => {
    const text = `${HEADER}\n\n${line('S-1')}\n\n${line('S-1')}\n`
    expect(readScheduleExport(text).leftOutRows).toEqual([{ row: 5, reason: 'Session S-1 repeats row 3.' }])
  })

  it('a line with a value only past the last header column is a row, listed as left out', () => {
    const text = `${HEADER}\n${line('S-1')}\n,,,,,,,,,,S-9\n`
    expect(readScheduleExport(text).leftOutRows).toEqual([{ row: 3, reason: 'Date "" is not a date in the form YYYY-MM-DD.' }])
  })

  it('the header and only blank lines: a file with no sessions', () => {
    expect(readScheduleExport(`${HEADER}\n\n , ,\n\r\n\n`)).toEqual({ missingColumns: [], sessions: [], leftOutRows: [] })
  })
})
