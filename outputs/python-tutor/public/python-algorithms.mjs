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
  'Suppose an unordered log stores arrival codes as [21, 8, 15], and you want the first slot holding 15—or -1 when it is absent. A frequent bug puts else: return -1 inside the for loop, giving up after checking only index 0 (21) and missing 15 later in the list. Because a linear scan inspects items one by one in arrival order, it works whether or not the list is sorted and always finds the earliest match.',
  'Picture a cursor stepping left to right with enumerate(codes). Before inspecting index k, the scan invariant guarantees every earlier position 0 through k - 1 has already been tested and ruled out. Whenever code == target succeeds, breaking or returning position immediately is safe because no earlier slot could have matched.',
  'Only once the loop exits without breaking is the remaining unvisited suffix empty, proving the target is absent. An empty list [] skips the loop body and follows that exact same post-loop fallback path.'
], `codes = [21, 8, 15]
target = 15
for position, code in enumerate(codes):
    print(position, code == target)
    if code == target:
        break`, '0 False\n1 False\n2 True',
short('cp-py-search-scan', scanId, 'How many items does a scan inspect to find 11 in [4, 18, 11, 3]?', 3,
  'It rules out 4 and 18 before the third comparison finds 11.'),
'Predict which positions a scan visits before it finds 15.',
{
  subgoals: [
    { lines: [1, 2], label: 'Set up arrival codes and target', note: 'Linear scan does not assume sorted order.' },
    { lines: [3, 4], label: 'Inspect each position and value in order', note: 'Every earlier index has already been ruled out.' },
    { lines: [5, 6], label: 'Stop as soon as code equals target', note: 'A miss return belongs only after the loop ends.' }
  ],
  columns: ['Visit (position)', 'code', 'code == 15?', 'Loop action'],
  rows: [
    ['0', '21', 'False', 'Rule out index 0; continue'],
    ['1', '8', 'False', 'Rule out index 1; continue'],
    ['2', '15', 'True', 'Print and break; stop at earliest match']
  ],
  walkthrough: {
    title: 'Walk the linear scan cursor with enumerate',
    purpose: 'Follow each step as earlier indexes are ruled out until the first match appears.',
    code: [
      'codes = [21, 8, 15]',
      'target = 15',
      'for position, code in enumerate(codes):',
      '    print(position, code == target)',
      '    if code == target:',
      '        break'
    ],
    steps: [
      { title: 'Start before the loop', line: 2,
        memory: [{ label: 'codes', value: '[21, 8, 15]' }, { label: 'target', value: '15' }, { label: 'ruled_out', value: 'none' }],
        note: 'No position has been inspected yet; the whole list [0, 3) remains unchecked.' },
      { title: 'Visit index 0 (21)', line: 4,
        memory: [{ label: 'position', value: '0', tag: 'updated' }, { label: 'code', value: '21', tag: 'updated' }, { label: 'match?', value: 'False' }],
        note: '21 != 15, so the if branch does not break. Index 0 is now ruled out.' },
      { title: 'Visit index 1 (8)', line: 4,
        memory: [{ label: 'position', value: '1', tag: 'updated' }, { label: 'code', value: '8', tag: 'updated' }, { label: 'ruled_out', value: '0, 1', tag: 'changed' }],
        note: '8 != 15, so index 1 is also ruled out and the loop moves to index 2.' },
      { title: 'Match at index 2 (15) and break', line: 6,
        memory: [{ label: 'position', value: '2', tag: 'updated' }, { label: 'code', value: '15', tag: 'updated' }, { label: 'status', value: 'found at 2', tag: 'changed' }],
        note: 'Because indexes 0 and 1 failed, 2 is guaranteed to be the earliest match.' }
    ]
  },
  experiment: {
    prompt: 'Test how a premature return, repeated values, or an empty list affect linear scan.',
    inputs: [
      { id: 'premature-else', label: 'Buggy else: return -1 inside loop',
        code: `def buggy_scan(codes, target):
    for position, code in enumerate(codes):
        if code == target:
            return position
        else:
            return -1
    return -1

def fixed_scan(codes, target):
    for position, code in enumerate(codes):
        if code == target:
            return position
    return -1

print("buggy:", buggy_scan([21, 8, 15], 15))
print("fixed:", fixed_scan([21, 8, 15], 15))`,
        observed: 'buggy: -1\nfixed: 2',
        explanation: 'Returning -1 in an else branch inside the loop quits after testing only index 0 (21), never reaching 15 at index 2.' },
      { id: 'duplicate-hit', label: 'Repeated matches and empty input',
        code: `def first_match(codes, target):
    for position, code in enumerate(codes):
        if code == target:
            return position
    return -1

print("first of two:", first_match([8, 15, 8, 15], 15))
print("empty:", first_match([], 15))`,
        observed: 'first of two: 1\nempty: -1',
        explanation: 'Breaking on the first match returns index 1 before index 3; an empty list skips the loop body and returns -1.' }
    ]
  },
  reflection: {
    question: 'Why is returning a match inside the loop valid, whereas returning "not found" inside the loop is wrong?',
    answer: 'One matching element proves existence, and because earlier elements already failed, that position is the first match. Proving absence requires ruling out every element, which is only true after the loop finishes.'
  }
})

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
  'Inspecting a million-entry catalog from index 0 can take a million checks on a miss. When the list is already ordered smallest to largest, probing the middle position lets you discard half the remaining candidates in a single comparison. If the list is unsorted, however, discarding either side can silently drop the real target.',
  'Model the undecided slice as the half-open interval [lo, hi), including lo and excluding hi, initialized to lo = 0 and hi = len(codes). While lo < hi, at least one candidate remains, and mid = (lo + hi) // 2 satisfies lo <= mid < hi. Every step keeps the partition invariant: elements left of lo are strictly smaller than target, while elements from hi onward are larger or already qualifying.',
  'When codes[mid] < target, set lo = mid + 1 to exclude the midpoint; otherwise set hi = mid, keeping mid excluded while protecting mid - 1. Setting lo = mid instead loops forever when hi == lo + 1, and setting hi = mid - 1 skips index mid - 1 without ever inspecting it.'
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
{
  subgoals: [
    { lines: [1, 3], label: 'Initialize sorted list and half-open [0, n)', note: 'hi = len(codes) is exclusive.' },
    { lines: [4, 6], label: 'While [lo, hi) is nonempty, probe midpoint mid' },
    { lines: [7, 12], label: 'Break on match or discard mid and impossible side', note: 'lo = mid + 1 or hi = mid shrinks hi - lo.' }
  ],
  columns: ['Candidates before probe', 'Value', 'Reason to update'],
  rows: [
    ['[0, 6)', '33', 'Too large. Keep only indexes below 3.'],
    ['[0, 3)', '12', 'Match at index 1.']
  ],
  experiment: {
    prompt: 'Break the sorted precondition or one of the [lo, hi) bound updates to watch binary search fail.',
    inputs: [
      { id: 'unsorted-trap', label: 'Unsorted list hides target 12',
        code: `def search(codes, target):
    lo, hi = 0, len(codes)
    while lo < hi:
        mid = (lo + hi) // 2
        if codes[mid] == target:
            return mid
        if codes[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return -1

print("unsorted [25, 5, 33, 41, 12, 56]:", search([25, 5, 33, 41, 12, 56], 12))
print("sorted   [5, 12, 25, 33, 41, 56]:", search([5, 12, 25, 33, 41, 56], 12))`,
        observed: 'unsorted [25, 5, 33, 41, 12, 56]: -1\nsorted   [5, 12, 25, 33, 41, 56]: 1',
        explanation: 'At mid=3 (41 > 12) binary search discards index 4 (12) because it assumes everything right of 41 is at least 41.' },
      { id: 'bad-hi-bound', label: 'Buggy hi = mid - 1 skips neighbor 17',
        code: `def search_buggy(values, target):
    lo, hi = 0, len(values)
    while lo < hi:
        mid = (lo + hi) // 2
        if values[mid] == target:
            return mid
        if values[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print("target 17 with hi = mid - 1:", search_buggy([6, 17, 24, 40], 17))`,
        observed: 'target 17 with hi = mid - 1: -1',
        explanation: 'At mid=2 (24 > 17), hi becomes 1, excluding index 1 (17) from the half-open interval [0, 1).' },
      { id: 'lo-stall', label: 'Buggy lo = mid stalls on [0, 1)',
        code: `lo, hi = 0, 2
trace = []
for step in range(4):
    mid = (lo + hi) // 2
    trace.append((lo, hi, mid))
    if [10, 20][mid] < 15:
        lo = mid
    else:
        hi = mid
print("first 4 iterations:", trace)`,
        observed: 'first 4 iterations: [(0, 2, 1), (0, 1, 0), (0, 1, 0), (0, 1, 0)]',
        explanation: 'When hi == lo + 1, mid equals lo (0), so lo = mid never shrinks [0, 1) and loops forever.' }
    ]
  },
  reflection: {
    question: 'Why does every valid update strictly shrink hi - lo under [lo, hi), even though hi = mid does not subtract 1?',
    answer: 'Because lo < hi implies mid = (lo + hi) // 2 satisfies lo <= mid < hi. Setting lo = mid + 1 increases lo by at least 1, while setting hi = mid lowers hi strictly because mid < hi. Both branches reduce hi - lo.'
  }
})

const measure = lesson(measureId, 'Count probes and choose an approach', [
  'A tiny list hides scaling differences: on 8 items, both scan and binary search finish almost instantly in wall-clock time. Measuring probe counts—how many candidate positions a search inspects, separate from noisy clock timings—reveals how work grows as input length expands from 8 to 16 to 1,024.',
  'On a miss, linear scan visits all n positions, so doubling n doubles the probes (linear growth). Binary narrowing discards at least half the undecided interval [lo, hi) on every probe, so doubling n adds at most one extra probe (logarithmic growth): 8 items need 3 or 4 probes; 1,024 need at most 11.',
  'Logarithmic lookup still requires sorted input. Sorting an unordered list visits every item at least once, costing more than one scan. Prefer a scan for a single lookup in arrival order, and pre-sort only when repeated lookups share that order.'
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
{ ...choice('cp-py-search-strategy', measureId, 'A short unsorted guest list arrives each day and you check one name. Which method can you apply directly?', [
  'Binary search in the order the names arrive', 'A linear scan', 'Binary search with the middle name removed'
], 1, 'A scan needs no ordering. Binary search relies on the ordering to discard candidates safely.'),
mistakes: {
  0: 'Without sorted order, comparing a midpoint cannot safely rule out either side of the guest list.',
  2: 'Removing the middle item does not sort the rest of the list; binary search still fails on unsorted entries.'
} },
'Predict how often the loop reads a candidate for the above-range target 30.',
{
  subgoals: [
    { lines: [1, 3], label: 'Initialize sorted catalog, [0, n), and probe count' },
    { lines: [4, 10], label: 'Count one probe per window check and halve [lo, hi)' },
    { lines: [11, 11], label: 'Print list length beside total binary probes' }
  ],
  columns: ['Probe #', 'Window [lo, hi)', 'mid', 'catalog[mid] < 30', 'Next window'],
  rows: [
    ['1', '[0, 8)', '4', '14 < 30 (True)', '[5, 8)'],
    ['2', '[5, 8)', '6', '20 < 30 (True)', '[7, 8)'],
    ['3', '[7, 8)', '7', '23 < 30 (True)', '[8, 8) stop']
  ],
  experiment: {
    prompt: 'Compare scan probes and binary probes as catalog length doubles from 8 to 16 to 1,024.',
    inputs: [
      { id: 'doubling-scale', label: 'Miss probes for sizes 8, 16, 1024',
        code: `def bin_probes(n, target):
    lo, hi, probes = 0, n, 0
    while lo < hi:
        mid = (lo + hi) // 2
        probes += 1
        if mid * 3 < target:
            lo = mid + 1
        else:
            hi = mid
    return probes

for n in [8, 16, 1024]:
    print("n=" + str(n), "scan_miss=" + str(n), "binary_miss=" + str(bin_probes(n, 99999)))`,
        observed: 'n=8 scan_miss=8 binary_miss=3\nn=16 scan_miss=16 binary_miss=4\nn=1024 scan_miss=1024 binary_miss=10',
        explanation: 'Doubling from 8 to 16 doubles scan misses (8 -> 16) while adding just 1 binary probe (3 -> 4); at 1,024, scan checks 1,024 slots vs 10.' },
      { id: 'hit-at-zero', label: 'Best-case hit vs worst-case miss',
        code: `catalog = [2, 5, 8, 11, 14, 17, 20, 23]
def scan_count(values, target):
    probes = 0
    for v in values:
        probes += 1
        if v == target:
            return probes
    return probes

print("first item scan:", scan_count(catalog, 2))
print("missing item scan:", scan_count(catalog, 30))`,
        observed: 'first item scan: 1\nmissing item scan: 8',
        explanation: 'Scan hits at index 0 in 1 probe, while a miss inspects all 8 items. Compare worst cases and typical workloads.' }
    ]
  },
  reflection: {
    question: 'If an 8-item guest list arrives unsorted each morning and you look up only one name, why is sorting first wasteful?',
    answer: 'Sorting must touch every item at least once before binary search can even start, costing more comparisons than a single linear scan that also preserves arrival order.'
  }
})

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
  'Imagine inserting a new badge into a sorted tray by sliding larger neighbors right. If you shift weights[i - 1] into weights[i] before copying weights[i] into a temporary variable saved, the first shift immediately overwrites and loses weights[i].',
  'Insertion sort keeps an explicit loop invariant: before pass i, the slice weights[0:i] already holds the first i items in nondecreasing order. Each pass copies saved = weights[i], sets an opening cursor j = i, and shifts strictly larger neighbors right while j > 0 and weights[j - 1] > saved. Putting j > 0 first relies on short-circuit and so Python never evaluates weights[-1] at the left edge.',
  'When the inner loop ends at j == 0 or a smaller-or-equal neighbor, writing weights[j] = saved restores the held value and extends the sorted prefix to weights[0:i + 1]. Lists of zero or one item make range(1, len(weights)) empty and finish cleanly.'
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
{
  subgoals: [
    { lines: [1, 2], label: 'Advance prefix boundary i from 1 to len - 1', note: 'weights[:i] is already sorted.' },
    { lines: [3, 4], label: 'Copy saved = weights[i] and open cursor j at i', note: 'Saving prevents overwriting weights[i].' },
    { lines: [5, 7], label: 'Shift strictly larger neighbors right and move j left' },
    { lines: [8, 9], label: 'Drop saved into opening j to grow sorted prefix' }
  ],
  columns: ['Saved item', 'Larger values shifted', 'Sorted prefix'],
  rows: [
    ['2', '7', '[2, 7]'],
    ['5', '7', '[2, 5, 7]'],
    ['3', '7 and 5', '[2, 3, 5, 7]']
  ],
  walkthrough: {
    title: 'Trace saved, opening j, and sorted prefix across passes',
    purpose: 'Watch how saving weights[i] protects it while larger prefix elements slide right.',
    code: [
      'weights = [7, 2, 5, 3]',
      'for i in range(1, len(weights)):',
      '    saved = weights[i]',
      '    j = i',
      '    while j > 0 and weights[j - 1] > saved:',
      '        weights[j] = weights[j - 1]',
      '        j -= 1',
      '    weights[j] = saved'
    ],
    steps: [
      { title: 'Pass i = 1: save 2 before shifting', line: 4,
        memory: [{ label: 'i', value: '1' }, { label: 'saved', value: '2', tag: 'updated' }, { label: 'j', value: '1' }, { label: 'weights', value: '[7, 2, 5, 3]' }],
        note: 'Prefix [7] has length 1. Copy 2 into saved before overwriting slot 1.' },
      { title: 'Shift 7 right into slot 1', line: 7,
        memory: [{ label: 'weights', value: '[7, 7, 5, 3]', tag: 'changed' }, { label: 'j', value: '0', tag: 'updated' }, { label: 'saved', value: '2' }],
        note: 'weights[0] (7) > 2, so copy 7 to slot 1 and decrement j to 0; j > 0 now stops the while loop.' },
      { title: 'Place saved = 2 at j = 0', line: 8,
        memory: [{ label: 'weights', value: '[2, 7, 5, 3]', tag: 'changed' }, { label: 'prefix', value: '[2, 7]', tag: 'updated' }],
        note: 'Prefix [0, 2) is sorted and holds the original two values.' },
      { title: 'Pass i = 2: save 5, shift 7, place at j = 1', line: 8,
        memory: [{ label: 'i', value: '2' }, { label: 'saved', value: '5' }, { label: 'j', value: '1', tag: 'updated' }, { label: 'weights', value: '[2, 5, 7, 3]', tag: 'changed' }],
        note: '7 > 5 shifts right; 2 <= 5 stops the loop, placing 5 at index 1.' },
      { title: 'Pass i = 3: save 3, shift 7 and 5, place at j = 1', line: 8,
        memory: [{ label: 'i', value: '3' }, { label: 'saved', value: '3' }, { label: 'j', value: '1', tag: 'updated' }, { label: 'weights', value: '[2, 3, 5, 7]', tag: 'changed' }],
        note: 'Both 7 and 5 shift right; 2 <= 3 stops the loop, finishing [2, 3, 5, 7].' }
    ]
  },
  experiment: {
    prompt: 'Test what breaks if you forget saved, swap the j > 0 guard, or pass short inputs.',
    inputs: [
      { id: 'forgot-save', label: 'Bug: shift without saving weights[i] first',
        code: `weights = [7, 2, 5, 3]
for i in range(1, len(weights)):
    j = i
    while j > 0 and weights[j - 1] > weights[i]:
        weights[j] = weights[j - 1]
        j -= 1
print("broken without saved:", weights)`,
        observed: 'broken without saved: [7, 7, 7, 7]',
        explanation: 'As soon as weights[1] = weights[0] executes, reading weights[i] reads the overwritten 7 instead of 2, erasing smaller values.' },
      { id: 'negative-guard', label: 'Why j > 0 must precede weights[j - 1] > saved',
        code: `weights = [7, 2]
saved = weights[1]
j = 1
if weights[j - 1] > saved:
    weights[j] = weights[j - 1]
    j -= 1
print("at j=0, weights[j - 1] reads index -1:", weights[j - 1])`,
        observed: 'at j=0, weights[j - 1] reads index -1: 7',
        explanation: 'In Python, negative index -1 wraps to the end of the list instead of stopping. Short-circuit j > 0 prevents evaluating weights[-1].' },
      { id: 'empty-singleton', label: 'Empty [] and single-element [9]',
        code: `def insertion_sort(values):
    w = values.copy()
    for i in range(1, len(w)):
        saved = w[i]
        j = i
        while j > 0 and w[j - 1] > saved:
            w[j] = w[j - 1]
            j -= 1
        w[j] = saved
    return w

print(insertion_sort([]), insertion_sort([9]))`,
        observed: '[] [9]',
        explanation: 'range(1, 0) and range(1, 1) are both empty, so zero passes run and both edge inputs return intact.' }
    ]
  },
  reflection: {
    question: 'In while j > 0 and weights[j - 1] > saved, what would go wrong in Python if the two parts of the and condition were swapped?',
    answer: 'When j reaches 0, Python would evaluate weights[-1] > saved first, reading the largest item from the right end of the list instead of stopping at the left boundary.'
  }
})

const ties = lesson(tiesId, 'Keep arrival order or apply a named tie-break', [
  'Two print jobs share priority 3: (3, "Mica") arrives before (3, "Amber"). If an insertion sort shifts when key >= saved_key, equal items slide past one another and Amber jumps ahead of Mica—breaking arrival fairness on equal keys.',
  'A stable sort preserves original relative order whenever sort keys compare equal. In insertion sort, shifting strictly larger predecessors (>) stops as soon as j reaches an equal key, leaving earlier arrivals in front. When a specification wants an explicit tie-break—such as alphabetical names for equal priorities—put both fields in a tuple key like (row[0], row[1]).',
  'Python’s built-in sorted(rows, key=...) uses a stable sort and is the practical tool for production code. Always test stability using equal keys whose secondary fields arrive in reverse order; otherwise a full-tuple sort can pass by accident.'
], `jobs = [(3, "Mica"), (1, "Ibis"), (3, "Amber")]
print(sorted(jobs, key=lambda row: row[0]))
print(sorted(jobs, key=lambda row: (row[0], row[1])))`, "[(1, 'Ibis'), (3, 'Mica'), (3, 'Amber')]\n[(1, 'Ibis'), (3, 'Amber'), (3, 'Mica')]",
{ ...choice('cp-py-sort-ties', tiesId, 'Insertion sort must keep arrival order on ties. Which comparison should make a record shift right?', [
  'Its key is strictly bigger than the saved key', 'Its key is bigger or equal', 'Its name comes earlier'
], 0, 'Shifting only bigger keys leaves equal records in arrival order.'),
mistakes: {
  1: 'Using >= pushes equal earlier records right past the newcomer, reversing their arrival order.',
  2: 'Comparing names ignores priority whenever two jobs have different priorities, and breaks arrival stability on ties.'
} },
'Predict which of Mica and Amber comes first under each policy. Which results would change if Amber arrived first?',
{
  subgoals: [
    { lines: [1, 1], label: 'Seed tied priority 3 with reverse alphabetical names', note: 'Mica arrives before Amber so stable and tuple-key policies diverge.' },
    { lines: [2, 2], label: 'Sort stably by priority alone (row[0])' },
    { lines: [3, 3], label: 'Apply explicit secondary tie-break (row[0], row[1])' }
  ],
  columns: ['Key policy', 'Output order', 'Mica vs Amber', 'Rule applied'],
  rows: [
    ['lambda row: row[0]', "[(1, 'Ibis'), (3, 'Mica'), (3, 'Amber')]", 'Mica first', 'Arrival order kept on equal priority 3'],
    ['lambda row: (row[0], row[1])', "[(1, 'Ibis'), (3, 'Amber'), (3, 'Mica')]", 'Amber first', 'Secondary field breaks priority tie alphabetically']
  ],
  walkthrough: {
    title: 'Trace strict > stopping on an equal-priority neighbor',
    purpose: 'See how > keeps (3, "Mica") ahead of (3, "Amber") while >= would invert them.',
    code: [
      'jobs = [(3, "Mica"), (1, "Ibis"), (3, "Amber")]',
      'for i in range(1, len(jobs)):',
      '    saved = jobs[i]',
      '    j = i',
      '    while j > 0 and jobs[j - 1][0] > saved[0]:',
      '        jobs[j] = jobs[j - 1]',
      '        j -= 1',
      '    jobs[j] = saved'
    ],
    steps: [
      { title: 'Start with Mica, Ibis, Amber', line: 1,
        memory: [{ label: 'jobs', value: "[(3,'Mica'), (1,'Ibis'), (3,'Amber')]" }],
        note: 'Mica arrives at index 0 before Amber at index 2.' },
      { title: 'Pass i = 1: Ibis shifts Mica right', line: 8,
        memory: [{ label: 'saved', value: "(1, 'Ibis')" }, { label: 'jobs', value: "[(1,'Ibis'), (3,'Mica'), (3,'Amber')]", tag: 'changed' }],
        note: 'Priority 3 > 1, so Mica moves to index 1 and Ibis lands at index 0.' },
      { title: 'Pass i = 2: test (3, "Mica") > (3, "Amber")', line: 5,
        memory: [{ label: 'saved', value: "(3, 'Amber')" }, { label: 'jobs[1]', value: "(3, 'Mica')" }, { label: '3 > 3?', value: 'False', tag: 'updated' }],
        note: 'Because > is strict, equal priority 3 does NOT shift; the while loop exits immediately.' },
      { title: 'Amber lands at index 2 after Mica', line: 8,
        memory: [{ label: 'j', value: '2' }, { label: 'jobs', value: "[(1,'Ibis'), (3,'Mica'), (3,'Amber')]", tag: 'updated' }],
        note: 'Mica stays ahead of Amber, preserving arrival order.' }
    ]
  },
  experiment: {
    prompt: 'Compare strict > against buggy >=, and see why input order can mask an accidental tie-break.',
    inputs: [
      { id: 'gte-breaks-stability', label: 'Buggy >= flips equal-priority order',
        code: `def sort_jobs(jobs, shift_equal):
    items = jobs.copy()
    for i in range(1, len(items)):
        saved = items[i]
        j = i
        while j > 0 and (items[j - 1][0] >= saved[0] if shift_equal else items[j - 1][0] > saved[0]):
            items[j] = items[j - 1]
            j -= 1
        items[j] = saved
    return items

rows = [(3, "Mica"), (1, "Ibis"), (3, "Amber")]
print("strict > :", sort_jobs(rows, False))
print("buggy >= :", sort_jobs(rows, True))`,
        observed: "strict > : [(1, 'Ibis'), (3, 'Mica'), (3, 'Amber')]\nbuggy >= : [(1, 'Ibis'), (3, 'Amber'), (3, 'Mica')]",
        explanation: 'Changing > to >= shifts (3, "Mica") past (3, "Amber"), reversing their arrival order.' },
      { id: 'alpha-coincidence', label: 'When Amber arrives before Mica, both keys agree',
        code: `rows = [(3, "Amber"), (1, "Ibis"), (3, "Mica")]
print("by priority:", sorted(rows, key=lambda r: r[0]))
print("by tuple:   ", sorted(rows, key=lambda r: (r[0], r[1])))`,
        observed: "by priority: [(1, 'Ibis'), (3, 'Amber'), (3, 'Mica')]\nby tuple:    [(1, 'Ibis'), (3, 'Amber'), (3, 'Mica')]",
        explanation: 'If your test puts ties in alphabetical arrival order, an accidental secondary name sort passes undetected.' }
    ]
  },
  reflection: {
    question: 'Why does testing stability with [(3, "Amber"), (3, "Mica")] fail to catch a hidden name tie-break?',
    answer: 'Amber is already earlier in both arrival order and alphabetical order, so a stable priority-only sort and a (priority, name) sort produce identical outputs.'
  }
})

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
  'Two five-item lists—[10, 20, 30, 40, 50] and [50, 40, 30, 20, 10]—have identical length, yet insertion sort performs 0 shifts on the first and 10 on the second. Counting each right-shift inside the inner loop (excluding the final placement of saved) isolates how input order governs work.',
  'On already-sorted input, every pass sees items[j - 1] <= saved on its first check, producing zero shifts and n - 1 comparisons (linear best case). On strictly reversed input, pass i shifts all i earlier items, totaling 1 + 2 + ... + (n - 1) = n(n - 1)/2 shifts (quadratic worst case): doubling n from 5 to 10 roughly quadruples shifts from 10 to 45.',
  'Equal items never shift past each other under strict >, so [20, 10, 20, 10] takes only 3 shifts instead of 6. Because nearly sorted lists require few shifts, insertion sort remains effective on small or almost-ordered data.'
], 'def count_shifts(values):\n' + shifts.split('\n').map(line => '    ' + line).join('\n') + `

print(count_shifts([10, 20, 30, 40, 50]))
print(count_shifts([50, 40, 30, 20, 10]))
print(count_shifts([20, 10, 20, 10]))`, '0\n10\n3',
short('cp-py-sort-work', workId, 'How many right shifts does the stable sort perform on [30, 20, 10, 0]?', 6, 'The new values cross prefixes of lengths 1, 2, and 3.'),
'Predict which sample causes three shifts. Which shifts would disappear if the last 10 were 20?',
{
  subgoals: [
    { lines: [1, 3], label: 'Copy values and initialize shift_count = 0' },
    { lines: [4, 11], label: 'Increment shift_count only when moving items[j - 1] right', note: 'Placing saved at items[j] is not counted as a shift.' },
    { lines: [14, 16], label: 'Compare ordered, reversed, and repeated-value inputs' }
  ],
  columns: ['Input', 'Shifts per pass', 'Total shifts', 'Pattern'],
  rows: [
    ['[10, 20, 30, 40, 50]', '0 + 0 + 0 + 0', '0', 'Already sorted (best case)'],
    ['[50, 40, 30, 20, 10]', '1 + 2 + 3 + 4', '10', 'Strictly reversed: n(n - 1)/2'],
    ['[20, 10, 20, 10]', '1 + 0 + 2', '3', 'Tied 20s do not shift past each other']
  ],
  experiment: {
    prompt: 'Measure quadratic scaling when reversed length doubles, and watch how changing one duplicate alters shifts.',
    inputs: [
      { id: 'quadratic-doubling', label: 'Reversed length 5 -> 10 -> 20',
        code: `def count_shifts(values):
    shift_count = 0
    items = values.copy()
    for i in range(1, len(items)):
        saved = items[i]
        j = i
        while j > 0 and items[j - 1] > saved:
            items[j] = items[j - 1]
            j -= 1
            shift_count += 1
        items[j] = saved
    return shift_count

for n in [5, 10, 20]:
    rev = list(range(n, 0, -1))
    print("n=" + str(n), "shifts=" + str(count_shifts(rev)), "formula=" + str(n * (n - 1) // 2))`,
        observed: 'n=5 shifts=10 formula=10\nn=10 shifts=45 formula=45\nn=20 shifts=190 formula=190',
        explanation: 'Doubling reversed input from 5 to 10 increases shifts 4.5x (10 -> 45), and 10 to 20 increases 4.2x (45 -> 190), matching n(n - 1)/2.' },
      { id: 'tie-last-20', label: 'Replace last 10 with 20 in [20, 10, 20, 10]',
        code: `def count_shifts(values):
    shift_count = 0
    items = values.copy()
    for i in range(1, len(items)):
        saved = items[i]
        j = i
        while j > 0 and items[j - 1] > saved:
            items[j] = items[j - 1]
            j -= 1
            shift_count += 1
        items[j] = saved
    return shift_count

print("with 10 at end:", count_shifts([20, 10, 20, 10]))
print("with 20 at end:", count_shifts([20, 10, 20, 20]))`,
        observed: 'with 10 at end: 3\nwith 20 at end: 1',
        explanation: 'Changing the final 10 to 20 removes both shifts on the last pass because 20 stops immediately behind the earlier 20s.' }
    ]
  },
  reflection: {
    question: 'Why does Python’s built-in Timsort still use insertion sort on tiny runs even though insertion sort is quadratic in the worst case?',
    answer: 'For tiny runs or nearly sorted segments, insertion sort makes very few shifts, accesses adjacent memory sequentially, and avoids recursion or extra merge-buffer overhead.'
  }
})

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
