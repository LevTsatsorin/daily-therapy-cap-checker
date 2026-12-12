import { describe, expect, it } from 'vitest'

import type { DayResult } from '@/daily-cap'
import { daysCsv, daysCsvFileName } from '@/report/csv'

const day = (date: string, clientId: string, plan: string, countedMinutes: number, overCents: number): DayResult => ({
  date,
  clientId,
  plan,
  capMinutes: 480,
  countedMinutes,
  overMinutes: countedMinutes - 480,
  overCents,
  sessions: [],
})

const HEADER = 'date,client_id,plan,counted_minutes,minutes_over_the_cap,amount_over_the_cap'

const rows = (csv: string) => csv.split('\r\n')

describe('daysCsv', () => {
  it('empty list: the header row only, ended by CRLF', () => {
    expect(daysCsv([])).toBe(`${HEADER}\r\n`)
  })

  it('a plain row per client-day, in the order given, every line ended by CRLF', () => {
    expect(daysCsv([day('2026-11-03', 'C-007', 'Bluebonnet Health Plan', 600, 14000), day('2026-11-02', 'C-014', 'Pecan Valley Care', 510, 3500)])).toBe(
      `${HEADER}\r\n2026-11-03,C-007,Bluebonnet Health Plan,600,120,140.00\r\n2026-11-02,C-014,Pecan Valley Care,510,30,35.00\r\n`,
    )
  })

  it.each([
    [5, '0.05'],
    [70, '0.70'],
    [3500, '35.00'],
    [116700, '1167.00'],
    [243250, '2432.50'],
  ])('amount over the cap: %i cents is %s, with no $ and no thousands separator', (cents, amount) => {
    expect(rows(daysCsv([day('2026-11-02', 'C-001', 'Pecan Valley Care', 540, cents)]))[1]).toBe(`2026-11-02,C-001,Pecan Valley Care,540,60,${amount}`)
  })

  it.each([
    ['Pecan Valley, Care', '"Pecan Valley, Care"'],
    ['Pecan "Valley" Care', '"Pecan ""Valley"" Care"'],
    ['Pecan Valley\nCare', '"Pecan Valley\nCare"'],
    ['Pecan Valley\rCare', '"Pecan Valley\rCare"'],
  ])('a plan with a comma, a quote, or a line break is quoted, quotes doubled: %j', (plan, field) => {
    expect(daysCsv([day('2026-11-02', 'C-001', plan, 540, 7000)])).toBe(`${HEADER}\r\n2026-11-02,C-001,${field},540,60,70.00\r\n`)
  })

  it.each([
    ['=1+1', "'=1+1"],
    ['+1', "'+1"],
    ['-1', "'-1"],
    ['@SUM(A1)', "'@SUM(A1)"],
    ['\tC-001', "'\tC-001"],
    ['\rC-001', `"'\rC-001"`],
    ['=HYPERLINK("x")', `"'=HYPERLINK(""x"")"`],
  ])('a client that a spreadsheet would run as a formula stays text: %j', (client, field) => {
    expect(daysCsv([day('2026-11-02', client, 'Pecan Valley Care', 540, 7000)])).toBe(`${HEADER}\r\n2026-11-02,${field},Pecan Valley Care,540,60,70.00\r\n`)
  })

  it('a plan that a spreadsheet would run as a formula stays text', () => {
    expect(rows(daysCsv([day('2026-11-02', 'C-001', '=cmd', 540, 7000)]))[1]).toBe("2026-11-02,C-001,'=cmd,540,60,70.00")
  })

  it('a value with = or - inside, not first, is left as it is', () => {
    expect(rows(daysCsv([day('2026-11-02', 'C-001', 'Gulf-Coast = Kids', 540, 7000)]))[1]).toBe('2026-11-02,C-001,Gulf-Coast = Kids,540,60,70.00')
  })
})

describe('daysCsvFileName', () => {
  it('no client-day: no dates in the name', () => {
    expect(daysCsvFileName([])).toBe('over-the-cap.csv')
  })

  it('one date', () => {
    expect(daysCsvFileName([day('2026-12-14', 'C-001', 'Pecan Valley Care', 540, 7000)])).toBe('over-the-cap-2026-12-14.csv')
  })

  it('a range, from the earliest to the latest date, whatever the order of the list', () => {
    expect(
      daysCsvFileName([
        day('2026-11-13', 'C-001', 'Pecan Valley Care', 540, 7000),
        day('2026-11-27', 'C-002', 'Pecan Valley Care', 540, 7000),
        day('2026-11-02', 'C-003', 'Pecan Valley Care', 540, 7000),
      ]),
    ).toBe('over-the-cap-2026-11-02-to-2026-11-27.csv')
  })
})
