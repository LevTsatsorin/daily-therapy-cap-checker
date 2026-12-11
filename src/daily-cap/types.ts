import type { Service, Session } from '../sessions'

export type CapRule = { capMinutes: number | null; countedServices: readonly Service[] }

export type DayResult = {
  date: string
  clientId: string
  plan: string
  capMinutes: number
  countedMinutes: number
  overMinutes: number
  overCents: number
  sessions: { session: Session; notCounted: 'cancelled' | 'service' | null }[]
}

export type CheckResult = { days: DayResult[]; plansNotChecked: string[] }
