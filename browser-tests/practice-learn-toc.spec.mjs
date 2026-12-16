import { test, expect, horizontalOverflow } from './fixtures.mjs'

async function expectAllImagesLoaded(page) {
  const images = page.locator('main img:visible')
  const count = await images.count()
  expect(count).toBeGreaterThan(0)
  for (let i = 0; i < count; i++) {
    await images.nth(i).scrollIntoViewIfNeeded()
    await expect.poll(async () => images.nth(i).evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true)
  }
}

test('Python Practice TOC is read-only, searchable, filterable, and loads all studio artwork cleanly', async ({ page }) => {
  await page.goto('/#practice')
  await expect(page.locator('main')).toHaveAttribute('data-view', 'practice')
  await expect(page.locator('.toc-hero')).toBeVisible()
  await expect(page.locator('.toc-deck .toc-card')).toHaveCount(9)
  await expectAllImagesLoaded(page)
  expect(await page.evaluate(() => localStorage.getItem('python-desk.v1.events'))).toBeNull()

  const search = page.locator('#practice-search')
  await search.fill('museum tickets')
  await expect(page.getByRole('link', { name: 'Price the museum tickets' })).toBeVisible()
  await expect(page.locator('#practice-section-title')).toHaveText('Filtered exercises')

  await search.fill('zzznomatch')
  await expect(page.locator('#ptoc-empty')).toBeVisible()
  await page.locator('[data-ptoc-clear]').click()
  await expect(page.locator('#ptoc-empty')).toBeHidden()
  await expect(search).toHaveValue('')

  await page.locator('.toc-deck .toc-card').nth(1).click()
  await expect(page).toHaveURL(/#practice\/section\/programs/)
  await expect(page.locator('#practice-section-title')).toBeFocused()
  await page.locator('.ptoc-jumps button').nth(1).click()
  await expect(page.locator('#ptoc-ch-lists h3')).toBeFocused()
  expect(await horizontalOverflow(page)).toBe(0)
})

test('C++, C, Linear Algebra, and Maths for physics Practice and Learn TOCs navigate cleanly without overflow', async ({ page }) => {
  for (const [width, scheme] of [[390, 'dark'], [1280, 'light']]) {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ colorScheme: scheme })
    for (const route of ['/#learn', '/cpp#practice', '/c#practice', '/math#practice/section/strand:linear', '/math#practice/section/strand:physics-maths', '/physics#learn']) {
      await page.goto(route)
      await expect(page.locator('.toc-hero')).toBeVisible()
      await expectAllImagesLoaded(page)
      expect(await horizontalOverflow(page), `overflow on ${route} at ${width}px`).toBe(0)
    }
  }
})

test('Physics Learn TOC filters domains cleanly and links units directly to their Practice domain', async ({ page }) => {
  await page.goto('/physics#practice')
  await expectAllImagesLoaded(page)
  await page.locator('.toc-deck .toc-card').nth(1).click()
  await expect(page).toHaveURL(/#practice\/section\/physics-waves/)
  await expectAllImagesLoaded(page)

  await page.goto('/c#practice')
  await expect(page.locator('.toc-deck .toc-card')).toHaveCount(4)
  await expectAllImagesLoaded(page)

  await page.goto('/physics#learn')
  await expect(page.locator('.toc-group')).toHaveCount(3)
  await page.locator('[data-learn-domain="domain-1"]').click()
  await expect(page.locator('[data-learn-group="domain-0"]')).toBeHidden()
  await expect(page.locator('[data-learn-group="domain-1"]')).toBeVisible()
  await expect(page.locator('.toc-domain-status')).toContainText('Showing 3 Wave mechanics chapters')
  await page.locator('[data-learn-domain="all"]').click()
  await expect(page.locator('[data-learn-group="domain-0"]')).toBeVisible()

  await page.goto('/physics#learn/physics-wave-motion-unit@1')
  await expect(page.getByRole('link', { name: 'Practice exercises' })).toHaveAttribute('href', '#practice/section/physics-waves')
})

test('Maths strand switcher switches Practice strands without recording events or drafts', async ({ page }) => {
  await page.goto('/math#practice/section/strand:calculus')
  await expect(page.locator('.toc-strand-bar a[aria-current="true"]')).toContainText('Numerical Calculus')
  await page.goto('/math#practice/section/calculus-exercises')
  await expect(page.locator('.toc-strand-bar a[aria-current="true"]')).toContainText('Numerical Calculus')
  await page.locator('.toc-strand-bar a').filter({ hasText: 'Mathematics for physics' }).click()
  await expect(page.locator('.toc-strand-bar a[aria-current="true"]')).toContainText('Mathematics for physics')
  await expect(page.locator('.toc-deck .toc-card')).toHaveCount(4)
  expect(await page.evaluate(() => localStorage.getItem('python-desk.math.v1.events'))).toBeNull()
})
