// Number Theory and Cryptography, Parts A and B: the figures driven with the keyboard only, in the
// lesson view and the reading view, plus the strand's place in the Maths course switcher.
import { test, expect } from './fixtures.mjs'

const lessons = {
  divisors: ['nt-divisibility', 'Draw every rectangle of area n'],
  squares: ['nt-gcd-euclid', 'Cut squares off a rectangle'],
  bezout: ['nt-bezout', 'Fill the extended Euclid table'],
  sieve: ['nt-primes', 'Sieve the numbers up to 100'],
  factorTree: ['nt-factorization', 'Split 360 any way you like']
}
const routes = lesson => [`/math#learn/math-number-theory@1/${lesson}`, `/math#math-reading/number-theory/${lesson}`]

async function openFigure(page, route, title) {
  await page.goto(route)
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
  const figure = page.locator('section.study-figure').filter({ has: page.getByRole('heading', { name: title, exact: true }) })
  await expect(figure).toHaveCount(1)
  return figure
}

async function slide(figure, name, value) {
  const slider = figure.getByRole('slider', { name, exact: true })
  await slider.focus()
  await slider.press('Home')
  const min = Number(await slider.getAttribute('min'))
  for (let v = min; v < value; v++) await slider.press('ArrowRight')
  await expect(slider).toHaveValue(String(value))
}

for (const route of routes(lessons.divisors[0])) {
  test(`divisor figure at ${route}: 37 is prime and 36 has an odd count`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.divisors[1])
    await slide(figure, 'n', 37)
    await expect(figure.locator('.study-readout')).toContainText('so it is prime')
    await slide(figure, 'n', 36)
    await expect(figure.locator('.study-readout')).toContainText('9 in all')
  })
}

for (const route of routes(lessons.squares[0])) {
  test(`square-cutting figure at ${route}: 34 × 21 takes 7 divisions`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.squares[1])
    await slide(figure, 'Width a', 34)
    await slide(figure, 'Height b', 21)
    await expect(figure.locator('.study-readout')).toContainText('gcd(34, 21) = 1, found in 7 divisions')
  })
}

for (const route of [`/math#learn/math-number-theory@1/${lessons.bezout[0]}`]) {
  test(`extended Euclid figure at ${route}: the full table for 252 and 105`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.bezout[1])
    await slide(figure, 'Rows shown', 5)
    await expect(figure.locator('.study-readout')).toContainText('gcd(252, 105) = 21 = 252 × (−2) + 105 × 5')
  })
}

for (const route of routes(lessons.sieve[0])) {
  test(`sieve figure at ${route}: four primes leave the 25 primes`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.sieve[1])
    await slide(figure, 'Primes used', 2)
    await expect(figure.locator('.study-readout')).toContainText('34 numbers from 2 to 100 are still unmarked')
    await slide(figure, 'Primes used', 4)
    await expect(figure.locator('.study-readout')).toContainText('every unmarked number is prime: 25 primes')
  })
}

for (const route of routes(lessons.factorTree[0])) {
  test(`factor tree at ${route}: every first split ends at 2³ × 3² × 5`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.factorTree[1])
    await slide(figure, 'First split', 1)
    await expect(figure.locator('.study-readout')).toContainText('360 = 2 × 180')
    await slide(figure, 'First split', 11)
    await expect(figure.locator('.study-readout')).toContainText('360 = 18 × 20, the tree ends at the primes 3, 2, 3, 2, 2, 5')
  })
}

for (const route of ['/math#learn/math-discrete@1/math-proof-contradiction', '/math#math-reading/discrete/math-proof-contradiction']) {
  test(`√2 figure at ${route}: 17/12 misses by 1`, async ({ page }) => {
    const figure = await openFigure(page, route, 'Look for a fraction equal to √2')
    await slide(figure, 'Denominator q', 12)
    await expect(figure.locator('.study-readout')).toContainText('289 − 288 = 1')
  })
}
