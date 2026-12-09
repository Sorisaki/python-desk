import assert from 'node:assert/strict'
import test from 'node:test'
import { mathBooks, strands } from '../public/math-model.mjs'
import { tracks } from '../public/tracks.mjs'
import { baseVerdicts, crtCells, crtPairs, cycleOf, divisorPairs, modPow, millerRabinPasses, powerModTrace, extendedRows, factorTree, shiftText, unitsMod, nearestRootTwo, sieveState, splitPairs, squareCuts, squareDivisions, treeLeaves, mathFigures } from '../public/math-figures.mjs'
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

test('the strand registers Parts A to D in plan order with the course note', () => {
  assert.ok(strand, 'number-theory strand')
  assert.equal(strand.skill, 'math-number-theory')
  assert.deepEqual(strand.blocks.map(block => block.id), ['nt-divisibility', 'nt-gcd-euclid', 'nt-bezout', 'nt-primes', 'nt-factorization', 'nt-residues', 'nt-inverse', 'nt-crt', 'nt-fast-power', 'nt-fermat-euler', 'nt-primality'])
  assert.match(strand.courseNote, /Never use code from this course to protect real data/)
  assert.ok(book.introduction.includes(strand.courseNote))
  for (const block of strand.blocks) assert.equal(chapter(block.id).title, strand.reading[block.id].heading)
})

test('lesson traces, checkpoints and book tables agree with independent arithmetic', () => {
  const [divisibility, euclid, bezout] = strand.blocks.slice(0, 3)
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

// Part B: primes and unique factorisation.
const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true }
const primeFactors = n => { const out = []; for (let d = 2; n > 1; d++) while (n % d === 0) { out.push(d); n /= d } return out }

test('Part B lessons, traces and book tables agree with independent arithmetic', async () => {
  const run = await runPython
  const [primes, factorization] = strand.blocks.slice(3, 5)
  const upTo100 = Array.from({ length: 101 }, (_, k) => k).filter(isPrime)
  assert.equal(primes.example.observed, '[' + upTo100.join(', ') + ']\n' + upTo100.length + ' primes up to 100')
  // Euclid numbers: the product of the first primes plus 1, and its smallest divisor above 1.
  let product = 1
  const euclidLines = [2, 3, 5, 7, 11, 13, 17].map(p => { product *= p; const n = product + 1; return p + ' ' + n + ' ' + primeFactors(n)[0] })
  assert.equal(primes.teaching.experiment.inputs[0].observed, euclidLines.join('\n'))
  assert.deepEqual(primeFactors(30031), [59, 509])
  assert.deepEqual(primeFactors(510511), [19, 97, 277])
  const oddComposites = []
  for (let n = 3; n < 100; n += 2) if (!isPrime(n)) oddComposites.push(n)
  assert.equal(primes.teaching.experiment.inputs[1].observed, '[' + oddComposites.join(', ') + ']')
  // Sieve trace: a p crosses out numbers exactly when it is still unmarked, starting at p².
  for (const [p, unmarked, first] of primes.teaching.rows.filter(row => /^\d+$/.test(row[0]))) {
    assert.equal(unmarked === 'yes', isPrime(Number(p)), 'p = ' + p)
    if (unmarked === 'yes') assert.equal(Number(first), Number(p) ** 2)
  }
  // Factorisation example, its no-leftover mistake, and the trace for 360.
  const factorLines = [360, 30031, 97, 1001].map(n => '[' + primeFactors(n).join(', ') + ']')
  assert.equal(factorization.example.observed, factorLines.join('\n'))
  const noLeftover = n => { const out = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { out.push(d); n /= d } return out }
  assert.equal(factorization.teaching.experiment.inputs[0].observed, [360, 30031, 97, 1001].map(n => '[' + noLeftover(n).join(', ') + ']').join('\n'))
  let n = 360
  for (const [d, before, divisions, after] of factorization.teaching.rows.filter(row => /^\d+$/.test(row[0]) && /^\d+$/.test(row[2]))) {
    assert.equal(Number(before), n)
    let count = 0
    while (n % Number(d) === 0) { n /= Number(d); count++ }
    assert.deepEqual([Number(divisions), Number(after)], [count, n])
  }
  // Euclid's lemma fails for 6 exactly on the listed pairs, and never for 7.
  const misses = m => { const out = []; for (let a = 1; a < 10; a++) for (let b = a; b < 10; b++) if (a * b % m === 0 && a % m && b % m) out.push('(' + a + ', ' + b + ')'); return '[' + out.join(', ') + ']' }
  assert.equal(factorization.teaching.experiment.inputs[1].observed, '6 ' + misses(6) + '\n7 ' + misses(7))
  for (const [a, b, ab, g] of part('nt-factorization', 'euclid-lemma').table.rows) {
    assert.equal(Number(a) * Number(b), Number(ab))
    assert.ok(Number(ab) % 6 === 0 && Number(a) % 6 && Number(b) % 6)
    assert.equal(gcd(6, Number(a)), Number(g))
  }
  // Checkpoints and their claims.
  assert.ok(primeFactors(30031).every(p => p > 13))
  assert.ok(isPrime(89) && !isPrime(91) && !isPrime(51))
  assert.equal(Math.round(1024 * Math.LN2), 710)
  assert.equal(Math.round(512 * Math.LN2), 355)
  // Even-number system: 60 = 6 × 10 = 2 × 30, each factor not a product of two even numbers.
  const evenPrime = m => m % 2 === 0 && ![...Array(m).keys()].some(a => a > 0 && a % 2 === 0 && m % a === 0 && (m / a) % 2 === 0)
  assert.ok([2, 6, 10, 30].every(evenPrime))
  for (const entry of [primes, factorization]) for (const input of entry.teaching.experiment.inputs) assert.equal(run(input.code).output.trim(), input.observed, input.id)
  assert.equal(run(primes.example.code).output.trim(), primes.example.observed)
  assert.equal(run(factorization.example.code).output.trim(), factorization.example.observed)
  for (const id of ['python-mark-list', 'python-divide-out']) {
    const guide = (await import('../public/math-guides.mjs')).mathGuides['number-theory'][id]
    assert.equal(run(guide.example.code).output.trim(), guide.example.observed, id)
  }
})

test('Part B practice accepts alternatives and rejects the mistakes it warns about', async () => {
  const run = await runPython
  for (const { args: [n], want } of task('math-book-nt-primes-up-to').tests)
    assert.deepEqual(want, Array.from({ length: n + 1 }, (_, k) => k).filter(isPrime), 'primes up to ' + n)
  for (const { args: [n], want } of task('math-book-nt-factor').tests) assert.deepEqual(want, primeFactors(n), 'factors of ' + n)
  const cases = {
    'math-book-nt-primes-up-to': {
      accept: ['def primes_up_to(n):\n    out = []\n    for k in range(2, n + 1):\n        d = 2\n        while d * d <= k and k % d:\n            d += 1\n        if d * d > k:\n            out.append(k)\n    return out'],
      reject: { 'counts 1': 'import math\n\ndef primes_up_to(n):\n    return [k for k in range(1, n + 1) if all(k % d for d in range(2, math.isqrt(k) + 1))]',
        'stops early': 'import math\n\ndef primes_up_to(n):\n    is_prime = [False, False] + [True] * (n - 1)\n    for p in range(2, math.isqrt(n)):\n        if is_prime[p]:\n            for m in range(p * p, n + 1, p):\n                is_prime[m] = False\n    return [k for k in range(n + 1) if is_prime[k]]' } },
    'math-book-nt-factor': {
      accept: ['def factor(n):\n    out = []\n    d = 2\n    while n > 1:\n        if n % d == 0:\n            out.append(d)\n            n //= d\n        else:\n            d += 1 if d == 2 else 2\n    return out'],
      reject: { 'no leftover': 'def factor(n):\n    found = []\n    d = 2\n    while d * d <= n:\n        while n % d == 0:\n            found.append(d)\n            n //= d\n        d += 1\n    return found',
        'if instead of while': 'def factor(n):\n    found = []\n    d = 2\n    while d * d <= n:\n        if n % d == 0:\n            found.append(d)\n            n //= d\n        d += 1\n    if n > 1:\n        found.append(n)\n    return found' } }
  }
  for (const [id, { accept, reject }] of Object.entries(cases)) {
    const entry = task(id)
    assert.ok(entry?.optional && entry.kind === 'independent', id)
    assert.ok(run(entry.solution, entry.tests).results?.every(row => row.ok), id + ' solution')
    assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), id + ' starter')
    for (const answer of accept) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), id + ' accepts an alternative')
    for (const [name, answer] of Object.entries(reject)) assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), id + ' rejects: ' + name)
  }
})

test('the sieve and factor-tree figures agree with independent models and sit on their lessons', () => {
  for (let steps = 0; steps <= 4; steps++) {
    const primesUsed = [2, 3, 5, 7].slice(0, steps), { left } = sieveState(steps)
    const expected = []
    for (let k = 2; k <= 100; k++) if (!primesUsed.some(p => k % p === 0 && k !== p)) expected.push(k)
    assert.deepEqual(left, expected, 'after ' + steps + ' primes')
  }
  assert.deepEqual(sieveState(4).left, Array.from({ length: 101 }, (_, k) => k).filter(isPrime))
  assert.equal(splitPairs(360).length, 11, 'the slider covers every first split of 360')
  for (let first = 1; first <= 11; first++) {
    const leaves = treeLeaves(factorTree(360, first))
    assert.deepEqual([...leaves].sort((a, b) => a - b), [2, 2, 2, 3, 3, 5])
    assert.ok(leaves.every(isPrime))
  }
  assert.deepEqual(mathFigures.sieve.places, { lesson: ['nt-primes'], parts: ['sieve'] })
  assert.deepEqual(mathFigures.factorTree.places, { lesson: ['nt-factorization'], parts: ['unique-factorisation'] })
  assert.match(lessonFigures('nt-primes'), /data-study-figure="sieve"/)
  assert.match(lessonFigures('nt-factorization'), /data-study-figure="factorTree"/)
  assert.match(partFigures('unique-factorisation'), /data-study-figure="factorTree"/)
})

// Part C: arithmetic modulo m. Shifts, inverses and the Chinese Remainder Theorem, all recomputed here.
const shift = (text, k) => [...text].map(ch => /[A-Z]/.test(ch) ? String.fromCharCode(65 + ((ch.charCodeAt(0) - 65 + k) % 26 + 26) % 26) : ch).join('')
const inv = (a, m) => { for (let s = 0; s < m; s++) if (a * s % m === 1) return s; return null }

test('Part C lessons, traces and book tables agree with independent arithmetic', async () => {
  const run = await runPython
  const [residues, inverse, crtBlock] = strand.blocks.slice(5, 8)
  assert.equal(residues.example.observed, [shift('MEET AT NOON', 3), 'MEET AT NOON', 'True'].join('\n'))
  for (const [ch, x, plus, mod, out] of residues.teaching.rows) {
    const c = ch[0].charCodeAt(0) - 65
    assert.deepEqual([Number(x), Number(plus), Number(mod), out], [c, c + 3, (c + 3) % 26, shift(ch[0], 3)])
  }
  assert.ok([...Array(26).keys()].every(k => shift(shift('ZEBRA', 3), 10) === shift('ZEBRA', 13)))
  // Units mod 26 and their inverses.
  const units = [...Array(26).keys()].filter(a => a && gcd(a, 26) === 1)
  assert.equal(inverse.example.observed.split('\n')[0], units.length + ' [' + units.join(', ') + ']')
  for (const [a, g, s] of inverse.teaching.rows) {
    assert.equal(Number(g), gcd(Number(a), 26))
    assert.equal(s === 'none' ? null : Number(s), inv(Number(a), 26))
  }
  assert.equal(inv(7, 26), 15)
  assert.equal(7 * 19 % 26, 3)
  for (const [a, s, product, form] of part('nt-inverse', 'units').table.rows) {
    assert.equal(inv(Number(a), 26), Number(s))
    assert.equal(Number(a) * Number(s), Number(product))
    assert.equal(Number(product), 26 * Number(form.split('× ')[1].split(' ')[0]) + 1)
  }
  // Sunzi: the pieces, their remainders and the final answer.
  for (const [m, N, s, , rems] of crtBlock.teaching.rows.filter(row => row[0] !== 'sum')) {
    assert.equal(Number(N), 105 / Number(m))
    assert.equal(Number(s), inv(Number(N) % Number(m), Number(m)))
    const e = Number(N) * Number(s)
    assert.equal(rems, [3, 5, 7].map(q => e % q).join(', '))
  }
  assert.deepEqual([23 % 3, 23 % 5, 23 % 7], [2, 3, 2])
  for (const [r1, r2, agree, smallest] of part('nt-crt', 'shared-factors').table.rows) {
    let found = null
    for (let x = 0; x < 24 && found === null; x++) if (x % 4 === Number(r1) && x % 6 === Number(r2)) found = x
    assert.equal(found === null ? 'none' : String(found), smallest)
    assert.equal(agree.startsWith('yes'), Number(r1) % 2 === Number(r2) % 2)
  }
  // Checkpoint claims.
  assert.ok(inv(7, 26) !== null && inv(13, 26) === null && inv(4, 26) === null)
  assert.ok(![...Array(12).keys()].some(x => x % 4 === 1 && x % 6 === 2))
  assert.equal([...Array(12).keys()].find(x => x % 4 === 1 && x % 6 === 3), 9)
  for (const block of [residues, inverse, crtBlock]) {
    assert.equal(run(block.example.code).output.trim(), block.example.observed, block.id)
    for (const input of block.teaching.experiment.inputs) assert.equal(run(input.code).output.trim(), input.observed, input.id)
    assert.ok(block.teaching.subgoals.every(goal => goal.lines[1] <= block.example.code.split('\n').length), block.id + ' subgoal lines')
  }
  const guides = (await import('../public/math-guides.mjs')).mathGuides['number-theory']
  for (const id of ['python-letter-numbers', 'python-value-error', 'python-zip-total'])
    assert.equal(run(guides[id].example.code).output.trim(), guides[id].example.observed, id)
})

test('Part C practice accepts alternatives and rejects the mistakes it warns about', async () => {
  const run = await runPython
  for (const { args: [secret, word], want } of task('math-book-nt-crack-shift').tests) {
    const k = [...Array(26).keys()].find(key => shift(secret, -key).includes(word))
    assert.equal(want, k ?? null)
  }
  for (const { args: [a, m], want } of task('math-book-nt-inverse').tests) assert.equal(want, inv(a % m, m))
  for (const { args: [rs, ms], want } of task('math-book-nt-crt').tests) {
    const M = ms.reduce((p, m) => p * m, 1)
    assert.ok(want >= 0 && want < M)
    rs.forEach((r, i) => assert.equal(want % ms[i], r))
  }
  const cases = {
    'math-book-nt-crack-shift': {
      accept: ['def crack(secret, word):\n    for k in range(26):\n        plain = \'\'\n        for ch in secret:\n            plain += chr((ord(ch) - 65 + 26 - k) % 26 + 65) if \'A\' <= ch <= \'Z\' else ch\n        if word in plain:\n            return k'],
      reject: { 'shifts forward': 'def crack(secret, word):\n    for k in range(26):\n        plain = \'\'.join(chr((ord(ch) - 65 + k) % 26 + 65) if ch.isupper() else ch for ch in secret)\n        if word in plain:\n            return k\n    return None',
        'shifts spaces': 'def crack(secret, word):\n    for k in range(26):\n        plain = \'\'.join(chr((ord(ch) - 65 - k) % 26 + 65) for ch in secret)\n        if word in plain:\n            return k\n    return None' } },
    'math-book-nt-inverse': {
      accept: ['def inverse(a, m):\n    try:\n        return pow(a, -1, m)\n    except ValueError:\n        return None', 'def inverse(a, m):\n    for s in range(m):\n        if a * s % m == 1:\n            return s'],
      reject: { 'not reduced': 'def inverse(a, m):\n    old, new = (a, 1, 0), (m, 0, 1)\n    while new[0]:\n        q = old[0] // new[0]\n        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])\n    g, s, t = old\n    return s if g == 1 else None',
        'ignores the gcd': 'def inverse(a, m):\n    old, new = (a, 1, 0), (m, 0, 1)\n    while new[0]:\n        q = old[0] // new[0]\n        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])\n    return old[1] % m' } },
    'math-book-nt-crt': {
      accept: ['def crt(remainders, moduli):\n    x, M = 0, 1\n    for r, m in zip(remainders, moduli):\n        while x % m != r:\n            x += M\n        M *= m\n    return x'],
      reject: { 'no final reduction': 'def crt(remainders, moduli):\n    M = 1\n    for m in moduli:\n        M *= m\n    x = 0\n    for r, m in zip(remainders, moduli):\n        N = M // m\n        x += r * N * pow(N, -1, m)\n    return x',
        'forgets the inverse': 'def crt(remainders, moduli):\n    M = 1\n    for m in moduli:\n        M *= m\n    return sum(r * (M // m) for r, m in zip(remainders, moduli)) % M' } }
  }
  for (const [id, { accept, reject }] of Object.entries(cases)) {
    const entry = task(id)
    assert.ok(entry?.optional && entry.kind === 'independent', id)
    assert.ok(run(entry.solution, entry.tests).results?.every(row => row.ok), id + ' solution')
    assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), id + ' starter')
    for (const answer of accept) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), id + ' accepts an alternative')
    for (const [name, answer] of Object.entries(reject)) assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), id + ' rejects: ' + name)
  }
})

test('the shift wheel, units table and remainder grid agree with independent models', () => {
  for (let k = 0; k < 26; k++) assert.equal(shiftText('MEET AT NOON', k), shift('MEET AT NOON', k))
  for (let m = 2; m <= 16; m++) {
    const { units, zeroDivisors } = unitsMod(m)
    assert.deepEqual(units, [...Array(m).keys()].filter(a => a && gcd(a, m) === 1).map(a => [a, inv(a, m)]))
    assert.equal(units.length + zeroDivisors.length, m - 1)
  }
  for (const [a, b] of crtPairs) {
    const { lcm, cells } = crtCells(a, b)
    assert.equal(lcm, a * b / gcd(a, b))
    assert.equal(cells.size, lcm, 'each x below the lcm has its own cell')
    for (const [key, x] of cells) assert.equal(key, (x % a) + ',' + (x % b))
  }
  for (const [id, block, partId] of [['shiftWheel', 'nt-residues', 'shift-cipher'], ['unitsTable', 'nt-inverse', 'units'], ['crtGrid', 'nt-crt', 'construct']]) {
    assert.deepEqual(mathFigures[id].places, { lesson: [block], parts: [partId] })
    assert.match(lessonFigures(block), new RegExp('data-study-figure="' + id + '"'))
    assert.match(partFigures(partId), new RegExp('data-study-figure="' + id + '"'))
  }
})

// Part D: powers modulo m, power cycles and primality tests. Every expected value is recomputed here.
const powMod = (a, n, m) => { let r = 1 % m, b = a % m; while (n) { if (n % 2) r = r * b % m; b = b * b % m; n = Math.floor(n / 2) } return r }
const fermatOk = (n, a) => powMod(a, n - 1, n) === 1
const mrOk = (n, a) => {
  let d = n - 1, s = 0
  while (d % 2 === 0) { d /= 2; s++ }
  let x = powMod(a, d, n)
  if (x === 1 || x === n - 1) return true
  for (let r = 0; r < s - 1; r++) { x = x * x % n; if (x === n - 1) return true }
  return false
}
const isPrimeTrial = n => n >= 2 && [...Array(Math.max(0, Math.floor(Math.sqrt(n)) - 1)).keys()].every(i => n % (i + 2) !== 0)

test('Part D lessons, traces and checks agree with independent arithmetic', async () => {
  const run = await runPython
  const [power, fermat, prime] = strand.blocks.slice(8, 11)
  assert.equal(powMod(7, 128, 13), 3)
  // Pass-by-pass table for 2⁵ mod 13: bits of 5 from the lowest, the result, and the base after each squaring.
  let n = 5, result = 1, base = 2
  for (const [pass, before, bit, after, squared] of power.teaching.rows) {
    assert.equal(Number(pass), power.teaching.rows.indexOf(power.teaching.rows.find(row => row[0] === pass)) + 1)
    assert.equal(Number(before), n)
    assert.equal(Number(bit), n % 2)
    if (n % 2) result = result * base % 13
    base = base * base % 13
    n = Math.floor(n / 2)
    assert.equal(Number(after), result)
    assert.equal(Number(squared), base)
  }
  assert.equal(result, powMod(2, 5, 13))
  // Power cycles: each unit's orders and the φ values in the cycle table.
  for (const [a, powers, order] of fermat.teaching.rows.filter(row => row[0] !== 'φ(35)')) {
    const k = [...Array(10).keys()].find(j => j && powMod(Number(a), j, 10) === 1)
    assert.equal(Number(order), k)
    assert.equal(powers, [1, 2, 3, 4, 5, 6].map(j => powMod(Number(a), j, 10)).join(', '))
  }
  assert.equal(fermat.example.observed.split('\n').at(-1), '24 24 12')
  assert.equal(gcd(35, 36), 1)
  assert.equal([...Array(35).keys()].filter(a => a && gcd(a, 35) === 1).length, 24)
  // Fermat, Euler and the Carmichael claims.
  for (let a = 2; a < 7; a++) assert.equal(fermatOk(7, a), true)
  for (const a of [5, 7, 11, 2]) assert.equal(powMod(a, [...Array(12).keys()].filter(x => x && gcd(x, 12) === 1).length, 12) === 1, gcd(a, 12) === 1)
  assert.equal(powMod(14, 6, 7), 0)
  assert.equal(powMod(5, 100, 7), 2)
  assert.ok([...Array(561).keys()].every(a => a < 2 || gcd(a, 561) !== 1 || fermatOk(561, a)))
  assert.equal(fermatOk(341, 2), true)
  assert.equal(mrOk(341, 2), false)
  assert.equal(mrOk(561, 2), false)
  assert.equal(fermatOk(91, 2), false)
  // Deterministic bases agree with trial division for every n up to 3,000.
  const bases = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]
  const isPrimeBases = m => { if (m < 2) return false; for (const p of bases) if (m % p === 0) return m === p; return bases.every(a => mrOk(m, a)) }
  for (let m = 2; m <= 3000; m++) assert.equal(isPrimeBases(m), isPrimeTrial(m), 'n = ' + m)
  for (const block of [power, fermat, prime]) {
    assert.equal(run(block.example.code).output.trim(), block.example.observed, block.id)
    for (const input of block.teaching.experiment.inputs) assert.equal(run(input.code).output.trim(), input.observed, input.id)
    assert.ok(block.teaching.subgoals.every(goal => goal.lines[1] <= block.example.code.split('\n').length), block.id + ' subgoal lines')
  }
  // Book examples and the chapter checks for Part D.
  const chapterOf = id => book.chapters.find(entry => entry.id === id)
  for (const id of ['nt-fast-power', 'nt-fermat-euler', 'nt-primality']) {
    for (const piece of chapterOf(id).parts) if (piece.example) assert.equal(run(piece.example.code).output.trim(), piece.example.observed, id + ' ' + piece.id)
  }
  assert.equal(book.chapters.find(entry => entry.id === 'nt-primality').parts[0].check.correct, 0)
})

test('Part D practice accepts alternatives and rejects the mistakes it warns about', async () => {
  const run = await runPython
  const cases = {
    'math-book-nt-power': {
      accept: ['def power(a, n, m):\n    if n == 0:\n        return 1 % m\n    half = power(a, n // 2, m)\n    out = half * half % m\n    return out * a % m if n % 2 else out'],
      reject: { 'squares only on set bits': 'def power(a, n, m):\n    result = 1 % m\n    base = a % m\n    while n:\n        if n % 2 == 1:\n            result = result * base % m\n            base = base * base % m\n        n //= 2\n    return result' } },
    'math-book-nt-phi': {
      accept: ['import math\n\ndef totient(m):\n    result, n, p = m, m, 2\n    while p * p <= n:\n        if n % p == 0:\n            while n % p == 0:\n                n //= p\n            result -= result // p\n        p += 1\n    if n > 1:\n        result -= result // n\n    return result'],
      reject: { 'uses m - 1': 'def totient(m):\n    return m - 1' } },
    'math-book-nt-miller-rabin': {
      accept: ['def is_prime(n):\n    return n >= 2 and all(n % d for d in range(2, int(n ** 0.5) + 1))'],
      reject: { 'two Fermat bases': 'def is_prime(n):\n    if n < 2:\n        return False\n    for a in [2, 3]:\n        if n != a and pow(a, n - 1, n) != 1:\n            return False\n    return True' } }
  }
  for (const [id, { accept, reject }] of Object.entries(cases)) {
    const entry = task(id)
    assert.ok(entry?.optional && entry.kind === 'independent', id)
    assert.ok(run(entry.solution, entry.tests).results?.every(row => row.ok), id + ' solution')
    assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), id + ' starter')
    for (const answer of accept) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), id + ' accepts an alternative')
    for (const [name, answer] of Object.entries(reject)) assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), id + ' rejects: ' + name)
  }
})

test('the Part D figures agree with independent models and sit on their lessons', () => {
  for (const n of [0, 1, 5, 13, 64]) for (const a of [2, 3, 7]) for (const m of [5, 13, 97]) {
    const trace = powerModTrace(a, n, m)
    assert.equal(trace.result, powMod(a, n, m), a + '^' + n + ' mod ' + m)
    assert.equal(trace.passes.length, n ? Math.floor(Math.log2(n)) + 1 : 0)
    assert.equal(trace.mults, trace.passes.filter(p => p.bit).length)
  }
  for (let m = 3; m <= 13; m++) for (let a = 2; a <= 12; a++) {
    const cycle = cycleOf(a, m)
    assert.equal(cycle.unit, gcd(a, m) === 1)
    if (cycle.unit) {
      let k = 1
      while (powMod(a, k, m) !== 1) k++
      assert.equal(cycle.order, k, a + ' mod ' + m)
      assert.equal(cycle.powers.length, k)
    } else {
      assert.equal(cycle.powers.includes(1), false)
    }
  }
  for (const n of [91, 97, 341, 561]) {
    for (const { a, fermat, mr } of baseVerdicts(n)) {
      assert.equal(fermat, fermatOk(n, a), 'Fermat ' + n + ' base ' + a)
      assert.equal(mr, mrOk(n, a), 'Miller–Rabin ' + n + ' base ' + a)
      if (mr) assert.equal(fermat, true, 'a Miller–Rabin liar also passes Fermat')
    }
  }
  assert.equal(modPow(3, 4, 10), 1)
  // A non-unit stops at its first repeated residue: 2, then 0 forever (Codex P1 on PR 105).
  assert.deepEqual(cycleOf(2, 4).powers, [2, 0])
  assert.equal(millerRabinPasses(97, 2), true)
  for (const [id, block, partId] of [['powerBits', 'nt-fast-power', 'square-and-multiply'], ['powerCycles', 'nt-fermat-euler', 'power-cycles'], ['baseGrid', 'nt-primality', 'miller-rabin']]) {
    assert.deepEqual(mathFigures[id].places, { lesson: [block], parts: [partId] })
    assert.match(lessonFigures(block), new RegExp('data-study-figure="' + id + '"'))
    assert.match(partFigures(partId), new RegExp('data-study-figure="' + id + '"'))
  }
})
