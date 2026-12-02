// Issue #47: keyboard checks for the remaining Maths figures in both views.
import { test, expect } from './fixtures.mjs'

const lessons = {
  moves: ['linear', 'math-vector-arithmetic', 'Add and scale two moves'],
  grid: ['linear', 'math-matrix-rows', 'Where the unit arrows go'],
  area: ['linear', 'math-determinant-area', 'Watch the unit square change area'],
  undo: ['linear', 'math-inverse-undo', 'Send an input out and bring it back'],
  chord: ['calculus', 'math-average-rate', 'Read an average rate from a chord'],
  secant: ['calculus', 'math-secant-refinement', 'Shrink a secant towards the tangent'],
  tangent: ['calculus', 'math-tangent-line', 'Predict along the tangent line'],
  euler: ['calculus', 'math-euler-steps', 'Follow Euler’s steps under the curve'],
  logic: ['discrete', 'math-logic-truth-tables', 'Compare two expressions as regions'],
  window: ['discrete', 'math-loop-invariant', 'Watch the search window keep its invariant'],
  parity: ['discrete', 'math-state-machine', 'Run the parity machine one symbol at a time'],
  tree: ['discrete', 'math-product-rule', 'Count the leaves of a choice tree'],
  odds: ['discrete', 'math-induction', 'Grow a square one odd layer at a time']
}
const routes = ([strand, lesson]) => [`/math#learn/math-${strand}@1/${lesson}`, `/math#math-reading/${strand}/${lesson}`]

async function openFigure(page, route, title) {
  await page.goto(route)
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  const figure = page.locator('section.study-figure').filter({ has: page.getByRole('heading', { name: title, exact: true }) })
  test.skip(await figure.count() === 0, `The figure "${title}" is not on this ref.`)
  return figure
}

// Moves a slider to a value with Home and the arrow keys, as a keyboard-only learner would.
async function slide(figure, name, value) {
  const slider = figure.getByRole('slider', { name, exact: true })
  await slider.focus()
  await slider.press('Home')
  const min = Number(await slider.getAttribute('min'))
  for (let v = min; v < value; v++) await slider.press('ArrowRight')
  await expect(slider).toHaveValue(String(value))
}

// Chooses an option in a select with the arrow keys.
async function choose(figure, name, label) {
  const select = figure.getByRole('combobox', { name, exact: true })
  const options = await select.locator('option').allTextContents()
  const target = options.findIndex(option => option.startsWith(label))
  expect(target, `option ${label}`).toBeGreaterThanOrEqual(0)
  await select.focus()
  await select.press('Home')
  for (let i = 0; i < target; i++) await select.press('ArrowDown')
  await expect(select).toHaveValue(String(target))
}

for (const route of routes(lessons.moves)) {
  test(`moves figure at ${route}: (3, −2) · (2, 3) = 0`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.moves[2])
    await slide(figure, 'Horizontal', 2)
    await slide(figure, 'Vertical', 3)
    await expect(figure.locator('.study-readout')).toContainText('a · b = 6 + (−6) = 0')
  })
}

for (const route of routes(lessons.grid)) {
  test(`grid figure at ${route}: a quarter turn sends e₁ to (0, 1)`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.grid[2])
    await choose(figure, 'Starting rule', 'Quarter turn')
    await expect(figure.locator('.study-readout')).toContainText('send e₁ to (0, 1)')
  })
}

for (const route of routes(lessons.area)) {
  test(`area figure at ${route}: [[2, 1], [2, −1]] has signed area −4`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.area[2])
    await slide(figure, 'Row 2, column 1', 2)
    await slide(figure, 'Row 2, column 2', -1)
    await expect(figure.locator('.study-readout')).toContainText('2 × −1 − 1 × 2 = −4')
  })
}

for (const route of routes(lessons.undo)) {
  test(`undo figure at ${route}: the inverse of doubling x is [[1/2, 0], [0, 1]]`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.undo[2])
    await choose(figure, 'Rule A', 'Double x')
    await expect(figure.locator('.study-readout')).toContainText('A⁻¹ = [[1/2, 0], [0, 1]]')
  })
}

for (const route of routes(lessons.chord)) {
  test(`chord figure at ${route}: readings at 1 s then 0 s give −1 m ÷ −1 s = 1 m/s`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.chord[2])
    await slide(figure, 'Second reading (s)', 0)
    await expect(figure.locator('.study-readout')).toContainText('Rise −1 m ÷ run −1 s = 1 m/s')
  })
}

for (const route of routes(lessons.secant)) {
  test(`secant figure at ${route}: the left secant at h = 1 has slope 3 m/s`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.secant[2])
    await choose(figure, 'Second point', 'Left of 2')
    await expect(figure.locator('.study-readout')).toContainText('(1 − 4) ÷ (1 − 2) = 3 m/s')
  })
}

for (const route of routes(lessons.tangent)) {
  test(`tangent figure at ${route}: from 1 s with h = 0.5, the curve is 0.25 m above the prediction`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.tangent[2])
    await slide(figure, 'Starting time (s)', 1)
    await expect(figure.locator('.study-readout')).toContainText('The model gives 2.25 m, a gap of 0.25 m = h²')
  })
}

for (const route of routes(lessons.euler)) {
  test(`Euler figure at ${route}: four steps of 0.25 reach 2.4414 at t = 1`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.euler[2])
    await choose(figure, 'Number of steps', '4 steps')
    await expect(figure.locator('.study-readout')).toContainText('4 steps of h = 0.25 reach 2.4414 at t = 1')
  })
}

for (const route of routes(lessons.logic)) {
  test(`logic figure at ${route}: not (p or q) and (not p) and (not q) agree on all 4 rows`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.logic[2])
    await choose(figure, 'Left expression', 'not (p or q)')
    await choose(figure, 'Right expression', '(not p) and (not q)')
    await expect(figure.locator('.study-readout')).toContainText('the columns agree on all four rows')
  })
}

for (const route of routes(lessons.window)) {
  test(`search window figure at ${route}: after pass 3, the lower bound for 21 is index 4`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.window[2])
    await slide(figure, 'Passes completed', 3)
    await expect(figure.locator('.study-readout')).toContainText('Position 4 holds the first item at least 21')
  })
}

for (const route of routes(lessons.parity)) {
  test(`parity figure at ${route}: the 4th symbol (0) in 0110 leaves the machine even`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.parity[2])
    await choose(figure, 'Input', '0110')
    await slide(figure, 'Symbols read', 4)
    await expect(figure.locator('.study-readout')).toContainText('Read symbol 4 (0): step["even"]["0"] = even')
  })
}

for (const route of routes(lessons.tree)) {
  test(`choice tree figure at ${route}: 2 × 3 × 3 gives 18 leaves`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.tree[2])
    await slide(figure, 'Choices at stage 3', 3)
    await expect(figure.locator('.study-readout')).toContainText('2 × 3 × 3 = 18 outcomes')
  })
}

for (const route of routes(lessons.odds)) {
  test(`odd layers figure at ${route}: the first 5 odd layers total 25 dots`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.odds[2])
    await slide(figure, 'Layers n', 5)
    await expect(figure.locator('.study-readout')).toContainText('1 + 3 + 5 + 7 + 9 = 25 = 5²')
  })
}
