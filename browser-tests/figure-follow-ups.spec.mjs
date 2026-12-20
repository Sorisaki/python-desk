import { test, expect, horizontalOverflow } from './fixtures.mjs'

const pilots = [
  ['orders', '/math#learn/math-linear@1/math-compose-order', '/math#math-reading/linear/math-compose-order'],
  ['dyn-stability', '/math#learn/math-physics@1/mp-dyn-stability', '/math#math-reading/physics-maths/mp-dyn-stability'],
  ['physWeightAxes', '/physics#learn/physics-forces@1/physics-components', '/physics#textbook/physics-forces/physics-components']
]

const figure = (page, id) => page.locator('[data-study-figure="' + id + '"]')
const storage = page => page.evaluate(() => JSON.stringify(localStorage))

for (const [id, learn, book] of pilots) {
  for (const [route, width, colorScheme] of [[learn, 1280, 'light'], [book, 390, 'dark']]) {
    test(id + ' compares and restores without writing progress at ' + width + 'px', async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.goto(route)
      const panel = figure(page, id)
      await expect(panel).toBeVisible()
      const result = panel.getByRole('status')
      const action = panel.locator('.study-follow-up button')
      const reveal = panel.locator('[data-reveal]')
      const before = await storage(page)
      if (id !== 'orders') {
        await expect(action).toBeHidden()
        await reveal.press('Enter')
        await expect(action).toBeHidden()
        await expect(panel.locator('.study-curve, .weight-bar')).toHaveCount(0)
        await panel.getByRole('radio').nth(id === 'dyn-stability' ? 2 : 0).press('Space')
        await reveal.press('Enter')
      }
      const original = await result.textContent()
      await action.press('Enter')
      await expect(action).toBeFocused()
      await expect(action).toHaveText('Restore first case')
      await expect(action).toHaveAccessibleDescription(/.+\?/)
      if (id === 'dyn-stability') {
        await expect(result).toContainText('−1 cm/min')
        await expect(panel.getByRole('combobox')).toHaveValue('2')
        await expect(panel.locator('.plate-ghost')).toBeVisible()
      } else if (id === 'physWeightAxes') {
        await expect(result).toContainText('(−34.64, −20) N')
        await expect(panel.getByRole('slider')).toHaveValue('60')
        await panel.getByRole('slider').press('Home')
        await expect(result).toContainText('(0, −40) N')
        await expect(result).toContainText('at 30°')
      } else {
        await expect(result).toContainText('1 square farther right')
        await panel.getByRole('slider').press('Home')
        await expect(result).toContainText('3 squares farther left')
        await expect(panel.locator('.order-ring')).toHaveCount(1)
      }
      expect(await horizontalOverflow(page)).toBe(0)
      await action.press('Enter')
      await expect(result).toHaveText(original)
      if (id !== 'orders') {
        await reveal.press('Enter')
        await expect(panel.getByRole('radio').first()).toBeFocused()
        await expect(action).toBeHidden()
        await expect(panel.locator('.study-curve, .weight-bar')).toHaveCount(0)
        await panel.getByRole('radio').nth(1).press('Space')
        await reveal.press('Enter')
        await expect(action).toHaveText(id === 'dyn-stability' ? 'Find that depth' : 'Flatten the ramp')
      } else {
        await panel.getByRole('combobox').press('Home')
        await expect(action).toHaveText('Finish both orders')
      }
      expect(await storage(page)).toBe(before)
    })
  }
}
