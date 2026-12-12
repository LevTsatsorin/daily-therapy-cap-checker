import { describe, expect, it } from 'vitest'

import type { DayResult } from '@/daily-cap'
import { sortDays } from '@/report/components/OverCapTable'
import { DAY_COLUMN, type DayColumnId, DEFAULT_SORT, nextSort, SORT_DIRECTION, type SortDirection } from '@/report/sort'

const day = (date: string, clientId: string, plan: string, capMinutes: number, countedMinutes: number, overCents: number): DayResult => ({
  date,
  clientId,
  plan,
  capMinutes,
  countedMinutes,
  overMinutes: countedMinutes - capMinutes,
  overCents,
  sessions: [],
})

// Every column puts these three in a different order.
const days = [
  day('2026-11-04', 'C-9', 'Pecan Valley Care', 480, 510, 3500),
  day('2026-11-02', 'C-10', 'Gulf Coast Kids Plan', 480, 600, 14000),
  day('2026-11-03', 'C-007', 'Bluebonnet Health Plan', 300, 540, 28000),
]

const clients = (sorted: readonly DayResult[]) => sorted.map((sortedDay) => sortedDay.clientId)

describe('sorting the list', () => {
  it.each<[DayColumnId, SortDirection, string[]]>([
    [DAY_COLUMN.date, SORT_DIRECTION.ascending, ['C-10', 'C-007', 'C-9']],
    [DAY_COLUMN.date, SORT_DIRECTION.descending, ['C-9', 'C-007', 'C-10']],
    [DAY_COLUMN.client, SORT_DIRECTION.ascending, ['C-007', 'C-9', 'C-10']],
    [DAY_COLUMN.client, SORT_DIRECTION.descending, ['C-10', 'C-9', 'C-007']],
    [DAY_COLUMN.plan, SORT_DIRECTION.ascending, ['C-007', 'C-10', 'C-9']],
    [DAY_COLUMN.plan, SORT_DIRECTION.descending, ['C-9', 'C-10', 'C-007']],
    [DAY_COLUMN.countedTime, SORT_DIRECTION.ascending, ['C-9', 'C-007', 'C-10']],
    [DAY_COLUMN.countedTime, SORT_DIRECTION.descending, ['C-10', 'C-007', 'C-9']],
    [DAY_COLUMN.timeOverTheCap, SORT_DIRECTION.ascending, ['C-9', 'C-10', 'C-007']],
    [DAY_COLUMN.timeOverTheCap, SORT_DIRECTION.descending, ['C-007', 'C-10', 'C-9']],
    [DAY_COLUMN.amountOverTheCap, SORT_DIRECTION.ascending, ['C-9', 'C-10', 'C-007']],
    [DAY_COLUMN.amountOverTheCap, SORT_DIRECTION.descending, ['C-007', 'C-10', 'C-9']],
  ])('by %s, %s: %j', (column, direction, expected) => {
    expect(clients(sortDays(days, { column, direction }))).toEqual(expected)
  })

  it('default order: date, earliest first', () => {
    expect(DEFAULT_SORT).toEqual({ column: DAY_COLUMN.date, direction: SORT_DIRECTION.ascending })
  })

  it('rows equal in the sorted column keep date order, then client, then plan, in both directions', () => {
    const equal = [
      day('2026-11-03', 'C-2', 'Pecan Valley Care', 480, 540, 7000),
      day('2026-11-02', 'C-10', 'Pecan Valley Care', 480, 540, 7000),
      day('2026-11-02', 'C-9', 'Pecan Valley Care', 480, 540, 7000),
      day('2026-11-02', 'C-9', 'Bluebonnet Health Plan', 480, 540, 7000),
      day('2026-11-05', 'C-1', 'Pecan Valley Care', 480, 600, 14000),
    ]
    const tiesInOrder = [
      ['2026-11-02', 'C-9', 'Bluebonnet Health Plan'],
      ['2026-11-02', 'C-9', 'Pecan Valley Care'],
      ['2026-11-02', 'C-10', 'Pecan Valley Care'],
      ['2026-11-03', 'C-2', 'Pecan Valley Care'],
    ]
    const keys = (sorted: readonly DayResult[]) => sorted.map((sortedDay) => [sortedDay.date, sortedDay.clientId, sortedDay.plan])
    expect(keys(sortDays(equal, { column: DAY_COLUMN.amountOverTheCap, direction: SORT_DIRECTION.ascending }))).toEqual([
      ...tiesInOrder,
      ['2026-11-05', 'C-1', 'Pecan Valley Care'],
    ])
    expect(keys(sortDays(equal, { column: DAY_COLUMN.amountOverTheCap, direction: SORT_DIRECTION.descending }))).toEqual([
      ['2026-11-05', 'C-1', 'Pecan Valley Care'],
      ...tiesInOrder,
    ])
  })

  it('the order does not depend on the order the rows came in, even for C-007 and C-7', () => {
    const sameValueClients = [
      day('2026-11-02', 'C-7', 'Pecan Valley Care', 480, 540, 7000),
      day('2026-11-02', 'C-007', 'Pecan Valley Care', 480, 540, 7000),
      ...days,
    ]
    for (const column of Object.values(DAY_COLUMN)) {
      for (const direction of Object.values(SORT_DIRECTION)) {
        const sort = { column, direction }
        expect(sortDays(sameValueClients.toReversed(), sort)).toEqual(sortDays(sameValueClients, sort))
      }
    }
    expect(clients(sortDays(sameValueClients, DEFAULT_SORT)).slice(0, 3)).toEqual(['C-007', 'C-7', 'C-10'])
  })

  it('a new heading sorts ascending; the same heading again reverses the direction', () => {
    const byAmount = nextSort(DEFAULT_SORT, DAY_COLUMN.amountOverTheCap)
    expect(byAmount).toEqual({ column: DAY_COLUMN.amountOverTheCap, direction: SORT_DIRECTION.ascending })
    expect(nextSort(byAmount, DAY_COLUMN.amountOverTheCap)).toEqual({ column: DAY_COLUMN.amountOverTheCap, direction: SORT_DIRECTION.descending })
    expect(nextSort(nextSort(byAmount, DAY_COLUMN.amountOverTheCap), DAY_COLUMN.amountOverTheCap)).toEqual(byAmount)
    expect(nextSort(DEFAULT_SORT, DAY_COLUMN.date)).toEqual({ column: DAY_COLUMN.date, direction: SORT_DIRECTION.descending })
  })
})
