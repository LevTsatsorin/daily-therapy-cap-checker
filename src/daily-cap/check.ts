import type { Session } from '../sessions'
import { PLAN_RULES, RATE_CENTS_PER_HOUR } from './rules'
import type { CapRule, CheckResult, DayResult } from './types'

export type OverCapTotals = { daysOver: number; overMinutes: number; overCents: number; daysOverByPlan: Record<string, number> }

export function checkDailyCap(sessions: readonly Session[]): CheckResult {
  const days = new Map<string, DayResult>()
  const plansNotChecked = new Set<string>()
  for (const session of sessions) {
    const rule = ruleFor(session.plan)
    if (!rule) plansNotChecked.add(session.plan)
    if (!rule || rule.capMinutes === null) continue
    const key = `${session.date}\t${session.clientId}\t${session.plan}`
    const day = days.get(key) ?? {
      date: session.date,
      clientId: session.clientId,
      plan: session.plan,
      capMinutes: rule.capMinutes,
      countedMinutes: 0,
      overMinutes: 0,
      overCents: 0,
      sessions: [],
    }
    const notCounted = /^cancel/i.test(session.status) ? 'cancelled' : rule.countedServices.includes(session.service) ? null : 'service'
    day.sessions.push({ session, notCounted })
    if (!notCounted) day.countedMinutes += session.end - session.start
    day.overMinutes = Math.max(0, day.countedMinutes - day.capMinutes)
    day.overCents = cents(day.overMinutes)
    days.set(key, day)
  }
  return {
    days: [...days].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, day]) => day),
    plansNotChecked: [...plansNotChecked].sort(),
  }
}

export function totalsOverCap(days: readonly DayResult[]): OverCapTotals {
  const over = days.filter((d) => d.overMinutes > 0)
  const overMinutes = over.reduce((sum, d) => sum + d.overMinutes, 0)
  const daysOverByPlan: Record<string, number> = {}
  for (const d of over) daysOverByPlan[d.plan] = (daysOverByPlan[d.plan] ?? 0) + 1
  return { daysOver: over.length, overMinutes, overCents: cents(overMinutes), daysOverByPlan }
}

function ruleFor(plan: string): CapRule | undefined {
  return Object.hasOwn(PLAN_RULES, plan) ? PLAN_RULES[plan] : undefined
}

function cents(minutes: number): number {
  return Math.floor((minutes * RATE_CENTS_PER_HOUR + 30) / 60)
}
