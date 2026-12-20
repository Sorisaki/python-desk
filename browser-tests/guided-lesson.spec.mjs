// Guided lessons (GUIDED-LESSONS.md): checks with diagnosed replies, uncovered steps, hints, a kept prediction,
// saved answers, keyboard use, and the page in both themes at desk and phone width.
import { test, expect, horizontalOverflow, capture } from './fixtures.mjs'

const route = '/math#learn/math-physics@1/mp-calc-first-order-ode'
const check = (page, id) => page.locator('[data-gl-check="' + id + '"]')
const answer = async (page, id, value) => {
  await check(page, id).getByRole('textbox').fill(value)
  await check(page, id).getByRole('textbox').press('Enter')
}
const open = async page => {
  await page.goto(route)
  await expect(page.getByRole('heading', { name: /You let go at the top of the wall/ })).toBeVisible()
}

test('a check answers the mistake that was made, and the working is there on request', async ({ page }) => {
  await open(page)
  await answer(page, 'heavier', '1.96')
  await expect(check(page, 'heavier').getByRole('status')).toContainText('That would be true if mass cancelled')
  await answer(page, 'heavier', '3')
  await expect(check(page, 'heavier').getByRole('status')).toContainText('Not yet.')
  await answer(page, 'heavier', '2,94 m/s')
  await expect(check(page, 'heavier').getByRole('status')).toContainText('Right.')
  await answer(page, 'speed-at', 'fast')
  await expect(check(page, 'speed-at').getByRole('status')).toHaveText('Type a number, such as 1.5 or −3.')
  await answer(page, 'speed-at', '0.44')
  await check(page, 'speed-at').getByRole('button', { name: 'Show the working' }).click()
  await expect(check(page, 'speed-at').getByRole('status')).toContainText('The working.')
  await expect(check(page, 'speed-at').getByRole('status')).toBeFocused()
  const map = page.getByRole('navigation', { name: 'Sections of this lesson' })
  await expect(map.getByRole('button', { name: /Read the equation before you solve it/ })).toContainText('1 of 2 answers right')
  // Looking at the working is not an answer.
  await expect(map.getByRole('button', { name: /Solve it exactly/ })).toContainText('0 of 3 answers right')
})

test('steps, hints and the solution open with the keyboard, in order', async ({ page }) => {
  await open(page)
  const slack = page.locator('.gl-example').filter({ has: page.getByRole('heading', { name: 'One metre of slack' }) })
  await expect(slack.getByRole('heading', { level: 5 })).toHaveCount(0)
  await slack.getByRole('button', { name: 'Uncover step 1' }).focus()
  await page.keyboard.press('Enter')
  await expect(slack.getByRole('heading', { name: 'Sort out what is new' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(slack.getByRole('button', { name: 'Uncover step 2' })).toBeFocused()
  const fins = page.locator('.gl-problem').filter({ has: page.getByRole('heading', { name: 'Magnets at the end of the ride' }) })
  await fins.getByRole('button', { name: 'Show hint 1 of 3' }).focus()
  await page.keyboard.press('Enter')
  await expect(fins.getByRole('listitem').filter({ hasText: 'Newton’s second law' })).toBeFocused()
  await expect(fins.getByRole('button', { name: 'Show hint 2 of 3' })).toBeVisible()
  await expect(fins.getByText('Full solution', { exact: true })).toBeHidden()
  await answer(page, 'fins-time', '0.97')
  await answer(page, 'fins-length', '7')
  await expect(fins.getByText('Full solution', { exact: true })).toBeHidden()
  await fins.getByRole('radio', { name: /^No\./ }).check()
  await check(page, 'fins-stop').getByRole('button', { name: 'Check' }).click()
  await fins.getByText('Full solution', { exact: true }).click()
  await expect(fins.getByText('The train loses 2 m/s in every metre')).toBeVisible()
})

test('a prediction comes back at the end, answers survive a reload, and nothing is scored', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Keep my guess' }).click()
  await expect(page.getByText('Choose one of the descriptions first.')).toBeVisible()
  await page.getByRole('radio', { name: /It climbs to a peak/ }).check()
  await page.getByLabel('Your rough guess for the landing speed').fill('4')
  await page.getByRole('button', { name: 'Keep my guess' }).click()
  await expect(page.getByText('Your guess is kept.')).toBeVisible()
  await answer(page, 'speed-at', '1.52')
  await page.getByLabel(/A friend says/).fill('It pulls from the start.')
  await page.getByRole('button', { name: 'Compare with a model answer' }).click()
  await page.reload()
  await expect(check(page, 'speed-at').getByRole('textbox')).toHaveValue('1.52')
  await expect(check(page, 'speed-at').getByRole('status')).toContainText('Right.')
  await expect(page.getByRole('heading', { name: 'Back to your guess' }).locator('..')).toContainText('You said that the speed peaks and then drops.')
  await expect(page.getByRole('heading', { name: 'Back to your guess' }).locator('..')).toContainText('Your guess for the landing speed was 4')
  await expect(page.getByLabel(/A friend says/)).toHaveValue('It pulls from the start.')
  await page.getByRole('button', { name: 'Continue at 6. Solve it exactly' }).click()
  await expect(page.getByRole('heading', { name: /Solve it exactly/ })).toBeFocused()
  // Evidence would be stored under its own key. Only the draft may exist.
  const keys = await page.evaluate(() => Object.keys(localStorage).filter(key => key.includes('checkpoint')))
  expect(keys).toEqual(['python-desk.math.v1.learn.checkpoint-draft.guided-mp-calc-first-order-ode@1'])
  await page.getByRole('button', { name: 'Clear my practice answers' }).click()
  await page.getByRole('button', { name: 'Press again to clear them all' }).click()
  await expect(check(page, 'speed-at').getByRole('textbox')).toHaveValue('')
  await expect(page.getByRole('button', { name: /^Continue at/ })).toHaveCount(0)
})

test('the slope marks and the brake respond to their sliders', async ({ page }) => {
  await open(page)
  const field = page.locator('section.study-figure').filter({ has: page.getByRole('heading', { name: 'Let the equation draw the ride' }) })
  await field.getByRole('slider', { name: 'Starting speed (m/s)' }).focus()
  await page.keyboard.press('End')
  await expect(field.locator('.study-readout')).toContainText('−15.2 m/s², so the speed falls')
  const brake = page.locator('section.study-figure').filter({ has: page.getByRole('heading', { name: 'Change the climber, change the brake' }) })
  await expect(brake.locator('.study-readout')).toContainText('Terminal speed 1.96 m/s, time constant 0.20 s')
  await brake.getByRole('slider', { name: 'Brake constant (kg/s)' }).focus()
  await page.keyboard.press('End')
  await expect(brake.locator('.study-readout')).toContainText('Terminal speed 0.98 m/s, time constant 0.10 s')
})

for (const [scheme, width] of [['light', 1280], ['dark', 1280], ['light', 390], ['dark', 390]]) {
  test(`the lesson fits a ${width} px page in the ${scheme} theme, with every step and reply open`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await open(page)
    for (let i = 0; i < 6; i++) await page.locator('[data-gl-uncover="slack-' + i + '"]').click()
    for (const id of ['warm-exp', 'delay-time', 'delay-design', 'coast-first', 'coast-second']) {
      await answer(page, id, '12345')
      await check(page, id).getByRole('button', { name: 'Show the working' }).click()
    }
    for (const summary of await page.locator('.gl-section .gl-aside > summary').all()) await summary.click()
    expect(await horizontalOverflow(page)).toBe(0)
    // Nothing inside the lesson may be cut off, apart from regions that scroll by design.
    expect(await page.evaluate(() => [...document.querySelectorAll('.gl-section *')].filter(element =>
      element.getBoundingClientRect().right > innerWidth + 1 && !element.closest('.table-scroll, .prose-equation, svg')).map(element => element.outerHTML.slice(0, 120)))).toEqual([])
    // Labels stay inside their pictures.
    expect(await page.evaluate(() => [...document.querySelectorAll('.gl-section svg')].flatMap(svg => {
      const frame = svg.getBoundingClientRect()
      return frame.width ? [...svg.querySelectorAll('text')].filter(text => {
        const box = text.getBoundingClientRect()
        return box.left < frame.left - 1 || box.right > frame.right + 1 || box.top < frame.top - 1 || box.bottom > frame.bottom + 1
      }).map(text => text.textContent) : []
    }))).toEqual([])
    await capture(page, testInfo, `guided-lesson-${scheme}-${width}`)
  })
}

test('leaving for an ordinary lesson and coming back keeps the answers and raises no error', async ({ page }) => {
  await open(page)
  await answer(page, 'heavier', '2.94')
  // Follow a repair link while a section is on screen, as a reader who is stuck would.
  await page.getByRole('link', { name: 'Revisit exponentials' }).click()
  await expect(page).toHaveURL(/mp-calc-exp-trig/)
  await expect(page.locator('.gl-section')).toHaveCount(0)
  await page.waitForTimeout(300)
  await page.goBack()
  await expect(check(page, 'heavier').getByRole('status')).toContainText('Right.')
})
