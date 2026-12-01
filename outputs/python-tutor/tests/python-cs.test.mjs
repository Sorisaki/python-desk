import test from 'node:test'
import assert from 'node:assert/strict'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { evaluateItem, evaluateQuiz } from '../public/learn-model.mjs'
import { pythonAlgorithms } from '../public/python-algorithms.mjs'
import { pythonStructures } from '../public/python-structures.mjs'
import { pythonStreams } from '../public/python-streams.mjs'
import { tracks } from '../public/tracks.mjs'
import { tasksFor } from '../public/bank.mjs'
import { DAY, DEFAULTS, recordGrade, schedule } from '../public/model.mjs'

const units = [pythonAlgorithms, pythonStructures, pythonStreams]
const answer = item => item.kind === 'choice' ? String(item.correct) : item.solution

function verifyStreamVariants(execute) {
  const { bank, chapters, unit } = pythonStreams
  const items = [...bank, ...unit.quiz.items, ...chapters.flatMap(chapter => chapter.blocks.map(block => block.checkpoint))]
  const parse = `def convert(row):
    try:
        key, raw = row.split()
        return [key, int(raw)]
    except ValueError:
        return None`
  const summarize = result => parse + `\n
def summarize(lines):
    amounts = {}
    bad = []
    for position, line in enumerate(lines, 1):
        entry = convert(line)
        if entry is not None:
            key, value = entry
            amounts[key] = amounts.get(key, 0) + value
        elif line.strip():
            bad.append(position)
    return ${result}`
  const variants = [
    ['cp-py-stream-recover', `def amount_or_none(field):
    value = None
    try:
        value = int(field)
    except ValueError:
        pass
    return value`, 'except ValueError:\n        return None', 'except ValueError:\n        return 0'],
    ['py-stream-after-start', `def after_start(rows):
    for index, row in enumerate(rows):
        if row == "START":
            return rows[index + 1:]
    return []`, 'return list(scan)', 'return list(rows)'],
    ['py-stream-partition', `def partition_log(rows):
    if "---" not in rows:
        return [rows[:], []]
    boundary = rows.index("---")
    return [rows[:boundary], rows[boundary + 1:]]`, 'break', 'prefix.append(row)\n            break'],
    ['py-stream-seat-after-gap', `def after_gap(seats):
    gap = False
    for seat in seats:
        if not seat:
            gap = True
        elif gap:
            return seat`, 'if seat != "":\n            return seat', 'return seat'],
    ['py-stream-layout-counts', `def line_counts(lines):
    return [len(lines), sum(not row.strip() for row in lines)]`, 'if not line.strip():', 'if not line:'],
    ['py-stream-preview-total', 'def preview_and_total(readings):\n    return [readings[:2], sum(readings[2:])]', 'sum(scan)', 'sum(readings)'],
    ['py-stream-event-window', `def count_joins(events):
    opened = False
    count = 0
    for event in events:
        if not opened:
            opened = event == "open"
        elif event != "join":
            return count
        else:
            count += 1
    return count`, 'if event != "join":\n            break', 'if event != "join":\n            continue'],
    ['py-stream-station-parser', parse.replace('convert(row)', 'station_pair(row)'), 'return [label, amount]', 'return [label, amount or None]'],
    ['py-stream-station-audit', summarize('[amounts, bad]').replace('summarize(lines)', 'station_audit(lines)'),
      'enumerate(lines, 1)', 'enumerate((line for line in lines if line.strip()), 1)'],
    ['py-stream-count-valid', parse + '\n\ndef count_valid(lines):\n    return sum(convert(line) is not None for line in lines)', 'count += 1', 'count += bool(int(fields[1]))'],
    ['py-stream-diagnostic-rows', parse + `\n
def diagnostic_rows(lines):
    return [[number, row] for number, row in enumerate(lines, 1) if row.strip() and convert(row) is None]`,
      'bad.append([number, line])', 'bad.append([number, line.strip()])'],
    ['py-stream-station-minima', parse + `\n
def station_minima(lines):
    groups = {}
    for line in lines:
        item = convert(line)
        if item is not None:
            key, value = item
            if key not in groups:
                groups[key] = []
            groups[key].append(value)
    return {key: [len(values), min(values)] for key, values in groups.items()}`, 'result.get(label, [0, value])', 'result.get(label, [0, 0])'],
    ['py-stream-delivery-status', parse + `\n
def delivery_status(lines):
    totals, issues = {}, []
    for i, line in enumerate(lines, 1):
        if not line.strip():
            continue
        record = convert(line)
        if record is None:
            issues.append([i, "format"])
        else:
            key, amount = record
            if amount >= 0:
                totals[key] = totals.get(key, 0) + amount
            else:
                issues.append([i, "negative"])
    return [totals, issues]`, 'if quantity < 0:', 'if quantity <= 0:'],
    ['py-extra-count-and-sum-feed', `def count_and_sum_feed(readings):
    count, total = 0, 0
    for number, value in enumerate((value for value in readings), 1):
        count = number
        total += value
    return [count, total]`],
    ['py-extra-announcements-after-header', `def announcements_after_header(rows):
    return rows[rows.index("DONE") + 1:] if "DONE" in rows else []`],
    ['py-extra-blank-positions', `def blank_positions(lines):
    blank = []
    for index in range(len(lines)):
        if lines[index].strip() == "":
            blank.append(index + 1)
    return blank`, 'enumerate(lines, 1)', 'enumerate(lines)'],
    ['py-extra-label-fields', `def label_fields(line):
    try:
        left, right = line.split()
    except ValueError:
        return None
    return [left, right]`],
    ['py-extra-keep-valid-amounts', `def keep_valid_amounts(fields):
    def convert_field(field):
        try:
            return int(field)
        except ValueError:
            return None
    return [amount for amount in map(convert_field, fields) if amount is not None]`],
    ['py-extra-occupancy-errors', parse + `\n
def occupancy_errors(lines):
    labels, errors = [], []
    for position, line in enumerate(lines, 1):
        result = convert(line)
        if result is None:
            if line.strip():
                errors.append(position)
        elif result[0] not in labels:
            labels.append(result[0])
    return [labels, errors]`, 'return [list(seen), errors]', 'return [sorted(seen), errors]'],
    ['qu-py-stream-movement', summarize('[amounts, len(bad)]').replace('summarize(lines)', 'movement_summary(lines)'),
      'if not fields:\n            continue', 'if not fields:\n            bad.append(number)\n            continue']
  ]
  assert.deepEqual(variants.map(([id]) => id).sort(),
    items.filter(item => item.tests?.length).map(item => item.id).sort())
  for (const [id, alternative, original, wrong] of variants) {
    const item = items.find(item => item.id === id)
    const grade = source => execute(source, item.tests).results
    assert.ok(grade(alternative).every(row => row.ok), id + ' alternative')
    const broken = original ? item.solution.replace(original, wrong) : item.starter
    assert.notEqual(broken, item.solution, id + ' mutation was applied')
    assert.ok(grade(broken).some(row => !row.ok && row.category === 'return'), id + ' plausible mistake')
  }
}

test('new CS lessons, practice and quizzes work through bundled Python', async () => {
  const python = await loadPyodide()
  python.runPython(harness)
  const run = python.globals.get('run_task')
  const execute = (code, tests = null) => JSON.parse(run(code, JSON.stringify(tests)))
  assert.deepEqual(tracks.python.course.units.slice(-4).map(unit => unit.id),
    ['python-combine-unit', 'python-algorithms-unit', 'python-structures-unit', 'python-streams-unit'])
  for (const { chapters, bank, unit } of units) {
    const streams = unit === pythonStreams.unit
    assert.equal(unit.quiz.items.length, streams ? 6 : 9)
    assert.deepEqual(new Set(unit.quiz.items.map(item => item.objective)), new Set(chapters.flatMap(chapter => chapter.blocks.map(block => block.id))))
    assert.equal(unit.quiz.items.filter(item => item.kind === 'code').length, 1)
    for (const chapter of chapters) {
      assert.equal(tracks.python.course.findChapter(chapter.id + '@1'), chapter)
      assert.equal(chapter.quiz.items.length, streams ? 4 : 5)
      assert.deepEqual(new Set(chapter.quiz.items.map(item => item.objective)), new Set(chapter.blocks.map(block => block.id)))
      assert.deepEqual(tasksFor(chapter.id, undefined, bank).filter(task => task.kind !== 'extra').map(task => task.kind),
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
  verifyStreamVariants(execute)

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
