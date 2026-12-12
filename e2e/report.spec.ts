import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const COLUMNS = ['session_id', 'date', 'client_id', 'plan', 'service', 'provider_id', 'provider_role', 'start_time', 'end_time', 'status']
const HEADER = COLUMNS.join(',')
const FILE_LABEL = 'CSV export from the scheduling tool'
const SAMPLE_LABEL = 'Sample data · 2–27 Nov 2026'
const AMOUNT_NOTE = 'what the plans will refuse, at $70 an hour'
const SAMPLE_TOTALS = ['26', '34 h 45 min', '$2,432.50', AMOUNT_NOTE]
const CAP_DEFINITION = 'Daily cap: the most therapy time a plan pays for one client on one date (8 h).'

const row = (id: string, date: string, client: string, plan: string, service: string, start: string, end: string, status = 'Scheduled'): string => {
  const provider = service.toLowerCase() === 'supervision' ? 'B-01,Supervisor' : 'T-01,Therapist'
  return [id, date, client, plan, service, provider, start, end, status].join(',')
}

const chooseFile = (page: Page, name: string, lines: readonly string[]) =>
  page.getByLabel(FILE_LABEL, { exact: true }).setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(`${lines.join('\n')}\n`) })

const fileChoice = (page: Page) => page.getByRole('region', { name: 'Check an upcoming schedule' })
const results = (page: Page) => page.getByRole('region', { name: 'Over the cap', exact: true })
// The label for the data shown is the first status in the results, before any warning or notice.
const fileShown = (page: Page) => results(page).getByRole('status').first()
const noDataLabel = async (page: Page) => {
  await expect(results(page)).toHaveCount(0)
  await expect(page.getByText('Sample data')).toHaveCount(0)
}
const overCapTable = (page: Page) => page.getByRole('table', { name: /client-days over the cap/i })
const dayRows = (page: Page) => overCapTable(page).locator('tbody').getByRole('row')
const WARNING_WASH = 'rgb(253, 244, 228)'
// Shown at once: no retrying beyond one frame or two.
const AT_ONCE = { timeout: 100 }
const notice = (page: Page, heading: string) => page.locator('[role="status"], [role="alert"]').filter({ has: page.getByRole('heading', { name: heading, exact: true }) })
const fileNotRead = (page: Page) => page.getByRole('alert').filter({ has: page.getByRole('heading', { name: 'File not read', exact: true }) })
// A file the browser fails to read as text.
const chooseUnreadableFile = async (page: Page, name: string) => {
  await page.evaluate(() => {
    File.prototype.text = () => Promise.reject(new Error('unreadable'))
  })
  await chooseFile(page, name, [HEADER])
}
const DOWNLOAD_LABEL = 'Download CSV'
const CSV_HEADER = 'date,client_id,plan,counted_minutes,minutes_over_the_cap,amount_over_the_cap'
const BYTE_ORDER_MARK = Buffer.from([0xef, 0xbb, 0xbf])
// Clicks the download and reads the file: its suggested name, raw bytes and lines without the byte-order mark.
const downloadList = async (page: Page, press?: 'Enter') => {
  const downloaded = page.waitForEvent('download')
  if (press) await page.keyboard.press(press)
  else await page.getByRole('button', { name: DOWNLOAD_LABEL }).click()
  const download = await downloaded
  const bytes = await readFile(await download.path())
  return { name: download.suggestedFilename(), bytes, lines: bytes.subarray(BYTE_ORDER_MARK.length).toString('utf8').split('\r\n') }
}
const columnHeader = (page: Page, name: string) => overCapTable(page).getByRole('columnheader', { name, exact: true })
const SORT_HEADINGS = ['Date', 'Client', 'Plan', 'Counted time', 'Time over the cap', 'Amount over the cap']

// Date, client, plan and amount in cents of each listed client-day, top to bottom.
const listedDays = (page: Page) =>
  dayRows(page).evaluateAll((rows) =>
    rows.map((row) => {
      const cells = [...row.children].map((cell) => cell.textContent ?? '')
      return { date: row.querySelector('time')?.getAttribute('datetime') ?? '', client: cells[1], plan: cells[2], cents: Math.round(Number(cells[5]?.replace(/[$,]/g, '')) * 100) }
    }),
  )

const expectTwoColumnsAlignedToTable = async (page: Page, width: number) => {
  const file = await fileChoice(page).boundingBox()
  const rules = await page.getByRole('region', { name: 'How the check counts' }).boundingBox()
  const table = await page.getByRole('region', { name: /client-days over the cap/i }).boundingBox()
  if (!file || !rules || !table) throw new Error('file choice, rules or table not on the page')
  if (width >= 1024) {
    expect(file.y).toBeCloseTo(rules.y, 0)
    expect(file.x).toBeCloseTo(table.x, 0)
    expect(rules.x + rules.width).toBeCloseTo(table.x + table.width, 0)
  } else {
    expect(rules.y).toBeGreaterThanOrEqual(file.y + file.height)
  }
}

const expectTotals = async (table: Locator, totals: readonly (readonly [string, string])[]) => {
  const rows = table.locator('tfoot').getByRole('row')
  await expect(rows).toHaveCount(totals.length)
  for (const [index, [label, value]] of totals.entries()) {
    await expect(rows.nth(index).getByRole('rowheader')).toHaveText(label)
    await expect(rows.nth(index).getByRole('cell')).toHaveText(value)
  }
}

// The table of client-days, with an open day and its six-column sessions table, fits its box without scrolling sideways.
const expectTableFits = async (page: Page) => {
  const region = page.getByRole('region', { name: /client-days over the cap/i })
  expect(await region.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
}

// Chips on neighbouring lines of a wrapped message neither touch nor overlap.
const expectChipsApart = async (text: Locator) => {
  const boxes = await text.locator('code').evaluateAll((codes) => codes.flatMap((code) => [...code.getClientRects()].map(({ top, bottom }) => ({ top, bottom }))))
  for (const upper of boxes) {
    for (const lower of boxes.filter((box) => box.top > upper.top + 1)) expect(lower.top).toBeGreaterThan(upper.bottom)
  }
  expect(new Set(boxes.map((box) => Math.round(box.top))).size).toBeGreaterThan(1)
}

const expectNoViolationsAndNoSidewaysScroll = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  expect(violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
}

const fullDay = [
  HEADER,
  row('U-1', '2026-12-14', 'C-201', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '16:00'),
  row('U-2', '2026-12-14', 'C-201', 'Bluebonnet Health Plan', 'Supervision', '10:00', '11:00'),
  row('U-3', '2026-12-14', 'C-201', 'Bluebonnet Health Plan', 'Group session', '16:00', '17:00'),
  row('U-4', '2026-12-14', 'C-201', 'Bluebonnet Health Plan', 'Direct therapy', '17:00', '18:00', 'Cancelled'),
]

const partlyBad = [
  ...fullDay,
  row('U-5', '2026-12-14', 'C-202', 'Lone Star Health', 'Direct therapy', '08:00', '18:00'),
  row('U-6', '2026-12-15', 'C-203', 'Pecan Valley Care', 'Direct therapy', '10:00', '09:00'),
]

const nothingOver = [
  HEADER,
  row('U-1', '2026-12-14', 'C-601', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '15:00'),
  row('U-2', '2026-12-14', 'C-601', 'Bluebonnet Health Plan', 'Supervision', '10:00', '11:00'),
  row('U-3', '2026-12-15', 'C-602', 'Pecan Valley Care', 'Direct therapy', '08:00', '16:00'),
  row('U-4', '2026-12-15', 'C-603', 'Texas Standard Medicaid', 'Direct therapy', '08:00', '18:00'),
]

const otherDates = [
  HEADER,
  row('U-1', '11/2/2026', 'C-701', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '16:00'),
  row('U-2', '11/2/2026', 'C-701', 'Bluebonnet Health Plan', 'Supervision', '10:00', '11:00'),
  row('U-3', '11/3/2026', 'C-702', 'Pecan Valley Care', 'Direct therapy', '08:00', '17:00'),
]

const noPlanColumn = [
  COLUMNS.filter((column) => column !== 'plan').join(','),
  'U-1,2026-12-14,C-801,Direct therapy,T-01,Therapist,08:00,16:00,Scheduled',
]

const twoPlans = [
  HEADER,
  row('U-1', '2026-11-03', 'C-007', 'Bluebonnet Health Plan', 'Direct therapy', '08:30', '16:30'),
  row('U-2', '2026-11-03', 'C-007', 'Bluebonnet Health Plan', 'Supervision', '11:00', '13:00'),
  row('U-3', '2026-12-15', 'C-902', 'Pecan Valley Care', 'Direct therapy', '08:00', '16:30'),
]

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test.describe('over-cap-report', () => {
  test('Sample data: labelled as sample data with the dates it covers, summary and table of every client-day over the cap', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Daily cap checker' })).toBeVisible()
    await expect(fileShown(page)).toHaveText(SAMPLE_LABEL)
    await expect(results(page).getByText(CAP_DEFINITION, { exact: true })).toBeVisible()
    await expect(page.getByRole('definition')).toHaveText(SAMPLE_TOTALS)
    await expect(page.getByText(AMOUNT_NOTE, { exact: true })).toBeVisible()

    const table = overCapTable(page)
    const rows = table.getByRole('row')
    await expect(rows).toHaveCount(27)
    const dates = await table.locator('tbody time').evaluateAll((els) => els.map((el) => el.getAttribute('datetime') ?? ''))
    expect(dates).toHaveLength(26)
    expect(dates).toEqual([...dates].sort())
    await expect(rows.nth(1).getByRole('cell').first()).toHaveText('Mon 2 Nov 2026')
  })

  test('One plan: table and summary cover that plan only', async ({ page }) => {
    await page.getByRole('combobox', { name: 'Plan' }).selectOption({ label: 'Bluebonnet Health Plan' })
    const table = page.getByRole('table', { name: /Bluebonnet Health Plan client-days over the cap/ })
    await expect(table.locator('tbody').getByRole('row')).toHaveCount(14)
    await expect(table.locator('tbody td:nth-child(3)')).toHaveText(Array(14).fill('Bluebonnet Health Plan'))
    await expect(page.getByRole('definition')).toHaveText(['14', '21 h 30 min', '$1,505.00', AMOUNT_NOTE])

    await page.getByRole('combobox', { name: 'Plan' }).selectOption({ label: 'All plans' })
    await expect(page.getByRole('definition')).toHaveText(SAMPLE_TOTALS)
  })

  test('Nothing over the cap: says so in words with the number of client-days on plans with a daily cap checked, and shows no table', async ({ page }) => {
    await chooseFile(page, 'quiet-week.csv', nothingOver)
    await expect(fileShown(page)).toHaveText('quiet-week.csv · 14–15 Dec 2026')
    await expect(page.getByText('No client-day is over the cap. 2 client-days on plans with a daily cap were checked.')).toBeVisible()
    await expect(page.getByRole('table')).toHaveCount(0)
    await expect(page.getByRole('button', { name: DOWNLOAD_LABEL })).toHaveCount(0)
    await expect(page.getByRole('definition')).toHaveCount(0)
  })

  test('Nothing to check: a file with no client-day on a plan with a daily cap gets no all-clear', async ({ page }) => {
    await chooseFile(page, 'no-daily-cap.csv', [
      HEADER,
      row('U-1', '2026-12-14', 'C-611', 'Texas Standard Medicaid', 'Direct therapy', '08:00', '18:00'),
      row('U-2', '2026-12-14', 'C-612', 'Lone Star Health', 'Direct therapy', '08:00', '18:00'),
    ])
    await expect(fileShown(page)).toHaveText('no-daily-cap.csv · 14 Dec 2026')
    await expect(page.getByText('No client-day on a plan with a daily cap was in the file, so nothing was checked against a daily cap.')).toBeVisible()
    await expect(page.getByText('No client-day is over the cap')).toHaveCount(0)
    await expect(notice(page, 'Not checked').locator('p')).toHaveText('1 session on Lone Star Health: it has no cap rule.')
    await expect(page.getByRole('table')).toHaveCount(0)
    await expect(page.getByRole('button', { name: DOWNLOAD_LABEL })).toHaveCount(0)
  })

  test('Supervision on a full day: the detail totals counted time 9 h against the daily cap of 8 h, marks the Group session as not counted because only Direct therapy and Supervision count and the cancelled session as cancelled, and says 1 h must come off the day by shortening or moving Direct therapy or Supervision', async ({ page }) => {
    await chooseFile(page, 'full-day.csv', fullDay)
    await expect(dayRows(page)).toHaveCount(1)
    await expect(dayRows(page).getByRole('cell')).toHaveText(['Mon 14 Dec 2026', 'C-201', 'Bluebonnet Health Plan', '9 h', '1 h', '$70.00'])

    const button = page.getByRole('button', { name: 'Sessions for C-201 on Mon 14 Dec 2026' })
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    const detail = page.locator(`#${await button.getAttribute('aria-controls')}`)
    const action = detail.getByText('1 h must come off this day: shorten or move Direct therapy or Supervision.', { exact: true })
    await expect(action).toBeVisible()
    await expect(action.locator('strong')).toHaveText('1 h')
    const table = page.getByRole('table', { name: 'Sessions for C-201 on Mon 14 Dec 2026, in time order' })
    await expect(table.locator('caption [aria-hidden="true"]')).toHaveText('Sessions')
    await expect(table.getByRole('columnheader')).toHaveText(['Service', 'Provider', 'Start', 'End', 'Status', 'Counted time'])
    const sessions = table.locator('tbody').getByRole('row')
    await expect(sessions).toHaveCount(4)
    await expect(sessions.nth(0).getByRole('cell')).toHaveText(['Direct therapy', 'T-01, Therapist', '08:00', '16:00', 'Scheduled', '8 h'])
    await expect(sessions.nth(1).getByRole('cell')).toHaveText(['Supervision', 'B-01, Supervisor', '10:00', '11:00', 'Scheduled', '1 h'])
    await expect(sessions.nth(2).getByRole('cell')).toHaveText(['Group session', 'T-01, Therapist', '16:00', '17:00', 'Scheduled', /not counted: only Direct therapy and Supervision count/])
    await expect(sessions.nth(3).getByRole('cell')).toHaveText(['Direct therapy', 'T-01, Therapist', '17:00', '18:00', 'Cancelled', /not counted: cancelled/])
    await expectTotals(table, [
      ['Counted time', '9 h'],
      ['Daily cap', '\u2212 8 h'],
      ['Over the cap', '1 h'],
    ])
    const result = table.locator('tfoot').getByRole('row').last().getByRole('cell')
    expect(await result.evaluate((cell) => getComputedStyle(cell, '::before').borderTopStyle)).toBe('solid')
  })

  test('Day detail: C-007 on Tue 3 Nov 2026 opens and closes by keyboard, with the time to come off and its sessions in time order', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' })
    const sessions = page.getByRole('table', { name: 'Sessions for C-007 on Tue 3 Nov 2026, in time order' })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(sessions).toHaveCount(0)

    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    const detail = page.locator(`#${await button.getAttribute('aria-controls')}`)
    const action = detail.getByText('2 h must come off this day: shorten or move Direct therapy or Supervision.', { exact: true })
    await expect(action).toBeVisible()
    await expect(action.locator('strong')).toHaveText('2 h')
    const rows = sessions.locator('tbody').getByRole('row')
    await expect(rows).toHaveCount(2)
    await expect(rows.nth(0).getByRole('cell')).toHaveText(['Direct therapy', 'T-09, Therapist', '08:30', '16:30', 'Completed', '8 h'])
    await expect(rows.nth(1).getByRole('cell')).toHaveText(['Supervision', 'B-10, Supervisor', '11:00', '13:00', 'Completed', '2 h'])
    await expectTotals(sessions, [
      ['Counted time', '10 h'],
      ['Daily cap', '\u2212 8 h'],
      ['Over the cap', '2 h'],
    ])

    await page.keyboard.press('Space')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(sessions).toHaveCount(0)
  })

  test('Several open days: two neighbouring days open at once both stay open, each with its own sessions and totals', async ({ page }) => {
    const first = page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' })
    const second = page.getByRole('button', { name: 'Sessions for C-009 on Tue 3 Nov 2026' })
    await first.click()
    await second.click()
    await expect(first).toHaveAttribute('aria-expanded', 'true')
    await expect(second).toHaveAttribute('aria-expanded', 'true')

    const firstPanel = page.locator(`#${await first.getAttribute('aria-controls')}`)
    const secondPanel = page.locator(`#${await second.getAttribute('aria-controls')}`)
    await expect(firstPanel.getByRole('table')).toHaveAccessibleName('Sessions for C-007 on Tue 3 Nov 2026, in time order')
    await expect(secondPanel.getByRole('table')).toHaveAccessibleName('Sessions for C-009 on Tue 3 Nov 2026, in time order')
    await expect(firstPanel.getByText('2 h must come off this day: shorten or move Direct therapy or Supervision.', { exact: true })).toBeVisible()
    await expect(secondPanel.getByText('30 min must come off this day: shorten or move Direct therapy or Supervision.', { exact: true })).toBeVisible()
    await expectTotals(firstPanel.getByRole('table'), [
      ['Counted time', '10 h'],
      ['Daily cap', '\u2212 8 h'],
      ['Over the cap', '2 h'],
    ])
    await expectTotals(secondPanel.getByRole('table'), [
      ['Counted time', '8 h 30 min'],
      ['Daily cap', '\u2212 8 h'],
      ['Over the cap', '30 min'],
    ])

    await first.click()
    await expect(first).toHaveAttribute('aria-expanded', 'false')
    await expect(firstPanel).toHaveCount(0)
    await expect(second).toHaveAttribute('aria-expanded', 'true')
    await expect(secondPanel.getByRole('table')).toBeVisible()
  })

  test('Day detail by row: a click anywhere on the row opens and closes it, the button toggles once per click and by keyboard, and selecting text does not toggle', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' })
    const row = dayRows(page).filter({ has: button })
    const sessions = page.getByRole('table', { name: 'Sessions for C-007 on Tue 3 Nov 2026, in time order' })
    await expect(row).not.toHaveAttribute('tabindex')
    await expect(row).not.toHaveAttribute('role', 'button')

    await row.getByRole('cell', { name: 'Bluebonnet Health Plan' }).click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(sessions).toBeVisible()
    await sessions.getByRole('cell', { name: 'B-10, Supervisor' }).click()
    await page.getByText('2 h must come off this day: shorten or move Direct therapy or Supervision.', { exact: true }).click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await row.getByRole('cell', { name: '$140.00' }).click()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(sessions).toHaveCount(0)

    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'false')

    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Space')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'Sessions for C-009 on Tue 3 Nov 2026' })).toBeFocused()

    const plan = await row.getByRole('cell', { name: 'Bluebonnet Health Plan' }).boundingBox()
    if (!plan) throw new Error('plan cell not on the page')
    await page.mouse.move(plan.x + 4, plan.y + plan.height / 2)
    await page.mouse.down()
    await page.mouse.move(plan.x + plan.width - 4, plan.y + plan.height / 2, { steps: 5 })
    await page.mouse.up()
    expect(await page.evaluate(() => window.getSelection()?.toString() ?? '')).not.toBe('')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  test('Reader asks why a day is flagged: the rule statement explains the supervision rule and the plans with no daily cap, which are never listed', async ({ page }) => {
    const rules = page.getByRole('region', { name: 'How the check counts' })
    await expect(rules.getByText('a supervisor’s time inside a therapist’s session counts on top of the therapist’s time')).toBeVisible()
    const fullStatement = rules.getByRole('list')
    await expect(fullStatement).toBeHidden()

    await rules.getByText('All rules the check uses').focus()
    await page.keyboard.press('Enter')
    await expect(fullStatement).toBeVisible()
    for (const text of [
      'Bluebonnet Health Plan, Pecan Valley Care, and Gulf Coast Kids Plan have a daily cap of 8 h',
      'On these plans only Direct therapy and Supervision count toward the daily cap.',
      'Each session counts in full, so a supervisor’s time inside a therapist’s session counts as well.',
      'Cancelled sessions do not count.',
      'Texas Standard Medicaid, Hill Country Commercial, and Prairie Employer Health have no daily cap, so client-days on them are never listed, however long.',
      '$70 an hour',
    ]) {
      await expect(fullStatement).toContainText(text)
    }

    await chooseFile(page, 'why.csv', [
      HEADER,
      row('U-1', '2026-12-14', 'C-501', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '16:00'),
      row('U-2', '2026-12-14', 'C-501', 'Bluebonnet Health Plan', 'Supervision', '10:00', '11:00'),
      row('U-3', '2026-12-14', 'C-502', 'Texas Standard Medicaid', 'Direct therapy', '08:00', '18:00'),
    ])
    await expect(fileShown(page)).toHaveText('why.csv · 14 Dec 2026')
    await expect(dayRows(page)).toHaveCount(1)
    await expect(dayRows(page).getByRole('cell')).toHaveText(['Mon 14 Dec 2026', 'C-501', 'Bluebonnet Health Plan', '9 h', '1 h', '$70.00'])
    await expect(overCapTable(page)).not.toContainText('Texas Standard Medicaid')
    await expect(notice(page, 'Not checked')).toHaveCount(0)
  })

  test('New plan in an export: a notice headed Not checked names the plan in bold and says how many sessions were not checked, across the page column, on the warning background', async ({ page }) => {
    await chooseFile(page, 'new-plan.csv', partlyBad)
    const notChecked = notice(page, 'Not checked')
    await expect(notChecked).toHaveAttribute('role', 'status')
    await expect(notChecked.getByRole('heading')).toHaveText('Not checked')
    await expect(notChecked.locator('p')).toHaveText('1 session on Lone Star Health: it has no cap rule.')
    await expect(notChecked.locator('p strong')).toHaveText(['Lone Star Health'])
    await expect(notChecked.locator('p')).toHaveCSS('font-weight', '400')
    await expect(notChecked).toHaveCSS('background-color', WARNING_WASH)
    await expect(notice(page, '1 row was left out of the check, so client-days over the cap may be missing.')).toHaveCSS('background-color', WARNING_WASH)
    const noticeBox = await notChecked.boundingBox()
    const resultsBox = await results(page).boundingBox()
    if (!noticeBox || !resultsBox) throw new Error('notice or results not on the page')
    expect(noticeBox.width).toBeCloseTo(resultsBox.width, 0)
    await expect(overCapTable(page)).not.toContainText('Lone Star Health')
  })

  test('Sessions not checked: two plans without a cap rule are named in one notice with the number of their sessions, cancelled included', async ({ page }) => {
    await chooseFile(page, 'two-new-plans.csv', [
      HEADER,
      row('U-1', '2026-12-14', 'C-211', 'Red River Health', 'Direct therapy', '08:00', '12:00'),
      row('U-2', '2026-12-14', 'C-211', 'Red River Health', 'Supervision', '09:00', '10:00', 'Cancelled'),
      row('U-3', '2026-12-15', 'C-212', 'Lone Star Health', 'Direct therapy', '08:00', '18:00'),
      row('U-4', '2026-12-15', 'C-213', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '16:00'),
    ])
    await expect(notice(page, 'Not checked').locator('p')).toHaveText('3 sessions on Lone Star Health and Red River Health: they have no cap rule.')
    await expect(notice(page, 'Not checked').locator('p strong')).toHaveText(['Lone Star Health', 'Red River Health'])
  })

  test('File that could not be read: an error headed File not read names the file as code, and the results shown have not changed', async ({ page }) => {
    await chooseUnreadableFile(page, 'locked.csv')
    const error = fileChoice(page).getByRole('alert')
    await expect(error.getByRole('heading')).toHaveText('File not read')
    await expect(error.locator('p')).toHaveText('locked.csv could not be read. The results shown have not changed.')
    await expect(error.locator('p code')).toHaveText(['locked.csv'])
    await expect(fileShown(page)).toHaveText(SAMPLE_LABEL)
    await expect(dayRows(page)).toHaveCount(26)
  })

  test('Not counted session: the cell says not counted; at 1280 px the reason shows at once on hover and on keyboard focus, stays while the pointer is on it, Escape hides it, screen readers get it once; at 375 px it is on the card with no tab stop', async ({ page }) => {
    await chooseFile(page, 'full-day.csv', fullDay)
    const dayButton = page.getByRole('button', { name: 'Sessions for C-201 on Mon 14 Dec 2026' })
    await dayButton.click()
    const sessions = page.getByRole('table', { name: 'Sessions for C-201 on Mon 14 Dec 2026, in time order' }).locator('tbody').getByRole('row')
    const reasons = [
      [sessions.nth(2).getByRole('cell').last(), 'only Direct therapy and Supervision count'],
      [sessions.nth(3).getByRole('cell').last(), 'cancelled'],
    ] as const
    const mark = (cell: Locator) => cell.getByText('not counted', { exact: true })
    const tip = (cell: Locator, reason: string) => cell.getByText(reason, { exact: true })
    const fullWidth = async (cell: Locator, reason: string) => (await cell.getByText(`not counted: ${reason}`, { exact: true }).boundingBox())?.width ?? 0
    for (const [cell, reason] of reasons) {
      await expect(cell).toHaveAccessibleName(`not counted: ${reason}`)
      await expect(cell).toHaveAccessibleDescription('')
      await expect(cell.locator('[title]')).toHaveCount(0)
      await expect(mark(cell)).toBeVisible()
      expect(await fullWidth(cell, reason)).toBeLessThanOrEqual(1)
      await expect(tip(cell, reason)).toBeHidden()

      await mark(cell).hover()
      await expect(tip(cell, reason)).toBeVisible(AT_ONCE)
      const box = await tip(cell, reason).boundingBox()
      const region = await page.getByRole('region', { name: /client-days over the cap/i }).boundingBox()
      if (!box || !region) throw new Error('reason or table not on the page')
      expect(box.x).toBeGreaterThanOrEqual(region.x)
      expect(box.x + box.width).toBeLessThanOrEqual(region.x + region.width)
      expect(box.y).toBeGreaterThanOrEqual(region.y)
      await tip(cell, reason).hover()
      await expect(tip(cell, reason)).toBeVisible(AT_ONCE)
      await page.mouse.move(0, 0)
      await expect(tip(cell, reason)).toBeHidden()

      await mark(cell).hover()
      await expect(tip(cell, reason)).toBeVisible(AT_ONCE)
      await page.keyboard.press('Escape')
      await expect(tip(cell, reason)).toBeHidden()
      await page.mouse.move(0, 0)
    }

    await dayButton.focus()
    for (const [cell, reason] of reasons) {
      await page.keyboard.press('Tab')
      await expect(cell.locator('[tabindex="0"]')).toBeFocused()
      await expect(tip(cell, reason)).toBeVisible(AT_ONCE)
    }
    const [lastCell, lastReason] = reasons[1]
    await page.keyboard.press('Escape')
    await expect(tip(lastCell, lastReason)).toBeHidden()
    await expect(lastCell.locator('[tabindex="0"]')).toBeFocused()

    await page.setViewportSize({ width: 375, height: 900 })
    for (const [cell, reason] of reasons) {
      await expect(cell).toHaveAccessibleName(`not counted: ${reason}`)
      await expect(cell.locator('[tabindex]')).toHaveCount(0)
      await expect(mark(cell)).toBeHidden()
      await expect(tip(cell, reason)).toBeHidden()
      expect(await fullWidth(cell, reason)).toBeGreaterThan(100)
    }
  })

  test('Not counted first session at 641 px: the reason opens above the mark inside the table, without scrolling the table', async ({ page }) => {
    await page.setViewportSize({ width: 641, height: 900 })
    await chooseFile(page, 'early-cancel.csv', [
      HEADER,
      row('U-1', '2026-12-14', 'C-221', 'Bluebonnet Health Plan', 'Direct therapy', '07:00', '08:00', 'Cancelled'),
      row('U-2', '2026-12-14', 'C-221', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '16:00'),
      row('U-3', '2026-12-14', 'C-221', 'Bluebonnet Health Plan', 'Supervision', '10:00', '11:00'),
    ])
    await page.getByRole('button', { name: 'Sessions for C-221 on Mon 14 Dec 2026' }).click()
    const cell = page.getByRole('table', { name: /Sessions for C-221/ }).locator('tbody').getByRole('row').first().getByRole('cell').last()
    await cell.getByText('not counted', { exact: true }).hover()
    const tip = cell.getByText('cancelled', { exact: true })
    await expect(tip).toBeVisible(AT_ONCE)
    const regionLocator = page.getByRole('region', { name: /client-days over the cap/i })
    const region = await regionLocator.boundingBox()
    const box = await tip.boundingBox()
    if (!region || !box) throw new Error('table or reason not on the page')
    expect(box.x).toBeGreaterThanOrEqual(region.x)
    expect(box.y).toBeGreaterThanOrEqual(region.y)
    expect(box.x + box.width).toBeLessThanOrEqual(region.x + region.width)
    expect(await regionLocator.evaluate((element) => element.scrollHeight <= element.clientHeight && element.scrollWidth <= element.clientWidth)).toBe(true)
  })

  test('Sort by amount: the heading sorts smallest first, then largest first, and says which; equal amounts keep date order, then client; the plan filter keeps the order', async ({ page }) => {
    const sorted = page.locator('thead th[aria-sort]')
    const amount = columnHeader(page, 'Amount over the cap')
    await expect(sorted).toHaveCount(1)
    await expect(columnHeader(page, 'Date')).toHaveAttribute('aria-sort', 'ascending')
    await expect(columnHeader(page, 'Date').locator('[aria-hidden="true"]')).toBeVisible()
    await expect(amount.locator('[aria-hidden="true"]')).toBeHidden()
    const inDateOrder = await listedDays(page)
    expect(inDateOrder).toHaveLength(26)
    const headingBoxes = () => overCapTable(page).locator('thead th').evaluateAll((cells) => cells.map((cell) => cell.getBoundingClientRect().toJSON()))
    const boxesBefore = await headingBoxes()

    await amount.getByRole('button').click()
    await expect(amount).toHaveAttribute('aria-sort', 'ascending')
    await expect(sorted).toHaveCount(1)
    await expect(amount.locator('[aria-hidden="true"]')).toHaveText('↑')
    await expect(amount.locator('[aria-hidden="true"]')).toBeVisible()
    await expect(columnHeader(page, 'Date').locator('[aria-hidden="true"]')).toBeHidden()
    await expect.poll(() => listedDays(page)).toEqual(inDateOrder.toSorted((left, right) => left.cents - right.cents))
    expect(await headingBoxes()).toEqual(boxesBefore)

    await amount.getByRole('button').click()
    await expect(amount).toHaveAttribute('aria-sort', 'descending')
    await expect(sorted).toHaveCount(1)
    await expect(amount.locator('[aria-hidden="true"]')).toHaveText('↓')
    const largestFirst = inDateOrder.toSorted((left, right) => right.cents - left.cents)
    await expect.poll(() => listedDays(page)).toEqual(largestFirst)
    expect(await headingBoxes()).toEqual(boxesBefore)

    await page.getByRole('combobox', { name: 'Plan' }).selectOption({ label: 'Bluebonnet Health Plan' })
    await expect(amount).toHaveAttribute('aria-sort', 'descending')
    await expect.poll(() => listedDays(page)).toEqual(largestFirst.filter((day) => day.plan === 'Bluebonnet Health Plan'))
  })

  test('Open day survives sorting: a day detail open before sorting by another column is still open', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' })
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    const dayButtons = () => page.getByRole('button', { name: /^Sessions for / }).evaluateAll((buttons) => buttons.map((each) => each.getAttribute('aria-label')))
    const placeBefore = (await dayButtons()).indexOf('Sessions for C-007 on Tue 3 Nov 2026')

    await columnHeader(page, 'Client').getByRole('button').click()
    await expect(columnHeader(page, 'Client')).toHaveAttribute('aria-sort', 'ascending')
    await expect.poll(async () => (await dayButtons()).indexOf('Sessions for C-007 on Tue 3 Nov 2026')).not.toBe(placeBefore)
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    const detail = page.locator(`#${await button.getAttribute('aria-controls')}`)
    await expect(detail.getByRole('table', { name: 'Sessions for C-007 on Tue 3 Nov 2026, in time order' })).toBeVisible()
  })

  test('Sorting at 375 px: the cards offer no sorting, are in date order, and Tab goes from the list straight to the first day', async ({ page }) => {
    const inDateOrder = await listedDays(page)
    await columnHeader(page, 'Amount over the cap').getByRole('button').click()
    await expect(columnHeader(page, 'Amount over the cap')).toHaveAttribute('aria-sort', 'ascending')

    await page.setViewportSize({ width: 375, height: 900 })
    await expect(overCapTable(page).locator('thead').getByRole('button')).toHaveCount(0)
    await expect(overCapTable(page).getByRole('columnheader')).toHaveText(SORT_HEADINGS)
    await expect(columnHeader(page, 'Date')).toHaveAttribute('aria-sort', 'ascending')
    await expect(page.locator('thead th[aria-sort]')).toHaveCount(1)
    await expect.poll(() => listedDays(page)).toEqual(inDateOrder)

    await page.getByRole('region', { name: /client-days over the cap/i }).focus()
    await page.keyboard.press('Tab')
    await expect(dayRows(page).first().getByRole('button')).toBeFocused()
  })

  test('Download the sample: a CSV file with a byte-order mark, a header row and the 26 client-days, the first being 2026-11-02, C-014, Pecan Valley Care, 510, 30, 35.00', async ({ page }) => {
    const { name, bytes, lines } = await downloadList(page)
    expect(name).toBe('over-the-cap-2026-11-02-to-2026-11-27.csv')
    expect(bytes.subarray(0, BYTE_ORDER_MARK.length)).toEqual(BYTE_ORDER_MARK)
    expect(lines[0]).toBe(CSV_HEADER)
    expect(lines.slice(1, -1)).toHaveLength(26)
    expect(lines.at(-1)).toBe('')
    expect(lines[1]).toBe('2026-11-02,C-014,Pecan Valley Care,510,30,35.00')
  })

  test('Download follows the filter and the order: one plan, largest amount first, as listed', async ({ page }) => {
    await page.getByRole('combobox', { name: 'Plan' }).selectOption({ label: 'Bluebonnet Health Plan' })
    const amount = columnHeader(page, 'Amount over the cap')
    await amount.getByRole('button').click()
    await amount.getByRole('button').click()
    await expect(amount).toHaveAttribute('aria-sort', 'descending')
    const { name, lines } = await downloadList(page)
    const rows = lines.slice(1, -1).map((line) => line.split(','))
    expect(rows).toHaveLength(14)
    expect(new Set(rows.map((fields) => fields[2]))).toEqual(new Set(['Bluebonnet Health Plan']))
    const amounts = rows.map((fields) => Number(fields[5]))
    expect(amounts).toEqual(amounts.toSorted((left, right) => right - left))
    const listed = await listedDays(page)
    expect(rows.map((fields) => [fields[0], fields[1]])).toEqual(listed.map((day) => [day.date, day.client]))
    expect(name).toBe(`over-the-cap-${listed.map((day) => day.date).toSorted()[0]}-to-${listed.map((day) => day.date).toSorted().at(-1)}.csv`)
  })

  test('Value that looks like a formula: a client named =1+1 is downloaded as text', async ({ page }) => {
    await chooseFile(page, 'formula.csv', [HEADER, row('U-1', '2026-12-14', '=1+1', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '18:00')])
    await expect(dayRows(page).getByRole('cell').nth(1)).toHaveText('=1+1')
    const { lines } = await downloadList(page)
    expect(lines[1]).toBe("2026-12-14,'=1+1,Bluebonnet Health Plan,600,120,140.00")
  })

  test('Plan name typed differently: "bluebonnet health plan" is checked and shown under Bluebonnet Health Plan, with no plan named as not checked', async ({ page }) => {
    await chooseFile(page, 'lower-case-plan.csv', [HEADER, row('U-1', '2026-12-14', 'C-602', 'bluebonnet health plan', 'Direct therapy', '08:00', '18:00')])
    await expect(fileShown(page)).toHaveText('lower-case-plan.csv · 14 Dec 2026')
    await expect(dayRows(page).getByRole('cell')).toHaveText(['Mon 14 Dec 2026', 'C-602', 'Bluebonnet Health Plan', '10 h', '2 h', '$140.00'])
    await expect(page.getByRole('combobox', { name: 'Plan' }).locator('option')).toHaveText(['All plans', 'Bluebonnet Health Plan'])
    await expect(page.getByText('no cap rule')).toHaveCount(0)
  })

  for (const width of [375, 768, 1024, 1280]) {
    test(`Automated accessibility check: ${width} px wide, sample data, columns and rules closed and open, then one day and two neighbouring days open`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await expect(page.getByRole('table')).toBeVisible()
      await expectTwoColumnsAlignedToTable(page, width)
      for (const open of [false, true]) {
        if (open) {
          await page.getByText('Which columns the file needs').click()
          await page.getByText('All rules the check uses').click()
        }
        await expectNoViolationsAndNoSidewaysScroll(page)
      }
      await expect(fileChoice(page).getByRole('list')).toBeVisible()
      await expect(page.getByRole('region', { name: 'How the check counts' }).getByRole('list')).toBeVisible()
      await expectTwoColumnsAlignedToTable(page, width)

      await page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' }).click()
      await expect(page.getByRole('table', { name: /Sessions for C-007 on Tue 3 Nov 2026/ })).toBeVisible()
      await expectNoViolationsAndNoSidewaysScroll(page)
      await expectTableFits(page)

      await page.getByRole('button', { name: 'Sessions for C-009 on Tue 3 Nov 2026' }).click()
      await expect(page.getByRole('table', { name: /Sessions for C-009 on Tue 3 Nov 2026/ })).toBeVisible()
      await expect(page.getByRole('table', { name: /Sessions for C-007 on Tue 3 Nov 2026/ })).toBeVisible()
      await expectNoViolationsAndNoSidewaysScroll(page)
      await expectTableFits(page)
    })

    test(`Automated accessibility check: ${width} px wide, missing column, left-out rows with a plan not checked and a not-counted session, nothing over the cap, unreadable file`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })

      await chooseFile(page, 'no-plan.csv', noPlanColumn)
      await expect(fileChoice(page).getByRole('alert')).toBeVisible()
      await expectTwoColumnsAlignedToTable(page, width)
      await expectNoViolationsAndNoSidewaysScroll(page)

      await chooseFile(page, 'a-long-name-for-a-file-that-is-not-a-schedule-export.csv', ['name,amount', 'x,1'])
      await expect(fileChoice(page).getByRole('alert').locator('p code')).toHaveCount(11)
      await expectNoViolationsAndNoSidewaysScroll(page)
      await expectChipsApart(fileChoice(page).getByRole('alert').locator('p'))

      await chooseFile(page, 'partly-bad.csv', partlyBad)
      await expect(page.getByText('1 row was left out')).toBeVisible()
      await expect(page.getByRole('alert')).toHaveCount(0)
      await expect(notice(page, 'Not checked')).toBeVisible()
      await expectNoViolationsAndNoSidewaysScroll(page)
      await page.getByRole('button', { name: 'Sessions for C-201 on Mon 14 Dec 2026' }).click()
      await expect(page.getByRole('cell', { name: 'not counted: only Direct therapy and Supervision count' })).toBeVisible()
      await expectNoViolationsAndNoSidewaysScroll(page)
      await expectTableFits(page)
      if (width >= 768) {
        const notCountedCell = page.getByRole('cell', { name: 'not counted: only Direct therapy and Supervision count' })
        await notCountedCell.getByText('not counted', { exact: true }).hover()
        await expect(notCountedCell.getByText('only Direct therapy and Supervision count', { exact: true })).toBeVisible()
        await expectNoViolationsAndNoSidewaysScroll(page)
        await expectTableFits(page)
        await page.mouse.move(0, 0)
      }

      await chooseFile(page, 'quiet-week.csv', nothingOver)
      await expect(page.getByText('No client-day is over the cap.')).toBeVisible()
      await expectNoViolationsAndNoSidewaysScroll(page)

      await chooseFile(page, 'other-dates.csv', otherDates)
      await expect(page.getByRole('alert')).toContainText('No sessions could be read')
      await expectNoViolationsAndNoSidewaysScroll(page)

      await chooseFile(page, 'empty.csv', [HEADER])
      await expect(fileNotRead(page)).toContainText('has no sessions')
      await expectNoViolationsAndNoSidewaysScroll(page)

      await chooseUnreadableFile(page, 'locked.csv')
      await expect(fileChoice(page).getByRole('alert')).toContainText('could not be read')
      await expectNoViolationsAndNoSidewaysScroll(page)
    })
  }

  test('Day detail at 375 px: the totals are label and value pairs on one line each, under the session cards', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 })
    await page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' }).click()
    const table = page.getByRole('table', { name: 'Sessions for C-007 on Tue 3 Nov 2026, in time order' })
    await expectTotals(table, [
      ['Counted time', '10 h'],
      ['Daily cap', '\u2212 8 h'],
      ['Over the cap', '2 h'],
    ])
    const footerRows = table.locator('tfoot').getByRole('row')
    for (const index of [0, 1, 2]) {
      const label = await footerRows.nth(index).getByRole('rowheader').boundingBox()
      const value = await footerRows.nth(index).getByRole('cell').boundingBox()
      if (!label || !value) throw new Error(`footer row ${index} not on the page`)
      expect(Math.abs(label.y - value.y)).toBeLessThanOrEqual(2)
      expect(value.x).toBeGreaterThan(label.x + label.width)
    }
    const lastCard = await table.locator('tbody').getByRole('row').last().boundingBox()
    const firstTotal = await footerRows.first().boundingBox()
    if (!lastCard || !firstTotal) throw new Error('last session or first total not on the page')
    expect(firstTotal.y).toBeGreaterThanOrEqual(lastCard.y + lastCard.height - 1)
  })

  test('Wider typeface: the table of client-days with an open day still fits its box at 641 and 768 px', async ({ page }) => {
    await page.addStyleTag({ content: "html { font-family: Verdana, 'DejaVu Sans', sans-serif !important }" })
    await page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' }).click()
    await expect(page.getByRole('table', { name: /Sessions for C-007 on Tue 3 Nov 2026/ })).toBeVisible()
    for (const width of [641, 768]) {
      await page.setViewportSize({ width, height: 900 })
      await expectTableFits(page)
    }
  })
})

test.describe('session-import', () => {
  test('First visit: sample label with the results, next to the prompt to choose a schedule export, with the columns it needs behind a control', async ({ page }) => {
    const prompt = fileChoice(page)
    await expect(prompt.getByLabel(FILE_LABEL, { exact: true })).toHaveAttribute('type', 'file')
    await expect(prompt.locator('label')).toHaveText(FILE_LABEL)
    await expect(prompt).toContainText('The file stays on this computer.')
    await expect(prompt.getByRole('status')).toHaveCount(0)
    await expect(fileShown(page)).toHaveText(SAMPLE_LABEL)

    const columns = prompt.getByRole('list')
    await expect(columns).toBeHidden()
    await prompt.getByText('Which columns the file needs').click()
    await expect(columns.getByRole('listitem')).toHaveText(COLUMNS)
  })

  test('Valid file: results are recalculated from the file and the sample label is removed', async ({ page }) => {
    await chooseFile(page, 'upcoming.csv', [
      HEADER,
      row('U-1', '2026-12-14', 'C-101', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '16:00'),
      row('U-2', '2026-12-14', 'C-101', 'Bluebonnet Health Plan', 'Supervision', '10:00', '11:30'),
      row('U-3', '2026-12-14', 'C-102', 'Pecan Valley Care', 'Direct therapy', '09:00', '16:00'),
    ])

    await expect(fileShown(page)).toHaveText('upcoming.csv · 14 Dec 2026')
    await expect(page.getByText('Sample data')).toHaveCount(0)
    await expect(page.getByRole('definition')).toHaveText(['1', '1 h 30 min', '$105.00', AMOUNT_NOTE])
    await expect(dayRows(page)).toHaveCount(1)
    await expect(dayRows(page).getByRole('cell')).toHaveText(['Mon 14 Dec 2026', 'C-101', 'Bluebonnet Health Plan', '9 h 30 min', '1 h 30 min', '$105.00'])
  })

  test('Valid file: the plan filter, the sort and open day details are reset', async ({ page }) => {
    const plan = page.getByRole('combobox', { name: 'Plan' })
    const button = page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' })
    await plan.selectOption({ label: 'Bluebonnet Health Plan' })
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await columnHeader(page, 'Amount over the cap').getByRole('button').click()
    await expect(columnHeader(page, 'Amount over the cap')).toHaveAttribute('aria-sort', 'ascending')

    await chooseFile(page, 'two-plans.csv', twoPlans)
    await expect(columnHeader(page, 'Date')).toHaveAttribute('aria-sort', 'ascending')
    await expect(page.locator('thead th[aria-sort]')).toHaveCount(1)
    await expect(fileShown(page)).toHaveText('two-plans.csv · 3 Nov – 15 Dec 2026')
    await expect(plan).toHaveValue('')
    await expect(plan.locator('option')).toHaveText(['All plans', 'Bluebonnet Health Plan', 'Pecan Valley Care'])
    await expect(dayRows(page)).toHaveCount(2)
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByRole('table', { name: /Sessions for/ })).toHaveCount(0)
  })

  test('Read a schedule export: columns in another order, quoted fields, an extra column and service in another case still read', async ({ page }) => {
    await chooseFile(page, 'mixed.csv', [
      'status,notes,end_time,start_time,provider_role,provider_id,service,plan,client_id,date,session_id',
      '"Scheduled","called, moved to the morning",16:00,08:00,Therapist,T-01,DIRECT THERAPY,"Bluebonnet Health Plan",C-111,2026-12-14,U-1',
      ' Scheduled ,,11:00,10:00,Supervisor,B-01,supervision, Bluebonnet Health Plan ,C-111,2026-12-14,"U-2"',
    ])
    await expect(fileShown(page)).toHaveText('mixed.csv · 14 Dec 2026')
    await expect(page.getByText('left out')).toHaveCount(0)
    await expect(dayRows(page).getByRole('cell')).toHaveText(['Mon 14 Dec 2026', 'C-111', 'Bluebonnet Health Plan', '9 h', '1 h', '$70.00'])
    await page.getByRole('button', { name: 'Sessions for C-111 on Mon 14 Dec 2026' }).click()
    const sessions = page.getByRole('table', { name: /Sessions for C-111/ }).locator('tbody').getByRole('row')
    await expect(sessions.nth(0).getByRole('cell').first()).toHaveText('Direct therapy')
    await expect(sessions.nth(1).getByRole('cell').first()).toHaveText('Supervision')
  })

  test('Missing column: the previous results stay and a message names the missing column', async ({ page }) => {
    await chooseFile(page, 'no-plan.csv', noPlanColumn)
    const error = fileChoice(page).getByRole('alert')
    await expect(error.getByRole('heading', { level: 3 })).toHaveText('File not read')
    await expect(error.locator('p')).toHaveText('no-plan.csv has no plan column. The results shown have not changed.')
    await expect(error.locator('p code')).toHaveText(['no-plan.csv', 'plan'])
    await expect(error.locator('p code').first()).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(error.locator('p')).toHaveCSS('font-weight', '400')
    await expect(fileShown(page)).toHaveText(SAMPLE_LABEL)
    await expect(page.getByRole('definition')).toHaveText(SAMPLE_TOTALS)
    await expect(dayRows(page)).toHaveCount(26)
  })

  test('Bad row among good rows: results from 99 of 100 rows, and a warning above the results says 1 row was left out with its row number and reason', async ({ page }) => {
    const good = Array.from({ length: 33 }, (_unused, index) => {
      const client = `C-${301 + index}`
      return [
        row(`U-${3 * index + 1}`, '2026-12-14', client, 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '16:00'),
        row(`U-${3 * index + 2}`, '2026-12-14', client, 'Bluebonnet Health Plan', 'Supervision', '10:00', '11:00'),
        row(`U-${3 * index + 3}`, '2026-12-14', client, 'Bluebonnet Health Plan', 'Group session', '16:00', '17:00'),
      ]
    }).flat()
    const bad = row('U-BAD', '2026-12-15', 'C-399', 'Bluebonnet Health Plan', 'Direct therapy', '10:00', '09:00')
    await chooseFile(page, 'hundred.csv', [HEADER, ...good.slice(0, 49), bad, ...good.slice(49)])

    const warning = page.getByRole('status').filter({ hasText: 'left out' })
    await expect(warning.getByText('1 row was left out of the check, so client-days over the cap may be missing.')).toBeVisible()
    await expect(warning.getByRole('listitem')).toHaveText(['Row 51: End time 09:00 is not later than start time 10:00.'])
    await expect(page.getByRole('definition')).toHaveText(['33', '33 h', '$2,310.00', AMOUNT_NOTE])
    await expect(dayRows(page)).toHaveCount(33)
    const summary = await page.locator('dl').elementHandle()
    expect(await warning.evaluate((element, other) => Boolean(other && element.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING), summary)).toBe(true)
  })

  test('Blank lines in the file: skipped without a warning, and a row left out after them keeps its line number in the file', async ({ page }) => {
    const fullDayRows = [
      row('U-1', '2026-12-14', 'C-231', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '16:00'),
      row('U-2', '2026-12-14', 'C-231', 'Bluebonnet Health Plan', 'Supervision', '10:00', '11:00'),
    ]
    await chooseFile(page, 'blank-lines.csv', [HEADER, fullDayRows[0], '', fullDayRows[1], '', ''])
    await expect(fileShown(page)).toHaveText('blank-lines.csv · 14 Dec 2026')
    await expect(page.getByText('left out')).toHaveCount(0)
    await expect(dayRows(page).getByRole('cell')).toHaveText(['Mon 14 Dec 2026', 'C-231', 'Bluebonnet Health Plan', '9 h', '1 h', '$70.00'])

    const bad = row('U-3', '2026-12-15', 'C-232', 'Pecan Valley Care', 'Direct therapy', '10:00', '09:00')
    await chooseFile(page, 'blank-then-bad.csv', [HEADER, fullDayRows[0], '', fullDayRows[1], bad, '', ''])
    const warning = notice(page, '1 row was left out of the check, so client-days over the cap may be missing.')
    await expect(warning.getByRole('listitem')).toHaveText(['Row 5: End time 09:00 is not later than start time 10:00.'])
  })

  test('Duplicate session: the first row is used and the second is listed as left out', async ({ page }) => {
    await chooseFile(page, 'duplicate.csv', [
      HEADER,
      row('U-1', '2026-12-14', 'C-401', 'Bluebonnet Health Plan', 'Direct therapy', '08:00', '17:00'),
      row('U-1', '2026-12-14', 'C-401', 'Bluebonnet Health Plan', 'Direct therapy', '17:00', '18:00'),
    ])
    const warning = page.getByRole('status').filter({ hasText: 'left out' })
    await expect(warning.getByText('1 row was left out')).toBeVisible()
    await expect(warning.getByRole('listitem')).toHaveText(['Row 3: Session U-1 repeats row 2.'])
    await expect(dayRows(page).getByRole('cell')).toHaveText(['Mon 14 Dec 2026', 'C-401', 'Bluebonnet Health Plan', '9 h', '1 h', '$70.00'])
  })

  test('Dates in another format: an error says no sessions could be read and gives the expected date format, with no results and no all-clear', async ({ page }) => {
    await chooseFile(page, 'other-dates.csv', otherDates)
    const error = page.getByRole('alert')
    await expect(error.getByRole('heading', { level: 2 })).toHaveText('File not read')
    await expect(error.locator('p')).toHaveText('No sessions could be read from other-dates.csv, so nothing was checked: 3 rows were left out.')
    await expect(error.locator('p code')).toHaveText(['other-dates.csv'])
    await expect(error.getByText('Row 2: Date "11/2/2026" is not a date in the form YYYY-MM-DD.')).toBeVisible()
    await expect(page.getByText('No client-day is over the cap')).toHaveCount(0)
    await expect(page.getByRole('definition')).toHaveCount(0)
    await expect(page.getByRole('table')).toHaveCount(0)
    await noDataLabel(page)
  })

  test('Empty file: an error says the file has no sessions', async ({ page }) => {
    await chooseFile(page, 'empty.csv', [HEADER])
    await expect(fileNotRead(page).getByRole('heading', { level: 2 })).toHaveText('File not read')
    await expect(fileNotRead(page).locator('p')).toHaveText('empty.csv has no sessions: it holds the column names and no rows, so nothing was checked.')
    await expect(fileNotRead(page).locator('p code')).toHaveText(['empty.csv'])
    await expect(page.getByText('No client-day is over the cap')).toHaveCount(0)
    await expect(page.getByRole('table')).toHaveCount(0)
    await noDataLabel(page)
  })

  test('Choosing a file makes no network request: nothing is sent or stored', async ({ page }) => {
    const requests: string[] = []
    page.on('request', (request) => requests.push(request.url()))
    await chooseFile(page, 'full-day.csv', fullDay)
    await expect(fileShown(page)).toHaveText('full-day.csv · 14 Dec 2026')
    await expect(dayRows(page)).toHaveCount(1)
    const { lines } = await downloadList(page)
    expect(lines[1]).toBe('2026-12-14,C-201,Bluebonnet Health Plan,540,60,70.00')
    expect(requests).toEqual([])
    expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])
    expect(await page.context().cookies()).toEqual([])
  })

  test('Usable without help: choose a file, narrow to one plan and open a day by keyboard only', async ({ page }) => {
    await page.keyboard.press('Tab')
    await expect(page.getByLabel(FILE_LABEL, { exact: true })).toBeFocused()
    const fileChooser = page.waitForEvent('filechooser')
    await page.keyboard.press('Space')
    await (await fileChooser).setFiles({ name: 'two-plans.csv', mimeType: 'text/csv', buffer: Buffer.from(twoPlans.join('\n')) })
    await expect(fileShown(page)).toHaveText('two-plans.csv · 3 Nov – 15 Dec 2026')

    await page.keyboard.press('Tab')
    await expect(page.getByText('Which columns the file needs')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByText('All rules the check uses')).toBeFocused()
    await page.keyboard.press('Tab')
    const plan = page.getByRole('combobox', { name: 'Plan' })
    await expect(plan).toBeFocused()
    await page.keyboard.type('Pecan')
    await expect(plan).toHaveValue('Pecan Valley Care')
    await expect(page.getByRole('definition')).toHaveText(['1', '30 min', '$35.00', AMOUNT_NOTE])

    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: DOWNLOAD_LABEL })).toBeFocused()
    const { name, lines } = await downloadList(page, 'Enter')
    expect(name).toBe('over-the-cap-2026-12-15.csv')
    expect(lines).toEqual([CSV_HEADER, '2026-12-15,C-902,Pecan Valley Care,510,30,35.00', ''])

    await page.keyboard.press('Tab')
    await expect(page.getByRole('region', { name: /Pecan Valley Care client-days over the cap/ })).toBeFocused()
    for (const heading of SORT_HEADINGS) {
      await page.keyboard.press('Tab')
      await expect(columnHeader(page, heading).getByRole('button')).toBeFocused()
    }
    await page.keyboard.press('Enter')
    await expect(columnHeader(page, 'Amount over the cap')).toHaveAttribute('aria-sort', 'ascending')
    await page.keyboard.press('Tab')
    const button = page.getByRole('button', { name: 'Sessions for C-902 on Tue 15 Dec 2026' })
    await expect(button).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('30 min must come off this day: shorten or move Direct therapy.', { exact: true })).toBeVisible()
  })
})
