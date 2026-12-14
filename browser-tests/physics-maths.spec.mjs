// Mathematics for physics, tranche M1: the seven calculus figures driven with the keyboard only,
// in the lesson view and the reading view, plus the strand's place in the Maths course switcher.
import { test, expect } from './fixtures.mjs'

const lessons = {
  derivative: ['mp-calc-derivative-rules', 'Compare the chain rule with a central difference'],
  riemann: ['mp-calc-ftc-substitution', 'Fill the area under a force pulse with midpoint strips'],
  taylor: ['mp-calc-taylor', 'See how far a Taylor polynomial of sin θ reaches'],
  oscillator: ['mp-calc-exp-trig', 'Build a motion from two initial conditions'],
  drag: ['mp-calc-first-order-ode', 'Compare the exact drag solution with Euler steps'],
  gradient: ['mp-calc-gradient', 'Find the force from the gradient of a potential'],
  path: ['mp-calc-line-integral', 'Compute work along bent paths']
}
const routes = lesson => [`/math#learn/math-physics@1/${lesson}`, `/math#math-reading/physics-maths/${lesson}`]

async function openFigure(page, route, title) {
  await page.goto(route)
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  const figure = page.locator('section.study-figure').filter({ has: page.getByRole('heading', { name: title, exact: true }) })
  await expect(figure).toHaveCount(1)
  return figure
}

async function slide(figure, name, value) {
  const slider = figure.getByRole('slider', { name, exact: true })
  await slider.focus()
  await slider.press('Home')
  const min = Number(await slider.getAttribute('min'))
  const step = Number(await slider.getAttribute('step') || 1)
  for (let v = min; v < value - 1e-9; v += step) await slider.press('ArrowRight')
  await expect(slider).toHaveValue(String(value))
}

for (const route of routes(lessons.riemann[0])) {
  test(`midpoint strips at ${route}: 4 strips give 1.31 N·s against the exact 1.27`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.riemann[1])
    await expect(figure.locator('.study-readout')).toContainText('4 strips give 1.31 N·s')
    await expect(figure.locator('.study-readout')).toContainText('2F₀T/π = 1.27 N·s')
  })
}

for (const route of routes(lessons.taylor[0])) {
  test(`Taylor figure at ${route}: the linear model of sin θ is outside 1 % at θ = 1`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.taylor[1])
    await expect(figure.locator('.study-readout')).toContainText('outside a 1 % budget')
    await slide(figure, 'Angle θ (rad)', 0.2)
    await expect(figure.locator('.study-readout')).toContainText('inside a 1 % budget')
  })
}

for (const route of routes(lessons.oscillator[0])) {
  test(`oscillator figure at ${route}: x₀ = 0.2, v₀ = 0.6, ω = 3 gives amplitude 0.28 m`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.oscillator[1])
    await expect(figure.locator('.study-readout')).toContainText('The amplitude is √(a² + b²) = 0.28 m')
  })
}

for (const route of routes(lessons.drag[0])) {
  test(`drag figure at ${route}: m = 2 kg, b = 0.5 kg/s has terminal speed 39.2 m/s`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.drag[1])
    await expect(figure.locator('.study-readout')).toContainText('the terminal speed is gτ = 39.2 m/s with τ = m/b = 4 s')
  })
}

for (const route of routes(lessons.gradient[0])) {
  test(`gradient figure at ${route}: at (1, 1) the force is (−5, −3) N`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.gradient[1])
    await expect(figure.locator('.study-readout')).toContainText('F = −∇U = (−5, −3) N')
  })
}

for (const route of routes(lessons.path[0])) {
  test(`path figure at ${route}: the conservative field gives 1 J, the swirl depends on the route`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.path[1])
    await expect(figure.locator('.study-readout')).toContainText('nothing to compare yet')
    await figure.getByRole('combobox', { name: 'Force field' }).selectOption({ index: 1 })
    await expect(figure.locator('.study-readout')).toContainText('nothing to compare yet')
    await slide(figure, 'Bend s of the path', 1)
    await expect(figure.locator('.study-readout')).toContainText('this field has no potential')
  })
}

for (const route of routes(lessons.derivative[0])) {
  test(`derivative figure at ${route}: the chain-rule slope is shown beside a central difference`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.derivative[1])
    await expect(figure.locator('.study-readout')).toContainText('The chain rule gives dK/dt')
    await expect(figure.locator('.study-readout')).toContainText('A central difference with h = 0.1 s')
  })
}

// Page width alone cannot catch a clipped SVG, or two labels using the same space.
async function expectPlotFits(figure) {
  const problems = await figure.evaluate(panel => {
    const errors = []
    if (panel.scrollWidth > panel.clientWidth + 1) errors.push('panel overflow')
    for (const svg of panel.querySelectorAll('svg')) {
      const { x, y, width, height } = svg.getBBox()
      const box = svg.viewBox.baseVal
      if (x < -0.1 || y < -0.1 || x + width > box.width + 0.1 || y + height > box.height + 0.1)
        errors.push('drawing outside viewBox')
      const labels = [...svg.querySelectorAll('text')]
      for (const [i, label] of labels.entries()) {
        const a = label.getBoundingClientRect()
        for (const other of labels.slice(i + 1)) {
          const b = other.getBoundingClientRect()
          if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
            errors.push(label.textContent + ' overlaps ' + other.textContent)
        }
      }
    }
    return errors
  })
  expect(problems).toEqual([])
}

for (const [width, prefix] of [[390, 'learn/math-physics@1'], [1600, 'math-reading/physics-maths']]) {
  test('interactive plots and labels fit at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light' })
    for (const [block, id, settings] of [
      ['mp-calc-derivative-rules', 'mpDerivative', [0, 0]],
      ['mp-calc-ftc-substitution', 'mpRiemann', [40]],
      ['mp-calc-exp-trig', 'mpOscillator', [-0.5, 1.5, 1]],
      ['mp-calc-gradient', 'mpGradient', [2, 2]],
      ['mp-lin-dot-cross', 'crossArea', [10, 5]],
      ['mp-lin-orthonormal', 'frameCoords', [0, 1]],
      ['mp-lin-elimination', 'cableBox', [-2]],
      ['mp-lin-rotation', 'rotationOrder', [0, 15, 2, 75]]
    ]) {
      await page.goto('/math#' + prefix + '/' + block)
      const figure = page.locator('[data-study-figure="' + id + '"]')
      await expect(figure.locator('svg').first()).toBeVisible()
      await expectPlotFits(figure)
      await figure.locator('[data-key]').evaluateAll((controls, values) => {
        controls.forEach((control, i) => {
          control.value = values[i]
          control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input'))
        })
      }, settings)
      await expectPlotFits(figure)
      const controls = await figure.locator('.study-inputs').boundingBox()
      const plot = await figure.locator('[data-study-plot]').boundingBox()
      if (width === 390) expect(controls.y + controls.height).toBeLessThan(plot.y)
      else expect(controls.x + controls.width).toBeLessThan(plot.x)
      if (id === 'rotationOrder') {
        await expect(figure.locator('svg text')).toHaveCount(6)
        await expect(figure.locator('figure mtable')).toHaveCount(2)
        await expect(figure.locator('figure mtd')).toHaveCount(18)
      }
    }
  })
}

for (const width of [390, 1440]) {
  test('mixed investigations reveal, reset and return to the same argument at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light', reducedMotion: 'reduce' })
    await page.goto('/math#math-reading/physics-maths/mp-applied')
    for (const [name, answers] of Object.entries({
      chargeSteps: [1, 0, 0, 2, 2], spinEnergy: [0, 1, 2], hiddenFlow: [0, 1, 2, 0, 3], thermalPair: [0, 1, 2, 0]
    })) {
      const panel = page.locator('[data-study-figure="' + name + '"]')
      const status = panel.getByRole('status')
      const choices = panel.getByRole('radio')
      const reveal = panel.getByRole('button')
      await choices.nth((answers[0]+1)%3).press('Space')
      await reveal.press('Enter')
      await expect(status).toContainText('Try again.')
      for (const [i, answer] of answers.entries()) {
        if (i) await panel.getByRole('combobox').press('ArrowDown')
        await expect(status).not.toContainText('Correct.')
        await choices.nth(answer).press('Space')
        await reveal.press('Enter')
        await expect(status).toContainText('Correct.')
        await expectPlotFits(panel)
      }
      if (name === 'chargeSteps') await expect(panel.locator('polyline.study-vector')).toHaveCSS('fill', 'none')
    }
    const rc = page.locator('[aria-labelledby="math-book-calc-rc-charging"]')
    await rc.getByRole('link', { name: /Related reading/ }).press('Enter')
    await expect(page.locator('#math-book-relaxing-to-equilibrium')).toBeFocused()
    await page.getByRole('link', { name: /Related reading.*charging a capacitor/ }).press('Enter')
    await expect(page.locator('#math-book-calc-rc-charging')).toBeFocused()
  })
}

for (const [width, route] of [[390, 'learn/math-unit-physics-maths@1'], [1440, 'math-book/physics-maths']]) {
  test('find and test a changed model from the section index at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light', reducedMotion: 'reduce' })
    for (const [query, part, id, answers] of [
      ['probe lag', 'probe-lag', 'probeLag', [6,2,10]],
      ['radar ill conditioning', 'meter-bias', 'meterBias', [100,20,500]],
      ['inverse problem', 'cloud-field', 'cloudField', [4,8,2]],
      ['viscous coupling', 'wheel-pair', 'wheelPair', [10,4,13]]
    ]) {
      await page.goto('/math#' + route)
      const nav = page.locator('.methods-index')
      await nav.getByRole('searchbox').fill(query)
      await nav.locator('.section-hits a[href$="/' + part + '"]').press('Enter')
      await expect(page.locator('#math-book-' + part)).toBeFocused()
      const figure = page.locator('[data-study-figure="' + id + '"]')
      const predicted = figure.getByRole('spinbutton')
      await predicted.fill('0')
      await predicted.press('Enter')
      await expect(figure.getByRole('status')).toContainText('You predicted')
      for (const [i, answer] of answers.entries()) {
        if (i) await figure.getByRole('combobox').press('ArrowDown')
        await predicted.fill(String(answer))
        await expect(figure.locator('.study-curve')).toHaveCount(0)
        await predicted.press('Enter')
        await expect(figure.getByRole('status')).toContainText('Correct.')
        await expectPlotFits(figure)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    }
  })
}

test('search finds a physical phrase and a missed transfer links to the exact derivation', async ({ page }) => {
  await page.goto('/math#math-book/physics-maths')
  const nav = page.locator('.methods-index')
  const search = nav.getByRole('searchbox')
  await search.fill('power peak')
  await expect(nav.getByRole('link', { name: 'A wattmeter and a ruler' })).toHaveAttribute('href', /power-peak$/)
  await search.fill('')
  await expect(nav.locator('.section-hits a')).toHaveCount(0)
  const review = page.locator('.methods-review')
  await review.locator('summary').press('Enter')
  const action = name => review.getByRole('button', { name }).press('Enter')
  await action('New situations · 4')
  for (const answer of [null, 20, 5, null, 12]) {
    if (answer === null) await action('Show solution')
    else {
      await review.getByRole('spinbutton').fill(String(answer))
      await action('Check answer')
      await expect(review.getByRole('status')).toContainText('Correct.')
    }
    await action(answer === 12 ? 'See results' : 'Next question')
  }
  await expect(review).toContainText('latest try · 3')
  await review.getByRole('link', { name: 'Sensor lag and the integrating factor' }).press('Enter')
  await expect(page.locator('#math-book-probe-lag')).toBeFocused()
})
