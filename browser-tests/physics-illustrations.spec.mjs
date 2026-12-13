import { test, expect, horizontalOverflow } from './fixtures.mjs'
import { physicsTopics } from '../outputs/python-tutor/public/physics-course.mjs'

const chapters = physicsTopics.find(topic => topic.title === 'Electricity and magnetism').units

for (const chapter of chapters) {
  test(chapter.title + ' reveals one diagram at a time and keeps the answer keyboard accessible', async ({ page }) => {
    for (const part of chapter.parts) {
      await page.goto('/physics#learn/' + chapter.id + '@1/' + part.id)
      const example = page.locator('[data-illustration="' + part.id + '"]')
      const summary = example.locator('summary')
      const steps = example.locator('.guide-steps')
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 844 })
        await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light' })
        await expect(example.locator('.guide-setup')).toBeVisible()
        await expect(example.locator('.guide-result')).toBeHidden()
        await expect(steps).toBeHidden()
        await expect(summary).toHaveText('Check your prediction')
        await summary.focus()
        for (const action of ['Enter', 'Space']) {
          const picture = example.getByRole('img')
          await expect(picture).toHaveCount(1)
          await expect(picture).toHaveAccessibleName(/.{40}/)
          expect(await picture.evaluate(svg => {
            const bounds = svg.getBoundingClientRect()
            return [...svg.querySelectorAll('text')].filter(text => {
              const box = text.getBoundingClientRect()
              return box.left < bounds.left || box.right > bounds.right ||
                box.top < bounds.top || box.bottom > bounds.bottom
            }).map(text => text.textContent)
          })).toEqual([])
          expect(await horizontalOverflow(page)).toBe(0)
          await page.keyboard.press(action)
          await expect(summary).toBeFocused()
          if (action === 'Enter') {
            await expect(example.locator('.guide-setup')).toBeHidden()
            await expect(example.locator('.guide-result')).toBeVisible()
            await expect(steps).toBeVisible()
            await expect(steps.locator('li')).toHaveCount(3)
            // Inline maths in the reasoning is separate from the final displayed equation.
            await expect(example.locator('.prose-equation')).toBeVisible()
            await expect(example.locator('.prose-equation math').first()).toBeVisible()
            for (const formula of await example.locator('math').all()) await expect(formula).toBeVisible()
          }
        }
        await expect(example.locator('.guide-setup')).toBeVisible()
        await expect(steps).toBeHidden()
      }
    }
  })
}
