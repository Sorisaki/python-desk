import { test, expect, horizontalOverflow } from './fixtures.mjs'

for (const width of [390, 1280]) {
  test('normal modes from topic list through feedback and back at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light' })
    const lesson = '/math#learn/math-physics@1/mp-lin-symmetric'
    await page.goto('/math#learn/math-unit-physics-maths@1')
    const nav = page.getByRole('navigation', { name: 'Study by topic' })
    await expect(nav.locator('h3')).toHaveCount(8)
    await expect(nav.locator('a[href*="math-reading"]')).toHaveCount(23)
    await nav.getByRole('link', { name: /Lesson and checkpoint for Coupled oscillators/ }).press('Enter')
    await expect(page).toHaveURL(new URL(lesson, page.url()).href)
    await expect(page.locator('.learn-blocks .book-lesson-label')).toHaveCount(8)
    await page.getByRole('link', { name: /Read the chapter · Coupled oscillators/ }).press('Enter')
    const predict = page.locator('[data-math-book-check="mp-lin-symmetric-predict"]')
    await predict.getByRole('radio').first().press('Space')
    await predict.getByRole('button').press('Enter')
    await expect(predict.getByRole('status')).toContainText('Try again. Watch the distance')
    await predict.getByRole('radio').nth(1).press('Space')
    await predict.getByRole('button').press('Enter')
    await expect(predict.getByRole('status')).toContainText('Correct.')
    const model = page.locator('[aria-labelledby="math-book-mp-lin-symmetric-model"]')
    await expect(model.locator('mtable')).toBeVisible()
    await expect(model.locator('svg')).toBeHidden()
    await model.getByText('Reveal the graph and trace').press('Enter')
    await expect(model.getByRole('img')).toHaveAccessibleName(/readings cross twice/)
    await model.getByText('Show worked reasoning').press('Enter')
    await expect(model).toContainText('0.018 J')
    expect(await horizontalOverflow(page)).toBe(0)
    await page.locator('.reading-map summary').press('Enter')
    await page.getByRole('link', { name: /Problems · Infer a hidden spring/ }).press('Enter')
    await expect(page.locator('#math-book-mp-lin-symmetric-problems')).toBeFocused()
    const exercise = page.locator('[aria-labelledby="math-book-mp-lin-symmetric-problems"] details').first()
    await expect(exercise.locator('p')).toBeHidden()
    await exercise.locator('summary').press('Enter')
    await expect(exercise.locator('p')).toContainText('16 N/m')
    await page.locator('.return-link a').first().press('Enter')
    await expect(page).toHaveURL(new URL(lesson, page.url()).href)
    expect(await horizontalOverflow(page)).toBe(0)
  })
}

test('methods reading guide and mixed practice use the same topic order', async ({ page }) => {
  await page.goto('/math#math-book/physics-maths')
  await page.getByText('Read alongside a methods textbook').press('Enter')
  for (const author of ['Shankar', 'Hassani', 'Riley']) {
    await expect(page.getByRole('link', { name: new RegExp(author) })).toBeVisible()
  }
  const topics = page.locator('.book-contents-group')
  await expect(topics).toHaveCount(9)
  await expect(topics.locator('li')).toHaveCount(24)
  const review = page.locator('.methods-review')
  await review.locator('summary').press('Enter')
  await review.getByRole('button', { name: 'Circulation and curl · 2' }).press('Enter')
  await expect(review.locator('[data-review-card] input').first()).toBeVisible()
})

test('a force and power question leads into resonance and keeps the lesson return', async ({ page }) => {
  const origin = '/math#math-reading/physics-maths/mp-calc-derivative-rules/mp-calc-derivative-rules/power-cycle'
  await page.goto(origin)
  await page.getByRole('link', { name: 'Related reading · A wattmeter and a ruler' }).press('Enter')
  await expect(page.locator('#math-book-power-peak')).toBeFocused()
  await page.getByRole('link', { name: /Related reading · Can an alternating force/ }).press('Enter')
  await expect(page).toHaveURL(new URL(origin, page.url()).href)
  await expect(page.locator('#math-book-power-cycle')).toBeFocused()
})

test('an oscillator lesson leads to the power peak and back through the earlier derivation', async ({ page }) => {
  const origin = '/physics#learn/physics-oscillators@1/physics-driven-resonance'
  await page.goto(origin)
  const panel = page.locator('[data-math-path="physics-driven-resonance"]')
  await panel.locator('summary').first().press('Enter')
  await panel.getByText('Compare power and displacement peaks').press('Enter')
  await panel.getByRole('link', { name: /Open the Maths reading/ }).click()
  await expect(page.locator('#math-book-power-peak')).toBeFocused()
  await page.getByRole('link', { name: /Related reading · Can an alternating force/ }).press('Enter')
  await page.getByRole('link', { name: 'Back to the Physics lesson' }).first().press('Enter')
  await expect(page).toHaveURL(new URL(origin, page.url()).href)
})

for (const [slug, correct, observation, next] of [
  ['stability', 0, '1 cm/min', '4 cm'],
  ['damping', 0, 'vanishes at 1 s', '−6 mm/s'],
  ['resonance', 1, '5 rad/s (12 W)', '8 kg/s'],
  ['modes', 0, '−2 and 2 cm/s', '1 kg']
]) {
  test('predict, measure and reset the ' + slug + ' figure by keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/math#math-reading/physics-maths/mp-dyn-' + slug)
    const f = page.locator('[data-study-figure="dyn-' + slug + '"]')
    await expect(f.locator('.study-curve')).toHaveCount(0)
    await f.getByRole('radio').nth(correct).press('Space')
    await f.getByRole('button', { name: 'Reveal the trace' }).press('Enter')
    await expect(f.locator('.study-curve')).toBeVisible()
    await expect(f).toContainText('Correct.')
    await expect(f).toContainText(observation)
    await f.locator('select').press('ArrowDown')
    await expect(f.locator('select option:checked')).toHaveText(next)
    await expect(f.locator('.study-curve')).toHaveCount(0)
    await expect(f).not.toContainText('Correct.')
    expect(await horizontalOverflow(page)).toBe(0)
  })
}
