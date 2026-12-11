import { describe, expect, it } from 'vitest'

import type { CapRule } from '@/daily-cap'
import { formatAmount, formatDate, formatDuration, ruleStatement, supervisionNote } from '@/report/format'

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
