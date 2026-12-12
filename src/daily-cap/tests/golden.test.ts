import { expect, it } from 'vitest'

import { checkDailyCap, daysOverCap, totalsOverCap } from '@/daily-cap'
import { readScheduleExport } from '@/sessions'
import sampleData from '@data/sessions.csv?raw'

it('golden file: the sample data gives 26 client-days, 2085 minutes and 243250 cents over the cap', () => {
  const { days, plansNotChecked, sessionsNotChecked } = checkDailyCap(readScheduleExport(sampleData).sessions)
  expect(totalsOverCap(days)).toEqual({
    daysOver: 26,
    overMinutes: 2085,
    overCents: 243250,
    daysOverByPlan: { 'Bluebonnet Health Plan': 14, 'Gulf Coast Kids Plan': 6, 'Pecan Valley Care': 6 },
  })
  expect(plansNotChecked).toEqual([])
  expect(sessionsNotChecked).toBe(0)
  expect(daysOverCap(days)).toHaveLength(26)
  expect(new Set(daysOverCap(days).map((day) => day.clientId)).size).toBe(10)
})
