// Physics ideas checks (tag coverage): each unit has a separate quiz form, so a learner who already
// took the chapter quiz still answers these as first attempts.
import { test, expect } from './fixtures.mjs'

test('the Motion ideas check is linked from its unit and opens as a first attempt', async ({ page }) => {
  await page.goto('/physics#learn/physics-motion-unit@1')
  await page.getByRole('link', { name: 'Unit quiz' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Measurement and motion: ideas check' })).toBeVisible()
  await expect(page.getByText('First attempt')).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: /Two position–time lines cross at t = 3 s/ })).toBeVisible()
  await expect(page.getByText('Question 1 of 10')).toBeVisible()
})
