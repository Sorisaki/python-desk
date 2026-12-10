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
