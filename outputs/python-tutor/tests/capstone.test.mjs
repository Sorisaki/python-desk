import assert from 'node:assert/strict'
import test from 'node:test'
import { loadPyodide } from '../runtime/pyodide.mjs'
import { harness } from '../runtime/harness.mjs'
import { tracks } from '../public/tracks.mjs'
import { capstoneFollowup, checkAttendanceWitness } from '../public/python-capstone.mjs'
import { studySample } from '../public/python-study.mjs'
import { DAY, isFresh, isUnfinishedDraft, recommend, record, recordGrade, schedule, summarize } from '../public/model.mjs'

const { bank, capstone, skills } = tracks.python
const [worked, guided, independent] = capstone.bank
const bundled = loadPyodide().then(python => {
  python.runPython(harness)
  const run = python.globals.get('run_task')
  return (code, cases = null) => JSON.parse(run(code, JSON.stringify(cases)))
})

const alternative = `def registration_report(rows):
    pairs = set()
    for row in rows:
        token = row["attendee_id"].strip().casefold()
        if token and row.get("status") == "confirmed":
            pairs.add((row["session"], token))
    counts = {}
    for session, token in pairs:
        counts[session] = counts.get(session, 0) + 1
    people = {token for session, token in pairs}
    return {"event_total": len(people), "sessions": [[name, counts[name]] for name in sorted(counts)]}`

test('capstone references, published samples, reordered input, and the pair-based alternative pass', async () => {
  const run = await bundled
  for (const task of [guided, independent]) {
    const { call, want } = studySample(task)
    assert.equal(run(task.solution + '\nprint(' + call + ' == ' + want + ')').output.trim(), 'True', task.id)
    for (const solution of task === independent ? [task.solution, alternative] : [task.solution]) {
      const reversed = task.tests.map(({ args: [rows], ...entry }) => ({ ...entry, args: [[...rows].reverse()] }))
      const cases = [...task.tests, ...reversed]
      const result = run(solution, cases)
      assert.equal(result.results?.length, cases.length, JSON.stringify(result))
      assert.ok(result.results.every(item => item.ok), JSON.stringify(result.caseDetail))
    }
  }
})

test('capstone cases distinguish merged session counts, cleanup, eligibility, and display order', async () => {
  const run = await bundled
  const results = (code, task = independent) => run(code, task.tests)
  const misses = result => result.results.filter(entry => !entry.ok).map(entry => entry.label)
  const sumResult = results(independent.solution.replace('len(all_ids)', 'sum(len(ids) for ids in by_session.values())'))
  assert.deepEqual(misses(sumResult), ['Event counts each attendee across sessions'])
  assert.match(sumResult.caseDetail.expected, /'event_total': 2/)
  assert.match(sumResult.caseDetail.actual, /'event_total': 3/)
  assert.ok(misses(results(guided.solution.replace('len(all_ids)', 'sum(count for name, count in ordered)'), guided))
    .includes('One guest in two sessions'))
  assert.ok(misses(results(independent.solution.replace('.strip().casefold()', '.casefold()')))
    .includes('Public sample · repeated registration'))
  assert.deepEqual(misses(results(independent.solution.replace('.casefold()', '.lower()'))),
    ['Case-fold IDs and retain interior spaces'])
  assert.ok(misses(results(independent.solution.replace('row.get("status") != "confirmed"', 'row.get("status") == "cancelled"')))
    .includes('No qualifying registrations'))
  assert.ok(misses(results(independent.solution.replace('if not attendee:', 'if attendee is None:')))
    .includes('No qualifying registrations'))
  assert.ok(misses(results(independent.solution.replace('sorted(by_session)', 'by_session')))
    .includes('Exact session names in sorted order'))
})

test('the displayed prediction table matches the runnable worked input and its prefix reports', async () => {
  const run = await bundled
  const { example } = worked
  const [first, second] = example.trace.columns.slice(2)
  const source = `${independent.solution}

${example.code}
for end in range(1, len(rows) + 1):
    row = rows[end - 1]
    token = row["attendee_id"].strip().casefold()
    so_far = registration_report(rows[:end])
    counts = dict(so_far["sessions"])
    print(token if token and row.get("status") == "confirmed" else "None added",
          counts.get("${first}", 0), counts.get("${second}", 0), so_far["event_total"], sep="|")
print(registration_report(rows))`
  const result = run(source)
  assert.ok(!result.error, result.error)
  const lines = result.output.trim().split('\n')
  assert.deepEqual(lines.slice(0, -1), example.trace.rows.map(([, ...values]) => values.join('|')))
  assert.equal(lines.at(-1), "{'sessions': [['Book Lab', 1], ['Print Studio', 1]], 'event_total': 1}")
  assert.deepEqual(example.trace.result, { sessions: [['Book Lab', 1], ['Print Studio', 1]], event_total: 1 })
})

test('capstone reuses drafts and evidence without changing recommendations or scheduling reviews', () => {
  const time = Date.UTC(2031, 0, 1)
  const success = { results: [{ ok: true }] }
  const oldSkills = skills.filter(skill => !skill.optional)
  const oldBank = bank.filter(task => task.skill !== capstone.skill.id)
  const oldEvents = oldSkills.reduce((events, skill) => {
    const task = oldBank.find(task => task.skill === skill.id && task.kind === 'independent')
    return recordGrade(events, task, 'old-session', 'old-' + skill.id, success, time)
  }, [])
  const prediction = record(oldEvents, worked, 'prediction', { type: 'example' }, time)
  assert.deepEqual(summarize(prediction, capstone.skill.id, time).independent, { passes: 0, attempts: 0 })
  const coached = recordGrade(prediction, guided, 'guided', 'guided-pass', success, time)
  assert.deepEqual(summarize(coached, capstone.skill.id, time).guided, { passes: 1, attempts: 1 })
  assert.deepEqual(summarize(coached, capstone.skill.id, time).independent, { passes: 0, attempts: 0 })
  assert.equal(isFresh(coached, independent), true)
  const saved = JSON.parse(JSON.stringify({ code: alternative, answer: '', editedAt: time }))
  assert.equal(isUnfinishedDraft(coached, independent, saved), true)
  const graded = recordGrade(coached, independent, 'independent', 'capstone-pass', success, time)
  assert.deepEqual(summarize(graded, capstone.skill.id, time).independent, { passes: 1, attempts: 1 })
  assert.equal(recordGrade(graded, independent, 'independent', 'capstone-pass', success, time), graded)
  assert.equal(recordGrade(graded, independent, 'independent', 'second-try', success, time).at(-1).evidence, 'retry')
  const seen = record(coached, independent, 'independent', { type: 'coached' }, time)
  assert.equal(recordGrade(seen, independent, 'independent', 'helped', success, time).at(-1).evidence, 'guided')
  for (const now of [time, time + DAY]) {
    assert.equal(schedule(graded, capstone.skill.id, now, undefined, bank), null)
    assert.deepEqual(recommend(graded, now, undefined, bank, skills), recommend(oldEvents, now, undefined, oldBank, oldSkills))
    assert.deepEqual(schedule(graded, oldSkills[0].id, now, undefined, bank),
      schedule(oldEvents, oldSkills[0].id, now, undefined, oldBank))
  }
})

test('attendance witnesses distinguish raw rows, bookings and people', () => {
  const rows = 'Print, A\nPrint, a\nClay, A'
  assert.deepEqual(checkAttendanceWitness({ rows, bookings: '2', attendees: '1' }),
    { raw: 3, pairCount: 2, peopleCount: 1, distinguishes: true, countsMatch: true })
  assert.equal(checkAttendanceWitness({ rows, bookings: '3', attendees: '1' }).countsMatch, false)
  assert.equal(checkAttendanceWitness({ rows: 'Print, A\nPrint, A', bookings: '1', attendees: '1' }).distinguishes, false)
  assert.ok(checkAttendanceWitness({ rows: 'Print A', bookings: '1', attendees: '1' }).error)
})

test('the first valid build submission anchors the optional follow-up across misses, help and retries', () => {
  const now = Date.UTC(2032, 2, 12, 23)
  const assisted = record([], independent, 'session', { type: 'hint' }, now)
  const failed = recordGrade(assisted, independent, 'session', 'first', { results: [{ ok: false }] }, now)
  const reasoned = record(failed, independent, 'session', { type: 'reasoning-check' }, now + DAY)
  const retried = recordGrade(reasoned, independent, 'session', 'retry', { results: [{ ok: true }] }, now + 2 * DAY)
  const restored = JSON.parse(JSON.stringify(retried))
  const due = now + 7 * DAY
  assert.deepEqual(capstoneFollowup(assisted, now), { due: null, ready: false })
  assert.deepEqual(capstoneFollowup(restored, due - 1), { due, ready: false })
  assert.deepEqual(capstoneFollowup(restored, due), { due, ready: true })
  assert.ok(isFresh(restored, capstone.transfer))
  const followed = recordGrade(restored, capstone.transfer, 'transfer', 'fresh', { results: [{ ok: true }] }, due)
  assert.equal(followed.at(-1).activity, 'transfer')
  assert.equal(followed.at(-1).evidence, 'independent')
  assert.equal(schedule(followed, capstone.skill.id, due, undefined, bank), null)
  assert.deepEqual(recommend(followed, due, undefined, bank, skills), recommend([], due, undefined, bank, skills))
})

test('maintenance fixtures accept a pair-based solution and reject raw duplicate logs as evidence', async () => {
  const run = await bundled
  const task = capstone.transfer
  const { call, want } = studySample(task)
  assert.equal(run(task.solution + '\nprint(' + call + ' == ' + want + ')').output.trim(), 'True')
  const alternate = `def instrument_report(logs):
    pairs = {(row["site"], row["instrument"]) for row in logs}
    sites = sorted({site for site, _ in pairs})
    names = sorted({name for _, name in pairs})
    return {
        "site_counts": [[site, sum(1 for at, _ in pairs if at == site)] for site in sites],
        "shared_instruments": [name for name in names if sum(1 for _, item in pairs if item == name) >= 2],
    }`
  for (const code of [task.solution, alternate]) {
    const result = run(code, task.tests)
    assert.equal(result.results?.length, task.tests.length)
    assert.ok(result.results.every(test => test.ok), JSON.stringify(result))
  }
  const duplicate = task.solution.replace('setdefault(instrument, set()).add(site)', 'setdefault(instrument, []).append(site)')
  const wrong = run(duplicate, task.tests)
  assert.deepEqual(wrong.results.filter(test => !test.ok).map(test => test.label),
    ['Repeated logs at one site do not qualify'])
})
