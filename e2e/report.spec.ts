import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

const expectNoViolationsAndNoSidewaysScroll = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  expect(violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
}

test('sample data: labelled as past sessions, summary and table of every client-day over the cap', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Daily cap checker' })).toBeVisible()
  await expect(page.getByText('past sessions, showing what the check would have caught')).toBeVisible()
  await expect(page.getByRole('definition')).toHaveText(['26', '34 h 45 min', '$2,432.50'])

  const table = page.getByRole('table', { name: /client-days over the cap/i })
  const rows = table.getByRole('row')
  await expect(rows).toHaveCount(27)
  const dates = await table.locator('tbody time').evaluateAll((els) => els.map((el) => el.getAttribute('datetime') ?? ''))
  expect(dates).toHaveLength(26)
  expect(dates).toEqual([...dates].sort())
  await expect(rows.nth(1).getByRole('cell').first()).toHaveText('Mon 2 Nov 2026')
})

test('first visit: sample label next to the prompt to choose a schedule export, with the columns it needs', async ({ page }) => {
  const prompt = page.getByRole('region', { name: 'Check an upcoming schedule' })
  await expect(prompt.getByLabel('Schedule export (CSV)')).toHaveAttribute('type', 'file')
  await expect(prompt.getByRole('status')).toHaveText('Sample data. Four weeks of past sessions, showing what the check would have caught.')
  for (const column of ['session_id', 'date', 'client_id', 'plan', 'service', 'provider_id', 'provider_role', 'start_time', 'end_time', 'status']) {
    await expect(prompt.locator('code', { hasText: new RegExp(`^${column}$`) })).toHaveCount(1)
  }
  await expect(prompt).toContainText('CSV export of sessions from the scheduling tool')
  await expect(prompt).toContainText('The file stays on this computer')
})

test('valid file: results are recalculated from the file and the sample label is removed', async ({ page }) => {
  const csv = [
    'session_id,date,client_id,plan,service,provider_id,provider_role,start_time,end_time,status',
    'U-1,2026-12-14,C-101,Bluebonnet Health Plan,Direct therapy,T-01,Therapist,08:00,16:00,Scheduled',
    'U-2,2026-12-14,C-101,Bluebonnet Health Plan,Supervision,B-01,Supervisor,10:00,11:30,Scheduled',
    'U-3,2026-12-14,C-102,Pecan Valley Care,Direct therapy,T-02,Therapist,09:00,16:00,Scheduled',
  ].join('\n')
  await page.getByLabel('Schedule export (CSV)').setInputFiles({ name: 'upcoming.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) })

  await expect(page.getByRole('region', { name: 'Check an upcoming schedule' }).getByRole('status')).toHaveText('Showing the schedule export upcoming.csv.')
  await expect(page.getByText('past sessions, showing what the check would have caught')).toHaveCount(0)
  await expect(page.getByRole('definition')).toHaveText(['1', '1 h 30 min', '$105.00'])
  const rows = page.getByRole('table', { name: /client-days over the cap/i }).locator('tbody').getByRole('row')
  await expect(rows).toHaveCount(1)
  await expect(rows.getByRole('cell')).toHaveText(['Mon 14 Dec 2026', 'C-101', 'Bluebonnet Health Plan', '9 h 30 min', '1 h 30 min', '$105.00'])
})

test('one plan: table and summary cover that plan only', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Plan' }).selectOption({ label: 'Bluebonnet Health Plan' })
  const table = page.getByRole('table', { name: /Bluebonnet Health Plan client-days over the cap/ })
  await expect(table.locator('tbody').getByRole('row')).toHaveCount(14)
  await expect(table.locator('tbody td:nth-child(3)')).toHaveText(Array(14).fill('Bluebonnet Health Plan'))
  await expect(page.getByRole('definition')).toHaveText(['14', '21 h 30 min', '$1,505.00'])

  await page.getByRole('combobox', { name: 'Plan' }).selectOption({ label: 'All plans' })
  await expect(page.getByRole('definition')).toHaveText(['26', '34 h 45 min', '$2,432.50'])
})

test('rule statement: the supervision rule is visible, the full statement opens by keyboard', async ({ page }) => {
  const rules = page.getByRole('region', { name: 'How the check counts' })
  await expect(rules.getByText('a supervisor’s time inside a therapist’s session counts on top of the therapist’s time')).toBeVisible()
  const fullStatement = rules.getByRole('list')
  await expect(fullStatement).toBeHidden()

  await rules.getByText('All rules the check uses').focus()
  await page.keyboard.press('Enter')
  await expect(fullStatement).toBeVisible()
  for (const text of ['Bluebonnet Health Plan', 'Pecan Valley Care', 'Gulf Coast Kids Plan', 'daily cap of 8 h', '$70 an hour', 'Cancelled sessions do not count', 'no daily cap']) {
    await expect(fullStatement).toContainText(text)
  }
})

test('day detail: C-007 on Tue 3 Nov 2026 opens and closes by keyboard, with the time to come off and its sessions in time order', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' })
  const sessions = page.getByRole('table', { name: 'Sessions for C-007 on Tue 3 Nov 2026, in time order' })
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(sessions).toHaveCount(0)

  await button.focus()
  await page.keyboard.press('Enter')
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator(`#${await button.getAttribute('aria-controls')}`)).toContainText(
    'This client-day is 2 h over the daily cap of 8 h. 2 h must come off Direct therapy or Supervision.',
  )
  const rows = sessions.locator('tbody').getByRole('row')
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(0).getByRole('cell')).toHaveText(['Direct therapy', 'T-09, Therapist', '08:30', '16:30', '8 h', 'Completed'])
  await expect(rows.nth(1).getByRole('cell')).toHaveText(['Supervision', 'B-10, Supervisor', '11:00', '13:00', '2 h', 'Completed'])
  await expect(sessions).not.toContainText('Not counted')

  await page.keyboard.press('Space')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(sessions).toHaveCount(0)
})

for (const width of [375, 1280]) {
  test(`${width} px wide: no axe violations and no sideways scrolling of the page, rules closed and open, then a day detail open`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.getByRole('table')).toBeVisible()
    for (const open of [false, true]) {
      if (open) await page.getByText('All rules the check uses').click()
      await expectNoViolationsAndNoSidewaysScroll(page)
    }
    await expect(page.getByRole('region', { name: 'How the check counts' }).getByRole('list')).toBeVisible()

    await page.getByRole('button', { name: 'Sessions for C-007 on Tue 3 Nov 2026' }).click()
    await expect(page.getByRole('table', { name: /Sessions for C-007 on Tue 3 Nov 2026/ })).toBeVisible()
    await expectNoViolationsAndNoSidewaysScroll(page)
  })
}
