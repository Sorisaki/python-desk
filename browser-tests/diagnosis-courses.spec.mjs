// The diagnosing tutor in C, C++ and Maths: a named belief on Today, Progress and inside its lesson,
// the "Revisit" link, and the dismissal. Three first answers that each picked the option written for one
// ready belief, on three different items in two lesson blocks. Maths evidence comes from checkpoints only.
import { test, expect, capture, horizontalOverflow } from './fixtures.mjs'

const courses = [
  { name: 'C', route: '/c', prefix: 'python-desk.c.v1.', belief: 'c.pointer-rebind-writes', text: 'p = &b',
    hits: [['cp-c-pointer-address@1', 'c-pointer-address', '1'], ['probe-c-rebind-swap@1', 'c-pointer-address', '1'], ['probe-c-rebind-param@1', 'c-pointer-params', '1']] },
  { name: 'C++', route: '/cpp', prefix: 'python-desk.cpp.v1.', belief: 'cpp.int-division-keeps-fraction', text: 'integer',
    hits: [['q-cpp-fraction@1', 'cpp-values-divide', '0'], ['probe-cpp-half@1', 'cpp-functions-return', '1'], ['probe-cpp-average@1', 'cpp-values-state', '1']] },
  { name: 'Maths', route: '/math', prefix: 'python-desk.math.v1.', belief: 'math.matrix-order-free', text: 'order',
    hits: [['math-compose-order-checkpoint@1', 'math-compose-order', '0'], ['math-linear-order-check-item@1', 'math-compose-order', '1'], ['probe-math-undo-product@1', 'math-inverse-undo', '1']] }
]

async function seed(page, course, hits = course.hits) {
  await page.goto(course.route + '#today')
  await page.evaluate(([key, rows]) => {
    const start = Date.parse('2026-12-01T10:00:00Z')
    localStorage.setItem(key, JSON.stringify(rows.map(([item, objective, answer], n) => ({
      id: 'seed-' + n, item, objective, action: 'response', answer, grade: { ok: false },
      at: new Date(start + n * 3600000).toISOString()
    }))))
  }, [course.prefix + 'learn.checkpoints', hits])
  await page.reload()
}

for (const course of courses) {
  test(`${course.name}: three tagged answers name the belief on Today, Progress and in the lesson`, async ({ page }, testInfo) => {
    await seed(page, course)
    const main = page.getByRole('main')
    const panel = main.locator('.diagnosis-panel')
    await expect(panel.getByRole('heading', { name: 'A pattern in your answers' })).toBeVisible()
    await expect(panel.locator('.diagnosis-belief')).toBeVisible()
    await panel.getByText('The 3 answers behind this').click()
    await expect(panel.locator('.diagnosis-evidence li')).toHaveCount(3)
    const revisit = panel.getByRole('link', { name: /^Revisit: / })
    await expect(revisit).toHaveCount(1)

    for (const [scheme, width, size] of [['light', 1280, 900], ['dark', 1280, 900], ['light', 390, 844], ['dark', 390, 844]]) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.setViewportSize({ width, height: size })
      expect(await horizontalOverflow(page), `${course.name} ${scheme} ${width}`).toBeLessThanOrEqual(1)
      await capture(page, testInfo, `diagnosis-${course.route.slice(1)}-${scheme}-${width}`)
    }
    await page.setViewportSize({ width: 1280, height: 900 })

    await page.goto(course.route + '#progress')
    await expect(main.getByRole('heading', { name: 'A pattern in your answers' })).toBeVisible()

    await page.goto(course.route + '#today')
    await revisit.click()
    await expect(main.locator('.diagnosis-in-lesson')).toHaveCount(1)
    await expect(main.locator('.diagnosis-in-lesson').getByRole('link', { name: /^Revisit: / })).toHaveCount(0)

    await page.goto(course.route + '#today')
    await main.locator('.diagnosis-panel').getByRole('button', { name: 'That’s not it' }).click()
    await expect(main.locator('.diagnosis-panel')).toHaveCount(0)
    const feedback = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), course.prefix + 'learn.diagnosis-feedback')
    expect(feedback.map(entry => entry.misconception)).toEqual([course.belief])
  })

  test(`${course.name}: one tagged answer shows no belief card`, async ({ page }) => {
    await seed(page, course, course.hits.slice(0, 1))
    await expect(page.getByRole('main').locator('.diagnosis-card')).toHaveCount(0)
  })
}
