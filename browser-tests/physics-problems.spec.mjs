// Physics coached problem sets (rework batch 2a): the Practice list shows each problem's rung, and a
// wrong answer that matches a catalogued mistake names the misconception behind it.
import { test, expect } from './fixtures.mjs'

test('a coached Mechanics problem is listed with its rung and names the belief behind a known wrong answer', async ({ page }) => {
  await page.goto('/physics#practice')
  await expect(page.getByRole('link', { name: 'Read a bathroom scale in a lift' })).toBeVisible()
  await expect(page.getByText(/Transfer check · Warm-up/).first()).toBeVisible()
  await page.getByRole('link', { name: 'Read a bathroom scale in a lift' }).click()
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  const answer = page.getByRole('textbox').last()
  await answer.fill('[720, 720, 480]')
  await page.getByRole('button', { name: /Submit/ }).first().click()
  await expect(page.getByText('A moving object needs a force in its direction of motion to keep moving.')).toBeVisible()
  await expect(page.locator('.misconception-card').getByRole('link', { name: 'Draw only forces on the chosen system' })).toBeVisible()
})
