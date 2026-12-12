import { PLAN_RULES, RATE_CENTS_PER_HOUR } from '@/daily-cap/rules'
import { type CapRule, type CheckResult, type DayResult, NOT_COUNTED } from '@/daily-cap/types'
import { MINUTES_PER_HOUR, type Session } from '@/sessions'

export type OverCapTotals = { daysOver: number; overMinutes: number; overCents: number; daysOverByPlan: Record<string, number> }

const planName = (plan: string): string => {
  const typed = plan.trim()
  return Object.keys(PLAN_RULES).find((name) => name.toLowerCase() === typed.toLowerCase()) ?? typed
}

export const ruleFor = (plan: string): CapRule | undefined => {
  const name = planName(plan)
  return Object.hasOwn(PLAN_RULES, name) ? PLAN_RULES[name] : undefined
}

const cents = (minutes: number): number => Math.floor((minutes * RATE_CENTS_PER_HOUR + MINUTES_PER_HOUR / 2) / MINUTES_PER_HOUR)

export const checkDailyCap = (sessions: readonly Session[]): CheckResult => {
  const days = new Map<string, DayResult>()
  const plansNotChecked = new Set<string>()
  let sessionsNotChecked = 0
  for (const session of sessions) {
    const plan = planName(session.plan)
    const rule = ruleFor(plan)
    if (!rule) {
      plansNotChecked.add(plan)
      sessionsNotChecked += 1
    }
    if (!rule || rule.capMinutes === null) continue
    const key = `${session.date}\t${session.clientId}\t${plan}`
    const day = days.get(key) ?? {
      date: session.date,
      clientId: session.clientId,
      plan,
      capMinutes: rule.capMinutes,
      countedMinutes: 0,
      overMinutes: 0,
      overCents: 0,
      sessions: [],
    }
    const notCounted = /^cancel/i.test(session.status) ? NOT_COUNTED.cancelled : rule.countedServices.includes(session.service) ? null : NOT_COUNTED.service
    day.sessions.push({ session, notCounted })
    if (!notCounted) day.countedMinutes += session.end - session.start
    day.overMinutes = Math.max(0, day.countedMinutes - day.capMinutes)
    day.overCents = cents(day.overMinutes)
    days.set(key, day)
  }
  return {
    days: [...days].sort(([leftKey], [rightKey]) => (leftKey < rightKey ? -1 : 1)).map(([, day]) => day),
    plansNotChecked: [...plansNotChecked].sort(),
    sessionsNotChecked,
  }
}

export const daysOverCap = (days: readonly DayResult[]): DayResult[] => days.filter((day) => day.overMinutes > 0)

export const totalsOverCap = (days: readonly DayResult[]): OverCapTotals => {
  const over = daysOverCap(days)
  const overMinutes = over.reduce((sum, day) => sum + day.overMinutes, 0)
  const daysOverByPlan: Record<string, number> = {}
  for (const day of over) daysOverByPlan[day.plan] = (daysOverByPlan[day.plan] ?? 0) + 1
  return { daysOver: over.length, overMinutes, overCents: cents(overMinutes), daysOverByPlan }
}
