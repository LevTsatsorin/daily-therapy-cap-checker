import type { Service, Session } from '@/sessions'

export const NOT_COUNTED = { cancelled: 'cancelled', service: 'service' } as const

export type NotCounted = (typeof NOT_COUNTED)[keyof typeof NOT_COUNTED]

export type CapRule = { capMinutes: number | null; countedServices: readonly Service[] }

export type DayResult = {
  date: string
  clientId: string
  plan: string
  capMinutes: number
  countedMinutes: number
  overMinutes: number
  overCents: number
  sessions: { session: Session; notCounted: NotCounted | null }[]
}

export type CheckResult = { days: DayResult[]; plansNotChecked: string[]; sessionsNotChecked: number }
