// Number Theory and Cryptography, Parts A to D: the figures driven with the keyboard only, in the
// lesson view and the reading view, plus the strand's place in the Maths course switcher.
import { test, expect } from './fixtures.mjs'

const lessons = {
  divisors: ['nt-divisibility', 'Draw every rectangle of area n'],
  squares: ['nt-gcd-euclid', 'Cut squares off a rectangle'],
  bezout: ['nt-bezout', 'Fill the extended Euclid table'],
  sieve: ['nt-primes', 'Sieve the numbers up to 100'],
  factorTree: ['nt-factorization', 'Split 360 any way you like'],
  shiftWheel: ['nt-residues', 'Turn the shift-cipher wheel'],
  unitsTable: ['nt-inverse', 'Find the units in a multiplication table'],
  crtGrid: ['nt-crt', 'Place numbers by their two remainders']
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

for (const route of routes(lessons.shiftWheel[0])) {
  test(`shift wheel at ${route}: key 3 and key 0`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.shiftWheel[1])
    await slide(figure, 'Key k', 3)
    await expect(figure.locator('.study-readout')).toContainText('MEET AT NOON becomes PHHW DW QRRQ')
    await slide(figure, 'Key k', 0)
    await expect(figure.locator('.study-readout')).toContainText('the message is unchanged')
  })
}

for (const route of routes(lessons.unitsTable[0])) {
  test(`units table at ${route}: modulo 10 and the prime 13`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.unitsTable[1])
    await slide(figure, 'Modulus m', 10)
    await expect(figure.locator('.study-readout')).toContainText('the units are 1, 3, 7, 9 (4 of them)')
    await slide(figure, 'Modulus m', 13)
    await expect(figure.locator('.study-readout')).toContainText('13 is prime, so every number from 1 to 12 is a unit')
  })
}

for (const route of routes(lessons.crtGrid[0])) {
  test(`remainder grid at ${route}: 3 and 5 fill every cell, 4 and 6 leave 12 empty`, async ({ page }) => {
    const figure = await openFigure(page, route, lessons.crtGrid[1])
    await slide(figure, 'x', 23)
    await expect(figure.locator('.study-readout')).toContainText('the numbers 0 to 14 fill every cell exactly once')
    await figure.getByRole('combobox', { name: 'Moduli' }).selectOption({ label: '4 and 6' })
    await expect(figure.locator('.study-readout')).toContainText('12 of the 24 cells stay empty')
  })
}

for (const route of ['/math#learn/math-discrete@1/math-proof-contradiction', '/math#math-reading/discrete/math-proof-contradiction']) {
  test(`√2 figure at ${route}: 17/12 misses by 1`, async ({ page }) => {
    const figure = await openFigure(page, route, 'Look for a fraction equal to √2')
    await slide(figure, 'Denominator q', 12)
    await expect(figure.locator('.study-readout')).toContainText('289 − 288 = 1')
  })
}

// Part D: the power trace, the power-cycle wheel and the base grid, driven with the keyboard and the readout.
const partD = {
  powerBits: ['nt-fast-power', 'Square and multiply, bit by bit'],
  powerCycles: ['nt-fermat-euler', 'Walk the powers of a around a wheel'],
  baseGrid: ['nt-primality', 'Which bases fool the Fermat test']
}

for (const route of routes(partD.powerBits[0])) {
  test(`square and multiply at ${route}: 2 to the 13th mod 13 is 2`, async ({ page }) => {
    const figure = await openFigure(page, route, partD.powerBits[1])
    await expect(figure.locator('.study-readout')).toContainText('2^13 mod 13 = 2')
    await expect(figure.locator('.study-readout')).toContainText('against 12 for the naive method')
    await slide(figure, 'Modulus m', 99)
    await expect(figure.locator('.study-readout')).toContainText('2^13 mod 99 = ')
  })
}

for (const route of routes(partD.powerCycles[0])) {
  test(`power cycle at ${route}: 3 has order 6 mod 7, and 2 has order 3`, async ({ page }) => {
    const figure = await openFigure(page, route, partD.powerCycles[1])
    await expect(figure.locator('.study-readout')).toContainText('3 has order 6 mod 7')
    await slide(figure, 'Base a', 2)
    await expect(figure.locator('.study-readout')).toContainText('2 has order 3 mod 7')
  })
}

for (const route of routes(partD.baseGrid[0])) {
  test(`base grid at ${route}: 561 is composite, 97 is prime`, async ({ page }) => {
    const figure = await openFigure(page, route, partD.baseGrid[1])
    await expect(figure.locator('.study-readout')).toContainText('561 is composite')
    await figure.getByRole('combobox', { name: 'Number n' }).selectOption({ label: '97' })
    await expect(figure.locator('.study-readout')).toContainText('97 is prime')
  })
}
