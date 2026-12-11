/// <reference types="vite/client" />
import sampleData from '../../data/sessions.csv?raw'
import { expect, it } from 'vitest'
import { readScheduleExport } from '../sessions'
import { checkDailyCap, totalsOverCap } from './index'

it('golden file: the sample data gives 26 client-days, 2085 minutes and 243250 cents over the cap', () => {
  const { days, plansNotChecked } = checkDailyCap(readScheduleExport(sampleData).sessions)
  expect(totalsOverCap(days)).toEqual({
    daysOver: 26,
    overMinutes: 2085,
    overCents: 243250,
    daysOverByPlan: { 'Bluebonnet Health Plan': 14, 'Gulf Coast Kids Plan': 6, 'Pecan Valley Care': 6 },
  })
  expect(plansNotChecked).toEqual([])
  expect(new Set(days.filter((day) => day.overMinutes > 0).map((day) => day.clientId)).size).toBe(10)
})
