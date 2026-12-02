// Every test fails if the page logs a console error, throws, or a same-origin
// request fails. A blocked asset or a content-security-policy violation shows up here.
import { test as base, expect } from '@playwright/test'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const screens = path.join(path.dirname(fileURLToPath(import.meta.url)), 'screens')

export const test = base.extend({
  problems: [async ({ page }, use, testInfo) => {
    const problems = []
    page.on('console', message => {
      if (message.type() === 'error') problems.push('console error: ' + message.text())
    })
    page.on('pageerror', error => problems.push('page error: ' + error.message))
    page.on('requestfailed', request => {
      const reason = request.failure()?.errorText ?? ''
      // Navigating away cancels in-flight requests; that is not a fault.
      if (!reason.includes('ERR_ABORTED')) problems.push('request failed: ' + request.url() + ' ' + reason)
    })
    page.on('response', response => {
      if (response.status() >= 400) problems.push('HTTP ' + response.status() + ': ' + response.url())
    })
    await use(problems)
    if (problems.length) await testInfo.attach('problems', { body: problems.join('\n'), contentType: 'text/plain' })
    expect(problems, 'console errors, page errors and failed requests').toEqual([])
  }, { auto: true }]
})

export { expect }

// The rendered page must not scroll sideways (the 390 px phone check).
export async function horizontalOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

// Saves a full-page screenshot under browser-tests/screens and attaches it to the report.
export async function capture(page, testInfo, name) {
  const file = path.join(screens, name + '.png')
  await page.screenshot({ path: file, fullPage: true })
  await testInfo.attach(name, { path: file, contentType: 'image/png' })
}
