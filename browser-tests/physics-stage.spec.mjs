// Physics stage (visual overhaul PR 1): the linked scene, graphs and equation follow one clock; steps,
// the sketch prediction and the Python model redraw it; the phone layout moves it into the lesson text.
import { test, expect, horizontalOverflow } from './fixtures.mjs'

const graphs = '/physics#learn/physics-motion@1/physics-graphs'

test('the slope stage links the clock, steps, the velocity sketch and the Python model', async ({ page }) => {
  await page.goto(graphs)
  const stage = page.locator('[data-physics-stage="physics-graphs"]')
  await expect(stage.getByRole('heading', { name: 'One motion, three views' })).toBeVisible()
  const summary = stage.locator('[data-stage-summary]')
  await expect(summary).toHaveText(/At 1.4 s the cart is at 4.8 m/)

  // Keyboard on the clock moves every view together.
  const clock = stage.getByRole('slider', { name: 't (clock time)' })
  await clock.focus()
  await page.keyboard.press('End')
  await expect(summary).toHaveText(/At 6 s the cart is at 0 m/)

  // Steps set the state and move focus to the new step title.
  await stage.getByRole('button', { name: 'Next step' }).click()
  await expect(stage.getByRole('heading', { name: 'Steepness is how fast' })).toBeFocused()
  await expect(summary).toHaveText(/At 1 s the cart is at 4 m/)

  // The velocity stays hidden until the learner sketches it, then the verdict names the slope.
  await expect(stage.locator('math')).toContainText('?')
  const levels = stage.locator('[data-stage-level]')
  await expect(levels).toHaveCount(3)
  for (const [index, value] of [[0, '2'], [1, '0'], [2, '-2']]) await levels.nth(index).fill(value)
  await stage.getByRole('button', { name: 'Compare with the graph' }).click()
  await expect(stage.locator('.stage-verdict')).toContainText('the velocity is −3 m/s')
  await expect(summary).toHaveText(/moving right at 2 m\/s/)

  // The Python model redraws the stage from the learner's own corners.
  await stage.getByText('The model in Python').click()
  await stage.locator('[data-stage-code]').fill('points = [(0, 0), (3, 6), (5, 6)]')
  await stage.getByRole('button', { name: 'Run and redraw' }).click()
  await expect(stage.locator('[data-stage-python-status]')).toHaveText(/Redrawn from your Python values/, { timeout: 45_000 })
  await clock.fill('4')
  await expect(summary).toHaveText(/At 4 s the cart is at 6 m. It is not moving./)

  // Choosing a step restores the lesson's own model, so the narration matches the picture again.
  await stage.getByRole('button', { name: 'Next step' }).click()
  await stage.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(summary).toHaveText(/At 1 s the cart is at 4 m/)
})

test('each Motion block has a stage beside the lesson, and on a phone it sits inside the lesson', async ({ page }) => {
  for (const part of ['physics-measure', 'physics-acceleration', 'physics-samples']) {
    await page.goto('/physics#learn/physics-motion@1/' + part)
    const stage = page.locator(`[data-physics-stage="${part}"]`)
    await expect(stage).toBeVisible()
    await expect(page.locator('.physics-bench > [data-physics-stage]')).toHaveCount(1)
    await stage.getByRole('button', { name: 'Next step' }).click()
    await expect(stage.locator('.stage-step-count')).toHaveText('Step 2 of ' + await stage.locator('.stage-dots li').count())
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/physics#learn/physics-motion@1/physics-acceleration')
  const stage = page.locator('[data-stage-slot] > [data-physics-stage="physics-acceleration"]')
  await expect(stage).toBeVisible()
  // One view at a time on a phone, chosen with tabs.
  await expect(stage.locator('.stage-panel:visible')).toHaveCount(1)
  await stage.getByRole('tab', { name: 'Velocity graph' }).click()
  await expect(stage.locator('[data-stage-panel="vt"]')).toBeVisible()
  await expect(stage.locator('[data-stage-panel="scene"]')).toBeHidden()
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
})

test('reduced motion plays the clock in visible jumps rather than a smooth animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/physics#learn/physics-motion@1/physics-samples')
  const stage = page.locator('[data-physics-stage="physics-samples"]')
  await stage.getByRole('slider').fill('0')
  await stage.getByRole('button', { name: 'Play' }).click()
  await expect(stage.locator('[data-stage-clock-out]')).toHaveText('t = 0.4 s', { timeout: 3000 })
  await stage.getByRole('button', { name: 'Pause' }).click()
})

test('the chapter opener and both labs run, and the labs report what the learner did', async ({ page }) => {
  await page.goto('/physics#learn/physics-motion@1/physics-measure')
  const opener = page.locator('[data-physics-opener="physics-motion"]')
  await expect(opener.getByRole('heading', { name: 'The motion becomes a graph' })).toBeVisible()
  await expect(opener.getByRole('img')).toHaveAttribute('aria-label', /position–time graph/)
  await expect(opener.getByRole('button', { name: 'Play again' })).toBeVisible()

  // Be the cart: the learner holds the arrow key and the score names the worst piece.
  await page.goto(graphs)
  const stage = page.locator('[data-physics-stage="physics-graphs"]')
  await stage.getByRole('tab', { name: 'Be the cart' }).click()
  await expect(stage.locator('[data-stage-explore]')).toBeHidden()
  const cart = stage.getByRole('slider', { name: 'Your cart, position in metres' })
  // Changing the target mid-run stops the clock cleanly.
  await stage.getByRole('button', { name: 'Start the clock' }).click()
  await expect(stage.getByRole('button', { name: 'Stop' })).toBeVisible()
  await stage.locator('[data-stage-target]').selectOption('slow-fast')
  await expect(stage.getByRole('button', { name: 'Start the clock' })).toBeVisible()
  await page.waitForTimeout(4000)
  await expect(stage.locator('[data-lab-clock]')).toHaveText('t = 0 s')
  await stage.locator('[data-stage-target]').selectOption('lesson')
  await stage.getByRole('button', { name: 'Start the clock' }).click()
  await cart.focus()
  await page.keyboard.down('ArrowRight')
  await page.waitForTimeout(1500)
  await page.keyboard.up('ArrowRight')
  await expect(stage.locator('[data-lab-result]')).toHaveText(/% of your run stayed within 0.5 m of the target/, { timeout: 10_000 })
  await expect(stage.getByRole('button', { name: 'Try again' })).toBeVisible()
  await stage.getByRole('tab', { name: 'Explore' }).click()
  await expect(stage.locator('[data-stage-explore]')).toBeVisible()

  // Draw the velocity, with the keyboard alternative: a steady 1 m/s drives the cart to +6 m.
  await page.goto('/physics#learn/physics-motion@1/physics-samples')
  const samples = page.locator('[data-physics-stage="physics-samples"]')
  await samples.getByRole('tab', { name: 'Draw the velocity' }).click()
  await samples.getByText('Set the velocity second by second instead').click()
  const keys = samples.locator('[data-lab-key]')
  await expect(keys).toHaveCount(7)
  for (let i = 0; i < 7; i++) await keys.nth(i).fill('1')
  await samples.getByRole('button', { name: 'Drive it' }).click()
  await expect(samples.locator('[data-lab-result]')).toHaveText(/Not yet: the goal is \+5 m\..*ends at \+6 m/, { timeout: 10_000 })
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
})
