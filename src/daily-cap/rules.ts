import type { CapRule } from '@/daily-cap/types'

export const PLAN_RULES: Record<string, CapRule> = {
  'Bluebonnet Health Plan': { capMinutes: 480, countedServices: ['Direct therapy', 'Supervision'] },
  'Pecan Valley Care': { capMinutes: 480, countedServices: ['Direct therapy', 'Supervision'] },
  'Gulf Coast Kids Plan': { capMinutes: 480, countedServices: ['Direct therapy', 'Supervision'] },
  'Texas Standard Medicaid': { capMinutes: null, countedServices: [] },
  'Hill Country Commercial': { capMinutes: null, countedServices: [] },
  'Prairie Employer Health': { capMinutes: null, countedServices: [] },
}

export const RATE_CENTS_PER_HOUR = 7000
