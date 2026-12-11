import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('page opens with its heading and no axe violations', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Daily cap checker' })).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations).toEqual([])
})
