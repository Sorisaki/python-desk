// Cross-course capstones: the CRC-32 capstone page lists its milestones, a Python milestone graded in
// Maths Practice and a C milestone graded in C Practice both pass, and the page then reads both results.
import { test, expect } from './fixtures.mjs'

test.describe.configure({ timeout: 240_000 })

const python = `def crc32(data):
    crc = 0xFFFFFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            if crc & 1:
                crc = (crc >> 1) ^ 0xEDB88320
            else:
                crc >>= 1
    return crc ^ 0xFFFFFFFF`
const c = `#include <stdio.h>
#include <stdint.h>

uint32_t crc32(const unsigned char *data, size_t n) {
    uint32_t crc = 0xFFFFFFFFu;
    for (size_t i = 0; i < n; i++) {
        crc ^= data[i];
        for (int k = 0; k < 8; k++) {
            if (crc & 1u) crc = (crc >> 1) ^ 0xEDB88320u;
            else crc >>= 1;
        }
    }
    return crc ^ 0xFFFFFFFFu;
}`

test('the CRC-32 capstone joins a Maths milestone and a C milestone and shows both results', async ({ page }) => {
  const main = page.getByRole('main')
  await page.goto('/c#capstone/crc32')
  await expect(main.getByRole('heading', { name: 'Error-detecting codes: CRC-32 from scratch' })).toBeVisible()
  await expect(main.locator('.capstone-milestone')).toHaveCount(9)
  await expect(main).toContainText('0 of 9 milestones done')
  await expect(main.locator('.capstone-needs a')).toHaveCount(11)

  await main.getByRole('link', { name: 'Capstone 3 · CRC-32 one bit at a time' }).click()
  await expect(page).toHaveURL(/\/math#practice\/math-crc32@1@original$/)
  await expect(main).toContainText('Capstone milestone 3 of 9')
  await main.getByLabel('Python editor', { exact: true }).fill(python)
  await main.getByRole('button', { name: 'Submit check', exact: true }).click()
  await expect(main.locator('#grade').getByText('7 of 7 checks passed.', { exact: true })).toBeVisible({ timeout: 60_000 })

  await page.goto('/c#practice/c-crc32-bitwise@1@original')
  await expect(main).toContainText('Capstone milestone 7 of 9')
  await main.getByLabel('C editor', { exact: true }).fill(c)
  await main.getByRole('button', { name: 'Submit check', exact: true }).click()
  await expect(main.locator('#grade').getByText('5 of 5 checks passed.', { exact: true })).toBeVisible({ timeout: 180_000 })

  await main.getByRole('link', { name: 'Error-detecting codes: CRC-32 from scratch' }).click()
  await expect(main).toContainText('2 of 9 milestones done')
  await expect(main.locator('.capstone-milestone[data-state="passed"]')).toHaveCount(2)
})

test('the C course, the C journey and the Discrete Maths journey offer the capstone', async ({ page }) => {
  await page.goto('/c#learn')
  await expect(page.locator('.capstone-shelf a')).toHaveAttribute('href', '#capstone/crc32')
  await page.goto('/c#roadmap')
  await expect(page.locator('.capstone-shelf a')).toHaveAttribute('href', '/c#capstone/crc32', { timeout: 20_000 })
  // Maths shows it on the Discrete journey, which a Discrete lesson selects.
  await page.goto('/math#learn/math-discrete@1/math-bitwise')
  await page.goto('/math#roadmap')
  await expect(page.locator('.capstone-shelf a')).toHaveAttribute('href', '/math#capstone/crc32', { timeout: 20_000 })
})
