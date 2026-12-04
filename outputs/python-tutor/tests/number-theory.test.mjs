import assert from 'node:assert/strict'
import test from 'node:test'
import { mathBooks, strands } from '../public/math-model.mjs'
import { tracks } from '../public/tracks.mjs'
import { divisorPairs, extendedRows, nearestRootTwo, squareCuts, squareDivisions, mathFigures } from '../public/math-figures.mjs'
import { lessonFigures, partFigures } from '../public/study-figures.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

// Independent checks for Number Theory and Cryptography, Part A. Every expected value below is
// computed here from first principles, never read back from the module under test.
const strand = strands.find(entry => entry.id === 'number-theory')
const book = mathBooks['number-theory']
const task = id => tracks.math.bank.find(entry => entry.id === id)
const chapter = id => book.chapters.find(entry => entry.id === id)
const part = (chapterId, id) => chapter(chapterId).parts.find(entry => entry.id === id)
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a }
const runPython = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})

test('the strand registers Part A in plan order with the course note', () => {
  assert.ok(strand, 'number-theory strand')
  assert.equal(strand.skill, 'math-number-theory')
  assert.deepEqual(strand.blocks.map(block => block.id), ['nt-divisibility', 'nt-gcd-euclid', 'nt-bezout'])
  assert.match(strand.courseNote, /Never use code from this course to protect real data/)
  assert.ok(book.introduction.includes(strand.courseNote))
  for (const block of strand.blocks) assert.equal(chapter(block.id).title, strand.reading[block.id].heading)
})

test('lesson traces, checkpoints and book tables agree with independent arithmetic', () => {
  const [divisibility, euclid, bezout] = strand.blocks
  // Divisor trace for 36: every d up to √36, its remainder and partner.
  for (const [d, rest, yes, partner] of divisibility.teaching.rows) {
    assert.equal(Number(rest), 36 % Number(d))
    assert.equal(yes === 'yes', 36 % Number(d) === 0)
    if (yes === 'yes') assert.equal(Number(partner.split(',')[0]), 36 / Number(d))
  }
  assert.equal(3 ** 2 * 5 * 7, 15 * 21)
  // Euclid trace on 252 and 105, and the step counts behind the checkpoint.
  let [a, b] = [252, 105]
  for (const row of euclid.teaching.rows.filter(row => row[0] !== 'End')) {
    assert.deepEqual([Number(row[1]), Number(row[2]), Number(row[3])], [a, b, a % b]);
    [a, b] = [b, a % b]
  }
  assert.equal(a, 21)
  const steps = (x, y) => { let n = 0; while (y) { [x, y] = [y, x % y]; n++ } return n }
  assert.deepEqual([steps(89, 55), steps(1000, 999), steps(1024, 512)], [9, 2, 1])
  let worst = 0
  for (let x = 1; x < 100; x++) for (let y = 1; y <= x; y++) worst = Math.max(worst, steps(x, y))
  assert.equal(worst, 9)
  assert.equal(steps(987, 610), 14)
  // Bézout trace rows all satisfy r = 252s + 105t, and the checkpoint pair works.
  const minus = text => Number(String(text).replace('−', '-'))
  for (const [, r, s, t] of bezout.teaching.rows) assert.equal(252 * minus(s) + 105 * minus(t), Number(r))
  assert.equal(252 * 3 + 105 * -7, 21)
  assert.notEqual(252 * 2 + 105 * -5, 21)
  // Book tables.
  for (const [x, y, value, multiple] of part('nt-divisibility', 'combinations').table.rows) {
    assert.equal(84 * minus(x) + 36 * minus(y), Number(value))
    assert.equal(Number(value), 12 * Number(multiple.split('× ')[1]))
  }
  for (const [, r, s, t] of part('nt-bezout', 'track-coefficients').table.rows) assert.equal(1071 * minus(s) + 462 * minus(t), Number(r))
  assert.equal(gcd(1071, 462), 21)
})

test('every Part A example, experiment and exercise runs in the bundled Python', async () => {
  const run = await runPython
  for (const block of strand.blocks) {
    assert.equal(run(block.example.code).output.trim(), block.example.observed, block.id)
    for (const input of block.teaching.experiment?.inputs ?? []) assert.equal(run(input.code).output.trim(), input.observed, input.id)
  }
  for (const entry of Object.values((await import('../public/math-guides.mjs')).mathGuides['number-theory']))
    assert.equal(run(entry.example.code).output.trim(), entry.example.observed, entry.heading)
  const ids = ['math-nt-divides-opening', 'math-nt-square-cuts-lab', 'math-nt-aspect-ratio', 'math-nt-python-pair-update', 'math-nt-python-halvings',
    'math-book-nt-divisor-pairs', 'math-book-nt-euclid-steps', 'math-book-nt-bezout', 'math-book-nt-solve-linear']
  for (const id of ids) {
    const entry = task(id)
    assert.ok(entry, id)
    assert.ok(run(entry.solution, entry.tests).results?.every(row => row.ok), id + ' solution')
    assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), id + ' starter')
  }
})

test('the exercises accept alternatives and reject the mistakes each lesson warns about', async () => {
  const run = await runPython
  const cases = {
    'math-nt-divides-opening': {
      accept: ['def divides(a, b):\n    return any(k * a == b for k in range(-abs(b), abs(b) + 1))'],
      reject: { 'crashes on zero': 'def divides(a, b):\n    return b % a == 0', 'reversed': 'def divides(a, b):\n    if b == 0:\n        return a == 0\n    return a % b == 0',
        'zero divides nothing': 'def divides(a, b):\n    return a != 0 and b % a == 0' } },
    'math-nt-square-cuts-lab': {
      accept: ['def squares(a, b):\n    out = []\n    while a and b:\n        small, big = min(a, b), max(a, b)\n        q, r = divmod(big, small)\n        out += [small] * q\n        a, b = small, r\n    return out'],
      reject: { 'no swap': 'def squares(a, b):\n    cuts = []\n    while a > 0 and b > 0:\n        cuts.append(b)\n        a = a - b\n    return cuts' } },
    'math-nt-aspect-ratio': {
      accept: ['import math\n\ndef aspect(width, height):\n    g = math.gcd(width, height)\n    return [width // g, height // g]'],
      reject: { 'lost value': 'def aspect(width, height):\n    a, b = width, height\n    while b:\n        a = b\n        b = a % b\n    return [width // a, height // a]',
        'any common divisor': 'def aspect(width, height):\n    for d in [8, 4, 2]:\n        if width % d == 0 and height % d == 0:\n            return [width // d, height // d]\n    return [width, height]' } },
    'math-nt-python-pair-update': {
      accept: ['def pair_after(steps):\n    pair = [0, 1]\n    for _ in range(steps):\n        pair = [pair[1], pair[0] + pair[1]]\n    return pair'],
      reject: { 'separate assignments': 'def pair_after(steps):\n    a, b = 0, 1\n    for _ in range(steps):\n        a = b\n        b = a + b\n    return [a, b]' } },
    'math-nt-python-halvings': {
      accept: ['def halvings(n):\n    return len(bin(n)) - 2 if n else 0'],
      reject: { 'stops at one': 'def halvings(n):\n    count = 0\n    while n > 1:\n        n //= 2\n        count += 1\n    return count' } },
    'math-book-nt-divisor-pairs': {
      accept: ['def divisor_pairs(n):\n    out = []\n    d = 1\n    while d * d <= n:\n        if n % d == 0:\n            out.append([d, n // d])\n        d += 1\n    return out'],
      reject: { 'misses the root': 'import math\n\ndef divisor_pairs(n):\n    return [[d, n // d] for d in range(1, math.isqrt(n)) if n % d == 0]',
        'all divisors': 'def divisor_pairs(n):\n    return [[d, n // d] for d in range(1, n + 1) if n % d == 0]' } },
    'math-book-nt-euclid-steps': {
      accept: ['def euclid(a, b):\n    n = 0\n    while b != 0:\n        a, b = b, a - (a // b) * b\n        n += 1\n    return [a, n]'],
      reject: { 'counts the final pair': 'def euclid(a, b):\n    steps = 1\n    while b:\n        a, b = b, a % b\n        steps += 1\n    return [a, steps - 1 if a == 0 else steps]',
        'subtraction steps': 'def euclid(a, b):\n    steps = 0\n    while b:\n        if a < b:\n            a, b = b, a\n        a -= b\n        steps += 1\n        if a == 0:\n            a, b = b, 0\n    return [a, steps]' } },
    'math-book-nt-bezout': {
      accept: ['def bezout(a, b):\n    import math\n    g = math.gcd(a, b)\n    for s in range(b // g):\n        if (g - a * s) % b == 0:\n            return [g, s, (g - a * s) // b]'],
      reject: { 'unreduced': 'def bezout(a, b):\n    old, new = (a, 1, 0), (b, 0, 1)\n    while new[0]:\n        q = old[0] // new[0]\n        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])\n    return list(old)',
        's moved alone': 'def bezout(a, b):\n    old, new = (a, 1, 0), (b, 0, 1)\n    while new[0]:\n        q = old[0] // new[0]\n        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])\n    g, s, t = old\n    return [g, s % (b // g), t]' } },
    'math-book-nt-solve-linear': {
      accept: ['import math\n\ndef solve(a, b, c):\n    g = math.gcd(a, b)\n    if c % g:\n        return None\n    for x in range(b // g):\n        if (c - a * x) % b == 0:\n            return [x, (c - a * x) // b]'],
      reject: { 'never says no': 'import math\n\ndef solve(a, b, c):\n    for x in range(b):\n        if (c - a * x) % b == 0:\n            return [x, (c - a * x) // b]\n    return [0, 0]',
        'unreduced scaling': 'def solve(a, b, c):\n    old, new = (a, 1, 0), (b, 0, 1)\n    while new[0]:\n        q = old[0] // new[0]\n        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])\n    g, s, t = old\n    if c % g:\n        return None\n    return [s * (c // g), t * (c // g)]' } }
  }
  for (const [id, { accept, reject }] of Object.entries(cases)) {
    const entry = task(id)
    for (const answer of accept) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), id + ' accepts an alternative')
    for (const [name, answer] of Object.entries(reject)) assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), id + ' rejects: ' + name)
  }
  // Expected answers recomputed independently.
  for (const { args: [a, b], want } of task('math-book-nt-bezout').tests) {
    const [g, s, t] = want
    assert.equal(g, gcd(a, b))
    assert.equal(a * s + b * t, g)
    assert.ok(s >= 0 && s < b / g)
  }
  for (const { args: [a, b, c], want } of task('math-book-nt-solve-linear').tests) {
    if (want === null) { assert.notEqual(c % gcd(a, b), 0); continue }
    assert.equal(a * want[0] + b * want[1], c)
    assert.ok(want[0] >= 0 && want[0] < b / gcd(a, b))
  }
  for (const { args: [w, h], want } of task('math-nt-aspect-ratio').tests) {
    assert.equal(gcd(want[0], want[1]), 1)
    assert.equal(w * want[1], h * want[0])
  }
})

test('the three figures agree with independent models and sit on their lessons', () => {
  for (let n = 1; n <= 60; n++) {
    const brute = []
    for (let d = 1; d <= n; d++) if (n % d === 0 && d <= n / d) brute.push([d, n / d])
    assert.deepEqual(divisorPairs(n), brute, 'divisors of ' + n)
  }
  for (let a = 1; a <= 34; a++) for (let b = 1; b <= 34; b++) {
    const cuts = squareCuts(a, b)
    assert.equal(cuts.reduce((total, cut) => total + cut.side ** 2, 0), a * b, 'squares fill ' + a + ' × ' + b)
    assert.equal(cuts.at(-1).side, gcd(a, b))
    const { rows, gcd: g } = squareDivisions(a, b)
    assert.equal(g, gcd(a, b))
    assert.equal(rows.reduce((total, [, q]) => total + q, 0), cuts.length, 'one cut per unit of quotient')
  }
  for (const [a, b] of [[252, 105], [1071, 462], [30, 12], [17, 5], [89, 55]]) {
    const rows = extendedRows(a, b)
    for (const row of rows) assert.equal(a * row.s + b * row.t, row.r)
    assert.equal(rows.at(-1).r, 0)
    assert.equal(rows.at(-2).r, gcd(a, b))
    assert.ok(rows.length <= 11, 'the rows slider reaches the end of ' + a + ', ' + b)
  }
  assert.deepEqual(mathFigures.divisors.places, { lesson: ['nt-divisibility'], parts: ['divisor-pairs'] })
  assert.deepEqual(mathFigures.squares.places, { lesson: ['nt-gcd-euclid'], parts: ['worst-case'] })
  assert.deepEqual(mathFigures.bezout.places, { lesson: ['nt-bezout'], parts: ['track-coefficients'] })
  for (const [id, block] of [['divisors', 'nt-divisibility'], ['squares', 'nt-gcd-euclid'], ['bezout', 'nt-bezout']])
    assert.match(lessonFigures(block), new RegExp('data-study-figure="' + id + '"'))
  assert.match(partFigures('worst-case'), /data-study-figure="squares"/)
})

// Discrete gap block before Part B: proof by contradiction.
test('the proof-by-contradiction block, its practice and its figure agree with independent checks', async () => {
  const run = await runPython
  const discrete = strands.find(entry => entry.id === 'discrete')
  const block = discrete.blocks.find(entry => entry.id === 'math-proof-contradiction')
  assert.ok(block, 'block registered in Discrete')
  assert.equal(run(block.example.code).output.trim(), block.example.observed)
  // Near misses p² − 2q² = ±1 up to q = 1000, found by brute force, and no exact solution.
  const near = []
  for (let q = 1; q <= 1000; q++) for (let p = Math.floor(q * 1.41); p <= Math.ceil(q * 1.42); p++) {
    assert.notEqual(p * p, 2 * q * q)
    if (Math.abs(p * p - 2 * q * q) === 1) near.push('(' + p + ', ' + q + ')')
  }
  assert.equal(block.example.observed.split('\n')[0], '[' + near.join(', ') + ']')
  const entry = task('math-book-discrete-prime-divisor')
  assert.ok(entry?.optional && entry.kind === 'independent' && entry.objective === 'math-proof-contradiction')
  for (const { args: [n], want } of entry.tests) {
    let d = 2
    while (n % d) d++
    assert.equal(want, d, 'smallest divisor of ' + n)
  }
  assert.ok(run(entry.solution, entry.tests).results?.every(row => row.ok))
  assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok))
  assert.ok(run('def smallest_prime_divisor(n):\n    d = 2\n    while n % d:\n        d += 1\n    return d', entry.tests).results?.every(row => row.ok), 'alternative')
  for (const [name, answer] of Object.entries({
    'misses the square root': 'import math\n\ndef smallest_prime_divisor(n):\n    for d in range(2, math.isqrt(n)):\n        if n % d == 0:\n            return d\n    return n',
    'starts at 1': 'def smallest_prime_divisor(n):\n    for d in range(1, n + 1):\n        if n % d == 0:\n            return d',
    'largest instead': 'def smallest_prime_divisor(n):\n    for d in range(n - 1, 1, -1):\n        if n % d == 0:\n            return d\n    return n'
  })) assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), 'rejects: ' + name)
  for (let q = 1; q <= 30; q++) {
    const { p, miss } = nearestRootTwo(q)
    let best = 0
    for (let c = 0; c <= 2 * q; c++) if (Math.abs(c * c - 2 * q * q) < Math.abs(best * best - 2 * q * q)) best = c
    assert.equal(p, best, 'closest p for q = ' + q)
    assert.notEqual(miss, 0)
  }
  assert.deepEqual(mathFigures.rootTwo.places, { lesson: ['math-proof-contradiction'], parts: ['root-two'] })
  assert.match(lessonFigures('math-proof-contradiction'), /data-study-figure="rootTwo"/)
})
