import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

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

for (const width of [375, 1280]) {
  test(`${width} px wide: no axe violations and no sideways scrolling of the page, rules closed and open`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.getByRole('table')).toBeVisible()
    for (const open of [false, true]) {
      if (open) await page.getByText('All rules the check uses').click()
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
      expect(violations).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
    }
    await expect(page.getByRole('region', { name: 'How the check counts' }).getByRole('list')).toBeVisible()
  })
}
