// Issue #25: the four Discrete Mathematics figures, driven with the keyboard only,
// in the lesson view and in the reading view. These lessons arrive with PR #26; on a
// ref without them the tests are reported as skipped with that reason.
import { test, expect } from './fixtures.mjs'

const lessons = {
  pascal: ['math-combinations', 'Build Pascal’s triangle from two parents'],
  clock: ['math-modular', 'Step around a clock of remainders'],
  recurrence: ['math-recurrence', 'Grow three recurrences side by side'],
  bfs: ['math-graphs', 'Search a graph breadth first'],
  topo: ['math-topological-order', 'Take build tasks from the queue'],
  bits: ['math-binary-representation', 'Wrap around a circle of bit patterns'],
  bitwise: ['math-bitwise', 'Combine two numbers bit by bit'],
  spread: ['math-measurement-spread', 'Summarise two sets of timings']
}
const routes = lesson => [`/math#learn/math-discrete@1/${lesson}`, `/math#math-reading/discrete/${lesson}`]

async function openFigure(page, route, title) {
  await page.goto(route)
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  const figure = page.locator('section.study-figure').filter({ has: page.getByRole('heading', { name: title, exact: true }) })
  test.skip(await figure.count() === 0, `The figure "${title}" is not on this ref (Discrete Maths lessons from PR #26).`)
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

for (const route of routes(lessons.pascal[0])) {
  test(`Pascal figure at ${route}: C(7, 3) = 15 + 20 = 35`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.pascal[1])
    await slide(figure, 'Row n', 7)
    await slide(figure, 'Entry k', 3)
    await expect(figure.locator('.study-readout')).toContainText('15 + 20 = 35')
  })
}

for (const route of routes(lessons.clock[0])) {
  test(`clock figure at ${route}: step 5 visits all 12, step 8 visits 0, 8, 4`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.clock[1])
    await slide(figure, 'Modulus m', 12)
    await slide(figure, 'Step', 5)
    await expect(figure.getByRole('img')).toHaveAttribute('aria-label', /visit 12 positions/)
    await slide(figure, 'Step', 8)
    await expect(figure.getByRole('img')).toHaveAttribute('aria-label', /visit 3 positions: 0, 8, 4$/)
  })
}

for (const route of routes(lessons.recurrence[0])) {
  test(`recurrence figure at ${route}: halving probes up to n = 10 end with 4`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.recurrence[1])
    await choose(figure, 'Recurrence', 'Halving probes')
    await slide(figure, 'Terms n', 10)
    await expect(figure.locator('.study-readout')).toContainText('gives 1, 2, 2, 3, 3, 3, 3, 4, 4, 4.')
  })
}

for (const route of routes(lessons.bfs[0])) {
  test(`breadth-first figure at ${route}: from A after 7 taken, F and G are never reached`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.bfs[1])
    await choose(figure, 'Start vertex', 'A')
    await slide(figure, 'Vertices taken from the queue', 7)
    await expect(figure.locator('.study-readout')).toHaveText(/Never reached: F, G\.$/)
  })
}

for (const [lesson, title] of Object.values(lessons)) {
  test(`${lesson}: the example runs, and the checkpoint explains a wrong answer before accepting the right one`, async ({ page }) => {
    await openFigure(page, `/math#learn/math-discrete@1/${lesson}`, title)
    const main = page.getByRole('main')
    await main.getByRole('button', { name: 'Run example', exact: true }).click()
    const output = main.locator('pre.output').first()
    await expect(output).not.toBeEmpty({ timeout: 60_000 })
    await expect(output).not.toContainText(/Traceback|Error/)

    // Try every choice: exactly one is accepted, and each wrong one gets targeted text.
    const choices = main.locator('input[type=radio][data-learn-answer]')
    const check = main.getByRole('button', { name: 'Check answer', exact: true })
    const feedback = main.locator('#checkpoint-feedback')
    const verdicts = []
    for (let i = 0; i < await choices.count(); i++) {
      await choices.nth(i).check()
      await check.click()
      await expect(feedback).toBeVisible()
      const verdict = (await feedback.locator('strong').first().innerText()).trim()
      verdicts.push(verdict)
      if (verdict !== 'Correct') await expect(feedback.locator('p').first()).not.toBeEmpty()
    }
    expect(verdicts.filter(v => v === 'Correct'), verdicts.join(', ')).toHaveLength(1)
    expect(verdicts.length).toBeGreaterThan(1)
    // End on the right answer, as a learner would after a miss.
    await choices.nth(verdicts.indexOf('Correct')).check()
    await check.click()
    await expect(feedback.locator('strong').first()).toHaveText('Correct')
  })
}

for (const route of [`/math#learn/math-discrete@1/${lessons.topo[0]}`, `/math#math-reading/discrete/${lessons.topo[0]}`]) {
  test(`topological order figure at ${route}: the build order, then a cycle stops it`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.topo[1])
    await slide(figure, 'Tasks taken from the queue', 6)
    await expect(figure.locator('.study-readout')).toContainText('Order so far: fetch, compile, docs, test, package, release.')
    await choose(figure, 'Dependencies', 'Add test → fetch')
    await expect(figure.locator('.study-readout')).toContainText('Still waiting: fetch, compile, docs, test, package, release.')
  })
}

for (const route of [`/math#learn/math-discrete@1/${lessons.bits[0]}`, `/math#math-reading/discrete/${lessons.bits[0]}`]) {
  test(`bit-pattern figure at ${route}: 3 + 2 in three bits breaks the signed reading only`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.bits[1])
    await expect(figure.locator('.study-readout')).toContainText('Unsigned: 3 + 2 = 5, correct.')
    await expect(figure.locator('.study-readout')).toContainText('101 reads −3: it crossed the signed break.')
    await slide(figure, 'Add', 5)
    await expect(figure.locator('.study-readout')).toContainText('000 reads 0: it wrapped past 0.')
  })
}

for (const route of [`/math#learn/math-discrete@1/${lessons.bitwise[0]}`, `/math#math-reading/discrete/${lessons.bitwise[0]}`]) {
  test(`bitwise figure at ${route}: and keeps shared bits, a left shift drops the top bit`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.bitwise[1])
    await expect(figure.locator('.study-readout')).toContainText('1100 & 1010 = 1000 = 8.')
    await choose(figure, 'Operator', 'shift left')
    await slide(figure, 'b, or the shift amount', 1)
    await expect(figure.locator('.study-readout')).toContainText('1100 << 1 = 1000 = 8.')
    await expect(figure.locator('.study-readout')).toContainText('fell off the top')
  })
}

for (const route of routes(lessons.spread[0])) {
  test(`spread figure at ${route}: the median ignores a slow run and one run each shows no spread`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.spread[1])
    await expect(figure.locator('.study-readout')).toContainText('Old: median 12 ms, mean 14 ms, IQR 1.5 ms (Q1 11.5, Q3 13), flagged 30.')
    await slide(figure, 'Old version’s fifth run (ms)', 40)
    await expect(figure.locator('.study-readout')).toContainText('Old: median 12 ms, mean 15.11 ms')
    await slide(figure, 'Runs of each version', 1)
    await expect(figure.locator('.study-readout')).toContainText('With one run each there is no spread to compare against')
  })
}

