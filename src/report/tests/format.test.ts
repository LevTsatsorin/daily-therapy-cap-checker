import { describe, expect, it } from 'vitest'

import { type CapRule, checkDailyCap } from '@/daily-cap'
import {
  amountNote,
  dailyCapDefinition,
  dayTotals,
  fileNotRead,
  formatAmount,
  formatDate,
  formatDateRange,
  formatDuration,
  formatTime,
  leftOutWarning,
  missingColumnsMessage,
  moreLeftOutRows,
  noSessionsInFile,
  noSessionsRead,
  nothingOverTheCap,
  plansNotCheckedNotice,
  ruleStatement,
  sessionCountedTime,
  sessionsInTimeOrder,
  supervisionNote,
  timeToComeOff,
} from '@/report/format'
import type { Service, Session } from '@/sessions'

describe('formatDuration', () => {
  it.each([
    [0, '0 min'],
    [45, '45 min'],
    [60, '1 h'],
    [75, '1 h 15 min'],
    [480, '8 h'],
    [2085, '34 h 45 min'],
  ])('%i minutes: %s', (minutes, text) => {
    expect(formatDuration(minutes)).toBe(text)
  })
})

describe('formatAmount', () => {
  it.each([
    [0, '$0.00'],
    [5, '$0.05'],
    [1167, '$11.67'],
    [7000, '$70.00'],
    [243250, '$2,432.50'],
    [123456789, '$1,234,567.89'],
  ])('%i cents: %s', (cents, text) => {
    expect(formatAmount(cents)).toBe(text)
  })
})

describe('formatDate', () => {
  it.each([
    ['2026-11-02', 'Mon 2 Nov 2026'],
    ['2026-11-29', 'Sun 29 Nov 2026'],
    ['2027-01-01', 'Fri 1 Jan 2027'],
  ])('%s: %s', (date, text) => {
    expect(formatDate(date)).toBe(text)
  })
})

describe('formatDateRange', () => {
  it.each([
    [['2026-11-27', '2026-11-02', '2026-11-13'], '2–27 Nov 2026'],
    [['2026-11-30', '2026-12-04'], '30 Nov – 4 Dec 2026'],
    [['2027-01-03', '2026-12-28'], '28 Dec 2026 – 3 Jan 2027'],
    [['2026-11-03', '2026-11-03'], '3 Nov 2026'],
    [['2026-11-03'], '3 Nov 2026'],
    [[], ''],
  ])('%j: %s', (dates, text) => {
    expect(formatDateRange(dates)).toBe(text)
  })
})

const rules: Record<string, CapRule> = {
  'Plan A': { capMinutes: 480, countedServices: ['Direct therapy', 'Supervision'] },
  'Plan B': { capMinutes: 480, countedServices: ['Direct therapy', 'Supervision'] },
  'Plan C': { capMinutes: 360, countedServices: ['Direct therapy'] },
  'Plan D': { capMinutes: null, countedServices: [] },
}

describe('ruleStatement', () => {
  it('groups plans by rule and names plans with no daily cap', () => {
    expect(ruleStatement(rules, 7000)).toEqual([
      'Plan A and Plan B have a daily cap of 8 h: the most therapy time the plan pays for one client on one date.',
      'On these plans only Direct therapy and Supervision count toward the daily cap.',
      'Plan C has a daily cap of 6 h: the most therapy time the plan pays for one client on one date.',
      'On this plan only Direct therapy counts toward the daily cap.',
      'Each session counts in full, so a supervisor’s time inside a therapist’s session counts as well.',
      'Cancelled sessions do not count.',
      'Plan D has no daily cap, so client-days on it are never listed, however long.',
      'Time over the cap is valued at the hourly rate, $70 an hour.',
    ])
  })

  it.each([
    [7000, '$70 an hour'],
    [125000, '$1,250 an hour'],
    [7050, '$70.50 an hour'],
  ])('hourly rate of %i cents: %s', (cents, text) => {
    expect(ruleStatement(rules, cents).at(-1)).toBe(`Time over the cap is valued at the hourly rate, ${text}.`)
  })
})

describe('supervisionNote', () => {
  const note = 'a supervisor’s time inside a therapist’s session counts on top of the therapist’s time, so a client-day can count more hours than passed on the clock.'

  it('every capped plan counts Supervision: speaks of plans with a daily cap', () => {
    expect(supervisionNote({ 'Plan A': rules['Plan A'], 'Plan D': rules['Plan D'] })).toBe(`On plans with a daily cap, ${note}`)
  })

  it('some capped plans count Supervision: names them', () => {
    expect(supervisionNote(rules)).toBe(`On Plan A and Plan B, ${note}`)
  })

  it('no capped plan counts Supervision: no note', () => {
    expect(supervisionNote({ 'Plan C': { capMinutes: 360, countedServices: ['Direct therapy'] } })).toBeNull()
  })
})

describe('formatTime', () => {
  it.each([
    [0, '00:00'],
    [5, '00:05'],
    [510, '08:30'],
    [990, '16:30'],
    [1439, '23:59'],
  ])('minute %i of the day: %s', (minuteOfDay, text) => {
    expect(formatTime(minuteOfDay)).toBe(text)
  })
})

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

const session = (service: Service, start: string, end: string, status = 'Completed'): Session => ({
  sessionId: `${service} ${start} ${end}`,
  date: '2026-11-03',
  clientId: 'C-001',
  plan: 'Bluebonnet Health Plan',
  service,
  providerId: 'T-01',
  providerRole: 'Therapist',
  start: minutes(start),
  end: minutes(end),
  status,
})

const dayOf = (sessions: Session[]) => checkDailyCap(sessions).days[0]

describe('timeToComeOff', () => {
  it('Supervision on a full day: names both counted services, not the Group session', () => {
    const day = dayOf([
      session('Group session', '16:00', '17:00'),
      session('Direct therapy', '08:00', '16:00'),
      session('Supervision', '10:00', '11:00'),
    ])
    expect(timeToComeOff(day)).toEqual(['1 h', ' must come off this day: shorten or move Direct therapy or Supervision.'])
  })

  it('only Direct therapy counted: names Direct therapy alone, in hours and minutes', () => {
    const day = dayOf([
      session('Direct therapy', '08:00', '17:15'),
      session('Supervision', '12:00', '13:00', 'Cancelled'),
      session('Parent training', '17:15', '18:00'),
    ])
    expect(timeToComeOff(day).join('')).toBe('1 h 15 min must come off this day: shorten or move Direct therapy.')
    expect(timeToComeOff(day)[0]).toBe('1 h 15 min')
  })
})

describe('dayTotals', () => {
  it('Supervision on a full day: counted time 9 h, daily cap 8 h, 1 h over the cap', () => {
    const day = dayOf([
      session('Group session', '16:00', '17:00'),
      session('Direct therapy', '08:00', '16:00'),
      session('Supervision', '10:00', '11:00'),
    ])
    expect(dayTotals(day)).toEqual([
      ['Counted time', '9 h'],
      ['Daily cap', '\u2212 8 h'],
      ['Over the cap', '1 h'],
    ])
  })

  it('states the day’s own daily cap', () => {
    const day = {
      ...dayOf([session('Direct therapy', '08:00', '16:00')]),
      capMinutes: 360,
      countedMinutes: 480,
      overMinutes: 120,
    }
    expect(dayTotals(day)).toEqual([
      ['Counted time', '8 h'],
      ['Daily cap', '\u2212 6 h'],
      ['Over the cap', '2 h'],
    ])
    expect(timeToComeOff(day).join('')).toBe('2 h must come off this day: shorten or move Direct therapy.')
  })
})

describe('sessionsInTimeOrder', () => {
  it('orders by start, then end, without changing the day', () => {
    const day = dayOf([
      session('Supervision', '11:00', '13:00'),
      session('Direct therapy', '08:30', '16:30'),
      session('Supervision', '08:30', '09:00'),
    ])
    const before = day.sessions.map(({ session: { sessionId } }) => sessionId)
    expect(sessionsInTimeOrder(day).map(({ session: { sessionId } }) => sessionId)).toEqual([
      'Supervision 08:30 09:00',
      'Direct therapy 08:30 16:30',
      'Supervision 11:00 13:00',
    ])
    expect(day.sessions.map(({ session: { sessionId } }) => sessionId)).toEqual(before)
  })
})

describe('sessionCountedTime', () => {
  it('a Bluebonnet Health Plan client-day: the length of each counted session, the reason for the others', () => {
    const day = dayOf([
      session('Group session', '16:00', '17:00'),
      session('Direct therapy', '08:00', '16:00', 'Cancelled'),
      session('Direct therapy', '07:00', '08:00'),
      session('Supervision', '10:00', '11:15'),
    ])
    expect(sessionsInTimeOrder(day).map((daySession) => sessionCountedTime(daySession, ['Direct therapy', 'Supervision']))).toEqual([
      ['1 h', null, null],
      ['not counted', 'cancelled', 'not counted: cancelled'],
      ['1 h 15 min', null, null],
      ['not counted', 'only Direct therapy and Supervision count', 'not counted: only Direct therapy and Supervision count'],
    ])
  })

  it('a plan that counts one service: names it alone', () => {
    const day = dayOf([session('Direct therapy', '08:00', '16:00'), session('Parent training', '16:00', '17:00')])
    expect(sessionsInTimeOrder(day).map((daySession) => sessionCountedTime(daySession, ['Direct therapy']))).toEqual([
      ['8 h', null, null],
      ['not counted', 'only Direct therapy counts', 'not counted: only Direct therapy counts'],
    ])
  })
})

describe('dailyCapDefinition', () => {
  it('every plan with a daily cap has the same cap: gives it', () => {
    expect(dailyCapDefinition({ 'Plan A': rules['Plan A'], 'Plan B': rules['Plan B'], 'Plan D': rules['Plan D'] })).toBe(
      'Daily cap: the most therapy time a plan pays for one client on one date (8 h).',
    )
  })

  it('plans with a daily cap differ: no number', () => {
    expect(dailyCapDefinition(rules)).toBe('Daily cap: the most therapy time a plan pays for one client on one date.')
  })

  it('no plan has a daily cap: no number', () => {
    expect(dailyCapDefinition({ 'Plan D': rules['Plan D'] })).toBe('Daily cap: the most therapy time a plan pays for one client on one date.')
  })
})

describe('amountNote', () => {
  it.each([
    [7000, 'what the plans will refuse, at $70 an hour'],
    [7050, 'what the plans will refuse, at $70.50 an hour'],
  ])('hourly rate of %i cents: %s', (cents, text) => {
    expect(amountNote(cents)).toBe(text)
  })
})

describe('file messages', () => {
  it.each([
    [1, '1 row was left out of the check, so client-days over the cap may be missing.'],
    [3, '3 rows were left out of the check, so client-days over the cap may be missing.'],
  ])('left-out warning, %i rows', (rows, text) => {
    expect(leftOutWarning(rows)).toBe(text)
  })

  it.each([
    [1, '1 more left-out row'],
    [12, '12 more left-out rows'],
  ])('rows behind the fold, %i', (rows, text) => {
    expect(moreLeftOutRows(rows)).toBe(text)
  })

  it.each([
    [1, ['No sessions could be read from ', { code: 'dates.csv' }, ', so nothing was checked: 1 row was left out.']],
    [40, ['No sessions could be read from ', { code: 'dates.csv' }, ', so nothing was checked: 40 rows were left out.']],
  ])('no sessions read, %i rows', (rows, phrase) => {
    expect(noSessionsRead('dates.csv', rows)).toEqual(phrase)
  })

  it('file that could not be read: the file name as code', () => {
    expect(fileNotRead('week.csv')).toEqual([{ code: 'week.csv' }, ' could not be read. The results shown have not changed.'])
  })

  it('file with no sessions: the file name as code', () => {
    expect(noSessionsInFile('empty.csv')).toEqual([{ code: 'empty.csv' }, ' has no sessions: it holds the column names and no rows, so nothing was checked.'])
  })

  it.each([
    [['plan'], [{ code: 'week.csv' }, ' has no ', { code: 'plan' }, ' column. The results shown have not changed.']],
    [['plan', 'status'], [{ code: 'week.csv' }, ' has no ', { code: 'plan' }, ' and ', { code: 'status' }, ' columns. The results shown have not changed.']],
    [
      ['date', 'plan', 'status'],
      [{ code: 'week.csv' }, ' has no ', { code: 'date' }, ', ', { code: 'plan' }, ', and ', { code: 'status' }, ' columns. The results shown have not changed.'],
    ],
  ])('missing columns %j: file and column names as code', (columns, phrase) => {
    expect(missingColumnsMessage('week.csv', columns)).toEqual(phrase)
  })

  it.each([
    [['Lone Star Plan'], 1, ['1 session on ', { strong: 'Lone Star Plan' }, ': it has no cap rule.']],
    [['Lone Star Plan'], 12, ['12 sessions on ', { strong: 'Lone Star Plan' }, ': it has no cap rule.']],
    [['Lone Star Plan', 'Red River Health'], 2, ['2 sessions on ', { strong: 'Lone Star Plan' }, ' and ', { strong: 'Red River Health' }, ': they have no cap rule.']],
    [
      ['Alamo Plan', 'Lone Star Plan', 'Red River Health'],
      5,
      ['5 sessions on ', { strong: 'Alamo Plan' }, ', ', { strong: 'Lone Star Plan' }, ', and ', { strong: 'Red River Health' }, ': they have no cap rule.'],
    ],
  ])('plans not checked %j, %i sessions: plan names in bold', (plans, sessions, phrase) => {
    expect(plansNotCheckedNotice(plans, sessions)).toEqual(phrase)
  })

  it.each([
    [0, 'No client-day on a plan with a daily cap was in the file, so nothing was checked against a daily cap.'],
    [1, 'No client-day is over the cap. 1 client-day on a plan with a daily cap was checked.'],
    [37, 'No client-day is over the cap. 37 client-days on plans with a daily cap were checked.'],
  ])('nothing over the cap, %i checked', (checked, text) => {
    expect(nothingOverTheCap(checked)).toBe(text)
  })
})
