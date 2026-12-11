import { test, expect, horizontalOverflow } from './fixtures.mjs'

const cases = [
  ['electric-fields', 'electric-potential', [0, 9], 'Both readings match', 'right = -2'],
  ['circuits', 'capacitor-time', [3.3], '3.31 V remains', 'discharge = 1'],
  ['magnetic-fields', 'magnetic-paths', [36], 'Both sign and magnitude agree', 'transverse = 36'],
  ['induction', 'faraday-lenz', [-20, 0, 30], 'All three levels agree', 'turns = 10']
]

for (const [chapter, part, answers, feedback, code] of cases) {
  test(part + ' links the sketch, explanation and model on desktop and phone', async ({ page }) => {
    await page.goto('/physics#learn/physics-' + chapter + '@1/physics-' + part)
    const stage = page.locator('[data-physics-stage="physics-' + part + '"]')
    const next = stage.getByRole('button', { name: 'Next step' })
    await expect(stage.locator('.stage-panel:visible')).toHaveCount(2)
    await next.click()
    await expect(stage.locator('math')).toContainText('?')
    await expect(stage.locator('[data-stage-controls]')).toBeHidden()
    await expect(stage.locator('.stage-python')).toBeHidden()
    for (const [i, answer] of answers.entries()) await stage.locator('[data-stage-level]').nth(i).fill(String(answer))
    await stage.locator('[data-stage-reveal]').click()
    await expect(stage.locator('.stage-verdict')).toBeFocused()
    await expect(stage.locator('.stage-verdict')).toContainText(feedback)
    await expect(stage.locator('math')).not.toContainText('?')
    await stage.locator('[data-stage-again]').click()
    await expect(stage.locator('[data-stage-level]').first()).toBeFocused()
    await stage.locator('[data-stage-skip]').click()
    await expect(stage.locator('.st-sketch')).toHaveCount(0)

    await page.emulateMedia({ colorScheme: 'dark' })
    await page.setViewportSize({ width: 390, height: 844 })
    await next.click()
    await expect(stage.locator('.stage-panel:visible')).toHaveCount(1)
    for (const tab of await stage.getByRole('tab').all()) {
      await tab.click()
      await expect(stage.locator('.stage-panel:visible .stage-panel-tag')).toHaveText(await tab.textContent())
      expect(await horizontalOverflow(page)).toBe(0)
    }
    await stage.locator('.stage-explain summary').click()
    await stage.locator('[data-stage-explain-text]').fill('My prediction changed when I looked at the direction.')
    await stage.locator('[data-stage-explain-compare]').click()
    await expect(stage.locator('.stage-expert')).toBeVisible()
    await stage.locator('.stage-python summary').click()
    await stage.locator('[data-stage-capture]').click()
    await expect(stage.locator('[data-stage-code]')).toHaveValue(new RegExp(code))
    if (part === 'faraday-lenz') {
      await page.getByText('Check one interval with the original readings').click()
      await page.getByRole('button', { name: 'Reveal flux and emf' }).click()
      await expect(page.locator('[data-physics-investigation] [data-physics-figure] table')).toBeVisible()
    }
  })
}

test('RC clock, switch and edited Python update the same circuit and reject invalid parameters', async ({ page }) => {
  await page.goto('/physics#learn/physics-circuits@1/physics-capacitor-time')
  const stage = page.locator('[data-physics-stage="physics-capacitor-time"]')
  const clock = stage.locator('[data-stage-clock]')
  const summary = stage.locator('[data-stage-summary]')
  await clock.fill('1')
  await expect(summary).toContainText('0.331 mA')
  await stage.locator('[data-stage-select="discharge"]').selectOption('1')
  await expect(summary).toContainText('−0.331 mA')
  await stage.locator('.stage-python summary').click()
  const run = stage.locator('[data-stage-run]'), status = stage.locator('[data-stage-python-status]')
  await stage.locator('[data-stage-code]').fill('R, C, discharge, step = 20, 100, 0, 1.5')
  await run.click()
  await expect(status).toContainText('Redrawn', { timeout: 45000 })
  await expect(clock).toHaveAttribute('max', '10')
  await clock.fill('3')
  await expect(summary).toContainText('13.5 V')
  await stage.locator('[data-stage-code]').fill('R, C, discharge, step = 0, 100, 0, 1')
  await run.click()
  await expect(status).toContainText('Use R from 5 to 20')
  await expect(clock).toHaveAttribute('max', '10')
})
