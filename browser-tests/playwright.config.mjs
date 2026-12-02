// Automated browser checks for Python Desk. See README.md in this folder.
// The app under test is started from APP_DIR (default: this checkout's live app)
// on a dedicated loopback port, so saved progress on the usual port is never touched.
import { defineConfig, devices } from '@playwright/test'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const appDir = path.resolve(here, process.env.APP_DIR ?? '../outputs/python-tutor')
const port = Number(process.env.BROWSER_TEST_PORT ?? 4870)
export const origin = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.mjs',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // A retry would hide a flaky check; a failure should be looked at.
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }], ['github']] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: origin,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } }
  ],
  webServer: {
    command: 'node start.mjs',
    cwd: appDir,
    env: { TUTOR_PORT: String(port) },
    url: origin + '/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    stdout: 'pipe'
  }
})
