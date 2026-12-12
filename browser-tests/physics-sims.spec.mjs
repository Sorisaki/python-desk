// Physics B3 (slice P1c): the Mechanics simulations. Each model runs in the isolated Python runner, draws charts with a
// text alternative and a data table, and its "break it" presets show the failure they name.
import { test, expect, horizontalOverflow } from './fixtures.mjs'

const lessons = {
  'sim-drag': '/physics#learn/physics-motion@1/physics-acceleration',
  'sim-spring': '/physics#learn/physics-wave-motion@1/physics-spring-motion',
  'sim-orbit': '/physics#learn/physics-forces@1/physics-circular',
  'sim-collision': '/physics#learn/physics-conservation@1/physics-impulse'
}
const panel = (page, id) => page.locator(`[data-physics-sim="${id}"]`)
const run = async (page, id) => {
  const sim = panel(page, id)
  await sim.getByRole('button', { name: 'Run the simulation' }).click()
  await expect(sim.locator('[data-sim-status]')).toHaveText(/^Done\./, { timeout: 60_000 })
  return sim
}

test('drag: the run draws the speed, the slope and the error, and Euler with a long step is shown breaking', async ({ page }) => {
  await page.goto(lessons['sim-drag'])
  const sim = await run(page, 'sim-drag')
  await expect(sim.locator('.sim-chart svg')).toBeVisible()
  await expect(sim.locator('.sim-summary')).toContainText('Within 5% of terminal speed')
  await expect(sim.locator('.sim-describe')).toContainText('closed form')
  await sim.getByText('The numbers behind this chart').click()
  await expect(sim.locator('.sim-table tbody tr')).toHaveCount(10)
  await sim.getByRole('button', { name: 'The slope of v is the acceleration' }).click()
  await expect(sim.locator('.sim-legend')).toContainText('slope of the simulated v')
  await sim.getByRole('button', { name: 'Euler with a 1.5 s step' }).click()
  await expect(sim.locator('[data-sim-why]')).toContainText('falls" upward')
  await expect(sim.locator('.sim-summary')).toContainText('Largest gap between the simulated and the closed-form v')
  await expect(sim.locator('[data-sim-param="dt"]')).toHaveValue('1.5')
})

test('drag: a setting changed while the first run is going is queued and the result matches the final setting', async ({ page }) => {
  await page.goto(lessons['sim-drag'])
  const sim = panel(page, 'sim-drag')
  await sim.getByRole('button', { name: 'Run the simulation' }).click()
  await sim.locator('[data-sim-param="vt"]').fill('5')
  await sim.locator('[data-sim-param="vt"]').dispatchEvent('change')
  await expect(sim.locator('[data-sim-status]')).toHaveText(/^Done\./, { timeout: 60_000 })
  await expect(sim.locator('.sim-summary')).toContainText('terminal speed (5 m/s)')
  await expect(sim.locator('.sim-summary')).not.toContainText('t = 5.6 s') // the 30 m/s run's time, which the 5 m/s label must not describe
})

test('spring: the harmonic period fails for a stiffening spring and the phase portrait is drawn', async ({ page }) => {
  await page.goto(lessons['sim-spring'])
  const sim = await run(page, 'sim-spring')
  await expect(sim.locator('.sim-summary')).toContainText('Measured period')
  await sim.getByRole('button', { name: 'Phase portrait: velocity against position' }).click()
  await expect(sim.locator('.sim-chart svg path.q-velocity')).toHaveCount(1)
  await sim.getByRole('button', { name: /Soften it past the hilltop/ }).click()
  await expect(sim.locator('.sim-summary')).toContainText('escaped over the potential hilltop', { timeout: 60_000 })
})

test('orbit: three methods, the error-scaling chart, and a break-it preset', async ({ page }) => {
  await page.goto(lessons['sim-orbit'])
  const sim = await run(page, 'sim-orbit')
  await expect(sim.locator('.sim-summary')).toContainText('Measured order')
  await sim.getByRole('button', { name: 'Error against step size' }).click()
  await expect(sim.locator('.sim-chart')).toContainText('slope')
  await expect(sim.locator('.sim-table')).toContainText('Euler error')
  await sim.getByRole('button', { name: 'Elongated orbit, 30 steps' }).click()
  await expect(sim.locator('[data-sim-why]')).toContainText('fixed step')
  await expect(sim.locator('[data-sim-status]')).toHaveText(/^Done\./, { timeout: 60_000 })
})

test('collision: momentum and energy ledgers, the mass-weighted matrix, and the model code can be edited', async ({ page }) => {
  await page.goto(lessons['sim-collision'])
  const sim = await run(page, 'sim-collision')
  await expect(sim.locator('.sim-summary')).toContainText('eigenvalues 1, 1, 1')
  await sim.getByRole('button', { name: 'e = 0.4' }).click()
  // The elastic result already says “0 J is lost”. Wait for the new ledger:
  // ½(1 − 0.4²) × (2/3 kg) × (4 m/s)² = 4.48 J.
  await expect(sim.locator('.sim-summary')).toContainText('4.48 J is lost', { timeout: 60_000 })
  await expect(sim.locator('.sim-summary')).toContainText('−0.4')
  await sim.getByText('The model: equations and Python').click()
  await expect(sim.locator('.sim-model math').first()).toBeVisible()
  await sim.locator('[data-sim-code]').fill('def simulate(**p):\n    return {"t": [0, 1], "series": {}, "events": [{"kind": "miss"}]}')
  await sim.getByRole('button', { name: 'Run the simulation' }).click()
  await expect(sim.locator('[data-sim-status]')).toHaveText(/^Done\. The discs do not touch/, { timeout: 60_000 })
  await sim.getByRole('button', { name: 'Back to the lesson settings' }).click()
  await expect(sim.locator('[data-sim-code]')).toHaveValue(/def simulate\(m1=1.0/)
})

test('a model that raises an error says so, and the phone layout does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(lessons['sim-drag'])
  const sim = panel(page, 'sim-drag')
  await sim.getByText('The model: equations and Python').click()
  await sim.locator('[data-sim-code]').fill('def simulate(**p):\n    return 1 / 0')
  await sim.getByRole('button', { name: 'Run the simulation' }).click()
  await expect(sim.locator('[data-sim-status]')).toContainText('ZeroDivisionError', { timeout: 60_000 })
  await sim.getByRole('button', { name: 'Back to the lesson settings' }).click()
  await run(page, 'sim-drag')
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
})
