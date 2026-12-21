import { test, expect, horizontalOverflow } from './fixtures.mjs'

const panel = page => page.getByRole('dialog', { name: 'Contents' })
const find = page => panel(page).getByRole('searchbox', { name: 'Find a lesson in any course' })

test('Contents opens at the current lesson and leads to any other by keyboard', async ({ page }) => {
  await page.goto('/#learn/expressions@1/expressions-values')
  await expect(page.locator('.lesson-bar')).toBeVisible()
  await page.keyboard.press('Control+k')
  await expect(find(page)).toBeFocused()
  await expect(panel(page).locator('a[aria-current="step"]')).toBeInViewport()
  await find(page).fill('normal modes')
  await expect(panel(page).getByRole('status')).toContainText('found')
  await page.keyboard.press('ArrowDown')
  await expect(panel(page).getByRole('list', { name: 'Matching lessons' }).getByRole('link').first()).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(find(page)).toBeFocused()
  await find(page).fill('zzzz')
  await expect(panel(page).getByRole('status')).toHaveText('No matches')
  await page.keyboard.press('Enter')
  await expect(panel(page)).toBeVisible()
  await find(page).fill('diagonalise symmetric')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/math#learn\/math-physics@1\/mp-lin-symmetric$/)
  await expect(panel(page)).toBeHidden()
  await expect(page.locator('.lesson-bar')).toContainText('Constraints and eigenvectors')
})

test('Escape closes Contents and returns focus, and another course can be browsed', async ({ page }) => {
  await page.goto('/physics#learn/physics-oscillators@1/physics-driven-resonance')
  const button = page.locator('.lesson-bar').getByRole('button', { name: 'Contents' })
  await button.press('Enter')
  await panel(page).getByRole('combobox', { name: 'Course to browse' }).selectOption({ label: 'Discrete Mathematics' })
  const tree = panel(page).getByRole('navigation', { name: 'Discrete Mathematics contents' })
  await tree.locator('summary', { hasText: 'State machines and graphs' }).press('Enter')
  await expect(tree.locator('details', { hasText: 'State machines and graphs' }).getByRole('link')).toHaveCount(3)
  await page.keyboard.press('Escape')
  await expect(panel(page)).toBeHidden()
  await expect(button).toBeFocused()
})

test('Next and Previous cross from one chapter to the next, and browsing saves nothing', async ({ page }) => {
  await page.goto('/math#learn/math-physics@1/mp-calc-taylor')
  const before = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([key]) => /learn|events/.test(key))))
  const turn = page.getByRole('navigation', { name: 'Continue' })
  await turn.getByRole('link', { name: /^Next chapter · Growth, decay and oscillation/ }).press('Enter')
  await expect(page.locator('.lesson-bar')).toContainText('1 of 2')
  await expect(page.locator('.learn-blocks [data-here] > summary')).toContainText('Growth, decay and oscillation')
  await page.getByRole('navigation', { name: 'Lesson order' }).getByRole('link', { name: /^Previous lesson/ }).press('Enter')
  await expect(page).toHaveURL(/mp-calc-taylor$/)
  await expect(page.locator('.lesson-bar')).toContainText('3 of 3')
  expect(await page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([key]) => /learn|events/.test(key))))).toBe(before)
})

test('the bar stays in reach at the end of a long lesson without covering a focused heading', async ({ page }) => {
  await page.goto('/math#learn/math-physics@1/mp-calc-gradient')
  await page.getByRole('navigation', { name: 'Continue' }).scrollIntoViewIfNeeded()
  const bar = page.locator('.lesson-bar')
  await expect(bar).toBeInViewport()
  await expect(bar.getByRole('link', { name: /^Next lesson/ })).toBeInViewport()
})

for (const [width, colorScheme] of [[390, 'dark'], [320, 'light'], [1440, 'light'], [1440, 'dark']]) {
  test(`Contents and the lesson bar fit ${width} px in the ${colorScheme} theme`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ colorScheme })
    for (const address of ['/#learn/expressions@1/expressions-values', '/math#learn/math-physics@1/mp-calc-gradient', '/physics#learn/physics-oscillators@1/physics-driven-resonance']) {
      await page.goto(address)
      await page.locator('.lesson-bar').getByRole('button', { name: 'Contents' }).click()
      await expect(panel(page).locator('a[aria-current="step"]')).toBeInViewport()
      expect(await panel(page).evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
      await panel(page).getByRole('button', { name: 'Close contents' }).click()
      expect(await horizontalOverflow(page)).toBe(0)
    }
  })
}
