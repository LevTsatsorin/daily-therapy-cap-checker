import type { CapRule } from '@/daily-cap/types'
import { SERVICE } from '@/sessions'

export const PLAN_RULES: Record<string, CapRule> = {
  'Bluebonnet Health Plan': { capMinutes: 480, countedServices: [SERVICE.directTherapy, SERVICE.supervision] },
  'Pecan Valley Care': { capMinutes: 480, countedServices: [SERVICE.directTherapy, SERVICE.supervision] },
  'Gulf Coast Kids Plan': { capMinutes: 480, countedServices: [SERVICE.directTherapy, SERVICE.supervision] },
  'Texas Standard Medicaid': { capMinutes: null, countedServices: [] },
  'Hill Country Commercial': { capMinutes: null, countedServices: [] },
  'Prairie Employer Health': { capMinutes: null, countedServices: [] },
}

export const RATE_CENTS_PER_HOUR = 7000
