import { chapter, choice, short } from './studio-defs.mjs'
import { activity, assessedUnit, coding, lesson, worked } from './python-cs-defs.mjs'

const search = {
  id: 'python-search', title: 'Search a collection',
  summary: 'Compare a scan with a shrinking candidate interval and test the sorted-input contract.',
  requires: ['loops', 'functions', 'lists']
}
const scanId = 'py-search-scan'
const halveId = 'py-search-half'
const measureId = 'py-search-cost'

const scan = lesson(scanId, 'Trace a scan until it finds a match', [
  'A scan can start at the first item whether or not the collection is ordered. At each visit, compare the item with the target. Return its position if it matches. Returning a miss belongs after the loop so every candidate can get a turn.',
  'Before inspecting a position, all earlier positions have been ruled out. At the end the unvisited part is empty. An empty input takes the same return path as a nonempty list whose items all differ.'
], `codes = [21, 8, 15]
target = 15
for position, code in enumerate(codes):
    print(position, code == target)
    if code == target:
        break`, '0 False\n1 False\n2 True',
short('cp-py-search-scan', scanId, 'How many items does a scan inspect to find 11 in [4, 18, 11, 3]?', 3,
  'It rules out 4 and 18 before the third comparison finds 11.'),
'Predict which positions a scan visits before it finds 15.')

const binaryBody = `lo = 0
hi = len(values)
while lo < hi:
    mid = (lo + hi) // 2
    if values[mid] == target:
        return mid
    if values[mid] < target:
        lo = mid + 1
    else:
        hi = mid
return -1`

const labValues = [2, 5, 5, 5, 9]
const labTarget = 5
const probeCode = `def exact(values, target):
    lo, hi = 0, len(values)
    probes = 0
    while lo < hi:
        mid = (lo + hi) // 2
        probes += 1
        value = values[mid]
        if value == target:
            return mid, probes
        if value < target:
            lo = mid + 1
        else:
            hi = mid
    return -1, probes

def boundary(values, limit, stop_early=False):
    lo, hi = 0, len(values)
    visits = []
    while lo < hi:
        mid = (lo + hi) // 2
        value = values[mid]
        visits.append((lo, hi, mid))
        if value < limit:
            lo = mid + 1
        elif stop_early:
            return mid, visits
        else:
            hi = mid
    return lo, visits

def scan(values, limit):
    probes = 0
    for index, value in enumerate(values):
        probes += 1
        if value >= limit:
            return index, probes
    return -1, probes`

export const searchInvestigation = {
  lesson: halveId,
  trace: {
    id: 'py-search-first-qualifying',
    title: 'Trace the first qualifying position',
    purpose: 'Find the first setting at least 5. An exact lookup for 5 may stop at index 2. Here index 1 also qualifies and comes earlier.',
    values: labValues,
    partition: true,
    limit: labTarget,
    steps: [
      { title: 'Start with the whole list', bounds: [0, 5], probe: 2,
        note: 'Start with lo = 0 and hi = len(values). Both proved regions are empty. The insertion position could be any boundary from 0 through 5.',
        ask: 'Index 2 holds 5. Which bound should move, and why might you need to look earlier?' },
      { title: 'Index 2 qualifies, so hi becomes 2', bounds: [0, 2], probe: 1,
        note: 'Sorted order proves that index 2 and every later index qualifies. Setting hi = mid moves them out of the undecided region. The boundary itself can still be 2.' },
      { title: 'Index 1 qualifies, so hi becomes 1', bounds: [0, 1], probe: 0,
        note: 'Each move has shrunk the undecided region, from five indexes to two to one.',
        ask: 'Index 0 holds 2. Which bound now moves, and why is the midpoint excluded?' },
      { title: 'Index 0 is too small, so lo becomes 1', bounds: [1, 1],
        note: 'Sorted order rules out every index through mid, so use lo = mid + 1. The interval shrinks on either update because lo ≤ mid < hi. At convergence both bounds are 1, the insertion position and the first qualifying index. When no setting qualifies the insertion position is len(values), but the sensor exercise returns −1.' }
    ]
  },
  code: probeCode,
  comparison: probeCode + `

for label, values, limit in [
    ("Duplicates", [${labValues}], ${labTarget}),
    ("Between values", [${labValues}], 6),
    ("Above all values", [${labValues}], 10),
    ("Empty", [], ${labTarget}),
]:
    match, exact_count = exact(values, limit)
    first, checks = boundary(values, limit)
    scan_index, scan_count = scan(values, limit)
    print(label, "exact:", match, "| first by scan:", scan_index,
          "| first by narrowing:", first if first < len(values) else -1, "| insertion:", first)
    print("  Probes · exact:", exact_count, "| first by narrowing:", len(checks), "| first by scan:", scan_count)
arrival_index, arrival_probes = scan([2, 9, 5, 1], 5)
print("Unordered arrival log · first qualifying arrival:", arrival_index, "| scan probes:", arrival_probes)`,
  textbook: { section: 'shrink-a-search-interval', heading: 'keep-an-earlier-qualifying-midpoint-in-play' },
  practice: 'py-search-threshold'
}

export function searchWitnessCode(input, target) {
  const pieces = input.trim().split(',').map(value => value.trim())
  const valid = value => /^-?\d{1,6}$/.test(value)
  const values = pieces.map(Number)
  if (pieces.length > 12 || !pieces.every(valid) || !valid(target.trim()) ||
    values.some((value, index) => index > 0 && value < values[index - 1])) return null
  return probeCode + `
values = [${values}]
limit = ${Number(target)}
correct, checks = boundary(values, limit)
early, _ = boundary(values, limit, True)
print("First qualifying index:", correct if correct < len(values) else -1)
print("Stop-early version:", early if early < len(values) else -1)
if correct == early:
    print("Both versions agree here. Try a case with more than one qualifying setting.")
else:
    print("This input exposes the bug. The early stop missed a qualifying setting to its left.")`
}

const halve = lesson(halveId, 'Rule out candidates using sorted order', [
  'The input must already be sorted smallest to largest. Start with the interval from lo, included, up to hi, excluded. While lo < hi, at least one candidate remains. A while loop retests its condition after each visit.',
  'If the middle value is too small, it and every index on its left can be ruled out. Move lo to mid + 1. If it is too large, move the exclusive hi to mid. If the target exists, its index is still inside the interval after each update. Each update removes the midpoint, so a miss eventually empties the interval.'
], `codes = [5, 12, 25, 33, 41, 56]
target = 12
lo, hi = 0, len(codes)
while lo < hi:
    mid = (lo + hi) // 2
    print(lo, hi, codes[mid])
    if codes[mid] == target:
        break
    if codes[mid] < target:
        lo = mid + 1
    else:
        hi = mid`, '0 6 33\n0 3 12',
coding('cp-py-search-last', halveId,
  'Finish later_start(mid). Return the next inclusive lower bound when the midpoint value is strictly smaller than the target.',
  'later_start(mid)', 'return mid + 1', [[[0], 1, 'Midpoint is first'], [[7], 8, 'Skip the ruled-out midpoint']],
  'The midpoint itself is too small. The first remaining candidate is the next index.', 'return mid  # This still includes the midpoint.'),
'Predict the next interval when the midpoint is 33. After running, consider which intervals would remain for target 56 or 60.',
{ columns: ['Candidates before probe', 'Value', 'Reason to update'], rows: [
  ['[0, 6)', '33', 'Too large. Keep only indexes below 3.'], ['[0, 3)', '12', 'Match at index 1.']
] })

const measure = lesson(measureId, 'Count probes and choose an approach', [
  'Here a probe means inspecting one candidate position, even when the code compares that item for equality and order. On a miss, a scan of eight items inspects all eight. This binary search inspects three for the miss shown. For another target the exact count can differ.',
  'On a scan miss, doubling the length doubles the probes. With repeated halving, doubling the length raises the worst-case probe bound by about one. This is the difference between linear and logarithmic growth. Both searches can match their first probe. Prefer a scan for an unordered list with one lookup. For repeated lookups, use an already ordered catalog or account for the work of sorting it first.'
], `catalog = [2, 5, 8, 11, 14, 17, 20, 23]
lo, hi = 0, len(catalog)
probes = 0
while lo < hi:
    mid = (lo + hi) // 2
    probes += 1
    if catalog[mid] < 30:
        lo = mid + 1
    else:
        hi = mid
print(len(catalog), probes)`, '8 3',
choice('cp-py-search-strategy', measureId, 'A short unsorted guest list arrives each day and you check one name. Which method can you apply directly?', [
  'Binary search in the order the names arrive', 'A linear scan', 'Binary search with the middle name removed'
], 1, 'A scan needs no ordering. Binary search relies on the ordering to discard candidates safely.'),
'Predict how often the loop reads a candidate for the above-range target 30.')

const scanFirst = `for pos, value in enumerate(values):
    if value == target:
        return pos
return -1`
const badge = coding('py-search-badge', halveId,
  'Write badge_slot(values, target). The list contains distinct integer badge IDs sorted smallest to largest. Use an iterative binary search to locate the target. Return its zero-based position or -1 if it is absent. An empty list returns -1. Checks compare the returned positions.',
  'badge_slot(values, target)', binaryBody, [
    [[[13, 21, 27, 45, 66, 80], 66], 4, 'Just to the right of a midpoint'],
    [[[5, 9, 11, 23, 40], 9], 1, 'Just to the left of a midpoint'],
    [[[5, 9, 11, 23, 40], 5], 0, 'First position'],
    [[[5, 9, 11, 23, 40], 40], 4, 'Last position'],
    [[[4, 8, 10, 16], 9], -1, 'Internal miss'],
    [[[4], 1], -1, 'Below the only item'], [[[], 9], -1, 'Empty list']
  ], 'Keep a candidate interval. Discard the inspected midpoint when its value differs from the target.')

const searchBank = [
  worked(search, halve, 'Why is the midpoint removed when it is too large?', 'Sorted order rules out the midpoint and everything farther right. The next hi is exclusive.'),
  activity(search, 'guided', 'Find the first matching shelf code', coding('py-search-shelf-guide', scanId,
    'Finish first_shelf(values, target). The integer codes may be unordered and repeated. Return the first matching index or -1 if absent.',
    'first_shelf(values, target)', scanFirst, [
      [[[8, 4, 8, 1], 8], 0, 'Repeat at the first index'], [[[9, 3, 8], 8], 2, 'Late hit'], [[[], 0], -1, 'No codes'],
      [[[6, 4], 5], -1, 'Miss']
    ], 'Test equality at each position. Return -1 only after the scan ends.',
    'for pos, value in enumerate(values):\n    # Return the position if it matches.\n    pass\nreturn -1'),
  ['Trace what the first visit rules out.', 'The next position still needs a turn after a mismatch.']),
  activity(search, 'independent', 'Locate a badge in an ordered register', badge, ['Write down which end of your interval is excluded.']),
  activity(search, 'delayed', 'Count probes in an unsuccessful catalog search', coding('py-search-probes', measureId,
    'Write miss_probes(values, target) for ascending distinct integers. The target is absent. Count the probes in this exact binary search: start with [0, len(values)), choose mid = (lo + hi) // 2, discard mid and the impossible side, and stop on an empty interval.',
    'miss_probes(values, target)', `lo, hi = 0, len(values)
count = 0
while lo < hi:
    mid = (lo + hi) // 2
    count += 1
    if values[mid] < target:
        lo = mid + 1
    else:
        hi = mid
return count`, [
      [[[6, 9, 15, 19], 1], 3, 'Miss below the left edge'], [[[6, 9, 15, 19], 30], 2, 'Miss above the right edge'],
      [[[6, 9, 15, 19, 22], 18], 3, 'Interior gap'], [[[], 1], 0, 'No probe']
    ], 'Count one probe per nonempty interval, then shrink it.')),
  activity(search, 'delayed', 'Pick the first legal sensor setting', coding('py-search-threshold', halveId,
    'Write first_setting(values, limit). Given ascending integer settings, possibly repeated, return the first index whose setting is at least limit, or -1 when none qualifies.',
    'first_setting(values, limit)', `lo, hi = 0, len(values)
while lo < hi:
    mid = (lo + hi) // 2
    if values[mid] < limit:
        lo = mid + 1
    else:
        hi = mid
return lo if lo < len(values) else -1`, [
      [[[2, 5, 5, 9], 5], 1, 'Equality qualifies and first duplicate wins'], [[[2, 5, 9], 6], 2, 'Interior gap'],
      [[[1, 4], 8], -1, 'No qualifying setting'], [[[7], 2], 0, 'First setting qualifies'], [[[], 1], -1, 'No settings']
    ], 'A qualifying midpoint can still have an earlier qualifying candidate. Find the first possible position.')),
  activity(search, 'delayed', 'Find the most recent reading no later than a cutoff', coding('py-search-cutoff', halveId,
    'Write last_reading(times, cutoff). Given sorted, distinct integer timestamps, return the last index whose timestamp is at most cutoff, or -1 if there is none.',
    'last_reading(times, cutoff)', `lo, hi = 0, len(times)
while lo < hi:
    mid = (lo + hi) // 2
    if times[mid] <= cutoff:
        lo = mid + 1
    else:
        hi = mid
return lo - 1`, [
      [[[3, 7, 10, 14], 10], 2, 'Include exact time'], [[[3, 7, 10, 14], 9], 1, 'Between readings'],
      [[[3, 7], 1], -1, 'Before all'], [[[3, 7], 100], 1, 'After all'], [[[], 2], -1, 'Empty readings']
    ], 'Find the first timestamp after the cutoff and step back one position.')),
  activity(search, 'transfer', 'Look up a room in an unordered dispatch log', coding('py-search-dispatch', scanId,
    'Write last_dispatch(rooms, requested). The strings in rooms are in arrival order and may repeat. Return the last index of requested, or -1. Preserve the list order.',
    'last_dispatch(rooms, requested)', 'for pos in range(len(rooms) - 1, -1, -1):\n    if rooms[pos] == requested:\n        return pos\nreturn -1', [
      [[['lab', 'store', 'lab', 'desk'], 'lab'], 2, 'Keep the last repeat'], [[['hall', 'desk'], 'hall'], 0, 'Earliest is the only hit'],
      [[['lab'], 'yard'], -1, 'Unknown room'], [[[], 'lab'], -1, 'No dispatches']
    ], 'Use arrival positions as they are. Searching backward stops at the latest matching entry.'))
]

const searchQuiz = [
  short('q-py-search-scan', scanId, 'A scan for 8 in [6, 2, 8, 8] stops at the first match. How many candidates does it inspect?', 3, 'It stops at index 2, the third candidate.'),
  choice('q-py-search-half', halveId, 'The current interval is [2, 8). At index 5 the value is too large. Which interval preserves all possible hits?', [
    '[5, 8)', '[2, 5)', '[2, 4)'
  ], 1, 'Discard index 5 and everything to its right. Index 4 remains a candidate.'),
  choice('q-py-search-cost', measureId, 'On a miss, a scan goes from 8 ordered items to 16. What happens to its probe count?', [
    'It stays 8', 'It rises by one', 'It doubles'
  ], 2, 'A scan miss inspects every item.'),
  choice('q-py-search-precondition', halveId, 'Why might a binary search miss 20 in [20, 2, 7, 9]?', [
    'It can discard the part containing 20 based on a false assumption about order', 'It cannot compare integers above 9', 'It never looks at index zero'
  ], 0, 'The rule for discarding half depends on sorted input.'),
  coding('q-py-search-admit', scanId,
    'Write first_admit(readings, floor). Return the first position with a reading at least floor, or -1. Readings are in arrival order and may be unsorted.',
    'first_admit(readings, floor)', 'for i, value in enumerate(readings):\n    if value >= floor:\n        return i\nreturn -1',
    [[[[2, 6, 11], 6], 1, 'First qualifying value equals threshold'], [[[8, 1, 9], 7], 0, 'Unsorted, first qualifies'],
      [[[2], 3], -1, 'No match'], [[[], 3], -1, 'No readings']], 'Compare each original position and return as soon as it qualifies.')
]

const sort = {
  id: 'python-insertion-sort', title: 'Build and reason about a sort',
  summary: 'Grow a sorted prefix, keep or break ties deliberately, and count shifts.',
  requires: [search.id, 'python-transform-records']
}
const prefixId = 'py-sort-prefix'
const tiesId = 'py-sort-ties'
const workId = 'py-sort-work'
const insertion = `ordered = values.copy()
for i in range(1, len(ordered)):
    item = ordered[i]
    pos = i
    while pos > 0 and ordered[pos - 1] > item:
        ordered[pos] = ordered[pos - 1]
        pos -= 1
    ordered[pos] = item
return ordered`
const grow = lesson(prefixId, 'Insert the next value into the sorted prefix', [
  'Treat the first item as a sorted prefix. Save the next item before shifting larger neighbors one place to the right. Put the saved item in the opening. After this pass the prefix is sorted and contains exactly the items it had before, plus the saved item.',
  'The inner loop moves the opening left one step per shift and stops at zero or an item small enough to stay where it is. Each outer pass adds a position to the prefix, so the whole process finishes. A list of length zero or one needs no passes.'
], `weights = [7, 2, 5, 3]
for i in range(1, len(weights)):
    saved = weights[i]
    j = i
    while j > 0 and weights[j - 1] > saved:
        weights[j] = weights[j - 1]
        j -= 1
    weights[j] = saved
    print(weights[:i + 1])`, '[2, 7]\n[2, 5, 7]\n[2, 3, 5, 7]',
coding('cp-py-sort-prefix', prefixId, 'Repair opening(prefix, saved). Given a sorted integer prefix, return the position of the opening where saved should go, after any equal items. Shift the opening left as long as its neighbor is too large.',
  'opening(prefix, saved)', 'pos = len(prefix)\nwhile pos > 0 and prefix[pos - 1] > saved:\n    pos -= 1\nreturn pos',
  [[[[2, 5, 7], 3], 1, 'Shift past 7 and 5'], [[[2, 5, 5, 7], 5], 3, 'Stop after equal items'],
    [[[], 4], 0, 'Empty prefix'], [[[4, 6], 1], 0, 'Move all the way to zero']],
  'Move the opening back one position for each larger value. Equal neighbors should stay.',
  'pos = len(prefix)\nwhile pos > 0 and prefix[pos - 1] >= saved:\n    pos -= 1\nreturn pos'),
'Predict the prefix after the first two passes. Where would an already ordered input need a shift?',
{ columns: ['Saved item', 'Larger values shifted', 'Sorted prefix'], rows: [
  ['2', '7', '[2, 7]'], ['5', '7', '[2, 5, 7]'], ['3', '7 and 5', '[2, 3, 5, 7]']
] })

const ties = lesson(tiesId, 'Keep arrival order or apply a named tie-break', [
  'For records with equal priorities, compare only the priority if the arrival order should survive. In insertion sort, shifting only strictly larger keys places a newcomer after existing equal keys. This is a stable ordering.',
  'If the rule instead says to use the name for equal priorities, use a key with both fields. Python’s built-in sorted is stable and is the practical choice for ordinary sorting. Build insertion sort here to see shifts and reason about what the two key policies promise.'
], `jobs = [(3, "Mica"), (1, "Ibis"), (3, "Amber")]
print(sorted(jobs, key=lambda row: row[0]))
print(sorted(jobs, key=lambda row: (row[0], row[1])))`, "[(1, 'Ibis'), (3, 'Mica'), (3, 'Amber')]\n[(1, 'Ibis'), (3, 'Amber'), (3, 'Mica')]",
choice('cp-py-sort-ties', tiesId, 'Insertion sort must keep arrival order on ties. Which comparison should make a record shift right?', [
  'Its key is strictly bigger than the saved key', 'Its key is bigger or equal', 'Its name comes earlier'
], 0, 'Shifting only bigger keys leaves equal records in arrival order.'),
'Predict which of Mica and Amber comes first under each policy. Which results would change if Amber arrived first?')

const shifts = `shift_count = 0
items = values.copy()
for i in range(1, len(items)):
    saved = items[i]
    j = i
    while j > 0 and items[j - 1] > saved:
        items[j] = items[j - 1]
        j -= 1
        shift_count += 1
    items[j] = saved
return shift_count`
const cost = lesson(workId, 'Count shifts on ordered and reversed input', [
  'Count one shift each time a larger item moves one slot to the right. This counter does not include writing the saved value into its final slot. Ordered input needs no shifts even though the loop still checks each new item.',
  'On strictly reversed input, every item moves past the whole prefix. With five items this makes 1 + 2 + 3 + 4 = 10 shifts. The number of shifts in that worst case grows quadratically. Equal values do not shift past each other under the stable rule.'
], 'def count_shifts(values):\n' + shifts.split('\n').map(line => '    ' + line).join('\n') + `

print(count_shifts([10, 20, 30, 40, 50]))
print(count_shifts([50, 40, 30, 20, 10]))
print(count_shifts([20, 10, 20, 10]))`, '0\n10\n3',
short('cp-py-sort-work', workId, 'How many right shifts does the stable sort perform on [30, 20, 10, 0]?', 6, 'The new values cross prefixes of lengths 1, 2, and 3.'),
'Predict which sample causes three shifts. Which shifts would disappear if the last 10 were 20?')

const stableRows = insertion.replace('ordered[pos - 1] > item', 'ordered[pos - 1][0] > item[0]')
const originalPrintJobs = activity(sort, 'independent', 'Order print jobs while keeping equal priorities stable', coding('py-sort-print-jobs', tiesId,
  'Write print_order(jobs). Each row is [priority, label]. Return the labels sorted by ascending priority, preserving arrival order on ties. Use insertion sort with a strictly larger key test. Preserve the input. Checks compare returned labels.',
  'print_order(jobs)', stableRows.replace('values.copy()', 'jobs.copy()').replace('return ordered', 'return [row[1] for row in ordered]'),
  [[[[[4, 'Zebra'], [2, 'Owl'], [4, 'Ape'], [1, 'Yak']]], ['Yak', 'Owl', 'Zebra', 'Ape'], 'Tie in reverse alphabetic order'],
    [[[[2, 'Z'], [2, 'B'], [2, 'A']]], ['Z', 'B', 'A'], 'All priorities equal'],
    [[[[-2, 'first'], [-3, 'later']]], ['later', 'first'], 'Negative priorities'], [[[]], [], 'No jobs']],
  'An equal prior key stays before the new item.'))
const printJobs = {
  ...originalPrintJobs, version: 2,
  prompt: 'Write print_order(jobs). Each row is [priority, label]. Return the labels sorted by ascending priority, preserving arrival order on ties. Leave the caller’s jobs list unchanged. Try insertion sort with a strictly larger key test. Checks compare the labels and the list after the call.',
  tests: originalPrintJobs.tests.map(test => ({ ...test, preserveArgs: true }))
}
const sortBank = [
  worked(sort, grow, 'What must be true about the part before the next unprocessed item?', 'It contains the visited values in sorted order. Insert the next value without changing what the prefix contains.'),
  activity(sort, 'guided', 'Shift readings into a sorted copy', coding('py-sort-readings-guide', prefixId,
    'Finish sort_readings(values). Return a new ascending list of the integers, including every duplicate. Keep the input unchanged.',
    'sort_readings(values)', insertion,
    [[[[4, 2, 4, 1]], [1, 2, 4, 4], 'Move past several items and retain duplicates'], [[[]], [], 'Empty'], [[[9]], [9], 'One reading']],
    'Save the next value before you shift larger neighbors.',
    insertion.replace('ordered[pos] = ordered[pos - 1]', 'pass  # Move the larger item one position right')),
  ['Look at the saved value and the neighbor immediately before the opening.']),
  printJobs,
  activity(sort, 'delayed', 'Return the state after one insertion pass', coding('py-sort-next-prefix', prefixId,
    'Write insert_next(values, i). The positions before i are already sorted in ascending order. Return a new list with the item at i inserted into that prefix. Keep all items after i in place. For empty input i is 0 and the result is empty.',
    'insert_next(values, i)', insertion.replace('for i in range(1, len(ordered)):', 'if ordered:'),
    [[[[2, 4, 9, 5, 0], 3], [2, 4, 5, 9, 0], 'Suffix must stay put'],
      [[[5, 8, 1, 4], 2], [1, 5, 8, 4], 'Shift to the first position'],
      [[[2, 3, 3, 0], 2], [2, 3, 3, 0], 'Equal neighbor'], [[[], 0], [], 'Empty']],
    'Run one insertion at position i. Leave the suffix untouched.')),
  activity(sort, 'delayed', 'Count shifts without counting placements', coding('py-sort-shift-count', workId,
    'Write sorting_shifts(values). Return how many times stable insertion sort would move a strictly larger integer one position to the right. Do not count putting the saved integer in the opening.',
    'sorting_shifts(values)', shifts,
    [[[[2, 4, 9]], 0, 'Ordered'], [[[9, 4, 2, 1]], 6, 'Strictly reversed'],
      [[[8, 2, 8, 2]], 3, 'Ties do not shift'], [[[]], 0, 'No shifts']],
    'Count only the moves of larger values, inside the while loop.')),
  activity(sort, 'delayed', 'Order pickups using an explicit secondary key', coding('py-sort-pickups', tiesId,
    'Write pickup_order(rows). Rows are [day, name]. Return names ordered by ascending day and then ascending name.',
    'pickup_order(rows)', 'return [row[1] for row in sorted(rows, key=lambda row: (row[0], row[1]))]',
    [[[[[3, 'Ada'], [1, 'Zoe'], [1, 'Eli'], [2, 'Bea']]], ['Eli', 'Zoe', 'Bea', 'Ada'], 'Use name only on tied days'],
      [[[[4, 'Quin'], [4, 'Uma'], [4, 'Abel']]], ['Abel', 'Quin', 'Uma'], 'All days tie'], [[[]], [], 'No pickups']],
    'Use the stated second key when the days are equal.')),
  activity(sort, 'transfer', 'Keep access badges in descending rank order', coding('py-sort-badge-rank', tiesId,
    'Write rank_badges(rows). Rows are [rank, badge]. Return the badges from highest to lowest numeric rank. Equal ranks stay in arrival order.',
    'rank_badges(rows)', 'return [row[1] for row in sorted(rows, key=lambda row: -row[0])]',
    [[[[[2, 'Z'], [4, 'P'], [2, 'A'], [4, 'C']]], ['P', 'C', 'Z', 'A'], 'Descending keys with stable ties'],
      [[[[0, 'N'], [-3, 'A'], [8, 'B']]], ['B', 'N', 'A'], 'Signed keys'], [[[]], [], 'Empty']],
    'Reverse the numeric ranking while keeping the tie policy.'))
]
const sortQuiz = [
  choice('q-py-sort-prefix', prefixId, 'Insert 6 into the prefix [2, 4, 9]. Which value shifts right?', ['2 only', '9 only', '4 and 9'], 1, '6 belongs after 4. Shift 9 out of the way.'),
  choice('q-py-sort-ties', tiesId, 'Two rows share a priority and you want arrival order. Which sort key is appropriate?', ['Priority alone with a stable sort', 'Priority and name', 'Name alone'], 0, 'A secondary name key can reorder tied priorities.'),
  short('q-py-sort-ordered', workId, 'How many right shifts does stable insertion sort make on [1, 4, 4, 5, 9]?', 0, 'Every item already follows its smaller or equal predecessors.'),
  short('q-py-sort-reversed', workId, 'How many right shifts on [50, 40, 20, 10, 1]?', 10, 'The shift counts per pass are 1, 2, 3, and 4.'),
  coding('q-py-sort-crew', tiesId,
    'Write crew_order(rows). Each row is [section, name]. Return the names in alphabetical section order. Keep arrival order within each section.',
    'crew_order(rows)', 'return [name for section, name in sorted(rows, key=lambda row: row[0])]',
    [[[[['B', 'Zed'], ['A', 'Liv'], ['B', 'Ada']]], ['Liv', 'Zed', 'Ada'], 'Tied section holds arrival order'],
      [[[[ 'C', 'Sol'], ['A', 'Nia']]], ['Nia', 'Sol'], 'Different sections'], [[[]], [], 'No crew']],
    'Choose one stable key: the section.')
]

const algorithmsQuiz = [
  short('q-cs-alg-scan', scanId, 'How many items must a scan inspect to rule out 1 in [8, 6, 2, 9, 4]?', 5, 'Every element must be considered on a miss.'),
  choice('q-cs-alg-binary', halveId, 'In [3, 9) the midpoint index is 6 and its value is too small. What remains?', ['[3, 6)', '[6, 9)', '[7, 9)'], 2, 'Discard all indexes through 6.'),
  choice('q-cs-alg-strategy', measureId, 'Which input is ready for repeated binary search by serial number?', ['Records ordered by shipment date', 'Records ordered by serial number', 'Records grouped by destination'], 1, 'Discarding candidates requires the same field that set the order.'),
  short('q-cs-alg-steps', measureId, 'For a target above every item, how many probes does midpoint search of eight items make with [lo, hi)?', 3, 'The midpoint indexes are 4, 6, and 7.'),
  choice('q-cs-alg-prefix', prefixId, 'What must be true after an insertion pass?', ['The processed prefix is sorted and contains exactly the processed items', 'The rest of the list is also sorted', 'The saved item was examined twice'], 0, 'The prefix grows by one item and retains the earlier items.'),
  choice('q-cs-alg-tie', tiesId, 'The rule requires alphabetical names for tied scores. What should you use?', ['The score alone with a stable sort', 'The name alone', 'A key containing score first, then name'], 2, 'A stable sort only preserves arrival order when the full keys tie.'),
  choice('q-cs-alg-moves', workId, 'On strictly reversed input, why does each insertion do more work than the one before?', ['Another earlier item must shift', 'Equal items accumulate', 'The search interval stops shrinking'], 0, 'Every earlier item has a larger key, and the prefix grows each pass.'),
  choice('q-cs-alg-practical', tiesId, 'You need an ordinary stable sort of records by a key. What should you reach for first?', ['Repeated linear searches', 'Python’s sorted with that key', 'A handwritten insertion sort for every input'], 1, 'sorted is stable and supports a key directly.'),
  coding('q-cs-alg-supply', tiesId,
    'Write supply_slot(rows, minimum). Each row is [weight, tag], in arrival order. First order the rows by weight (ascending), retaining arrival order on ties. Then return [ordered_tags, first_index] where first_index is the first index in that new order with weight at least minimum, or -1. Use binary narrowing on the ordered weights. Tests check the output.',
    'supply_slot(rows, minimum)', `ordered = sorted(rows, key=lambda row: row[0])
lo, hi = 0, len(ordered)
while lo < hi:
    mid = (lo + hi) // 2
    if ordered[mid][0] < minimum:
        lo = mid + 1
    else:
        hi = mid
index = lo if lo < len(ordered) else -1
return [[row[1] for row in ordered], index]`, [
      [[[[9, 'Y'], [4, 'Z'], [3, 'B'], [4, 'A']], 4], [['B', 'Z', 'A', 'Y'], 1], 'Tie order and first equal weight'],
      [[[[3, 'A'], [7, 'B']], 8], [['A', 'B'], -1], 'Above maximum'],
      [[[[6, 'W'], [2, 'P'], [9, 'H']], 4], [['P', 'W', 'H'], 1], 'Between available weights'], [[[], 2], [[], -1], 'Empty']
    ], 'Order by weight first. In the ordered data keep narrowing even when a midpoint qualifies, to find the first possible position.')
]
const algorithmChapters = [chapter(search, [scan, halve, measure], searchBank, searchQuiz),
  chapter(sort, [grow, ties, cost], sortBank, sortQuiz)]
export const pythonAlgorithms = {
  skills: [search, sort], chapters: algorithmChapters, bank: [...searchBank, ...sortBank, originalPrintJobs],
  unit: assessedUnit('python-algorithms-unit', 'Algorithms and the cost of work', algorithmChapters, algorithmsQuiz)
}
