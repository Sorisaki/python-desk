// Roadmap packet R05: the Map and the Index must show the same topics, statuses and
// destinations, so a working Map can never hide a broken Index (or the reverse).
import { test, expect } from './fixtures.mjs'

const modes = ['map', 'index']
const nodeSelector = { map: '[data-node]', index: '[data-index-node]' }
// Strip only the view mode from a roadmap address: #roadmap/map/x and #roadmap/index/x are the same destination.
const normal = href => href.replace(/#roadmap\/(map|index)(?=\/|$)/, '#roadmap/MODE')

async function openAtlas(page, mode, id = '') {
  await page.goto('/#roadmap/' + mode + (id ? '/' + id : ''))
  await expect(page.locator('.atlas-inspector')).toHaveCount(1)
}

// The ID–status pairs a learner can see in this view, sorted.
async function visiblePairs(page, mode) {
  const sel = nodeSelector[mode]
  return page.locator(sel).evaluateAll(elements => elements
    .filter(element => element.checkVisibility())
    .map(element => (element.dataset.node ?? element.dataset.indexNode) + ':' + element.dataset.state)
    .sort())
}

async function inspector(page) {
  const panel = page.locator('.atlas-inspector')
  return {
    heading: await panel.locator('#atlas-selected').innerText(),
    status: await panel.locator('.atlas-status').innerText(),
    links: (await panel.locator('a[href]').evaluateAll(links => links.map(link => link.textContent.trim() + ' → ' + link.getAttribute('href'))))
      .map(normal).sort()
  }
}

const filters = [
  { name: 'all topics', pathway: '', availability: 'all', count: 18 },
  { name: 'kernel pathway plus planned', pathway: 'kernel', availability: 'planned', count: 6 }, // C is a live course, so 6 planned remain
  { name: 'modeling pathway plus planned', pathway: 'modeling', availability: 'planned', count: 0 }
]

for (const filter of filters) {
  test(`Map and Index show the same ${filter.count} topics for ${filter.name}`, async ({ page }) => {
    const seen = {}
    for (const mode of modes) {
      await openAtlas(page, mode)
      await page.locator('#atlas-pathway').selectOption(filter.pathway)
      await page.locator('#atlas-availability').selectOption(filter.availability)
      seen[mode] = await visiblePairs(page, mode)
      if (filter.count === 0) await expect(page.locator('.atlas-filter-count')).toHaveText('No topics match this pathway and availability filter.')
      else if (filter.pathway) await expect(page.locator('.atlas-filter-count')).toHaveText(filter.count + ' of 18 topics shown')
    }
    expect(seen.map).toHaveLength(filter.count)
    expect(seen.index).toEqual(seen.map)
  })
}

test('every topic has one shared inspector with the same heading, status and destinations in both views', async ({ page }) => {
  await openAtlas(page, 'map')
  const ids = await page.locator('[data-node]').evaluateAll(elements => elements.map(element => element.dataset.node))
  expect(ids).toHaveLength(18)
  for (const id of ids) {
    const views = {}
    for (const mode of modes) {
      await openAtlas(page, mode, id)
      views[mode] = await inspector(page)
      // The selected topic is marked as the current location in its own view.
      const marker = mode === 'map' ? page.locator(`[data-node="${id}"]`) : page.locator(`[data-index-node="${id}"] a`)
      await expect(marker).toHaveAttribute('aria-current', 'location')
    }
    expect(views.index, `inspector for ${id}`).toEqual(views.map)
  }
})

for (const mode of modes) {
  test(`${mode}: hidden topics take no keyboard stop, and Show topic brings back a filtered-out selection`, async ({ page }) => {
    await openAtlas(page, mode, 'kernel')
    await page.locator('#atlas-pathway').selectOption('modeling')
    const note = page.locator('.atlas-filter-note')
    await expect(note).toBeVisible()

    // Walk the page with Tab and record every topic that takes focus.
    await page.locator('#atlas-availability').focus()
    const stops = []
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab')
      const id = await page.evaluate(() => {
        const active = document.activeElement
        return active?.closest('[data-node], [data-index-node]')?.getAttribute(active.closest('[data-node]') ? 'data-node' : 'data-index-node') ?? null
      })
      if (id) stops.push(id)
    }
    const shown = (await visiblePairs(page, mode)).map(pair => pair.split(':')[0])
    expect(stops.length).toBeGreaterThan(0)
    for (const id of stops) expect(shown, `keyboard reached hidden topic ${id}`).toContain(id)

    await note.getByRole('button', { name: 'Show topic' }).click()
    await expect(note).toBeHidden()
    await expect(page.locator('#atlas-pathway')).toHaveValue('')
    const target = mode === 'map' ? page.locator('[data-node="kernel"]') : page.locator('[data-index-node="kernel"] a')
    await expect(target).toBeFocused()
  })
}

test('keyboard search reaches Algorithms and the cost of work, a lesson, and Back returns to the unit', async ({ page }) => {
  await openAtlas(page, 'map')
  const query = page.getByRole('searchbox', { name: 'Find a topic or lesson' })
  await query.focus()
  await page.keyboard.type('zzzz no such topic')
  await expect(page.locator('#atlas-results')).toHaveText('No topics or lessons found.')
  await page.keyboard.press('Escape')
  await expect(page.locator('#atlas-results')).toBeHidden()
  await expect(query).toBeFocused()

  await query.fill('')
  await page.keyboard.type('Algorithms and the cost of work')
  await expect(page.locator('#atlas-results a').first()).toContainText('Algorithms and the cost of work')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#roadmap\/python\/python-algorithms-unit$/)
  const unitTitle = page.locator('#journey-unit-title')
  await expect(unitTitle).toBeFocused()
  await expect(unitTitle).toContainText('Algorithms and the cost of work')
  const unitURL = page.url()

  await page.keyboard.press('Tab')
  const lesson = page.locator('a:focus')
  await expect(lesson).toHaveAttribute('href', /#learn\//)
  const lessonTitle = (await lesson.innerText()).trim()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#learn\//)
  await expect(page.getByRole('main')).toContainText(lessonTitle)

  await page.goBack()
  await expect(page).toHaveURL(unitURL)
  await expect(page.locator('#journey-unit-title')).toBeFocused()
  await expect(page.locator('#journey-unit-title')).toContainText('Algorithms and the cost of work')
})

test('Fit and the zoom buttons are named and keep the map usable', async ({ page }) => {
  await openAtlas(page, 'map')
  for (const name of ['Zoom in', 'Zoom out', 'Fit entire map']) {
    await page.getByRole('button', { name, exact: true }).click()
  }
  await expect(page.getByRole('group', { name: 'Interactive curriculum map' })).toBeVisible()
  await expect(page.locator('[data-node]')).toHaveCount(18)
})
