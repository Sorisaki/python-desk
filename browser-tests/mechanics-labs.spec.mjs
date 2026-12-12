import { test, expect, horizontalOverflow } from './fixtures.mjs'

for (const [chapter, part, prediction, target, choice] of [
  ['motion', 'measure', '4', 143, 0],
  ['motion', 'graphs', '3.25', 0.2, 1],
  ['motion', 'samples', '2', 4, 1],
  ['forces', 'components', '−8', 37, 1],
  ['conservation', 'impulse', '-1', 1.5, 0]
]) {
  test('field notebook · ' + part, async ({ page }) => {
    const route = '/physics#learn/physics-' + chapter + '@1/physics-' + part
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(route)
    const lab = page.locator('[data-field-lab]')
    const input = lab.locator('input[type=text]'), slider = lab.getByRole('slider')
    await expect(slider).toBeHidden()
    await input.fill('m')
    await input.press('Enter')
    await expect(lab.getByRole('alert')).toContainText('without units')
    await input.fill(prediction)
    await input.press('Enter')
    await expect(slider).toBeFocused()
    await expect(lab.locator('[data-comparison]')).toContainText('Matched')
    if (part === 'measure' || part === 'components') {
      await slider.fill(String(target - 1))
      await lab.locator('[data-shift="1"]').click()
    } else await slider.fill(String(target))
    await expect(lab.locator('.lab-result')).toContainText('Target reached')
    await lab.locator('[data-record]').click()
    await expect(lab.locator('tbody tr')).toHaveCount(2)
    await lab.locator('[data-answer="' + (1 - choice) + '"]').click()
    await expect(lab.locator('[data-reason] p')).toContainText('Reconsider')
    await lab.locator('[data-answer="' + choice + '"]').click()
    await lab.locator('textarea').fill('Check <units> & sign')
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1)
    await page.locator('.mechanics-header a').click()
    await page.locator('nav.mechanics-link a[href="' + route + '"]').click()
    await expect(lab.locator('textarea')).toHaveValue('Check <units> & sign')
    await expect(lab.locator('tbody tr')).toHaveCount(2)
    await expect(lab.locator('[data-reason] p')).toContainText('Exactly')
    await expect(slider).toHaveValue(String(target))
    await slider.press('Home')
    await expect(lab.locator('[data-reason]')).toBeHidden()
    await lab.getByRole('button', { name: 'Start over' }).click()
    await expect(input).toBeFocused()
    await expect(input).toHaveValue('')
    await page.reload()
    await expect(input).toBeVisible()
    await expect(slider).toBeHidden()
  })
}
