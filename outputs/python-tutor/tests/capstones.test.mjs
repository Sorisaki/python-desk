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
  assert.equal(capstoneShelf({ course: 'physics', escape }), '')
  assert.match(milestoneNote(second.task, escape), /Capstone milestone 2 of 9/)
  assert.equal(milestoneNote(tracks.c.bank[0], escape), '')
})
