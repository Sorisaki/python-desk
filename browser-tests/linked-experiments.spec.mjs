import { test, expect, horizontalOverflow } from './fixtures.mjs'

const routes = [
  ['cart', 'math-signed-accumulation', 'physics-samples'],
  ['secant', 'math-secant-refinement', 'physics-graphs']
]
const figure = (page, id) => page.locator('[data-study-figure="' + id + '"]')
const status = panel => panel.getByRole('status')
const storage = page => page.evaluate(() => JSON.stringify(localStorage))
const button = (panel, name) => panel.getByRole('button', { name, exact: true })
const enter = (panel, name) => button(panel, name).press('Enter')

async function freshCase(panel, wrong, right) {
  const before = await status(panel).textContent()
  await enter(panel, 'Try a fresh case')
  await expect(panel.getByRole('heading', { level: 4 })).toBeFocused()
  await expect(panel.locator('[data-study-plot]')).toBeHidden()
  await expect(panel.getByRole('slider')).toHaveCount(0)
  await expect(status(panel)).toBeEmpty()
  await enter(panel, wrong)
  await expect(status(panel)).toHaveText(/^Try again\. .+/)
  await enter(panel, right)
  await expect(status(panel)).toHaveText(/^Yes\. .+/)
  await enter(panel, 'Back to experiment')
  await expect(button(panel, 'Try a fresh case')).toBeFocused()
  await expect(status(panel)).toHaveText(before)
}

async function arrive(page, panel, route, course) {
  await enter(panel, 'Continue in ' + course)
  await expect(page).toHaveURL(new URL(route, page.url()).href)
  await expect(panel.getByRole('heading', { level: 3 })).toBeFocused()
  await expect(panel.locator('.study-prediction')).toContainText('Your comparison from')
  await expect(button(panel, 'Restore first case')).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('python-desk:comparison-in-transit'))).toBeNull()
  expect(await horizontalOverflow(page)).toBe(0)
}

for (const [id, maths, physics] of routes) {
  for (const book of [false, true]) {
    const start = book ? '/math#math-reading/calculus/' + maths : '/math#learn/math-calculus@1/' + maths
    const destination = book ? '/physics#textbook/physics-motion/' + physics : '/physics#learn/physics-motion@1/' + physics
    test(id + ' carries a comparison both ways in ' + (book ? 'reading' : 'Learn'), async ({ page }) => {
      await page.setViewportSize({ width: book ? 390 : 1280, height: 844 })
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: book ? 'dark' : 'light' })
      await page.goto(start)
      const panel = figure(page, id)
      await expect(panel).toBeVisible()
      const before = await storage(page)
      const slider = panel.getByRole('slider')
      if (id === 'cart') {
        await expect(panel.locator('[data-scrub], .cart-fill')).toHaveCount(0)
        await expect(panel.getByRole('slider')).toHaveCount(0)
        await enter(panel, 'Run the cart')
        await expect(panel.locator('.study-follow-up')).toBeHidden()
        await panel.getByRole('radio').nth(1).press('Space')
        await enter(panel, 'Run the cart')
        await expect(status(panel)).toContainText('+4 m displacement and 8 m distance')
        await enter(panel, 'Add a two-second wait')
        await expect(status(panel)).toContainText('0 m displacement and 4 m distance')
        await freshCase(panel, '0 m', '6 m')
        await slider.press('ArrowLeft')
      } else {
        await enter(panel, 'Sharp turn')
        await enter(panel, 'Compare from the left')
        await expect(status(panel)).toContainText('left slope is −1 m/s')
        await slider.press('Home')
        await expect(panel.locator('[data-value="h"]')).toHaveText('0.125')
        await panel.getByLabel('Curve').press('End')
        await expect(status(panel)).toContainText('left slope is −0.125 m/s')
        await freshCase(panel, 'A sharp corner', 'Zero average velocity')
      }
      expect(await storage(page)).toBe(before)
      const current = await status(panel).textContent()
      await arrive(page, panel, destination, 'Physics')
      await expect(status(panel)).toHaveText(current)
      await slider.press('ArrowRight')
      const revised = await status(panel).textContent()
      expect(revised).not.toEqual(current)
      await arrive(page, panel, start, 'Maths')
      await expect(status(panel)).toHaveText(revised)
      await enter(panel, 'Restore first case')
      await expect(slider).toHaveValue(id === 'cart' ? '5' : '0.5')
      await expect(panel.locator('.study-prediction')).toHaveCount(0)
      if (id === 'cart') {
        await expect(panel.getByRole('combobox')).toHaveValue('0')
        await enter(panel, 'Predict again')
        await expect(panel.getByRole('radio').first()).toBeFocused()
        await expect(panel.locator('[data-scrub], .cart-fill')).toHaveCount(0)
      } else {
        await expect(panel.getByLabel('Curve')).toHaveValue('1')
        await expect(panel.getByRole('combobox', { name: 'Second point' })).toHaveValue('0')
      }
      await page.reload()
      await expect(figure(page, id)).toBeVisible()
      await expect(button(panel, 'Restore first case')).toHaveCount(0)
    })
  }
}

async function drag(page, svg, start, end) {
  await svg.scrollIntoViewIfNeeded()
  const rect = await svg.boundingBox()
  const w = await svg.evaluate(s => s.viewBox.baseVal.width)
  const move = (x, steps) => page.mouse.move(rect.x + rect.width * x / w, rect.y + rect.height / 2, { steps })
  await move(start, 1)
  await page.mouse.down()
  await move(end, 7)
  await page.mouse.up()
}

test('the same velocity dots stay fixed through a drag and a rejected course move', async ({ page }) => {
  await page.goto('/math#learn/math-calculus@1/math-signed-accumulation')
  const panel = figure(page, 'cart')
  await panel.getByRole('radio').first().check()
  await enter(panel, 'Run the cart')
  await enter(panel, 'Hold each reading')
  const dots = () => panel.locator('.plate-marker').evaluateAll(all => all.map(dot => dot.outerHTML))
  const initial = await dots()
  await drag(page, panel.locator('[data-scrub]'), 296, 140)
  await expect(status(panel)).toContainText('At 2 s, Hold gives −4 m')
  await expect(status(panel)).toContainText('at −2 m.')
  expect(await dots()).toEqual(initial)
  await page.evaluate(() => {
    const save = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (this === sessionStorage) throw new DOMException('Full', 'QuotaExceededError')
      return save.call(this, key, value)
    }
  })
  await enter(panel, 'Continue in Physics')
  await expect(panel).toContainText('Your experiment is still here')
  await enter(panel, 'Restore first case')
  await expect(panel.getByRole('slider')).toHaveValue('5')
})

test('dragging through the centre changes sides and never selects a zero width', async ({ page }) => {
  await page.goto('/math#learn/math-calculus@1/math-secant-refinement')
  const panel = figure(page, 'secant')
  const svg = panel.locator('[data-scrub]')
  await drag(page, svg, 232, 108)
  await expect(status(panel)).toContainText('(1 − 4) ÷ (1 − 2) = 3 m/s')
  await drag(page, svg, 108, 170)
  await expect(panel.getByRole('slider')).toHaveValue('0.125')
})

for (const [id, route] of [
  ['physSpringPeriod', '/physics#learn/physics-oscillators@1/physics-shm-ode'],
  ['mpOscillator', '/math#math-reading/physics-maths/mp-calc-exp-trig']
]) test(id + ' keeps the release and the clock through reversal and an unscored case', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await page.goto(route)
  const panel = figure(page, id)
  await expect(panel).toBeVisible()
  const before = await storage(page)
  if (id === 'physSpringPeriod') {
    await panel.getByRole('radio').nth(1).press('Space')
    await enter(panel, 'Check the turn')
    await drag(page, panel.locator('[data-scrub]'), 36, 149)
    await expect(panel.getByLabel('Cycle elapsed')).toHaveValue('50')
  }
  const first = await status(panel).textContent()
  await enter(panel, 'Reverse the push')
  await expect(panel.locator('.release-square')).toBeVisible()
  await expect(status(panel)).toContainText(id === 'physSpringPeriod' ? 'amplitude 2.5 cm' : 'amplitude 0.28 m')
  await freshCase(panel, '+3 cm', '−4 cm')
  await enter(panel, 'Restore first case')
  await expect(status(panel)).toHaveText(first)
  if (id === 'physSpringPeriod') {
    await enter(panel, 'Release from rest')
    await enter(panel, 'Add a push')
    await freshCase(panel, '−0.08 m', '0.08 m')
  }
  expect(await horizontalOverflow(page)).toBe(0)
  expect(await storage(page)).toBe(before)
})
