import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { evaluateItem, evaluateQuiz } from '../public/learn-model.mjs'
import { pythonAlgorithms } from '../public/python-algorithms.mjs'
import { pythonStructures } from '../public/python-structures.mjs'
import { tracks } from '../public/tracks.mjs'
import { tasksFor } from '../public/bank.mjs'
import { DAY, DEFAULTS, recordGrade, schedule } from '../public/model.mjs'

const units = [pythonAlgorithms, pythonStructures]
const answer = item => item.kind === 'choice' ? String(item.correct) : item.solution

test('new CS lessons, practice and quizzes work through bundled Python', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const run = python.globals.get('run_task')
  const execute = (code, tests = null) => JSON.parse(run(code, JSON.stringify(tests)))
  assert.deepEqual(tracks.python.course.units.slice(-3).map(unit => unit.id),
    ['python-combine-unit', 'python-algorithms-unit', 'python-structures-unit'])
  for (const { chapters, bank, unit } of units) {
    assert.equal(unit.quiz.items.length, 9)
    assert.deepEqual(new Set(unit.quiz.items.map(item => item.objective)), new Set(chapters.flatMap(chapter => chapter.blocks.map(block => block.id))))
    assert.equal(unit.quiz.items.filter(item => item.kind === 'code').length, 1)
    for (const chapter of chapters) {
      assert.equal(tracks.python.course.findChapter(chapter.id + '@1'), chapter)
      assert.equal(chapter.quiz.items.length, 5)
      assert.deepEqual(new Set(chapter.quiz.items.map(item => item.objective)), new Set(chapter.blocks.map(block => block.id)))
      assert.deepEqual(tasksFor(chapter.id, undefined, bank).map(task => task.kind),
        ['worked', 'guided', 'independent', 'delayed', 'delayed', 'delayed', 'transfer'])
      for (const block of chapter.blocks) {
        assert.equal(execute(block.example.code).output.trimEnd(), block.example.observed, block.id)
        assert.ok((await evaluateItem(block.checkpoint, answer(block.checkpoint), execute)).ok, block.checkpoint.id)
      }
      const independent = bank.find(task => task.id === chapter.practice)
      const { bank: fullBank } = tracks.python
      const now = Date.UTC(2030, 0, 1)
      const grade = execute(independent.solution, independent.tests)
      const events = recordGrade([], independent, 'cs-proof', 'first-grade', grade, now)
      assert.equal(events.at(-1).evidence, 'independent', chapter.id)
      assert.equal(schedule(events, chapter.id, now, DEFAULTS, fullBank).due, now + DAY)
    }
    for (const task of bank.filter(task => task.kind !== 'worked')) {
      const grade = execute(task.solution, task.tests)
      assert.ok(grade.results?.every(result => result.ok), task.id + ' ' + JSON.stringify(grade))
    }
    for (const form of [...chapters.map(chapter => chapter.quiz), unit.quiz].filter(Boolean)) {
      const answers = Object.fromEntries(form.items.map(item => [item.id, answer(item)]))
      const grade = await evaluateQuiz(form, { answers }, execute)
      assert.ok(grade.items.every(item => item.ok), form.id + ' ' + JSON.stringify(grade))
    }
  }

  const task = pythonAlgorithms.bank.find(task => task.id === 'py-search-badge')
  const correct = `def badge_slot(values, target):
    low, high = 0, len(values) - 1
    while low <= high:
        mid = (low + high) // 2
        value = values[mid]
        if target == value:
            return mid
        if target < value:
            high = mid - 1
        else:
            low = mid + 1
    return -1`
  assert.ok(execute(correct, task.tests).results.every(row => row.ok))
  assert.equal(execute(task.solution.replace('lo = mid + 1', 'lo = mid + 2'), task.tests).results[0].ok, false)
  assert.equal(execute(task.solution.replace('hi = mid\n', 'hi = mid - 1\n'), task.tests).results[1].ok, false)

  const items = units.flatMap(({ bank, unit }) => [...bank, ...unit.quiz.items])
  function variants(id, alternate, wrong, index = 0) {
    const item = items.find(item => item.id === id)
    assert.ok(execute(alternate, item.tests).results.every(row => row.ok), id + ' alternate')
    const rejected = execute(typeof wrong === 'string' ? wrong : wrong(item.solution), item.tests)
    assert.equal(rejected.results[index].ok, false, id + ' plausible mistake')
  }
  variants('py-sort-print-jobs', `def print_order(jobs):
    return [label for priority, label in sorted(jobs, key=lambda row: row[0])]`,
  code => code.replace('[0] > item[0]', '[0] >= item[0]'))
  variants('py-queue-desk', `def serve_visitors(events):
    waiting = []
    served = []
    for event in events:
        if event is not None:
            waiting.append(event)
        elif waiting:
            served.append(waiting.pop(0))
    return served`,
  `def serve_visitors(events):
    waiting = []
    served = []
    for event in events:
        if event is not None:
            waiting.append(event)
        elif waiting:
            served.append(waiting.pop())
    return served`)
  variants('py-graph-galleries', `def gallery_hops(network, start, target):
    seen = {start}
    layer = {start}
    distance = 0
    while layer:
        if target in layer:
            return distance
        layer = {neighbor for node in layer for neighbor in network[node] if neighbor not in seen}
        seen.update(layer)
        distance += 1
    return -1`,
  code => code.replace('while front < len(queue):\n        node, hops = queue[front]\n        front += 1', 'while queue:\n        node, hops = queue.pop()'))
  variants('py-graph-layer-counts', `def layer_counts(network, start):
    encountered = {start}
    layer = {start}
    sizes = []
    while layer:
        sizes.append(len(layer))
        layer = {neighbor for node in layer for neighbor in network[node]} - encountered
        encountered.update(layer)
    return sizes`,
  code => code.replace('counts[hops] =', 'seen.add(node)\n        counts[hops] =').replace('                seen.add(neighbor)\n', ''))
  variants('q-cs-alg-supply', `def supply_slot(rows, minimum):
    ordered = sorted(rows, key=lambda row: row[0])
    index = -1
    for slot, (weight, tag) in enumerate(ordered):
        if weight >= minimum:
            index = slot
            break
    return [[tag for weight, tag in ordered], index]`,
  code => code.replace('ordered[mid][0] < minimum', 'ordered[mid][0] <= minimum'))
  variants('q-cs-struct-alerts', `def alert_hops(network, sources):
    layer = set(sources)
    results = {}
    distance = 0
    while layer:
        for node in layer:
            results[node] = distance
        layer = {neighbor for node in layer for neighbor in network[node] if neighbor not in results}
        distance += 1
    return results`,
  code => code.replace('for source in sources:', 'for source in sources[:1]:'))
})
