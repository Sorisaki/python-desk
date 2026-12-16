import { test, expect, horizontalOverflow } from './fixtures.mjs'

for (const width of [1280, 390]) {
  test('read, jump to a checkpoint and check a formula at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light' })
    await page.goto('/math#learn/math-physics@1/mp-calc-derivative-rules')
    await expect(page.locator('.lesson-sheet > section > p math mfrac').first()).toBeVisible()
    const answer = page.locator('.predict-answer')
    await expect(answer.locator('p').first()).toBeHidden()
    await answer.locator('summary').click()
    await expect(answer.locator('math').first()).toBeVisible()
    expect(await horizontalOverflow(page)).toBe(0)
    const jump = page.locator('[data-jump-checkpoint]')
    await jump.focus()
    await jump.press('Enter')
    await expect(page.locator('#checkpoint-title')).toBeFocused()
    await expect(page.locator('#checkpoint-title')).toBeInViewport()
    await expect(page.locator('.answer-sheet .task-copy msup')).toBeVisible()
    const options = page.locator('.answer-sheet .learn-options')
    await expect(options.locator('math')).toHaveCount(3)
    for (const name of ['6 sin(3t) cos(3t)', '2 sin(3t) cos(3t)', '2 sin(3t)']) {
      await expect(options.getByRole('radio', { name, exact: true })).toBeVisible()
      await expect(options.getByRole('math', { name, exact: true })).toBeVisible()
    }
    await options.getByRole('radio').first().check()
    await page.getByRole('button', { name: 'Check answer', exact: true }).click()
    await expect(page.locator('#checkpoint-feedback')).toContainText('Correct')
    await expect(page.locator('#checkpoint-feedback math').first()).toBeVisible()
    await page.reload()
    await expect(options.getByRole('radio').first()).toBeChecked()
    expect(await horizontalOverflow(page)).toBe(0)
  })
}

test('a textbook matrix and its derivation fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/math#math-reading/linear/math-determinant-area')
  const lines = page.locator('.math-book-equations').first()
  await expect(lines.locator('mtable')).toBeVisible()
  await expect(lines.locator('mtr')).toHaveCount(2)
  expect(await lines.locator('math').evaluateAll(items => items.every(m => m.scrollWidth <= m.clientWidth + 1))).toBe(true)
  expect(await horizontalOverflow(page)).toBe(0)
})

test('long formulas stay within a chapter summary on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  // The chapter summary sits on the last lesson of the strand, so ask the app which one that is.
  await page.goto('/math')
  const last = await page.evaluate(async () => (await import('/math-model.mjs')).strands.find(item => item.id === 'physics-maths').blocks.at(-1).id)
  await page.goto('/math#learn/math-physics@1/' + last)
  await expect(page.locator('.chapter-summary math').first()).toBeVisible()
  expect(await horizontalOverflow(page)).toBe(0)
})
