import { test, expect, horizontalOverflow } from './fixtures.mjs'

const wire = '/physics#learn/physics-magnetic-fields@1/physics-magnetic-sources'
const spring = '/physics#learn/physics-oscillators@1/physics-shm-ode'
const damper = '/physics#learn/physics-oscillators@1/physics-damped-motion'
const lesson = '/math#learn/math-physics@1/'
const book = '/math#math-reading/physics-maths/'
const figure = (page, id) => page.locator('[data-study-figure="' + id + '"]')

async function predict(panel, index) {
  await expect(panel.locator('[data-explore]')).toBeHidden()
  await panel.locator('[data-reveal]').press('Enter')
  await expect(panel.locator('[data-explore]')).toBeHidden()
  await panel.getByRole('radio').nth(index).press('Space')
  await panel.locator('[data-reveal]').press('Enter')
  await expect(panel.locator('[data-explore]')).toBeVisible()
}

test('the compass responds to both reversals and Earth cancellation by keyboard', async ({ page }) => {
  await page.goto(wire)
  const panel = figure(page, 'physWireCompass')
  const result = panel.getByRole('status')
  await expect(result).not.toContainText('west')
  await predict(panel, 1)
  await expect(result).toContainText('76° west')
  await panel.getByLabel('Compass position').press('End')
  await expect(result).toContainText('76° east')
  await panel.getByRole('combobox', { name: 'Current' }).press('End')
  await expect(result).toContainText('76° west')
  await panel.locator('summary').press('Enter')
  await panel.getByLabel('Earth’s field').press('End')
  await expect(panel.locator('details')).toHaveAttribute('open', '')
  await expect(result).toContainText('due west (90°)')
  await expect(panel.locator('td[aria-current]')).toHaveText('90° west')
  await panel.getByRole('radio').first().press('Space')
  await expect(panel.locator('[data-explore]')).toBeHidden()
  await expect(result).toContainText('25 μT north')
  await expect(figure(page, 'physMagForcePath')).toHaveCount(0)
})

test('a push changes amplitude and energy while the period stays fixed', async ({ page }) => {
  await page.goto(spring)
  const panel = figure(page, 'physSpringPeriod')
  await predict(panel, 1)
  const result = panel.getByRole('status')
  await expect(result).toContainText('Amplitude 2.5 cm')
  await expect(result).toContainText('0.0625 J')
  await panel.getByLabel('Cycle elapsed').press('End')
  await expect(result).toContainText('At 0.314 s, x = 0.02 m and v = 0.3 m/s')
  await panel.getByRole('button', { name: 'Double both' }).press('Enter')
  await expect(result).toContainText('Amplitude 5 cm')
  await expect(result).toContainText('Period 0.314 s')
  await panel.getByRole('button', { name: 'Release from rest' }).press('Enter')
  await expect(result).toContainText('Amplitude 2 cm')
})

test('root motion, merging and the sign of friction follow the controls', async ({ page }) => {
  await page.goto(damper)
  const p = figure(page, 'physDampingRegimes')
  await predict(p, 2)
  await p.getByRole('combobox').press('End')
  await expect(p.getByRole('status')).toContainText('4.46 s')
  await page.goto(lesson + 'de-damping')
  const d = figure(page, 'deDampingCases')
  await expect(d.getByRole('status')).toContainText('fastest is 0.8')
  await d.getByLabel('Settling band').press('Home')
  await expect(d.getByRole('status')).toContainText('fastest is 0.6')
  await d.getByLabel('Damping ratio').press('ArrowDown')
  await expect(d.getByRole('status')).toContainText('critically damped')
  await page.goto(book + 'de-char-eq')
  const trial = figure(page, 'deTrialRate')
  await trial.getByRole('slider').press('ArrowRight')
  await expect(trial.getByRole('status')).toContainText('7.5625, −8.25, 2 sum to 1.3125')
  await figure(page, 'deMergingModes').getByRole('combobox').press('End')
  await expect(figure(page, 'deMergingModes').getByRole('status')).toContainText('0.406009')
  await page.goto(lesson + 'de-phase-plane')
  const td = figure(page, 'traceDetPlane')
  await td.getByRole('button', { name: /Hilltop/ }).press('Enter')
  await expect(td.getByRole('status')).toContainText('saddle')
  await td.getByRole('button', { name: /critical/ }).press('Enter')
  await expect(td.getByRole('status')).toContainText('degenerate node')
})

for (const [width, colorScheme] of [[390, 'dark'], [1280, 'light']]) {
  test('linked diagrams fit the reading column at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    for (const [route, ids] of [
      [wire, ['physWireCompass']], [wire.replace('#learn', '#textbook').replace('@1', ''), ['physFieldPatterns']],
      [spring.replace('#learn', '#textbook').replace('@1', ''), ['physSpringPeriod', 'physDampingRegimes']],
      [book + 'de-char-eq', ['deTrialRate', 'deCharRoots', 'deMergingModes']],
      [lesson + 'de-damping', ['deDampingCases']], [lesson + 'de-phase-plane', ['traceDetPlane']]
    ]) {
      await page.goto(route)
      for (const id of ids) {
        const panel = figure(page, id)
        await expect(panel).toHaveCount(1)
        if (await panel.locator('[data-reveal]').count()) await predict(panel, 0)
        const plot = panel.locator('[data-study-plot]')
        await expect(plot.locator('svg').first()).toBeVisible()
        const bounds = await plot.boundingBox()
        const key = await panel.locator(':scope > .small').boundingBox()
        expect(key.y, id + ' key must be below the plots').toBeGreaterThanOrEqual(bounds.y + bounds.height - 1)
        expect(await horizontalOverflow(page), id).toBe(0)
      }
    }
  })
}
