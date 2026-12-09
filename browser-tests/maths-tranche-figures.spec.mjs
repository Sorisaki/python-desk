// Issue #45 (and the elimination gap block for capstone 2): Linear Algebra and Numerical Calculus figures, driven with
// the keyboard only, in the lesson view and in the reading view.
import { test, expect } from './fixtures.mjs'

const lessons = {
  eliminate: ['linear', 'math-linear', 'math-elimination', 'Clear the entries below each pivot'],
  eigen: ['linear', 'math-linear', 'math-eigen-directions', 'Find the arrows a matrix only stretches'],
  fit: ['linear', 'math-linear', 'math-least-squares', 'Find the line that misses the readings least'],
  accumulate: ['calculus', 'math-calculus', 'math-accumulation-rate', 'Watch a running total grow at the rate'],
  newton: ['calculus', 'math-calculus', 'math-newton-roots', 'Halve a bracket or follow tangent lines']
}
const routes = ([strand, skill, lesson]) => [`/math#learn/${skill}@1/${lesson}`, `/math#math-reading/${strand}/${lesson}`]

async function openFigure(page, route, title) {
  await page.goto(route)
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  const figure = page.locator('section.study-figure').filter({ has: page.getByRole('heading', { name: title, exact: true }) })
  await expect(figure, `the figure "${title}"`).toHaveCount(1)
  await expect(figure).toBeVisible()
  return figure
}

// Moves a slider to a value with Home and the arrow keys, honouring its step.
async function slide(figure, name, value) {
  const slider = figure.getByRole('slider', { name, exact: true })
  await slider.focus()
  await slider.press('Home')
  const min = Number(await slider.getAttribute('min')), step = Number(await slider.getAttribute('step') ?? 1)
  for (let i = 0; i < Math.round((value - min) / step); i++) await slider.press('ArrowRight')
  await expect(slider).toHaveValue(String(value))
}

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

for (const route of routes(lessons.eliminate)) {
  test(`elimination figure at ${route}: the lesson system reaches (1, −1, 2) and the contradiction shows 0 = 1`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.eliminate[3])
    await slide(figure, 'Row operations done', 3)
    await expect(figure.locator('.study-readout')).toContainText('(x, y, z) = (1, −1, 2).')
    await choose(figure, 'System', 'Contradiction')
    await expect(figure.locator('.study-readout')).toContainText('the system has no solution.')
  })
}

for (const route of routes(lessons.eigen)) {
  test(`eigen figure at ${route}: (1, −2) is kept by [[4, 1], [2, 3]] with eigenvalue 2`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.eigen[3])
    await choose(figure, 'Rule A', '[[4, 1], [2, 3]]')
    await slide(figure, 'x', 1)
    await slide(figure, 'y', -2)
    await expect(figure.locator('.study-readout')).toContainText('eigenvector with eigenvalue 2.')
  })
}

for (const route of routes(lessons.fit)) {
  test(`best-fit figure at ${route}: c = 0.5, m = 1.5 is the least-squares line`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.fit[3])
    await slide(figure, 'Intercept c', 0.5)
    await slide(figure, 'Slope m', 1.5)
    await expect(figure.locator('.study-readout')).toContainText('Sum of squares 1.5. This is the least-squares line.')
  })
}

for (const route of routes(lessons.accumulate)) {
  test(`running-total figure at ${route}: 3 − t levels off at t = 3 with 4.5 m`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.accumulate[3])
    await choose(figure, 'Rate', 'v(t) = 3 − t')
    await slide(figure, 'Time t (s)', 3)
    await expect(figure.locator('.study-readout')).toContainText('A(3) = 4.5 m')
    await expect(figure.locator('.study-readout')).toContainText('the rate is zero')
  })
}

for (const route of routes(lessons.newton)) {
  test(`root figure at ${route}: no bracket from 1, Newton from 2 settles on √2`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.newton[3])
    await choose(figure, 'Method', 'Bisection')
    await slide(figure, 'Start t₀', 1)
    await expect(figure.locator('.study-readout')).toContainText('is not a bracket')
    await choose(figure, 'Method', 'Newton')
    await slide(figure, 'Start t₀', 2)
    await slide(figure, 'Steps', 4)
    await expect(figure.locator('.study-readout')).toContainText('reach t = 1.414214')
  })
}

for (const [, skill, lesson, title] of Object.values(lessons)) {
  test(`${lesson}: the example runs, and the checkpoint explains a wrong answer before accepting the right one`, async ({ page }) => {
    await openFigure(page, `/math#learn/${skill}@1/${lesson}`, title)
    const main = page.getByRole('main')
    await main.getByRole('button', { name: 'Run example', exact: true }).click()
    const output = main.locator('pre.output').first()
    await expect(output).not.toBeEmpty({ timeout: 60_000 })
    await expect(output).not.toContainText(/Traceback|Error/)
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
    await choices.nth(verdicts.indexOf('Correct')).check()
    await check.click()
    await expect(feedback.locator('strong').first()).toHaveText('Correct')
  })
}
