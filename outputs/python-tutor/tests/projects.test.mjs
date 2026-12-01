import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { lessonLink } from '../public/course.mjs'
import { projectPlans, projectCall, projectReturn } from '../public/python-projects.mjs'
import { pythonLiteral } from '../public/python-study.mjs'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'

const reference = {
  fundamentals: `def trip_report(legs_km, cost_per_km, budget):
    distance = 0
    for leg in legs_km:
        distance += leg
    cost = distance * cost_per_km
    return [distance, cost, cost > budget]`,
  programs: `def measurement_report(readings):
    valid = [reading for reading in readings if reading is not None]
    return [len(valid), sum(valid) / len(valid) if valid else None]`,
  'python-bridge-unit': `def workshop_counts(labels):
    counts = {}
    for label in labels:
        key = label.strip().lower()
        if key:
            counts[key] = counts.get(key, 0) + 1
    return counts`,
  'python-practical-unit': `def booking_summary(bookings):
    totals = {}
    for booking in bookings:
        if not booking["cancelled"]:
            room = booking["room"]
            totals[room] = totals.get(room, 0) + booking["minutes"]
    return [[room, totals[room]] for room in sorted(totals, key=lambda room: (-totals[room], room))]`,
  'python-combine-unit': `def supply_report(deliveries, returns):
    def group(rows):
        counts = {}
        for key, amount in rows:
            counts[key] = counts.get(key, 0) + amount
        return counts
    incoming = group(deliveries)
    outgoing = group(returns)
    result = []
    for key in sorted(set(incoming) | set(outgoing)):
        a = incoming.get(key, 0)
        b = outgoing.get(key, 0)
        result.append([key, a, b, a - b])
    return result`,
  'python-algorithms-unit': `def lookup_report(readings, threshold, sorted_keys, key):
    log_index = -1
    for i in range(len(readings)):
        if readings[i] >= threshold:
            log_index = i
            break
    lo, hi = 0, len(sorted_keys)
    while lo < hi:
        mid = (lo + hi) // 2
        if sorted_keys[mid] == key:
            return [log_index, mid]
        if sorted_keys[mid] < key:
            lo = mid + 1
        else:
            hi = mid
    return [log_index, -1]`,
  'python-structures-unit': `def museum_route(neighbors, start, goal):
    waiting = [[start, 0]]
    seen = {start}
    i = 0
    while i < len(waiting):
        room, hops = waiting[i]
        if room == goal:
            return hops
        for other in neighbors[room]:
            if other not in seen:
                seen.add(other)
                waiting.append([other, hops+1])
        i += 1
    return -1`,
  'python-streams-unit': `def greenhouse_report(lines):
    def parse(fields):
        if len(fields) != 2:
            return "fields", None
        try:
            return fields[0], int(fields[1])
        except ValueError:
            return "integer", None

    totals = {}
    issues = []
    for number, line in enumerate(lines, 1):
        fields = line.split()
        if fields:
            name_or_issue, amount = parse(fields)
            if amount is None:
                issues.append([number, name_or_issue])
            else:
                totals[name_or_issue] = totals.get(name_or_issue, 0) + amount
    return [totals, issues]`
}

test('each unit project links to an authored objective and exports valid Python calls', () => {
  const course = tracks.python.course
  assert.deepEqual(Object.keys(projectPlans), course.units.map(u => u.id))
  for (const [id, plan] of Object.entries(projectPlans)) {
    const { chapter, block } = course.objectiveFor(plan.objective)
    assert.equal(projectReturn('project~' + id, '/', block.id, lessonLink(chapter, block)), '/#project/' + id)
    assert.equal(projectReturn('project~' + id, '/', 'unrelated', ''), '')
    if (plan.onward) {
      const [pathname, route] = plan.onward[0].split('#')
      const [,chapterID,blockID] = route.split('/')
      const track = tracks[pathname.slice(1)]
      assert.ok(track.course.findChapter(chapterID).blocks.some(block => block.id === blockID))
      assert.equal(projectReturn('project~' + id, pathname, blockID, '#' + route), '/#project/' + id)
    }
    assert.throws(() => projectCall(plan, {}), /JSON list/)
    assert.throws(() => projectCall(plan, []), /arguments/)
  }
})

test('all public project cases agree with a separate implementation in bundled Python', async () => {
  const py = await loadPyodide()
  py.runPython(harness)
  const execute = py.globals.get('run_task')
  for (const [id, plan] of Object.entries(projectPlans)) {
    for (const [name, args, expected] of plan.cases) {
      const code = reference[id] + '\nassert ' + projectCall(plan, args) + ' == ' + pythonLiteral(expected) + '\nprint("matches")'
      const result = JSON.parse(execute(code, 'null'))
      assert.equal(result.error, undefined, id + ': ' + name + ' ' + result.error)
      assert.equal(result.output.trim(), 'matches')
    }
    const args = plan.cases[0][1]
    assert.equal(JSON.parse(execute(plan.starter + '\nprint(' + projectCall(plan, args) + ')', 'null')).output.trim(), 'None')
  }
  const stream = reference['python-streams-unit']
  const input = `["", "bay 0", "bay ?", "hall -2", "hall -2", "hall 4", "desk 2 extra"]`
  const expected = `[{"bay": 0, "hall": 0}, [[3, "integer"], [7, "fields"]]]`
  const code = stream + '\nlines = ' + input + '\nassert greenhouse_report((line for line in lines)) == ' + expected
  assert.equal(JSON.parse(execute(code, 'null')).error, undefined)
  const renumbered = code.replace('enumerate(lines, 1)', 'enumerate((line for line in lines if line.strip()), 1)')
  assert.equal(JSON.parse(execute(renumbered, 'null')).category, 'AssertionError')
})

