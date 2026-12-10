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

  // Switching the scene away and back discards the Python model and the old sketch without an error.
  await stage.locator('[data-stage-select="scene"]').selectOption('two')
  await stage.locator('[data-stage-select="scene"]').selectOption('one')
  await expect(stage.locator('[data-stage-summary]')).toBeVisible()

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

test('Forces: illustrated stages take apart, predictions hide answers, and the three labs respond', async ({ page }) => {
  const forces = '/physics#learn/physics-forces@1/'
  await page.goto(forces + 'physics-system')
  await expect(page.locator('[data-physics-opener="physics-forces"]').getByRole('heading', { name: 'Every force has two ends' })).toBeVisible()
  const stage = page.locator('[data-physics-stage="physics-system"]')
  const summary = stage.locator('[data-stage-summary]')
  await expect(summary).toHaveText(/Showing the picture/)
  await stage.getByRole('button', { name: 'Next step' }).click()
  await expect(summary).toHaveText(/table on box up an unknown amount/)
  await stage.locator('[data-stage-level="0"]').fill('20')
  await stage.getByRole('button', { name: 'Compare with the graph' }).click()
  await expect(stage.locator('.stage-verdict')).toContainText('A support does not always equal the weight')
  await expect(summary).toHaveText(/table on box up 30 N/)

  // Explain it back compares with an expert.
  await stage.getByText('Explain it back').click()
  await stage.locator('[data-stage-explain-text]').fill('Earth pulls the book, so that force acts on the book; the book only presses on the box by contact.')
  await stage.getByRole('button', { name: 'Compare with an expert' }).click()
  await expect(stage.locator('.stage-ideas li.found')).toHaveCount(3)

  // Build the diagram: a fake force gets a reason.
  await stage.getByRole('tab', { name: 'Build the diagram' }).click()
  for (const id of ['earth-box', 'book-weight-on-box', 'table-box']) await stage.locator(`[data-fbd-card="${id}"]`).click()
  await stage.getByRole('button', { name: 'Check my diagram' }).click()
  await expect(stage.locator('[data-lab-result]')).toContainText('There is no such force')

  // The rope stage's axes tilt re-expresses the same forces.
  await page.goto(forces + 'physics-components')
  const pull = page.locator('[data-physics-stage="physics-components"]')
  await pull.getByRole('slider', { name: 'Tilt the axes' }).fill('30')
  await expect(pull.locator('[data-stage-summary]')).toHaveText(/Axes tilted 30°/)

  // Keep it sliding: a 28 N push breaks the box free.
  await page.goto(forces + 'physics-contact')
  const contact = page.locator('[data-physics-stage="physics-contact"]')
  await contact.getByRole('tab', { name: 'Keep it sliding' }).click()
  await contact.locator('[data-slip-push]').fill('28')
  await expect(contact.getByRole('img', { name: /friction 15 N/ })).toBeVisible({ timeout: 5000 })

  // Cut the string: predict, spin, cut, and the feedback names the tangent.
  await page.goto(forces + 'physics-circular')
  const curve = page.locator('[data-physics-stage="physics-circular"]')
  await curve.getByRole('tab', { name: 'Cut the string' }).click()
  await curve.getByLabel(/B: straight on/).check()
  await curve.getByRole('button', { name: 'Start it spinning' }).click()
  await page.keyboard.press('Space')
  await expect(curve.locator('[data-lab-result]')).toContainText('As you predicted', { timeout: 8000 })
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
})

test('each staged lesson opens with a sourced history strip that keeps the rest of its story one click away', async ({ page }) => {
  await page.goto('/physics#learn/physics-motion@1/physics-acceleration')
  const story = page.locator('[data-physics-story="physics-acceleration"]')
  await expect(story.getByRole('heading', { name: 'Slow gravity down without changing its character' })).toBeVisible()
  await expect(story.locator('.story-puzzle')).toBeVisible()
  await expect(story.locator('.story-contested')).toBeHidden()
  await story.getByText('The rest of the story and its sources').click()
  await expect(story.locator('.story-contested')).toContainText('Leaning Tower')
  await expect(story.locator('.story-sources a')).toHaveCount(3)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/physics#learn/physics-forces@1/physics-circular')
  await expect(page.locator('[data-physics-story="physics-circular"]')).toBeVisible()
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
})

test('Energy: the line integral, phase space and collision map respond, and irrelevant controls step aside', async ({ page }) => {
  await page.goto('/physics#learn/physics-conservation@1/physics-work')
  await expect(page.locator('[data-physics-opener="physics-conservation"]')).toBeVisible()
  const work = page.locator('[data-physics-stage="physics-work"]')
  await work.locator('[data-stage-step="2"]').click()
  await expect(work.locator('[data-stage-summary]')).toContainText('4-slice sum is +10.41 J')
  await work.getByRole('slider', { name: /Slices N/ }).fill('48')
  await expect(work.locator('[data-stage-summary]')).toContainText('48-slice sum is +10.29 J')

  await page.goto('/physics#learn/physics-conservation@1/physics-energy')
  const energy = page.locator('[data-physics-stage="physics-energy"]')
  // A revealed verdict follows a toggle that changes the model.
  await energy.getByRole('button', { name: 'Show it without sketching' }).click()
  await expect(energy.locator('.stage-verdict')).toContainText('Both reach √(2gh)')
  await energy.locator('[data-stage-toggle="drag"]').click()
  await expect(energy.locator('.stage-verdict')).toContainText('With friction on, the chute reaches 8.93 m/s')
  await expect(energy.locator('[data-stage-range="v0"]')).toHaveCount(0)
  await energy.locator('[data-stage-step="5"]').click()
  await expect(energy.locator('[data-stage-range="v0"]')).toHaveCount(1)
  await expect(energy.locator('[data-stage-summary]')).toContainText('saddle with eigenvalues ±3.51')

  await page.goto('/physics#learn/physics-conservation@1/physics-impulse')
  const impulse = page.locator('[data-physics-stage="physics-impulse"]')
  await expect(impulse.locator('[data-stage-range="e"]')).toHaveCount(0)
  await impulse.locator('[data-stage-select="scene"]').selectOption('carts')
  await expect(impulse.locator('[data-stage-range="e"]')).toHaveCount(1)
  await expect(impulse.locator('[data-stage-select="scene"]')).toBeFocused()
  await impulse.locator('[data-stage-select="basis"]').selectOption('eigen')
  await expect(impulse.locator('[data-stage-summary]')).toContainText('collision matrix is diag(1, 0)')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/physics#learn/physics-conservation@1/physics-impulse')
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
})

test('Oscillations: damping moves the eigenvalues, a single mode keeps its shape, and a pulse reaches the marked bead', async ({ page }) => {
  await page.goto('/physics#learn/physics-wave-motion@1/physics-spring-motion')
  const spring = page.locator('[data-physics-stage="physics-spring-motion"]')
  await spring.locator('[data-stage-step="3"]').click()
  await expect(spring.locator('[data-stage-summary]')).toContainText('a decaying spiral')
  await spring.getByRole('slider', { name: /Damping b/ }).fill('10')
  await expect(spring.locator('[data-stage-summary]')).toContainText('critical damping')
  await spring.getByRole('slider', { name: /Damping b/ }).fill('25')
  await expect(spring.locator('[data-stage-summary]')).toContainText('Real eigenvalues −2.09 and −47.91')
  await expect(page.locator('[data-physics-story="physics-spring-motion"]')).toContainText('anagram')

  await page.goto('/physics#learn/physics-wave-motion@1/physics-wave-travel')
  const string = page.locator('[data-physics-stage="physics-wave-travel"]')
  await expect(string.locator('[data-stage-range="mode"]')).toHaveCount(0)
  await string.locator('[data-stage-select="start"]').selectOption('mode')
  await expect(string.locator('[data-stage-range="mode"]')).toHaveCount(1)
  await expect(string.locator('[data-stage-summary]')).toContainText('Mode 1 carries 100% of the energy')
  await string.locator('[data-stage-step="5"]').click()
  await expect(string.locator('[data-stage-summary]')).toContainText('40 beads, a pulse launched right')
  // Shortening the period while playing shortens the run, and playback still ends.
  await page.goto('/physics#learn/physics-wave-motion@1/physics-repeat-motion')
  const cycle = page.locator('[data-physics-stage="physics-repeat-motion"]')
  // A revealed verdict follows a range control that changes the model.
  await cycle.getByRole('button', { name: 'Show it without sketching' }).click()
  await expect(cycle.locator('.stage-verdict')).toContainText('−4 cm at 2 s')
  await cycle.getByRole('slider', { name: /Period T/ }).fill('8')
  await expect(cycle.locator('.stage-verdict')).toContainText('−2.8 cm at 3 s')
  await cycle.getByRole('button', { name: 'Play' }).click()
  await cycle.getByRole('slider', { name: /Period T/ }).fill('1')
  await expect(cycle.getByRole('button', { name: 'Play' })).toBeVisible({ timeout: 6000 })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/physics#learn/physics-wave-motion@1/physics-repeat-motion')
  await expect(page.locator('[data-physics-stage="physics-repeat-motion"]')).toBeVisible()
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
})

test('Interference: the flat string moves, the touch keeps even modes, Listen describes its sound, and short windows blur peaks', async ({ page }) => {
  await page.goto('/physics#learn/physics-wave-interference@1/physics-wave-superpose')
  const pulses = page.locator('[data-physics-stage="physics-wave-superpose"]')
  await pulses.locator('[data-stage-step="2"]').click()
  await expect(pulses.locator('[data-stage-summary]')).toContainText('100% kinetic')
  await pulses.getByRole('slider', { name: /Second pulse height/ }).fill('3')
  await expect(pulses.locator('[data-stage-summary]')).toContainText('0% kinetic and 100% potential')

  await page.goto('/physics#learn/physics-wave-interference@1/physics-wave-nodes')
  const nodes = page.locator('[data-physics-stage="physics-wave-nodes"]')
  await nodes.locator('[data-stage-step="3"]').click()
  await expect(nodes.locator('[data-stage-summary]')).toContainText('Lowest ringing frequency 110 Hz')
  await nodes.getByRole('button', { name: 'Touch the middle lightly' }).click()
  await expect(nodes.locator('[data-stage-summary]')).toContainText('Lowest ringing frequency 220 Hz')
  await nodes.getByRole('button', { name: 'Listen' }).click()
  await expect(nodes.locator('[data-stage-live]')).toContainText('220, 440')
  await nodes.locator('[data-stage-select="basis"]').selectOption('gs')
  await expect(nodes.locator('[data-stage-summary]')).toContainText('orthogonalised polynomial terms')
  await expect(page.locator('[data-physics-story="physics-wave-nodes"]')).toContainText('Noble')

  await page.goto('/physics#learn/physics-wave-interference@1/physics-wave-sound')
  const sound = page.locator('[data-physics-stage="physics-wave-sound"]')
  await sound.locator('[data-stage-step="4"]').click()
  await expect(sound.locator('[data-stage-summary]')).toContainText('blurs them into one')
  await sound.getByRole('slider', { name: /Listening window/ }).fill('1000')
  await expect(sound.locator('[data-stage-summary]')).toContainText('separates the two peaks')
  await page.setViewportSize({ width: 390, height: 844 })
  for (const part of ['physics-wave-superpose', 'physics-wave-nodes', 'physics-wave-sound']) {
    await page.goto('/physics#learn/physics-wave-interference@1/' + part)
    await expect(page.locator(`[data-physics-stage="${part}"]`)).toBeVisible()
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
  }
})
