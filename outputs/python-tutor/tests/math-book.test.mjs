import assert from 'node:assert/strict'
import test from 'node:test'
import { taskKey } from '../public/bank.mjs'
import { applicationReadiness, bookChapter, bookPracticeOrigin, mathBooks, mathPracticeURL,
  mathReadingURL, mathReturn, strands } from '../public/math-model.mjs'
import { recordGrade, schedule } from '../public/model.mjs'
import { tracks } from '../public/tracks.mjs'
import { checkMathBooks } from '../tools/check-content.mjs'
import { harness } from '../runtime/harness.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'

const [linear, calculus] = strands
const systems = mathBooks.linear.chapters.find(chapter => chapter.id === 'math-linear-systems')
const approximations = mathBooks.calculus.chapters.find(chapter => chapter.id === 'math-calc-approximation')
const systemsTask = tracks.math.bank.find(task => task.id === systems.practice)
const rateTask = tracks.math.bank.find(task => task.id === approximations.practice)
const runPython = loadPyodide().then(python => {
  python.runPython(harness)
  const execute = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(execute(code, JSON.stringify(cases)))
})

test('the two contents keep companion links, lesson destinations, and section anchors', () => {
  assert.deepEqual(checkMathBooks(), [])
  for (const strand of strands) {
    const chapters = mathBooks[strand.id].chapters
    assert.equal(chapters.length, strand.blocks.length + 1)
    for (const block of strand.blocks) {
      assert.equal(bookChapter(strand, block.id).title, strand.reading[block.id].heading)
      assert.deepEqual(mathReturn(strand, block.id, tracks.python.course)[0],
        '#learn/' + strand.skill + '@1/' + block.id)
    }
    assert.equal(schedule([], strand.skill, Date.now(), undefined, tracks.math.bank), null)
  }
  const invalid = structuredClone(mathBooks)
  const chapter = invalid.linear.chapters.pop()
  assert.match(checkMathBooks(tracks.math, invalid).join('\n'), /incomplete contents/)
  invalid.linear.chapters.push(chapter)
  chapter.parts[0].id = 'practice'
  assert.match(checkMathBooks(tracks.math, invalid).join('\n'), /duplicate section/)
})

test('book practice returns precisely to the reading and keeps its parent destination', () => {
  const p = tracks.python
  const origin = 'py-test-compose'
  const token = bookPracticeOrigin(calculus, approximations, origin, p.bank)
  assert.equal(mathPracticeURL(rateTask, token), '/math#practice/' + taskKey(rateTask) + '//' + token)
  assert.deepEqual(mathReturn(calculus, token, p.course, p.bank),
    [mathReadingURL(calculus, approximations.id, origin, 'practice'), 'Back to ' + approximations.title])
  assert.equal(mathReturn(calculus, taskKey(rateTask) + '~' + token, p.course, p.bank)[0],
    mathPracticeURL(rateTask, token))
  const appOrigin = taskKey(calculus.application) + '~' + origin
  const appToken = bookPracticeOrigin(calculus, approximations, appOrigin, p.bank)
  assert.equal(mathReturn(calculus, taskKey(rateTask) + '~' + appToken, p.course, p.bank)[0], mathPracticeURL(rateTask, appToken))
  assert.equal(mathReturn(calculus, appToken, p.course, p.bank)[0], mathReadingURL(calculus, approximations.id, appOrigin, 'practice'))
  assert.equal(mathReturn(linear, token, p.course, p.bank)[0], '/math#applications')
  assert.equal(mathReturn(calculus, token + '!unknown', p.course, p.bank)[0], '/math#applications')
})

test('every book experiment runs with the bundled Python harness', async () => {
  const run = await runPython
  let runs = 0
  for (const book of Object.values(mathBooks)) {
    for (const chapter of book.chapters) {
      for (const { example } of chapter.parts.filter(part => part.example)) {
        const result = run(example.code)
        assert.equal(result.error, undefined, chapter.title)
        assert.equal(result.output.trim(), example.observed, chapter.title)
        runs += 1
      }
    }
  }
  assert.equal(runs, 119)
})

test('plots and benchmarks agree with independent calculations', () => {
  const picture = systems.parts.find(part => part.graph).graph
  const [[x, y]] = picture.dots
  assert.equal(2 * x + y, 7)
  assert.equal(x - y, 2)
  assert.ok(picture.curves[0].points.every(([a, b]) => 2 * a + b === 7))
  assert.ok(picture.curves[1].points.every(([a, b]) => a - b === 2))
  const curve = mathBooks.calculus.chapters[1].parts[0].graph.curves[0]
  assert.ok(curve.points.every(([t, s]) => Math.abs(s - t * (t + 1)) < 1e-12))
  const signedCurve = mathBooks.calculus.chapters[2].parts.find(part => part.graph).graph.curves[0].points
  const signedTotal = (signedCurve[1][0] - signedCurve[0][0]) * -1 +
    (signedCurve[2][0] - signedCurve[1][0]) * 2
  assert.equal(signedTotal, 4)
  const derivatives = approximations.parts.find(part => part.id === 'forward-and-centered').table.rows
  assert.deepEqual(derivatives.map(([h, , , , error]) => [Number(h) ** 2, Number(error)]), [[0.25, 0.25], [0.0625, 0.0625]])
  for (const [h, estimate] of [[1, 3], [0.5, 2.75]])
    assert.ok(Math.abs((estimate - 8 / 3) - h ** 2 / 3) < 1e-12)
})

test('fresh book exercises accept independent implementations without unlocking other checks', async () => {
  const run = await runPython
  const systemsAlt = [
    'def check_settings(matrix, target, candidates):',
    '    residuals = []',
    '    for x, y in candidates:',
    '        (a, b), (c, d) = matrix',
    '        residuals.append([a*x + b*y - target[0], c*x + d*y - target[1]])',
    '    return [residuals, [i for i, (a, b) in enumerate(residuals) if a == b == 0]]',
  ].join('\n')
  const rateAlt = [
    'def rate_report(left, middle, right, h, reference):',
    '    previous = (middle - left) / h',
    '    following = (right - middle) / h',
    '    avg = (previous + following) / 2',
    '    return list(map(lambda x: round(x, 9), [following, avg, following-reference, avg-reference]))',
  ].join('\n')
  for (const [strand, task, alt, wrong] of [
    [linear, systemsTask, systemsAlt, systemsTask.solution.replace('residual == [0, 0]', '0 in residual')],
    [calculus, rateTask, rateAlt, rateTask.solution.replace('(2 * h)', 'h')],
  ]) {
    for (const answer of [task.solution, alt]) assert.ok(run(answer, task.tests).results?.every(row => row.ok), task.id)
    assert.ok(run(wrong, task.tests).results?.some(row => !row.ok), task.id)
    const log = recordGrade([], task, 'book', 'book-grade', run(alt, task.tests))
    assert.equal(log[0].evidence, 'independent')
    assert.equal(schedule(log, strand.skill, Date.now(), undefined, tracks.math.bank), null)
    const check = strand.checks[0]
    const [item] = check.items
    const mathResult = { quiz: check.id, version: check.version, kind: 'first',
      items: [{ id: item.id, version: item.version, objective: item.objective, ok: true }] }
    assert.equal(applicationReadiness(strand, [mathResult], log, []).ready, false)
  }
})

test('discrete tables and bounds agree with independent calculations', () => {
  const [logic, invariant] = mathBooks.discrete.chapters
  const growth = mathBooks.discrete.chapters.find(chapter => chapter.id === 'math-halving-probes')
  const bool = text => text === 'True'
  const table = (chapter, id) => chapter.parts.find(part => part.id === id).table.rows
  for (const [p, q, not, and, or] of table(logic, 'propositions').map(row => row.map(bool)))
    assert.deepEqual([not, and, or], [!p, p && q, p || q])
  for (const [p, q, forward, converse] of table(logic, 'implication').map(row => row.map(bool)))
    assert.deepEqual([forward, converse], [!p || q, !q || p])
  const items = [4, -1, 6]
  for (const [, i, total, prefix] of table(invariant, 'three-checks').slice(1))
    assert.equal(Number(total), items.slice(0, Number(i)).reduce((a, b) => a + b, 0), prefix)
  const probes = n => n > 0 ? 1 + probes(Math.floor(n / 2)) : 0
  for (const [n, scan, halving] of table(growth, 'count-probes').map(row => row.map(cell => Number(cell.replaceAll(',', ''))))) {
    assert.equal(scan, n)
    assert.equal(halving, probes(n))
    assert.ok(n <= 2 ** halving - 1 && n > 2 ** (halving - 1) - 1, 'the induction bound is tight at ' + n)
  }
  assert.equal(probes(100), 7)
})

test('discrete book exercises accept alternatives and catch boundary mistakes without readiness', async () => {
  const run = await runPython
  const discrete = strands.find(strand => strand.id === 'discrete')
  const windowTask = tracks.math.bank.find(task => task.id === mathBooks.discrete.chapters[1].practice)
  const probesTask = tracks.math.bank.find(task => task.id === mathBooks.discrete.chapters.find(chapter => chapter.id === 'math-halving-probes').practice)
  const adjacent = [
    'def check_window(items, target, lo, hi):',
    '    if lo < 0 or hi > len(items) or lo > hi:',
    '        return False',
    '    return (lo == 0 or items[lo - 1] < target) and (hi == len(items) or items[hi] >= target)',
  ].join('\n')
  for (const [task, alt, wrong, fixture] of [
    [windowTask, adjacent, windowTask.solution.replace('item < target', 'item <= target'), 'An equal item before lo'],
    [windowTask, adjacent, windowTask.solution.replace('    if not 0 <= lo <= hi <= len(items):\n        return False\n', ''), 'hi past the end'],
    [probesTask, 'def probe_table(sizes):\n    return [[n, n, n.bit_length()] for n in sizes]', probesTask.solution.replace('remaining > 0', 'remaining > 1'), 'Around a power of two'],
  ]) {
    assert.ok(task.optional && task.kind === 'independent', task.id)
    for (const answer of [task.solution, alt]) assert.ok(run(answer, task.tests).results?.every(row => row.ok), task.id)
    assert.ok(run(wrong, task.tests).results?.some(row => row.label === fixture && !row.ok), task.id + ' ' + fixture)
    const log = recordGrade([], task, 'book', 'book-grade', run(alt, task.tests))
    assert.equal(log[0].evidence, 'independent')
    assert.equal(schedule(log, discrete.skill, Date.now(), undefined, tracks.math.bank), null)
    assert.equal(applicationReadiness(discrete, [], log, []).ready, false)
  }
})

test('the rate grader distinguishes small errors and tolerates decimal drift', async () => {
  const run = await runPython
  const [near, zero] = rateTask.tests.slice(2, 4)
  const answer = values => 'def rate_report(*args):\n    return ' + JSON.stringify(values)
  assert.equal(run(answer([0.0000080005, 0.000004, 0.000002, -0.000002]), [near]).results[0].ok, true)
  assert.equal(run(answer([0.000008003, 0.000004, 0.000002, -0.000002]), [near]).results[0].ok, false)
  assert.equal(run(answer([1, 1, 0, 5e-10]), [zero]).results[0].ok, false)
})

test('new book chapters agree with independent calculations', () => {
  const chapter = (book, id) => mathBooks[book].chapters.find(entry => entry.id === id)
  const det = ([[a, b], [c, d]]) => a * d - b * c
  const parse = text => JSON.parse(text.replaceAll('−', '-'))
  for (const [matrix, value, factor] of chapter('linear', 'math-determinant-area').parts.find(part => part.table).table.rows) {
    assert.equal(det(parse(matrix)), Number(value.replace('−', '-')), matrix)
    assert.equal(Math.abs(det(parse(matrix))), Number(factor), matrix)
  }
  for (const [, matrix, , inverse] of chapter('linear', 'math-inverse-undo').parts.find(part => part.table).table.rows) {
    const [m, inv] = [parse(matrix), JSON.parse(inverse.replaceAll('−', '-').replaceAll('1/2', '0.5'))]
    const product = [0, 1].map(r => [0, 1].map(c => inv[r][0] * m[0][c] + inv[r][1] * m[1][c]))
    assert.deepEqual(product, [[1, 0], [0, 1]], matrix)
  }
  let y = 1
  for (const [time, value, rate, change] of chapter('calculus', 'math-euler-steps').parts[0].table.rows) {
    assert.equal(Number(value), y, 'value at ' + time)
    if (rate) { assert.equal(Number(rate), y); assert.equal(Number(change), 0.25 * y); y += 0.25 * y }
  }
  for (const [, principle, count] of chapter('discrete', 'math-product-rule').parts[0].table.rows) {
    const [expression, result] = count.split(' = ')
    const factors = expression === '5!' ? [5, 4, 3, 2, 1] : expression.split(principle === 'Add' ? ' + ' : ' × ').map(Number)
    assert.equal(factors.reduce((a, b) => principle === 'Add' ? a + b : a * b), Number(result), expression)
  }
})

test('new book exercises reject a plausible mistake and accept an alternative', async () => {
  const run = await runPython
  const task = id => tracks.math.bank.find(entry => entry.id === id)
  for (const [id, alt, wrong] of [
    ['math-book-linear-area', 'def area_report(m):\n    d = m[0][0]*m[1][1] - m[1][0]*m[0][1]\n    return [d, abs(d), ["collapsed", "kept", "flipped"][(d > 0) - (d < 0)]]', s => s.replace('a * d - b * c', 'a * d + b * c')],
    ['math-book-linear-undo', 'def undo(m, out):\n    (a, b), (c, d) = m\n    det = a*d - b*c\n    if not det:\n        return None\n    adj = [[d, -b], [-c, a]]\n    return [sum(w * o for w, o in zip(row, out)) / det for row in adj]', s => s.replace('(d * p - b * q)', '(d * p + b * q)')],
    ['math-book-calc-tangent', 'def tangent_gaps(t0, s0, v0, readings):\n    return [[round(s0 + v0*(t - t0), 9), round(p - s0 - v0*(t - t0), 9)] for t, p in readings]', s => s.replace('(time - t0)', 'time')],
    ['math-book-calc-euler', 'def cool(start, room, k, h, steps):\n    out = [start]\n    t = start\n    for _ in range(steps):\n        t -= h * k * (t - room)\n        out.append(round(t, 9))\n    return out', s => s.replace('rate = -k * (temperature - room)', 'rate = -k * (start - room)')],
    ['math-book-discrete-codes', 'import math\ndef count_codes(n, k, repeats):\n    return n ** k if repeats else math.perm(n, k)', s => s.replace('total *= n if repeats else n - position', 'total += n if repeats else n - position')],
    ['math-book-discrete-partial-sums', 'def first_mismatch(terms, claimed):\n    for k in range(1, len(terms) + 1):\n        if sum(terms[:k]) != claimed[k - 1]:\n            return k', s => s.replace('start=1', 'start=0')],
  ]) {
    const entry = task(id)
    assert.ok(entry?.optional && entry.kind === 'independent', id)
    for (const answer of [entry.solution, alt]) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), id)
    assert.notEqual(wrong(entry.solution), entry.solution, id)
    assert.ok(run(wrong(entry.solution), entry.tests).results?.some(row => !row.ok), id + ' wrong')
    assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), id + ' starter')
  }
})

test('discrete tranche chapters agree with independent calculations', () => {
  const chapter = id => mathBooks.discrete.chapters.find(entry => entry.id === id)
  const fact = n => n <= 1 ? 1 : n * fact(n - 1)
  const comb = (n, k) => k < 0 || k > n ? 0 : fact(n) / (fact(k) * fact(n - k))
  const num = text => Number(text.replaceAll(',', '').replace('−', '-'))
  for (const [k, ordered, orders, groups] of chapter('math-combinations').parts[0].table.rows) {
    assert.equal(num(ordered), fact(5) / fact(5 - k), 'ordered ' + k)
    assert.equal(num(orders), fact(Number(k)))
    assert.equal(num(groups), comb(5, Number(k)))
    assert.equal(num(ordered) / num(orders), num(groups))
  }
  const sizes = chapter('math-combinations').parts.find(part => part.id === 'subsets-by-size').table.rows
  for (const [size, subsets, count] of sizes) {
    assert.equal(num(count), comb(4, Number(size)))
    if (size !== '0') assert.equal(subsets.split(', ').length, num(count))
  }
  const isbn = chapter('math-modular').parts.find(part => part.id === 'check-digits').table.rows
  let total = 0
  for (const [digit, weight, product] of isbn.slice(0, -1)) { assert.equal(num(product), num(digit) * num(weight)); total += num(product) }
  assert.deepEqual(isbn.slice(0, -1).map(row => row[0]).join(''), '0306406152')
  assert.deepEqual(isbn.slice(0, -1).map(row => num(row[1])), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
  assert.equal(isbn.at(-1)[2], total + ' = ' + total / 11 + ' × 11')
  const swapped = [0, 0, 3, 6, 4, 0, 6, 1, 5, 2].reduce((sum, d, i) => sum + (10 - i) * d, 0)
  assert.equal(swapped, 129); assert.equal(swapped % 11, 8)
  const closed = { '5 + 4n': n => 5 + 4 * n, '2 × 3ⁿ': n => 2 * 3 ** n, '2ⁿ − 1': n => 2 ** n - 1, 'n(n − 1)/2': n => n * (n - 1) / 2 }
  for (const [rule, terms, form] of chapter('math-recurrence').parts[0].table.rows) {
    const offset = rule.startsWith('a₀') ? 0 : 1
    assert.deepEqual(terms.split(', ').map(Number), [0, 1, 2, 3, 4].map(i => closed[form](i + offset)), rule)
  }
  for (const [n, probes, pairs, moves] of chapter('math-recurrence').parts.find(part => part.id === 'compare-recurrences').table.rows) {
    const size = num(n)
    assert.equal(num(probes), size.toString(2).length)
    assert.equal(num(pairs), size * (size - 1) / 2)
    assert.equal(num(moves), 2 ** size - 1)
  }
  const graph = chapter('math-graphs').parts[0].table.rows
  const edges = new Set()
  for (const [vertex, neighbours, degree] of graph) {
    const list = neighbours.split(', ')
    assert.equal(list.length, num(degree))
    for (const w of list) {
      assert.ok(graph.find(row => row[0] === w)[1].split(', ').includes(vertex), vertex + '–' + w + ' is listed both ways')
      edges.add([vertex, w].sort().join(''))
    }
  }
  assert.equal(edges.size, 6)
  assert.equal(graph.reduce((sum, row) => sum + num(row[2]), 0), 2 * edges.size)
  assert.equal(graph.filter(row => num(row[2]) % 2).map(row => row[0]).join(''), 'DEFG')
})

test('discrete tranche exercises reject a plausible mistake and accept an alternative', async () => {
  const run = await runPython
  const task = id => tracks.math.bank.find(entry => entry.id === id)
  for (const [id, alt, wrong] of [
    ['math-book-discrete-choose', 'def choose(n, k):\n    if not 0 <= k <= n:\n        return 0\n    row = [1]\n    for _ in range(n):\n        row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]\n    return row[k]', s => s.replace(' // i', '')],
    ['math-book-discrete-check-digit', 'def check_digit(first9):\n    total = sum((i + 1) * int(d) for i, d in enumerate(first9))\n    value = total % 11\n    return "X" if value == 10 else str(value)', s => s.replace('(-total) % 11', 'total % 11')],
    ['math-book-discrete-unroll', 'def unroll(a0, r, d, n):\n    if n == 0:\n        return [a0]\n    before = unroll(a0, r, d, n - 1)\n    return before + [r * before[-1] + d]', s => s.replace('range(n)', 'range(n - 1)')],
    ['math-book-discrete-layers', 'def layers(adj, start):\n    out, seen, frontier = [], {start}, [start]\n    while frontier:\n        out.append(sorted(frontier))\n        nxt = []\n        for v in frontier:\n            for w in adj.get(v, []):\n                if w not in seen:\n                    seen.add(w)\n                    nxt.append(w)\n        frontier = nxt\n    return out', s => s.replace('queue.pop(0)', 'queue.pop()')],
  ]) {
    const entry = task(id)
    assert.ok(entry?.optional && entry.kind === 'independent' && entry.objective, id)
    for (const answer of [entry.solution, alt]) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), id)
    assert.notEqual(wrong(entry.solution), entry.solution, id)
    assert.ok(run(wrong(entry.solution), entry.tests).results?.some(row => !row.ok), id + ' wrong')
    assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), id + ' starter')
  }
})

// Independent topological sort: always take the alphabetically smallest ready vertex.
// Vertices that appear only as successors count as vertices with no outgoing edges.
function smallestFirstOrder(adj) {
  const vertices = [...new Set([...Object.keys(adj), ...Object.values(adj).flat()])]
  const indeg = Object.fromEntries(vertices.map(v => [v, 0]))
  for (const list of Object.values(adj)) for (const w of list) indeg[w]++
  const order = []
  let ready = vertices.filter(v => indeg[v] === 0)
  while (ready.length) {
    const v = ready.sort()[0]
    ready = ready.slice(1)
    order.push(v)
    for (const w of adj[v] ?? []) if (--indeg[w] === 0) ready.push(w)
  }
  return order.length === vertices.length ? order : null
}

test('the ordering chapter agrees with an independent closure of its rules', () => {
  const chapter = mathBooks.discrete.chapters.find(entry => entry.id === 'math-topological-order')
  const adj = { fetch: ['compile', 'docs'], compile: ['test', 'package'], docs: ['release'], test: ['release'], package: ['release'], release: [] }
  const list = text => text === 'none' ? [] : text.split(', ')
  const before = Object.fromEntries(Object.keys(adj).map(v => [v, new Set()]))
  for (let round = 0; round < 6; round++) for (const [u, ws] of Object.entries(adj)) for (const w of ws) {
    before[w].add(u); for (const x of before[u]) before[w].add(x)
  }
  const rows = chapter.parts.find(part => part.id === 'before-relation').table.rows
  assert.deepEqual(rows.map(row => row[0]), Object.keys(adj))
  for (const [task, direct, all] of rows) {
    assert.deepEqual(list(direct).sort(), Object.keys(adj).filter(u => adj[u].includes(task)).sort(), task)
    assert.deepEqual(list(all).sort(), [...before[task]].sort(), task)
  }
  const ordered = Object.values(before).reduce((sum, set) => sum + set.size, 0)
  assert.equal(ordered, 11)
  assert.equal(6 * 5 / 2 - ordered, 4)
  // Rounds: every ready task at once. The count equals the longest chain.
  const rounds = [], indeg = Object.fromEntries(Object.keys(adj).map(v => [v, Object.keys(adj).filter(u => adj[u].includes(v)).length]))
  let ready = Object.keys(adj).filter(v => indeg[v] === 0), left = 6
  while (ready.length) {
    left -= ready.length
    rounds.push([String(rounds.length + 1), ready.join(', '), String(left)])
    const next = []
    for (const v of ready) for (const w of adj[v]) if (--indeg[w] === 0) next.push(w)
    ready = next
  }
  assert.deepEqual(chapter.parts.find(part => part.id === 'parallel-rounds').table.rows, rounds)
  assert.deepEqual(smallestFirstOrder(adj), ['fetch', 'compile', 'docs', 'package', 'test', 'release'])
  assert.equal(smallestFirstOrder({ ...adj, test: ['release', 'fetch'] }), null)
})

test('the topological order exercise accepts any correct method and rejects plausible mistakes', async () => {
  const run = await runPython
  const entry = tracks.math.bank.find(task => task.id === 'math-book-discrete-topo-order')
  assert.ok(entry?.optional && entry.kind === 'independent', 'task exists as optional independent practice')
  assert.equal(entry.objective, 'math-topological-order')
  assert.equal(mathBooks.discrete.chapters.find(c => c.id === 'math-topological-order').practice, entry.id)
  assert.ok(entry.tests.length >= 6, 'at least six cases')
  assert.ok(entry.tests.every(({ fn }) => fn === 'topo_order'))
  // Every expected answer is the independent smallest-first order, or None for a cycle.
  for (const { args: [adj], want, label } of entry.tests) assert.deepEqual(want, smallestFirstOrder(adj), label)
  assert.ok(entry.tests.some(({ want }) => want === null), 'a cycle case')
  assert.ok(entry.tests.some(({ args: [adj] }) => Object.values(adj).flat().some(w => !(w in adj))), 'a vertex that appears only as a successor')
  assert.ok(entry.tests.some(({ args: [adj] }) => Object.keys(adj).length === 0), 'an empty graph')
  const alternative = [
    'def topo_order(adj):',
    '    vertices = set(adj)',
    '    for ws in adj.values():',
    '        vertices.update(ws)',
    '    placed = []',
    '    while len(placed) < len(vertices):',
    '        waiting = {w for v in vertices if v not in placed for w in adj.get(v, [])}',
    '        ready = sorted(v for v in vertices if v not in placed and v not in waiting)',
    '        if not ready:',
    '            return None',
    '        placed.append(ready[0])',
    '    return placed',
  ].join('\n')
  const kahn = (pick, onCycle, vertices) => [
    'def topo_order(adj):',
    '    vertices = ' + vertices,
    '    indeg = {v: 0 for v in vertices}',
    '    for v in adj:',
    '        for w in adj[v]:',
    '            indeg[w] = indeg.get(w, 0) + 1',
    '    ready = [v for v in vertices if indeg[v] == 0]',
    '    order = []',
    '    while ready:',
    '        v = ' + pick,
    '        order.append(v)',
    '        for w in adj.get(v, []):',
    '            indeg[w] -= 1',
    '            if indeg[w] == 0:',
    '                ready.append(w)',
    '    return ' + onCycle,
  ].join('\n')
  const all = 'sorted(set(adj) | {w for ws in adj.values() for w in ws})'
  const good = 'order if len(order) == len(vertices) else None'
  const mistakes = {
    'first-in first-out instead of smallest first': kahn('ready.pop(0)', good, all),
    'a cycle returns the partial order': kahn('ready.pop(ready.index(min(ready)))', 'order', all),
    'vertices that only appear as successors are dropped': kahn('ready.pop(ready.index(min(ready)))', good, 'sorted(adj)'),
  }
  for (const answer of [entry.solution, alternative, kahn('ready.pop(ready.index(min(ready)))', good, all)])
    assert.ok(run(answer, entry.tests).results?.every(row => row.ok), 'accepted')
  for (const [name, answer] of Object.entries(mistakes))
    assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), 'rejects: ' + name)
  assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), 'starter')
})

test('eigenvector, least-squares, accumulation and Newton lessons agree with independent calculations', async () => {
  const run = await runPython
  const num = text => Number(String(text).replaceAll('−', '-'))
  const block = (strand, id) => strand.blocks.find(entry => entry.id === id)
  const chapter = (strand, id) => mathBooks[strand.id].chapters.find(entry => entry.id === id)
  for (const [strand, id] of [[linear, 'math-eigen-directions'], [linear, 'math-least-squares'], [calculus, 'math-accumulation-rate'], [calculus, 'math-newton-roots']]) {
    const { example } = block(strand, id)
    const result = run(example.code)
    assert.equal(result.error, undefined, id)
    assert.equal(result.output.trim(), example.observed, id)
    assert.equal(chapter(strand, id).title, strand.reading[id].heading)
  }
  // Eigenvalues: roots of λ² − (a + d)λ + (ad − bc), checked by Av = λv on an eigenvector found by search.
  const parse = text => JSON.parse(text.replaceAll('−', '-'))
  for (const [matrix, trace, det, , values] of chapter(linear, 'math-eigen-directions').parts[1].table.rows) {
    const [[a, b], [c, d]] = parse(matrix)
    assert.equal(num(trace), a + d); assert.equal(num(det), a * d - b * c)
    const found = []
    for (let l = -10; l <= 10; l++) if ((a - l) * (d - l) - b * c === 0) found.push(l)
    const listed = values.startsWith('No') ? [] : values.replace(' only', '').split(' and ').map(Number)
    assert.deepEqual([...listed].sort((p, q) => p - q), found, matrix)
    for (const l of found) {
      let hit = false
      for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++)
        if ((x || y) && a * x + b * y === l * x && c * x + d * y === l * y) hit = true
      assert.ok(hit, matrix + ' has an eigenvector for ' + l)
    }
  }
  // Least squares: brute-force the smallest sum of squares on a 0.25 grid and compare with the table and the lesson.
  const points = [[0, 0], [1, 3], [2, 3]]
  let best = null
  for (let c = -2; c <= 2; c += 0.25) for (let m = -1; m <= 3; m += 0.25) {
    const squares = points.reduce((sum, [x, y]) => sum + (y - c - m * x) ** 2, 0)
    if (!best || squares < best.squares) best = { c, m, squares }
  }
  assert.deepEqual(best, { c: 0.5, m: 1.5, squares: 1.5 })
  const rows = block(linear, 'math-least-squares').teaching.rows
  rows.slice(0, 3).forEach(([x, y, fit, residual, weighted]) => {
    assert.equal(num(fit), 0.5 + 1.5 * num(x)); assert.equal(num(residual), num(y) - num(fit)); assert.ok(num(weighted) === num(x) * num(residual), 'x × residual ' + x)
  })
  const sums = chapter(linear, 'math-least-squares').parts[2].table.rows.at(-1).map(cell => num(cell.split('= ')[1]))
  assert.deepEqual(sums, [3, 6, 5, 9])
  // Running totals of v(t) = 2t are t², and each strip is a trapezoid.
  for (const [t, v, strip, total] of chapter(calculus, 'math-accumulation-rate').parts[0].table.rows) {
    assert.equal(num(v), 2 * num(t)); assert.equal(num(total), num(t) ** 2)
    if (strip) assert.equal(num(strip), 0.5 * (2 * (num(t) - 0.5) + 2 * num(t)) / 2)
  }
  for (const [h, total, strip, slope] of block(calculus, 'math-accumulation-rate').teaching.rows) {
    const width = num(h)
    assert.equal(num(total), 1 / 3 + width * width / 6, 'trapezoid error for t² is h²/6 on [0, 1]')
    assert.equal(num(slope), num(strip) / width)
    assert.equal(num(slope), (1 + (1 + width) ** 2) / 2)
  }
  // Bisection and Newton tables against direct calculation.
  const f = t => t * t - 2
  let lo = 1, hi = 2
  for (const [, bracket, mid, value, keep] of chapter(calculus, 'math-newton-roots').parts[0].table.rows) {
    assert.deepEqual(JSON.parse(bracket), [lo, hi]); assert.equal(num(mid), (lo + hi) / 2); assert.equal(num(value), f(num(mid)))
    if (f(num(mid)) < 0) lo = num(mid); else hi = num(mid)
    assert.deepEqual(JSON.parse(keep), [lo, hi])
  }
  let t = 2
  for (const [step, guess, , error] of block(calculus, 'math-newton-roots').teaching.rows) {
    if (num(step) > 0) t -= f(t) / (2 * t)
    assert.ok(Math.abs(num(guess) - t) < 1e-9, 'guess ' + step)
    if (!error.startsWith('about')) assert.equal(num(error), Number(Math.abs(t - Math.SQRT2).toPrecision(2)), 'error ' + step)
  }
})

test('eigenvector, least-squares, accumulation and Newton exercises reject a plausible mistake and accept an alternative', async () => {
  const run = await runPython
  const task = id => tracks.math.bank.find(entry => entry.id === id)
  for (const [id, alt, wrong] of [
    ['math-book-linear-eigen', 'def eigen_check(matrix, v):\n    if v == [0, 0]:\n        return None\n    out = [sum(matrix[r][c] * v[c] for c in range(2)) for r in range(2)]\n    i = 0 if v[0] != 0 else 1\n    lam = out[i] / v[i]\n    if [lam * n for n in v] != out:\n        return None\n    return lam', s => s.replace('p / x if x != 0 else q / y', 'p / x')],
    ['math-book-linear-fit', 'def fit_line(points):\n    n = len(points)\n    mx = sum(x for x, y in points) / n\n    my = sum(y for x, y in points) / n\n    sxx = sum((x - mx) ** 2 for x, y in points)\n    if sxx == 0:\n        return None\n    m = sum((x - mx) * (y - my) for x, y in points) / sxx\n    return [round(my - m * mx, 9), round(m, 9)]', s => s.replace('(n * sxy - sx * sy)', '(sxy - sx * sy)')],
    ['math-book-calc-rates-from-totals', 'def rates_from_totals(times, totals):\n    pairs = list(zip(times, totals))\n    return [[round((a + c) / 2, 9), round((d - b) / (c - a), 9)] for (a, b), (c, d) in zip(pairs, pairs[1:])]', s => s.replace('width = times[i] - times[i - 1]', 'width = times[1] - times[0]')],
    ['math-book-calc-newton', 'def newton_sqrt(a, start, steps):\n    if start == 0:\n        return None\n    out, t = [start], start\n    for _ in range(steps):\n        t = (t + a / t) / 2\n        out.append(round(t, 9))\n    return out', s => s.replace('/ (2 * t)', '/ 2')],
  ]) {
    const entry = task(id)
    assert.ok(entry?.optional && entry.kind === 'independent' && entry.objective, id)
    for (const answer of [entry.solution, alt]) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), id)
    assert.notEqual(wrong(entry.solution), entry.solution, id)
    assert.ok(run(wrong(entry.solution), entry.tests).results?.some(row => !row.ok), id + ' wrong')
    assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), id + ' starter')
  }
})

// Independent readings: build the low bits one at a time, and weight the leading bit −2ʷ⁻¹.
const lowBits = (x, width) => Array.from({ length: width }, (_, i) => Math.floor(x / 2 ** (width - 1 - i)) & 1)
const unsignedOf = bits => bits.reduce((total, bit) => total * 2 + bit, 0)
const signedOf = bits => bits.reduce((total, bit, i) => total + bit * (i === 0 ? -(2 ** (bits.length - 1)) : 2 ** (bits.length - 1 - i)), 0)

test('the binary chapter agrees with independent bit readings', () => {
  const chapter = mathBooks.discrete.chapters.find(entry => entry.id === 'math-binary-representation')
  assert.deepEqual(chapter.parts.map(part => part.id), ['place-value', 'fixed-width', 'twos-complement', 'overflow'])
  const discreteChapters = mathBooks.discrete.chapters.map(entry => entry.id)
  assert.equal(discreteChapters.at(-1), 'math-halving-probes', 'the supplement stays last')
  const table = chapter.parts.find(part => part.id === 'twos-complement').table
  for (const [pattern, unsigned, signed] of table.rows) {
    const bits = [...pattern].map(Number)
    assert.equal(String(unsignedOf(bits)), unsigned)
    assert.equal(String(signedOf(bits)).replace('-', '−'), signed)
  }
  const widths = chapter.parts.find(part => part.id === 'fixed-width').table.rows
  for (const [width, , range, signedRange] of widths.slice(0, 3)) {
    const n = Number(width)
    assert.equal(range, '0 to ' + (2 ** n - 1).toLocaleString('en-US'))
    assert.equal(signedRange, '−' + (2 ** (n - 1)).toLocaleString('en-US') + ' to ' + (2 ** (n - 1) - 1).toLocaleString('en-US'))
  }
  // 2³² ms is about 49.7 days.
  assert.equal(Math.round(2 ** 32 / 1000 / 86400 * 10) / 10, 49.7)
  const block = strands[2].blocks.find(entry => entry.id === 'math-binary-representation')
  for (const [x, mod256, pattern, unsigned, signed] of block.teaching.rows) {
    const value = Number(x.replace('−', '-'))
    const bits = lowBits(((value % 256) + 256) % 256, 8)
    assert.equal(pattern, bits.slice(0, 4).join('') + ' ' + bits.slice(4).join(''))
    assert.equal(String(unsignedOf(bits)), unsigned)
    assert.equal(String(unsignedOf(bits)), mod256)
    assert.equal(String(signedOf(bits)).replace('-', '−'), signed)
  }
})

test('the fixed-width exercise accepts an alternative and rejects plausible mistakes', async () => {
  const run = await runPython
  const entry = tracks.math.bank.find(task => task.id === 'math-book-discrete-fixed-width')
  assert.ok(entry?.optional && entry.kind === 'independent')
  assert.equal(entry.objective, 'math-binary-representation')
  assert.equal(mathBooks.discrete.chapters.find(c => c.id === 'math-binary-representation').practice, entry.id)
  for (const { args: [x, width], want, label } of entry.tests) {
    const bits = lowBits(((x % 2 ** width) + 2 ** width) % 2 ** width, width)
    assert.deepEqual(want, [unsignedOf(bits), signedOf(bits)], label)
  }
  const alternative = [
    'def store(x, width):',
    '    bits = []',
    '    u = x % (1 << width)',
    '    for _ in range(width):',
    '        bits.append(u % 2)',
    '        u //= 2',
    '    bits.reverse()',
    '    unsigned = 0',
    '    for b in bits:',
    '        unsigned = unsigned * 2 + b',
    '    return [unsigned, unsigned - bits[0] * 2 ** width]',
  ].join('\n')
  const mistakes = {
    'sign taken from x, not the stored pattern': 'def store(x, width):\n    u = x % 2 ** width\n    return [u, u - 2 ** width if x < 0 else u]',
    'leading bit tested with > instead of >=': 'def store(x, width):\n    u = x % 2 ** width\n    return [u, u - 2 ** width if u > 2 ** (width - 1) else u]',
    'no wrap for large x': 'def store(x, width):\n    u = x if x >= 0 else x % 2 ** width\n    return [u, u - 2 ** width if u >= 2 ** (width - 1) else u]',
  }
  for (const answer of [entry.solution, alternative]) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), 'accepted')
  for (const [name, answer] of Object.entries(mistakes)) assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), 'rejects: ' + name)
  assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), 'starter')
})

// Independent bitwise operators: work one column at a time with lowBits, with no use of & | ^ << >>.
const columns = (a, b, rule, width = 8) => unsignedOf(lowBits(a, width).map((bit, i) => rule(bit, lowBits(b, width)[i])))
const fieldOf = (word, low, width) => Math.floor(word / 2 ** low) % 2 ** width

test('the bitwise chapter agrees with column-by-column truth tables', () => {
  const chapter = mathBooks.discrete.chapters.find(entry => entry.id === 'math-bitwise')
  assert.deepEqual(chapter.parts.map(part => part.id), ['bit-truth-tables', 'shifts', 'masks', 'fields'])
  assert.equal(mathBooks.discrete.chapters.at(-1).id, 'math-halving-probes', 'the supplement stays last')
  const and = (p, q) => p * q, or = (p, q) => Math.max(p, q), xor = (p, q) => (p + q) % 2, not = p => 1 - p
  const mask = 0b0110, flags = 0b1010
  const rows = chapter.parts.find(part => part.id === 'masks').table.rows
  assert.equal(rows[0][2].slice(0, 4), columns(flags, mask, and, 4).toString(2).padStart(4, '0'))
  assert.equal(rows[1][2], columns(flags, mask, or, 4).toString(2).padStart(4, '0'))
  assert.equal(rows[2][2], columns(flags, columns(mask, 0, p => not(p), 4), and, 4).toString(2).padStart(4, '0'))
  assert.equal(rows[3][2], columns(flags, mask, xor, 4).toString(2).padStart(4, '0'))
  // Checkpoint answers.
  assert.equal(columns(0b0110, 0b0011, xor, 4), 5)
  assert.equal(columns(0b1011, 4, and, 4), 0)
  assert.equal((0b11000001 * 2) % 256, 130)
  assert.equal(fieldOf(0x3366cc, 8, 8), 102)
  assert.equal(0x3366cc, 51 * 65536 + 102 * 256 + 204)
  // The question about pack(0, 300, 0) and pack(1, 44, 0).
  assert.equal(300 * 256, 1 * 65536 + 44 * 256)
  // The lesson's trace table: read, write, execute in three bits.
  const block = strands[2].blocks.find(entry => entry.id === 'math-bitwise')
  let mode = columns(0b100, 0b010, or, 3)
  const steps = [mode, mode = columns(mode, 0b001, or, 3), mode = columns(mode, 0b101, and, 3), mode = columns(mode, 0b100, xor, 3)]
  const names = ['read', 'write', 'execute']
  block.teaching.rows.forEach((row, i) => {
    const bits = steps[i].toString(2).padStart(3, '0')
    assert.equal(row[3], bits, row[0])
    assert.equal(row[4], names.filter((_, k) => bits[k] === '1').join(', '), row[0])
  })
  assert.equal(block.checkpoint.options[block.checkpoint.correct], 'flags | 1')
  assert.equal(columns(0b1010, 1, or, 4), 0b1011)
  // Reading prompt: (0o640 >> 3) & 0b111 is the group field.
  assert.equal(fieldOf(0o640, 3, 3), 4)
})

test('the bit-field exercise accepts an alternative and rejects plausible mistakes', async () => {
  const run = await runPython
  const entry = tracks.math.bank.find(task => task.id === 'math-book-discrete-bit-field')
  assert.ok(entry?.optional && entry.kind === 'independent')
  assert.equal(entry.objective, 'math-bitwise')
  assert.equal(mathBooks.discrete.chapters.find(c => c.id === 'math-bitwise').practice, entry.id)
  for (const { args: [word, low, width], want, label } of entry.tests) assert.equal(want, fieldOf(word, low, width), label)
  const alternative = 'def field(word, low, width):\n    return word // 2 ** low % 2 ** width'
  const mistakes = {
    'mask one bit too wide': 'def field(word, low, width):\n    return (word >> low) & (1 << width)',
    'mask before shifting': 'def field(word, low, width):\n    return (word & ((1 << width) - 1)) >> low',
    'no mask': 'def field(word, low, width):\n    return word >> low',
    'shift the wrong way': 'def field(word, low, width):\n    return (word << low) & ((1 << width) - 1)',
  }
  for (const answer of [entry.solution, alternative]) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), 'accepted')
  for (const [name, answer] of Object.entries(mistakes)) assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), 'rejects: ' + name)
  assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), 'starter')
})

// Independent summaries for repeated timings: count positions instead of slicing, and compare against hand-checked values.
const rankOf = (values, k) => [...values].sort((a, b) => a - b)[k]
const medianOf = values => values.length % 2 ? rankOf(values, (values.length - 1) / 2) : (rankOf(values, values.length / 2 - 1) + rankOf(values, values.length / 2)) / 2
const quartilesOf = values => {
  const s = [...values].sort((a, b) => a - b), h = Math.floor(s.length / 2)
  return [medianOf(s.filter((_, i) => i < h)), medianOf(s.filter((_, i) => i >= s.length - h))]
}

test('the measurement chapter and lesson agree with independent medians and quartiles', () => {
  const chapter = mathBooks.discrete.chapters.find(entry => entry.id === 'math-measurement-spread')
  assert.deepEqual(chapter.parts.map(part => part.id), ['middle-of-sorted', 'quartiles-iqr', 'flag-outliers', 'compare-versions'])
  assert.equal(mathBooks.discrete.chapters.at(-1).id, 'math-halving-probes', 'the supplement stays last')
  const old = [12, 11, 13, 12, 30, 12, 11, 13, 12], fresh = [11, 13, 9, 12, 10, 11, 12, 10, 11]
  const block = strands[2].blocks.find(entry => entry.id === 'math-measurement-spread')
  const rows = Object.fromEntries(block.teaching.rows.map(row => [row[0], row.slice(1)]))
  for (const [i, runs] of [old, fresh].entries()) {
    const [q1, q3] = quartilesOf(runs), iqr = q3 - q1
    assert.equal(rows['Sorted runs'][i], [...runs].sort((a, b) => a - b).join(' '))
    assert.equal(rows.Median[i], String(medianOf(runs)))
    assert.equal(rows['Q1 and Q3'][i], q1 + ' and ' + q3)
    assert.equal(rows.IQR[i], String(iqr))
    assert.equal(rows['Outlier fences'][i], (q1 - 1.5 * iqr) + ' to ' + (q3 + 1.5 * iqr))
    const flagged = runs.filter(x => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr)
    assert.equal(rows.Flagged[i], flagged.length ? flagged.join(', ') : 'none')
    assert.equal(rows.Mean[i], String(runs.reduce((t, x) => t + x, 0) / runs.length))
  }
  // Checkpoints and the reading prompt.
  assert.equal(medianOf([8, 9, 9, 10, 40]), 9)
  assert.equal((8 + 9 + 9 + 10 + 40) / 5, 15.2)
  assert.equal(medianOf([8, 3, 6, 10]), 7)
  assert.deepEqual(quartilesOf([20, 21, 21, 22, 24, 25, 40]), [21, 25])
  assert.deepEqual([33, 49, 51].filter(x => x < 40 - 6 || x > 44 + 6), [33, 51])
  const query = [40, 42, 41, 39, 95, 41, 40]
  assert.equal(medianOf(query), 41)
  assert.deepEqual(quartilesOf(query), [40, 42])
  // The single-pair differences range from −2 to 20, and the faster version's IQR is 1.
  const diffs = old.map((x, i) => x - fresh[i])
  assert.deepEqual([Math.min(...diffs), Math.max(...diffs)], [-2, 20])
  const faster = [11, 10, 10, 9, 10, 11, 10, 9, 10], [f1, f3] = quartilesOf(faster)
  assert.equal(f3 - f1, 1)
  assert.equal(medianOf(old) - medianOf(faster), 2)
})

test('the flag-runs exercise accepts an alternative and rejects plausible mistakes', async () => {
  const run = await runPython
  const entry = tracks.math.bank.find(task => task.id === 'math-book-discrete-flag-runs')
  assert.ok(entry?.optional && entry.kind === 'independent')
  assert.equal(entry.objective, 'math-measurement-spread')
  assert.equal(mathBooks.discrete.chapters.find(c => c.id === 'math-measurement-spread').practice, entry.id)
  for (const { args: [times], want, label } of entry.tests) {
    const [q1, q3] = quartilesOf(times), iqr = q3 - q1
    assert.deepEqual(want, [...times].sort((a, b) => a - b).filter(x => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr), label)
  }
  const alternative = 'def flagged(times):\n    s = sorted(times)\n    h = len(s) // 2\n    def mid(v):\n        return (v[(len(v) - 1) // 2] + v[len(v) // 2]) / 2\n    q1, q3 = mid(s[:h]), mid(s[-h:])\n    w = 1.5 * (q3 - q1)\n    return [x for x in s if not q1 - w <= x <= q3 + w]'
  const mistakes = {
    'no sorting': 'def flagged(times):\n    def median(v):\n        n = len(v)\n        return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2\n    h = len(times) // 2\n    q1, q3 = median(times[:h]), median(times[len(times) - h:])\n    iqr = q3 - q1\n    return [x for x in times if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]',
    'middle value in both halves': 'def flagged(times):\n    def median(v):\n        n = len(v)\n        return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2\n    s = sorted(times)\n    h = (len(s) + 1) // 2\n    q1, q3 = median(s[:h]), median(s[len(s) - h:])\n    iqr = q3 - q1\n    return [x for x in s if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]',
    'upper fence only': 'def flagged(times):\n    def median(v):\n        n = len(v)\n        return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2\n    s = sorted(times)\n    h = len(s) // 2\n    q1, q3 = median(s[:h]), median(s[len(s) - h:])\n    return [x for x in s if x > q3 + 1.5 * (q3 - q1)]',
    'fences from the median': 'def flagged(times):\n    s = sorted(times)\n    n = len(s)\n    m = s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2\n    return [x for x in s if abs(x - m) > 3]',
  }
  for (const answer of [entry.solution, alternative]) assert.ok(run(answer, entry.tests).results?.every(row => row.ok), 'accepted')
  for (const [name, answer] of Object.entries(mistakes)) assert.ok(run(answer, entry.tests).results?.some(row => !row.ok), 'rejects: ' + name)
  assert.ok(!run(entry.starter, entry.tests).results?.every(row => row.ok), 'starter')
})
