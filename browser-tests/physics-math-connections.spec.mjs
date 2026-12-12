import { test, expect, horizontalOverflow } from './fixtures.mjs'

const cases = [
  ['induction', 'faraday-lenz', 1, '−0.25 V', 'Whole trip · 0–0.30 s', 'mean is 0 V'],
  ['circuits', 'capacitor-time', 0, '6.992 V', '2.5 s', 'farther from equilibrium'],
  ['circuits', 'kirchhoff', 2, '3.41 V', 'With ground paths · modes', 'eventually reach zero'],
  ['oscillators', 'damped-motion', 1, '0.2 s', '−5 cm/s', 'stays positive']
]
for (const [chapter, id, correct, first, name, changed] of cases) {
  test(id + ' connects a prediction to a counterexample and a separate Python task', async ({ page }) => {
    const origin = '/physics#learn/physics-' + chapter + '@1/physics-' + id
    await page.goto(origin)
    const panel = page.locator('[data-math-path="physics-' + id + '"]')
    await panel.locator('summary').first().press('Enter')
    const answers = panel.locator('[data-math-guess]')
    await expect(panel.locator('figure')).toHaveCount(0)
    await answers.nth((correct + 1) % 3).press('Enter')
    await expect(panel.locator('[data-math-feedback]')).toBeFocused()
    await expect(panel.locator('[data-math-feedback]')).toContainText('The result is')
    await expect(panel.locator('figcaption')).toContainText(first)
    await panel.getByText('Check the new case').click()
    await panel.locator('[data-math-retry]').click()
    await expect(answers.first()).toBeFocused()
    await expect(panel.locator('figure')).toBeHidden()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ colorScheme: 'dark' })
    await answers.nth(correct).press('Space')
    await expect(panel.locator('[data-math-feedback]')).toContainText('Correct.')
    await expect(panel.locator('math').first()).toBeVisible()
    const menu = panel.locator('select')
    for (const value of await menu.locator('option').evaluateAll(options => options.map(o => o.value))) {
      await menu.selectOption(value)
      expect(await panel.locator('svg').evaluateAll(images => images.flatMap(image => {
        const frame = image.getBoundingClientRect()
        const boxes = [...image.querySelectorAll('text')].map(label => label.getBoundingClientRect())
        return boxes.filter((box, i) =>
          box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom ||
          boxes.slice(i + 1).some(other => other.left < box.right - 1 && box.left < other.right - 1 &&
            other.top < box.bottom - 1 && box.top < other.bottom - 1))
      }))).toEqual([])
    }
    await menu.selectOption({ label: name })
    await expect(panel.locator('figcaption')).toContainText(changed)
    if (id === 'kirchhoff') {
      await panel.getByRole('slider').press('Home')
      await expect(panel.locator('figcaption')).toContainText('A = 6 V')
      await expect(panel.locator('.math-circuit svg')).toHaveAccessibleName(/0.6 mA/)
      await expect(panel.locator('mtable')).toHaveCount(3)
      await panel.getByText('Change to an eigenbasis').press('Enter')
      await expect(panel.getByText(/orthonormal basis of eigenvectors/)).toBeVisible()
      await expect(panel.locator('figcaption')).toContainText('A = 6 V')
      await expect(panel.locator('select option:checked')).toHaveText(name)
    }
    expect(await horizontalOverflow(page)).toBe(0)
    await panel.getByRole('link', { name: /Try with Python/ }).click()
    await expect(page).toHaveURL(new RegExp('physics-model-' + id + '@1@original'))
    await expect(page.locator('a[href="' + origin + '"]').first()).toBeVisible()
  })
}

test('a Physics refresher focuses the exact Maths section and returns to its lesson', async ({ page }) => {
  const origin = '/physics#learn/physics-circuits@1/physics-kirchhoff'
  await page.goto(origin)
  const panel = page.locator('[data-math-path="physics-kirchhoff"]')
  await panel.locator('summary').first().click()
  await panel.getByText('Change to an eigenbasis').click()
  await panel.getByRole('link', { name: /Open the Maths reading/ }).click()
  await expect(page.locator('#math-book-rotate-to-diagonal')).toBeFocused()
  await page.getByRole('link', { name: 'Back to the Physics lesson' }).first().click()
  await expect(page).toHaveURL(new URL(origin, page.url()).href)
  await expect(panel).toBeVisible()
})

test('a Maths application opens at the correct Physics part with a working return to math-physics', async ({ page }) => {
  const origin = '/math#learn/math-physics@1/mp-calc-derivative-rules'
  await page.goto(origin)
  const apps = page.getByRole('navigation', { name: 'Physics applications' })
  await apps.locator('summary').click()
  await apps.getByText('Read velocity at a corner').click()
  await expect(page.locator('#math-book-physics-graphs')).toBeFocused()
  const panel = page.locator('[data-math-path="physics-graphs"]')
  await panel.locator('summary').first().click()
  await panel.getByText('Work through the reasoning').click()
  await expect(panel).toContainText('no derivative')
  await page.getByRole('link', { name: 'Back to the Maths lesson' }).first().click()
  await expect(page).toHaveURL(new URL(origin, page.url()).href)
})

test('the lab in the Physics book sends its own return address to Practice', async ({ page }) => {
  const origin = '/physics#textbook/physics-circuits/physics-capacitor-time'
  await page.goto(origin)
  const panel = page.locator('[data-math-path="physics-capacitor-time"]')
  await panel.locator('summary').first().press('Enter')
  await panel.locator('[data-math-guess]').first().press('Enter')
  await expect(panel.locator('figcaption')).toContainText('6.992 V')
  await panel.getByRole('link', { name: /Try with Python/ }).click()
  await page.locator('a[href="' + origin + '"]').first().click()
  await expect(page.locator('#math-book-physics-capacitor-time')).toBeFocused()
})
