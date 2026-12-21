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
  await expect(check(page, 'speed-at').getByRole('status')).toHaveText('Type a number, such as 1.5 or −3, or a calculation, such as 2 ln 3.')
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

test('a balanced start, the area under the ride and the delay can be read from the diagrams', async ({ page }) => {
  await open(page)
  const field = page.locator('[data-study-figure="mpBrakeField"]')
  await field.getByRole('button', { name: /Balance ·/ }).click()
  await expect(field.getByRole('slider')).toHaveValue('1.96')
  await expect(field.locator('.study-readout')).toContainText('speed stays where it is')
  await field.getByRole('button', { name: /Head start/ }).click()
  await expect(field.locator('[data-study-detail]')).toContainText('714 N up')
  const ride = page.locator('[data-study-figure="mpBrakeRide"]')
  await ride.getByRole('button', { name: 'At 3τ' }).click()
  await expect(ride.locator('[data-study-detail]')).toContainText('0.80 m')
  await expect(ride.locator('svg[data-scrub] .gl-distance')).toHaveCount(1)
  const moving = page.locator('[data-study-figure="mpMovingTarget"]')
  await moving.getByRole('button', { name: '30 s', exact: true }).click()
  await expect(moving.locator('.study-readout')).toContainText('delay of 15.5 s')
  await moving.getByRole('button', { name: '200 s', exact: true }).click()
  await expect(moving.locator('.study-readout')).toContainText('delay of 20.0 s')
  await moving.getByRole('combobox').selectOption('2')
  await expect(moving.locator('.gl-delay')).toHaveCount(0)
  const graph = moving.locator('[data-scrub]')
  await graph.scrollIntoViewIfNeeded()
  const box = await graph.boundingBox()
  await graph.click({ position: { x: 40 * box.width / 380, y: box.height / 2 } })
  await expect(moving.locator('.study-readout')).toContainText('At 0 s')
})

test('the cloud investigation can be run by keyboard and revisited without grading the checkpoint', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: /Why do clouds stay up/ }).click()
  await expect(page.locator('#gl-clouds')).toBeFocused()
  const cloud = page.locator('[data-study-figure="mpCloud"]')
  await expect(cloud.locator('.study-readout')).toContainText('5.88 m. The 3 µm drop falls 0.65 m')
  await cloud.getByRole('slider', { name: /radius/ }).press('End')
  await expect(cloud.locator('.study-readout')).toContainText('The paths match.')
  await cloud.getByRole('button', { name: 'One third the radius' }).press('Enter')
  await cloud.getByRole('slider', { name: /still air/ }).press('End')
  await expect(cloud.getByRole('img', { name: /After 20 min/ })).toHaveAccessibleName(/11.76 m and the 3 µm drop 1.31 m/)
  await answer(page, 'cloud-inverse', '9')
  await expect(check(page, 'cloud-inverse').getByRole('status')).toContainText('Which power')
  await expect(page.locator('.gl-art-timing')).toBeHidden()
  await answer(page, 'cloud-inverse', '0.006 mm')
  await page.getByText('Design your test first', { exact: false }).click()
  await expect(page.locator('.gl-art-timing')).toBeVisible()
  await page.reload()
  await expect(check(page, 'cloud-inverse').getByRole('status')).toContainText('Right.')
  await expect(page.getByRole('button', { name: /Continue at 10. Why do clouds/ })).toBeVisible()
  const keys = await page.evaluate(() => Object.keys(localStorage).filter(key => key.includes('checkpoint')))
  expect(keys).toEqual(['python-desk.math.v1.learn.checkpoint-draft.guided-mp-calc-first-order-ode@1'])
})

test('a reader can compare Millikan’s timings by keyboard before answering the cloud checks', async ({ page }) => {
  await open(page)
  const oil = page.locator('[data-study-figure="mpOilDrop"]')
  await expect(oil).toBeHidden()
  await page.getByText(/Try Millikan’s oil-drop experiment/).press('Enter')
  await expect(oil.getByRole('status')).toContainText('1.00×, 2.57×, 4.10×, 5.69×')
  const reference = oil.getByRole('combobox', { name: 'Measure from' })
  await reference.press('ArrowDown')
  await expect(oil.getByRole('status')).toContainText('0.3006, 0.6018, 0.8980, 1.2032 mm/s')
  await expect(oil.getByRole('img')).toHaveAccessibleName(/67.73, 26.40, 16.50, 11.90 seconds.*1.00×, 2.00×, 2.99×, 4.00×/)
  await reference.press('ArrowUp')
  await expect(oil.getByRole('status')).toContainText('5.69×')
  await expect(page.locator('.gl-art-timing')).toBeHidden()
})

test('the guess can be sketched with a pointer or the arrow keys, and it returns beside the real ride', async ({ page }) => {
  await open(page)
  const pad = page.locator('[data-gl-sketch]'), handles = pad.getByRole('slider')
  await expect(handles).toHaveCount(6)
  await pad.scrollIntoViewIfNeeded()
  const box = await pad.boundingBox(), at = (x, y) => [box.x + box.width * x / 420, box.y + box.height * y / 270]
  // Plot coordinates: 3 s is at x = 404, and 8 m/s is half way up the axis, at y = 129.
  await page.mouse.move(...at(50, 129))
  await page.mouse.down()
  await page.mouse.move(...at(230, 129), { steps: 8 })
  await page.mouse.move(...at(404, 129), { steps: 8 })
  await page.mouse.up()
  for (const handle of await handles.all()) await expect(handle).toHaveAttribute('aria-valuetext', '8 m/s')
  await handles.nth(5).focus()
  await page.keyboard.press('ArrowDown')
  await expect(handles.nth(5)).toHaveAttribute('aria-valuetext', '7.5 m/s')
  await expect(handles.nth(5)).toBeFocused()
  const answered = page.getByRole('heading', { name: 'Back to your guess' }).locator('..')
  await expect(answered).toContainText('At 3 s you drew 7.5 m/s, and the ride gives 2.0 m/s.')
  await page.reload()
  await expect(handles.nth(0)).toHaveAttribute('aria-valuetext', '8 m/s')
  await page.getByRole('button', { name: 'Clear the sketch' }).click()
  await expect(handles.nth(0)).toBeFocused()
  await expect(handles.nth(0)).toHaveAttribute('aria-valuetext', 'not drawn yet')
  await expect(answered).not.toContainText('you drew')
})

test('the ride plays to the mat and can be paused', async ({ page }) => {
  await open(page)
  const ride = page.locator('.gl-figure').filter({ has: page.getByRole('heading', { name: 'Watch the whole ride' }) })
  const time = ride.getByRole('slider', { name: 'Time since letting go (s)' })
  await ride.getByRole('button', { name: 'Play it in real time' }).click()
  await expect.poll(async () => Number(await time.inputValue())).toBeGreaterThan(0.3)
  await ride.getByRole('button', { name: 'Pause' }).click()
  const paused = await time.inputValue()
  await page.waitForTimeout(250)
  expect(await time.inputValue()).toBe(paused)
  // Start again near the end, so the test does not wait for the whole ride.
  await time.fill('5.9')
  await ride.getByRole('button', { name: 'Play it in real time' }).click()
  await expect(ride.locator('.study-readout')).toContainText('You reached the mat after 6.32 s, moving at 1.96 m/s.')
  await expect(ride.getByRole('button', { name: 'Play it in real time' })).toBeVisible()
  await expect(ride.locator('.study-readout')).not.toHaveAttribute('aria-live', 'off')
})

test('the drill marks a set, counts it and makes another', async ({ page }) => {
  await open(page)
  const drill = page.locator('[data-gl-drill]'), story = await drill.locator('.gl-question').textContent()
  const { relaxationDrill } = await import('../outputs/python-tutor/public/math-lesson-relaxation.mjs')
  for (const item of relaxationDrill(1).parts) await answer(page, 'drill-' + item.id, item.answer.toFixed(2))
  await expect(drill.getByText('All right. Sets finished: 1. Finished with no mistakes: 1.')).toBeVisible()
  await drill.getByRole('button', { name: 'Give me another' }).click()
  await expect(drill.getByRole('heading', { name: 'Read it, then write it down' })).toBeFocused()
  expect(await drill.locator('.gl-question').textContent()).not.toBe(story)
  await expect(check(page, 'drill-settle').getByRole('textbox')).toHaveValue('')
  const second = await drill.locator('.gl-question').textContent()
  await answer(page, 'drill-settle', '-99')
  await expect(check(page, 'drill-settle').getByRole('status')).toContainText('Not yet.')
  await page.reload()
  await expect(drill.locator('.gl-question')).toHaveText(second)
  await expect(drill.getByText('Sets finished: 1.')).toBeVisible()
  // A slip in the drill is for practice only, so it is not a loose end of the lesson.
  await expect(page.locator('[data-gl-loose]').getByRole('button')).toHaveCount(0)
})

test('a calculation is accepted as an answer, and wrong answers are gathered at the end', async ({ page }) => {
  await open(page)
  await answer(page, 'speed-at', '1.96(1 - e^-1.5)')
  await expect(check(page, 'speed-at').getByRole('status')).toContainText('Right. That comes to 1.523.')
  await answer(page, 'lag-size', '0.03/20')
  await expect(check(page, 'lag-size').getByRole('status')).toContainText('so the gap is the rate times')
  const loose = page.locator('[data-gl-loose]')
  await expect(check(page, 'lag-size')).toHaveAccessibleName('Check 20')
  await loose.getByRole('button', { name: 'When the target moves, check 20', exact: true }).click()
  await expect(check(page, 'lag-size').getByRole('textbox')).toBeFocused()
  await answer(page, 'lag-size', '0.03 × 20 °C')
  await expect(check(page, 'lag-size').getByRole('status')).toContainText('Right.')
  await expect(loose).toContainText('Every answer you have checked is right.')
})

test('the questions for another day wait a night, and open earlier on request', async ({ page }) => {
  await open(page)
  await answer(page, 'heavier', '2.94')
  await expect(check(page, 'later-settle')).toBeHidden()
  await page.getByRole('button', { name: 'Open the five questions' }).click()
  await expect(check(page, 'later-settle')).toBeVisible()
  await page.evaluate(() => {
    const key = 'python-desk.math.v1.learn.checkpoint-draft.guided-mp-calc-first-order-ode@1', saved = JSON.parse(localStorage.getItem(key))
    const draft = saved.value ?? saved.answer ?? saved
    delete draft.later
    draft.since -= 26 * 60 * 60 * 1000
    localStorage.setItem(key, JSON.stringify(saved))
  })
  await page.reload()
  await page.getByRole('button', { name: 'Try 5 questions from memory' }).click()
  await expect(page.getByRole('heading', { name: /Come back in a day or two/ })).toBeFocused()
  await answer(page, 'later-settle', '30/0.25')
  await expect(check(page, 'later-settle').getByRole('status')).toContainText('Right.')
})

test('the guided lesson is easy to find from the topic list and from its textbook chapter', async ({ page }) => {
  await page.goto('/math#learn/math-unit-physics-maths@1')
  await page.getByRole('link', { name: /Guided lesson and checkpoint for Balances and relaxation/ }).click()
  await expect(page.getByRole('heading', { name: /You let go at the top of the wall/ })).toBeVisible()
  await page.goto('/math#math-reading/physics-maths/mp-calc-first-order-ode')
  await page.getByRole('link', { name: 'Open the guided lesson' }).click()
  await expect(page.getByRole('heading', { name: /You let go at the top of the wall/ })).toBeVisible()
  await page.goto('/math#math-reading/physics-maths/mp-calc-gradient')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open the guided lesson' })).toHaveCount(0)
})

test('the text of every Mathematics for physics page stands in the centre, with notes in the margin', async ({ page }) => {
  for (const [address, text] of [[route, '[data-gl-section="balance"] > p'], ['/math#learn/math-physics@1/mp-calc-gradient', '.lesson-sheet > section > p:not([class])'], ['/math#math-reading/physics-maths/mp-calc-gradient', '.math-book-copy > p:not([class])']])
    for (const width of [390, 1280, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(address)
      const box = await page.locator(text).first().boundingBox(), inner = await page.evaluate(() => document.documentElement.clientWidth)
      expect(Math.abs(box.x + box.width / 2 - inner / 2), address + ' at ' + width).toBeLessThan(2)
      if (width > 1200) expect(box.width / inner, address + ' at ' + width).toBeGreaterThan(0.49)
      expect(await horizontalOverflow(page)).toBe(0)
    }
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  const text = await page.locator('[data-gl-section="warm-up"] > p').first().boundingBox(), note = await page.locator('[data-gl-section="warm-up"] > .gl-gloss').first().boundingBox()
  expect(note.x).toBeGreaterThan(text.x + text.width)
  expect(Math.abs(note.y - text.y)).toBeLessThan(12)
})

for (const [scheme, width] of [['light', 1280], ['dark', 1280], ['light', 390], ['dark', 390]]) {
  test(`the lesson fits a ${width} px page in the ${scheme} theme, with every step and reply open`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await open(page)
    for (let i = 0; i < 6; i++) await page.locator('[data-gl-uncover="slack-' + i + '"]').click()
    for (const id of ['warm-exp', 'delay-time', 'delay-design', 'coast-first', 'coast-second', 'cloud-inverse']) {
      await answer(page, id, '12345')
      await check(page, id).getByRole('button', { name: 'Show the working' }).click()
    }
    for (const summary of await page.locator('.gl-section .gl-aside > summary').all()) await summary.click()
    // A full solution opens once every part has been tried, and one of them holds a picture.
    for (const part of await page.locator('.gl-problem .gl-check').all()) {
      if (await part.getByRole('radio').count()) await part.getByRole('radio').first().check()
      else await part.getByRole('textbox').fill('12345')
      await part.getByRole('button', { name: 'Check', exact: true }).click()
    }
    for (const summary of await page.locator('.gl-solution > summary').all()) await summary.click()
    await expect(page.locator('.gl-solution .gl-art svg')).toBeVisible()
    await page.getByRole('button', { name: 'Open the five questions' }).click()
    await page.locator('.gl-symbols > summary').click()
    await page.getByLabel(/A friend says/).fill('It pulls from the start.')
    await page.getByRole('button', { name: 'Compare with a model answer' }).click()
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
