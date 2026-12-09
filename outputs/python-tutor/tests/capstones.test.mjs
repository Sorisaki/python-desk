import assert from 'node:assert/strict'
import test from 'node:test'
import zlib from 'node:zlib'
import { tracks } from '../public/tracks.mjs'
import { capstones, capstonePage, capstoneShelf, findCapstone, lessonFor, milestoneNote, milestoneOf, milestoneProgress,
  missingLessons, trackPlaces } from '../public/capstones.mjs'
import { crcCBank, crcHex, crcMathBank } from '../public/capstone-crc.mjs'
import { taskKey } from '../public/bank.mjs'
import { executeC } from '../runtime/cpp/engine.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'

const python = loadPyodide().then(engine => {
  engine.runPython(harness)
  const run = engine.globals.get('run_task')
  return (code, cases = null) => JSON.parse(run(code, JSON.stringify(cases)))
})
const passes = result => result.results?.length > 0 && result.results.every(row => row.ok)
const crc = values => zlib.crc32(Buffer.from(values))
const adler = values => {
  let a = 1, b = 0
  for (const x of values) { a = (a + x) % 65521; b = (b + a) % 65521 }
  return b * 65536 + a
}
const crcCapstone = findCapstone('crc32')
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

test('every capstone names live prerequisite lessons and milestones that exist in their own track', () => {
  for (const capstone of capstones) {
    assert.deepEqual(missingLessons(capstone), [], capstone.id)
    assert.ok(capstone.milestones.length >= 4, capstone.id)
    const courses = new Set(capstone.milestones.map(milestone => milestone.track))
    assert.ok(courses.size >= 2, capstone.id + ' joins at least two courses')
    for (const milestone of capstone.milestones) {
      const found = tracks[milestone.track].bank.find(task => taskKey(task) === taskKey(milestone.task))
      assert.equal(found, milestone.task, milestone.task.id)
      assert.ok(milestone.task.optional || tracks[milestone.track].skills.find(skill => skill.id === milestone.task.skill)?.optional, milestone.task.id + ' stays out of the default schedule')
      assert.ok(milestone.oracle, milestone.task.id)
      assert.equal(milestoneOf(milestone.task).capstone, capstone)
      // A milestone's objective is a live lesson, so feedback can send the learner back to it.
      assert.ok(lessonFor(milestone.task.objective), milestone.task.id + ' objective')
    }
    assert.ok(capstone.breaks.length >= 3 && capstone.reflection.rubric.length >= 2 && capstone.sources.length >= 1)
  }
  assert.equal(milestoneOf(tracks.c.bank[0]), undefined)
})

test('the CRC expected values agree with zlib, which the learner never wrote', () => {
  const crc32 = crcMathBank.find(task => task.id === 'math-crc32')
  for (const row of crc32.tests) assert.equal(row.want, crc(row.args[0]), row.label)
  const adler32 = crcMathBank.find(task => task.id === 'math-crc-adler32')
  for (const row of adler32.tests) {
    assert.equal(row.want, adler(row.args[0]), row.label)
  }
  const table = crcMathBank.find(task => task.id === 'math-crc-table')
  for (const row of table.tests.slice(1)) assert.equal(row.want, crc(row.args[0]), row.label)
  assert.equal(table.tests[0].want.length, 256)
  assert.equal(table.tests[0].want[1], 0x77073096)
  assert.equal(table.tests[0].want[128], 0xEDB88320)
  for (const text of ['', 'a', '123456789', 'Python Desk']) assert.equal(crcHex(text), crc([...Buffer.from(text)]).toString(16).padStart(8, '0'))
  const bitwise = crcCBank.find(task => task.id === 'c-crc32-bitwise')
  for (const row of bitwise.tests) assert.equal(row.want, crcHex(row.input), row.label)
})

test('every Python milestone accepts its solution, refuses its starter and refuses a plausible mistake', async () => {
  const run = await python
  for (const task of crcMathBank) {
    assert.ok(passes(run(task.solution, task.tests)), task.id + ' solution')
    assert.ok(!passes(run(task.starter, task.tests)), task.id + ' starter')
  }
  const task = id => crcMathBank.find(entry => entry.id === id)
  const refuses = (id, find, replace, why) => {
    const wrong = task(id).solution.replace(find, replace)
    assert.notEqual(wrong, task(id).solution, why)
    assert.ok(!passes(run(wrong, task(id).tests)), id + ' refuses: ' + why)
  }
  refuses('math-crc-adler32', '        a = (a + x) % 65521\n        b = (b + a) % 65521', '        a = a + x\n        b = b + a', 'never reducing modulo 65521')
  refuses('math-crc-adler32', 'a, b = 1, 0', 'a, b = 0, 0', 'starting a at 0')
  refuses('math-crc-divide', 'for i in range(len(message)):', 'for i in range(len(bits) - width + 1):', 'dividing into the padding')
  refuses('math-crc32', 'crc = 0xFFFFFFFF\n    for', 'crc = 0\n    for', 'starting the register at 0')
  refuses('math-crc32', 'return crc ^ 0xFFFFFFFF', 'return crc', 'leaving out the final XOR')
  refuses('math-crc-table', 'c = n\n', 'c = n ^ 0xFFFFFFFF\n', 'mixing the start value into the table')
  refuses('math-crc-detect', 'for j in range(i + 1, bits):', 'for j in range(bits):', 'counting each pair twice')
})

test('every C milestone compiles without warnings, accepts its solution and refuses its starter', async () => {
  const worked = crcCBank.find(task => task.kind === 'worked')
  const shown = await executeC(worked.example.code)
  assert.equal(shown.error, '')
  assert.doesNotMatch(shown.output, /warning/)
  assert.equal(shown.output.trim(), '-1073741824 1073741824\nc0000000 40000000\nffffff9e 0')
  for (const line of shown.output.trim().split('\n')) assert.ok(worked.example.reasoning.includes(line), line)
  for (const task of crcCBank.filter(task => task.kind !== 'worked')) {
    const solved = await executeC(task.solution, task.tests, task.execution)
    assert.ok(passes(solved), task.id + ' solution ' + JSON.stringify(solved))
    assert.ok(!passes(await executeC(task.starter, task.tests, task.execution)), task.id + ' starter')
  }
  const bitwise = crcCBank.find(task => task.id === 'c-crc32-bitwise')
  const signed = bitwise.solution.replace('uint32_t crc = 0xFFFFFFFFu;', 'int crc = -1;')
  assert.notEqual(signed, bitwise.solution)
  assert.ok(!passes(await executeC(signed, bitwise.tests, bitwise.execution)), 'a signed register shifts in 1 bits')
  const frames = crcCBank.find(task => task.id === 'c-crc-frames')
  const trusting = frames.solution.replace('if (framed && crc32(payload, length - 9) == stored) ok++;', 'if (framed) ok++;')
  assert.notEqual(trusting, frames.solution)
  assert.ok(!passes(await executeC(trusting, frames.tests, frames.execution)), 'a report that never checks the CRC')
  const short = frames.solution.replace('bad_count < 64', 'bad_count < 63')
  assert.notEqual(short, frames.solution)
  assert.ok(!passes(await executeC(short, frames.tests, frames.execution)), 'a report that drops the last of 64 bad lines')
})

test('the capstone page and shelf read progress from each course without writing anything', () => {
  const rows = new Map()
  const storage = { getItem: key => rows.get(key) ?? null, setItem() { throw Error('read only') } }
  const [first, second] = crcCapstone.milestones
  rows.set(trackPlaces.math.prefix + 'events', JSON.stringify([
    { type: 'grade', exercise: first.task.id, variant: first.task.variant, outcome: 'pass' },
    { type: 'grade', exercise: second.task.id, variant: second.task.variant, outcome: 'miss' }
  ]))
  rows.set(trackPlaces.c.prefix + 'events', 'not json')
  const states = milestoneProgress(crcCapstone, storage).map(row => row.state)
  assert.deepEqual(states.slice(0, 3), ['passed', 'tried', 'open'])
  assert.equal(states.length, crcCapstone.milestones.length)
  const page = capstonePage(crcCapstone, { storage, escape, heading: (title, sub) => '<h1>' + title + '</h1><p>' + sub + '</p>', breadcrumbs: () => '' })
  assert.match(page, /1 of 9 milestones done/)
  assert.match(page, /Continue: Capstone 2/)
  assert.match(page, /href="\/math#practice\/math-crc-adler32@1@original"/)
  assert.match(page, /href="\/c#practice\/c-crc32-bitwise@1@original"/)
  assert.match(page, /href="\/c#learn\/c-strings-records@1\/c-stream-report"/)
  assert.match(capstoneShelf({ course: 'discrete', escape }), /#capstone\/crc32/)
  assert.match(capstoneShelf({ track: 'c', escape }), /#capstone\/crc32/)
  assert.doesNotMatch(capstoneShelf({ course: 'physics', escape }), /#capstone\/crc32/)
  assert.match(milestoneNote(second.task, escape), /Capstone milestone 2 of 9/)
  assert.equal(milestoneNote(tracks.c.bank[0], escape), '')
})

// ---------- Capstone 2: circuit simulator ---------------------------------------------------------
import { circuitMathBank, circuitPhysicsBank, workedNetlist } from '../public/capstone-circuit.mjs'
const circuitTasks = [...circuitPhysicsBank, ...circuitMathBank]
const circuitTask = id => circuitTasks.find(task => task.id === id)

test('circuit answers satisfy Kirchhoff’s laws and a power balance, checked without the reference solver', () => {
  const solve = circuitTask('math-circuit-solve')
  for (const row of solve.tests.filter(row => Array.isArray(row.want) && row.want.length)) {
    const parts = row.args[0], n = Math.max(0, ...parts.flatMap(([, a, b]) => [a, b]))
    const sources = parts.filter(([name]) => name[0] === 'V'), v = [0, ...row.want.slice(0, n)], delivered = row.want.slice(n)
    assert.equal(delivered.length, sources.length, row.label)
    // Every voltage source holds its difference.
    sources.forEach(([, a, b, e]) => assert.ok(Math.abs(v[a] - v[b] - e) < 1e-6, row.label + ' source voltage'))
    // Kirchhoff's current law: net current out of each non-ground node is zero.
    const out = Array(n + 1).fill(0)
    for (const [name, a, b, value] of parts) {
      const current = name[0] === 'R' ? (v[a] - v[b]) / value : name[0] === 'I' ? value : null
      if (current !== null) { out[a] += current; out[b] -= current }
    }
    sources.forEach(([, a, b], k) => { out[a] -= delivered[k]; out[b] += delivered[k] })
    for (let node = 1; node <= n; node++) assert.ok(Math.abs(out[node]) < 1e-6, row.label + ' KCL at node ' + node)
    // Power delivered by voltage sources equals power taken by resistors when there are no current sources.
    if (!parts.some(([name]) => name[0] === 'I')) {
      const given = sources.reduce((sum, [, , , e], k) => sum + e * delivered[k], 0)
      const taken = parts.filter(([name]) => name[0] === 'R').reduce((sum, [, a, b, r]) => sum + (v[a] - v[b]) ** 2 / r, 0)
      assert.ok(Math.abs(given - taken) < 1e-6, row.label + ' power balance')
    }
  }
  // The physics course's worked circuit: 3 A from the source, 2.25 A and 0.75 A in the branches, 36 W.
  assert.deepEqual(solve.tests[0].want, [12, 9, 3])
  assert.deepEqual(circuitTask('physics-circuit-parse').tests[0].args[0].trim().split('\n').slice(1).join('\n'), workedNetlist)
  // Stamps: G times the voltages from the solved circuit gives the source vector.
  const stamp = circuitTask('physics-circuit-stamp')
  const [[[g]], [s]] = stamp.tests[1].want
  assert.ok(Math.abs(g * 10 - s) < 1e-9, 'G v = s at v = 10 V')
  // Every resistor stamp is symmetric, and a circuit with no part touching ground has rows that sum to 0.
  for (const row of stamp.tests) row.want[0].forEach((r, i) => r.forEach((x, j) => assert.equal(x, row.want[0][j][i], row.label + ' symmetric')))
  const triangle = stamp.tests.find(row => row.args[0].every(([, a, b]) => a && b))
  triangle.want[0].forEach(r => assert.ok(Math.abs(r.reduce((a, b) => a + b, 0)) < 1e-9, 'rows of an ungrounded circuit sum to 0'))
  // RC: forward Euler multiplies the gap by 1 - h/RC; backward Euler divides it by 1 + h/RC.
  const rc = circuitTask('physics-circuit-rc')
  for (const row of rc.tests) {
    const [r, c, v, h, steps, method] = row.args, a = h / (r * c)
    let gap = v
    const want = Array.from({ length: steps }, () => { gap = method === 'forward' ? gap * (1 - a) : gap / (1 + a); return Number((v - gap).toFixed(6)) })
    assert.deepEqual(row.want, want, row.label)
  }
  // Backward Euler with RC = 1 s, h = 0.1 s runs a little behind the exact curve 5(1 − e^(−t)), as the feedback says.
  rc.tests[0].want.forEach((value, k) => {
    const exact = 5 * (1 - Math.exp(-(k + 1) * 0.1))
    assert.ok(value < exact && exact - value < 0.1, 'step ' + (k + 1))
  })
  // First order: halving h roughly halves the error at t = RC (the claim in the last case's feedback).
  const errorAt1 = h => { let vc = 0; for (let k = 0; k < 1 / h; k++) vc = (vc + h * 10) / (1 + h); return 10 * (1 - Math.exp(-1)) - vc }
  assert.ok(Math.abs(errorAt1(0.5) - (10 * (1 - Math.exp(-1)) - rc.tests[4].want[1])) < 1e-5)
  for (const h of [0.5, 0.25]) assert.ok(errorAt1(h) / errorAt1(h / 2) > 1.7 && errorAt1(h) / errorAt1(h / 2) < 2, 'ratio at h = ' + h)
})

test('every circuit milestone accepts its solution, refuses its starter and refuses a plausible mistake', async () => {
  const run = await python
  for (const task of circuitTasks) {
    assert.ok(passes(run(task.solution, task.tests)), task.id + ' solution ' + JSON.stringify(run(task.solution, task.tests)).slice(0, 400))
    assert.ok(!passes(run(task.starter, task.tests)), task.id + ' starter')
  }
  const refuses = (id, find, replace, why) => {
    const wrong = circuitTask(id).solution.replace(find, replace)
    assert.notEqual(wrong, circuitTask(id).solution, why)
    assert.ok(!passes(run(wrong, circuitTask(id).tests)), id + ' refuses: ' + why)
  }
  refuses('physics-circuit-parse', 'for number, line in enumerate(text.split("\\n"), 1):\n        fields = line.split()\n        if not fields or', 'lines = [l for l in text.split("\\n") if l.strip()]\n    for number, line in enumerate(lines, 1):\n        fields = line.split()\n        if', 'numbering only the non-blank lines')
  refuses('physics-circuit-parse', 'if not a.isdigit() or not b.isdigit():', 'if False:', 'accepting negative nodes')
  refuses('physics-circuit-stamp', '                if p and q:', '                if True:', 'stamping ground into row −1')
  refuses('physics-circuit-stamp', 'rhs[a - 1] -= value', 'rhs[a - 1] += value', 'a current source pushing the wrong way')
  refuses('math-circuit-solve', '        m[k], m[best] = m[best], m[k]', '        best = k\n        if abs(m[k][k]) < 1e-12:\n            return None', 'eliminating without row swaps')
  refuses('math-circuit-solve', '[round(-v, 9) + 0.0 for v in x[n:]]', '[round(v, 9) + 0.0 for v in x[n:]]', 'reporting the current into the + terminal')
  refuses('math-circuit-floating', 'if name[0] in "RV":', 'if True:', 'counting a current source as a path to ground')
  refuses('physics-circuit-rc', 'vc = (vc + a * v) / (1 + a)', 'vc = vc + a * (v - vc)', 'using forward Euler for "backward"')
})

test('the circuit capstone shows on the Physics, Linear Algebra and Calculus journeys and links each milestone to its own course', () => {
  const circuit = findCapstone('circuit')
  assert.deepEqual([...new Set(circuit.milestones.map(milestone => milestone.track))].sort(), ['math', 'physics'])
  assert.match(capstoneShelf({ course: 'physics', escape }), /#capstone\/circuit/)
  assert.match(capstoneShelf({ course: 'linear', escape }), /#capstone\/circuit/)
  assert.match(capstoneShelf({ track: 'physics', escape }), /#capstone\/circuit/)
  const storage = { getItem: () => null, setItem() { throw Error('read only') } }
  const page = capstonePage(circuit, { storage, escape, heading: title => '<h1>' + title + '</h1>', breadcrumbs: () => '' })
  assert.match(page, /0 of 5 milestones done/)
  assert.match(page, /Each milestone opens in Physics or Maths Practice/)
  assert.match(page, /href="\/physics#practice\/physics-circuit-parse@1@original"/)
  assert.match(page, /href="\/math#practice\/math-circuit-solve@1@original"/)
  assert.match(page, /href="\/math#learn\/[^"]*\/math-elimination"/)
  assert.match(milestoneNote(circuitTask('physics-circuit-rc'), escape), /Capstone milestone 5 of 5/)
})
