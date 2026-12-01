import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { tracks } from '../public/tracks.mjs'
import { lessonStudy, lessonTraces, studyPaths, studySample } from '../public/python-study.mjs'
import { DAY, isFresh, recordGrade, schedule } from '../public/model.mjs'
import { bank as core, gradeAnswer, taskKey } from '../public/bank.mjs'

const bank = tracks.python.bank
const find = id => bank.find(task => task.id === id)
const localPython = loadPyodide().then(python => {
  python.runPython(harness)
  const run = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(run(code, JSON.stringify(cases)))
})

test('the helper trace follows the handoff and results of the bundled lesson code', async () => {
  const run = await localPython
  const { block } = tracks.python.course.objectiveFor('py-test-compose')
  const { steps } = lessonTraces[block.id]
  const [helpers, calls] = block.example.code.split('\n\nprint(')
  const inputs = [...calls.matchAll(/positive\((\[[^\]]*\])\)/g)].map(match => match[1])
  assert.equal(run(block.example.code).output.trim(), block.example.observed ?? block.example.output)
  const inspect = `${helpers}
for original in [${inputs.join(', ')}]:
    selected = positive(original)
    division = str(sum(selected)) + " ÷ " + str(len(selected)) if selected else "Skipped"
    print(original, selected, division, average(selected), sep="|")`
  const rows = run(inspect).output.trim().split('\n').map(row => row.split('|'))
  assert.deepEqual(rows, [
    [steps[0].fields[0][1], steps[1].fields[1][1], steps[2].fields[1][1], steps[2].fields[2][1]],
    [steps[3].fields[0][1], steps[4].fields[1][1], steps[5].fields[1][1], steps[5].fields[2][1]]
  ])
})

test('the search trace follows the actual probes and remaining indexes', async () => {
  const run = await localPython
  const { block } = tracks.python.course.objectiveFor('py-search-half')
  const { values, steps } = lessonTraces[block.id]
  const code = block.example.code
  assert.equal(run(code).output.trim(), block.example.observed)
  const probes = run(code.replace('print(lo, hi, codes[mid])', 'print(lo, hi, mid, codes[mid])'))
    .output.trim().split('\n').map(line => line.split(' ').map(Number))
  assert.deepEqual(probes, steps.filter(step => step.probe !== undefined)
    .map(step => [...step.bounds, step.probe, values[step.probe]]))
  assert.deepEqual(JSON.parse(run(code + '\nprint(codes)').output.trim().split('\n').at(-1)), values)
  assert.deepEqual(steps[0].bounds, steps[1].bounds)
  assert.deepEqual(steps[2].bounds, steps[3].bounds)
})

test('the BFS trace follows the waiting suffix and seen set after every scan', async () => {
  const run = await localPython
  const { block } = tracks.python.course.objectiveFor('py-graph-layers')
  const { steps } = lessonTraces[block.id]
  const snapshot = 'print(", ".join(name + " (" + str(depth) + ")" for name, depth in queue[front:]) or "Empty", ", ".join(sorted(seen)), sep="|")'
  assert.equal(run(block.example.code).output.trim(), block.example.observed)
  const traced = block.example.code.replace('while front < len(queue):', snapshot + '\nwhile front < len(queue):')
  const rows = run(traced + '\n    ' + snapshot).output.trim().split('\n').filter(line => line.includes('|'))
  assert.deepEqual(rows.map(row => row.split('|')), steps.map(step => step.fields.map(([, value]) => value)))
})

test('the alias table follows both list objects through each append', async () => {
  const run = await localPython
  const chapter = tracks.python.course.findChapter('lists')
  const { example } = chapter.study
  const { rows } = lessonStudy[chapter.study.id]
  const inspect = '\nprint(original is alias, original is separate, original, separate, sep="|")'
  const observed = run(example.code.replace('\nalias.append(7)', inspect + '\nalias.append(7)')
    .replace('\nseparate.append(9)', inspect + '\nseparate.append(9)').replace('\nprint(original, separate)', inspect))
  assert.equal(run(example.code).output.trim(), example.observed)
  assert.deepEqual(observed.output.trim().split('\n'), [1, 2, 3].map(index => ['True', 'False', rows[0][index], rows[1][index]].join('|')))
})

test('small-functions path exposes the lost fraction and a reset across a rejected visit', async () => {
  const run = await localPython
  const guided = find('py-check-bags')
  const independent = find('py-check-reading')
  const broken = guided.solution.replace(' / ', ' // ')
  const first = run(broken, guided.tests)
  assert.deepEqual(first.results.map(result => result.ok), [true, true, false])
  assert.equal(first.caseDetail.expected, '3.5')
  assert.equal(first.caseDetail.actual, '3')
  assert.ok(run(guided.solution, [guided.tests[first.caseDetail.index]]).results[0].ok)
  assert.equal(studySample(guided).call, 'per_bag([3, 4])')
  assert.equal(run(guided.solution + '\nprint(' + studySample(guided).call + ')').output.trim(), '3.5')

  const alternative = `def mean_long(sessions, minimum):
    total = count = 0
    for session in sessions:
        if session >= minimum:
            total += session
            count += 1
    return total / count if count else 0`
  const reset = alternative.replace('count += 1', 'count += 1\n        else:\n            total = count = 0')
  const grade = run(alternative, independent.tests)
  assert.ok(grade.results.every(result => result.ok))
  assert.deepEqual(run(reset, independent.tests).results.map(result => result.ok), [true, true, true, true, false])
  const now = Date.UTC(2030, 0, 1)
  const events = recordGrade([], independent, 'study', 'independent-reading', grade, now)
  assert.equal(events[0].evidence, 'independent')
  const review = schedule(events, independent.skill, now, undefined, bank)
  assert.equal(review.due, now + DAY)
  assert.equal(taskKey(review.task), 'py-check-price@1@original')
})

test('every Python chapter links a runnable trace to distinct guided and independent tasks', async () => {
  const run = await localPython
  const { course } = tracks.python
  const covered = new Set()
  for (const [objective, [guideId, checkId]] of Object.entries(studyPaths)) {
    const { chapter, block } = course.objectiveFor(objective)
    const [guide, check] = [find(guideId), find(checkId)]
    assert.equal(guide.kind, 'guided')
    assert.equal(check.kind, 'independent')
    for (const task of [guide, check]) {
      const skill = tracks.python.skills.find(skill => skill.id === task.skill)
      assert.ok(task.skill === chapter.id || skill?.requires.includes(chapter.id), task.id)
      assert.equal(course.objectiveFor(task.objective).chapter.id, chapter.id)
      assert.equal(task.hints.length, 2)
      assert.ok(task.study.takeaway && task.study.walkthrough.length >= 3)
      assert.notEqual(task.hints[0], task.study.takeaway)
      if (task.accepted) {
        assert.equal(gradeAnswer(task, task.solution).results[0].ok, true)
        assert.equal(gradeAnswer(task, '999999').results[0].ok, false)
      } else {
        assert.ok(run(task.solution, task.tests).results.every(result => result.ok), task.id)
        const sample = studySample(task)
        if (sample) {
          // Dictionary key order does not affect the contract for these calls.
          assert.equal(run(task.solution + '\nprint(' + sample.call + ' == ' + sample.want + ')').output.trim(), 'True', task.id)
        }
      }
    }
    const trace = block.teaching ?? lessonStudy[block.id]
    assert.ok(trace.predict && trace.rows.every(row => row.length === trace.columns.length), block.id)
    assert.equal(run(block.example.code).output.trim(), block.example.observed ?? block.example.output, block.id)
    covered.add(chapter.id)
  }
  assert.deepEqual(covered, new Set(course.chapters.map(chapter => chapter.id)))
  assert.ok(bank.filter(task => task.study).every(task => !task.study.feedback || task.study.feedback.length === task.tests.length))

  const legacy = core.find(task => task.id === 'expressions-update')
  const edited = find(legacy.id)
  assert.equal(taskKey(legacy), taskKey(edited))
  const events = recordGrade([], legacy, 'legacy', 'seen-task', { results: [{ ok: true }] }, Date.UTC(2030, 0, 1))
  assert.equal(isFresh(events, edited), false)
})

test('alternative implementations pass and targeted misconceptions fail in the revised sequences', async () => {
  const run = await localPython
  for (const [id, alternative, wrong] of [
    ['expressions-notebooks', 'notebooks = 4\nprice = 3\nfee = 2\nprint(sum([price] * notebooks) + fee)',
      'notebooks = 4\nprice = 3\nfee = 2\nprint(notebooks * (price + fee))'],
    ['conditionals-garden', 'moisture = 30\nprint("wait" if moisture >= 30 else "water")',
      'moisture = 30\nprint("water" if moisture <= 30 else "wait")'],
    ['loops-pages', 'print(sum(day * 3 for day in range(1, 6)))',
      'total = 0\nfor day in range(1, 5):\n    total += 3 * day\nprint(total)'],
    ['functions-repair-return', 'def coupon(price):\n    remaining = price - 2\n    return remaining',
      'def coupon(price):\n    print(price - 2)'],
    ['lists-lengths', 'def long_ribbons(lengths):\n    return [length for length in lengths if length >= 8]',
      'def long_ribbons(lengths):\n    kept = []\n    for length in lengths:\n        if length >= 8:\n            kept.append(length)\n        else:\n            kept = []\n    return kept'],
    ['debugging-last-book', 'def last_book(books):\n    return books[len(books) - 1] if books else ""',
      'def last_book(books):\n    return books[len(books)]'],
    ['python-text-tally', 'def tally(labels):\n    keys = [label.strip().casefold() for label in labels]\n    return {key: keys.count(key) for key in keys if key}',
      'def tally(labels):\n    keys = [label.strip().lower() for label in labels]\n    return {key: keys.count(key) for key in keys if key}'],
    ['py-record-repairs', 'def repair_labels(rows):\n    result = []\n    for row in rows:\n        if row["faults"] >= 2:\n            result.append(row["label"].casefold().strip())\n    return result',
      'def repair_labels(rows):\n    return list(dict.fromkeys(row["label"].strip().casefold() for row in rows if row["faults"] >= 2))'],
    ['py-combine-order-inflation', `def inflated_order_cents(orders, refunds):
    extra = 0
    for order in orders:
        hits = 0
        for refund in refunds:
            if refund["customer"] == order["customer"]:
                hits += 1
        if hits > 1:
            extra += order["cents"] * (hits - 1)
    return extra`, 'def inflated_order_cents(orders, refunds):\n    return sum(o["cents"] for o in orders for r in refunds if o["customer"] == r["customer"])'],
    ['py-combine-customer-totals', `def customer_totals(orders, refunds):
    totals = {}
    for side, entries in enumerate((orders, refunds)):
        for row in entries:
            values = totals.setdefault(row["customer"], [0, 0, 0])
            values[side] += row["cents"]
    for values in totals.values():
        values[2] = values[0] - values[1]
    return totals`, `def customer_totals(orders, refunds):
    totals = {}
    for order in orders:
        for refund in refunds:
            if order["customer"] == refund["customer"]:
                values = totals.setdefault(order["customer"], [0, 0, 0])
                values[0] += order["cents"]
                values[1] += refund["cents"]
                values[2] = values[0] - values[1]
    return totals`]
  ]) {
    const { tests } = find(id)
    assert.ok(run(alternative, tests).results.every(result => result.ok), id)
    const outcomes = run(wrong, tests).results.map(result => result.ok)
    assert.ok(outcomes.includes(false), id)
    if (id === 'lists-lengths' || id === 'python-text-tally') assert.deepEqual(outcomes, [true, true, true, false], id)
  }
})
