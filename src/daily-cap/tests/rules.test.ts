import { describe, expect, it } from 'vitest'

import { checkDailyCap, PLAN_RULES, totalsOverCap } from '@/daily-cap'
import type { Service, Session } from '@/sessions'

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

const session = (service: Service, start: string, end: string, more: Partial<Session> = {}): Session => ({
  sessionId: `${service} ${start}`,
  date: '2026-11-02',
  clientId: 'C-001',
  plan: 'Bluebonnet Health Plan',
  service,
  providerId: 'T-01',
  providerRole: 'Therapist',
  start: minutes(start),
  end: minutes(end),
  status: 'Completed',
  ...more,
})

const countedMinutes = (sessions: Session[]) => checkDailyCap(sessions).days.map((day) => day.countedMinutes)

describe('per-plan cap rule', () => {
  it('cap rules: no two plan names are the same ignoring letter case and spaces at either end, so a typed name matches one rule at most', () => {
    const names = Object.keys(PLAN_RULES).map((plan) => plan.trim().toLowerCase())
    expect(new Set(names).size).toBe(names.length)
  })

  it('plan with no daily cap: its client-day is not over the cap', () => {
    expect(checkDailyCap([session('Direct therapy', '08:00', '18:00', { plan: 'Texas Standard Medicaid' })])).toEqual({
      days: [],
      plansNotChecked: [],
      sessionsNotChecked: 0,
    })
  })

  it('plan without a cap rule: its client-days are not checked and the plan is reported as not checked', () => {
    const result = checkDailyCap([
      session('Direct therapy', '08:00', '18:00', { plan: 'Zeta Plan' }),
      session('Direct therapy', '08:00', '18:00', { plan: 'Alpha Plan' }),
      session('Supervision', '09:00', '10:00', { plan: 'Zeta Plan' }),
    ])
    expect(result).toEqual({ days: [], plansNotChecked: ['Alpha Plan', 'Zeta Plan'], sessionsNotChecked: 3 })
  })

  it('plan without a cap rule: the number of sessions not checked counts every session on such plans, cancelled included, and none on known plans', () => {
    const result = checkDailyCap([
      session('Direct therapy', '08:00', '12:00', { plan: 'Lone Star Family Plan' }),
      session('Supervision', '09:00', '10:00', { plan: 'Lone Star Family Plan', status: 'Cancelled' }),
      session('Parent training', '13:00', '14:00', { plan: 'Red River Health' }),
      session('Direct therapy', '08:00', '18:00'),
      session('Direct therapy', '08:00', '18:00', { plan: 'Texas Standard Medicaid' }),
    ])
    expect(result.plansNotChecked).toEqual(['Lone Star Family Plan', 'Red River Health'])
    expect(result.sessionsNotChecked).toBe(3)
  })

  it('plan name typed differently: "bluebonnet health plan" with 10 hours of Direct therapy is over the cap by 120 minutes, shown under Bluebonnet Health Plan', () => {
    const result = checkDailyCap([session('Direct therapy', '08:00', '18:00', { plan: 'bluebonnet health plan' })])
    expect(result.days.map((day) => [day.plan, day.countedMinutes, day.overMinutes])).toEqual([['Bluebonnet Health Plan', 600, 120]])
    expect(result.plansNotChecked).toEqual([])
  })

  it('plan name typed differently: sessions spelling the same plan differently form one client-day', () => {
    const result = checkDailyCap([
      session('Direct therapy', '08:00', '16:00', { plan: '  BLUEBONNET health plan ' }),
      session('Supervision', '10:00', '11:00'),
    ])
    expect(result.days.map((day) => [day.plan, day.countedMinutes, day.overMinutes])).toEqual([['Bluebonnet Health Plan', 540, 60]])
  })

  it('plan name typed differently: a plan with no daily cap in another case is neither listed nor reported as not checked', () => {
    expect(checkDailyCap([session('Direct therapy', '08:00', '18:00', { plan: ' texas STANDARD medicaid' })])).toEqual({
      days: [],
      plansNotChecked: [],
      sessionsNotChecked: 0,
    })
  })

  it('plan name typed differently: a plan without a cap rule is reported as not checked under its name as typed, without spaces at either end', () => {
    expect(checkDailyCap([session('Direct therapy', '08:00', '18:00', { plan: ' Lone Star Family Plan ' })]).plansNotChecked).toEqual([
      'Lone Star Family Plan',
    ])
  })
})

describe('counted time for a client-day', () => {
  it('supervision inside direct therapy: 600 minutes', () => {
    expect(countedMinutes([session('Direct therapy', '08:00', '16:00'), session('Supervision', '10:00', '12:00')])).toEqual([600])
  })

  it('services that do not count: 480 minutes', () => {
    const result = checkDailyCap([
      session('Direct therapy', '08:00', '16:00'),
      session('Group session', '16:00', '17:30'),
      session('Parent training', '17:30', '18:30'),
    ])
    expect(result.days.map((day) => day.countedMinutes)).toEqual([480])
    expect(result.days[0]?.sessions.map((daySession) => daySession.notCounted)).toEqual([null, 'service', 'service'])
  })

  it('cancelled session: 480 minutes', () => {
    const result = checkDailyCap([
      session('Direct therapy', '08:00', '16:00'),
      session('Supervision', '10:00', '11:00', { status: 'canceled' }),
    ])
    expect(result.days.map((day) => day.countedMinutes)).toEqual([480])
    expect(result.days[0]?.sessions.map((daySession) => daySession.notCounted)).toEqual([null, 'cancelled'])
  })

  it('upcoming session: 540 minutes', () => {
    expect(
      countedMinutes([
        session('Direct therapy', '08:00', '16:00', { status: 'Scheduled' }),
        session('Supervision', '10:00', '11:00', { status: 'Scheduled' }),
      ]),
    ).toEqual([540])
  })

  it('two plans on one date: each plan forms a separate client-day', () => {
    const result = checkDailyCap([
      session('Direct therapy', '12:00', '17:00', { plan: 'Pecan Valley Care' }),
      session('Direct therapy', '08:00', '12:00'),
    ])
    expect(result.days.map((day) => [day.plan, day.countedMinutes])).toEqual([
      ['Bluebonnet Health Plan', 240],
      ['Pecan Valley Care', 300],
    ])
  })
})

describe('over-the-cap decision', () => {
  it('exactly at the cap: not over the cap', () => {
    const { days } = checkDailyCap([session('Direct therapy', '08:00', '16:00')])
    expect(days.map((day) => [day.countedMinutes, day.overMinutes, day.overCents])).toEqual([[480, 0, 0]])
    expect(totalsOverCap(days).daysOver).toBe(0)
  })

  it('over by a supervision session: 60 minutes over the cap', () => {
    const direct = session('Direct therapy', '08:00', '16:00')
    const supervision = session('Supervision', '10:00', '11:00')
    expect(checkDailyCap([direct, supervision]).days).toEqual([
      {
        date: '2026-11-02',
        clientId: 'C-001',
        plan: 'Bluebonnet Health Plan',
        capMinutes: 480,
        countedMinutes: 540,
        overMinutes: 60,
        overCents: 7000,
        sessions: [
          { session: direct, notCounted: null },
          { session: supervision, notCounted: null },
        ],
      },
    ])
  })
})

describe('amount over the cap', () => {
  it('one client-day: 75 minutes over the cap is 8750 cents', () => {
    const { days } = checkDailyCap([session('Direct therapy', '08:00', '16:00'), session('Supervision', '10:00', '11:15')])
    expect(days.map((day) => [day.overMinutes, day.overCents])).toEqual([[75, 8750]])
  })

  it('rounding and totals: 1167 cents per client-day, 2333 cents in total from 20 minutes', () => {
    const { days } = checkDailyCap([
      session('Direct therapy', '08:00', '16:10', { clientId: 'C-001' }),
      session('Direct therapy', '08:00', '16:10', { clientId: 'C-002' }),
    ])
    expect(days.map((day) => day.overCents)).toEqual([1167, 1167])
    expect(totalsOverCap(days)).toEqual({
      daysOver: 2,
      overMinutes: 20,
      overCents: 2333,
      daysOverByPlan: { 'Bluebonnet Health Plan': 2 },
    })
  })
})
