import { streamDeepening } from './python-textbook-streams.mjs'

// Unscored worked comparisons. Keep lesson and topic IDs stable for deep links.
export const deepening = [
  ...streamDeepening,
  {
    section: 'test-for-a-bug', lesson: 'py-test-compose',
    id: 'choose-a-mean-that-exposes-floor-division', title: 'Choose a mean that exposes a lost fraction',
    paragraphs: [
      'To test an average, first write down the total and the count. For [6, 10], the total is 16 and the count is 2. Both division operators produce a numerically equal answer here. This is a useful ordinary case, but it cannot tell you which operator the program used.',
      'Change just one value to get [6, 9]. The count stays 2 and the total becomes 15. The expected mean is 7.5. With floor division, the quotient moves down to 7. If a function returns 7, inspect the intermediate total and count first. If they agree, check the operator.',
      'Flooring moves toward negative infinity. For signed adjustments totaling −15, the mean is −7.5 and floor division gives −8. Converting that quotient with int gives −7 by truncating toward zero. Test an empty list separately: there is no quotient, so let the function’s contract decide what to return.'
    ],
    comparison: { code: `for adjustments in [[6, 10], [6, 9], [-6, -9]]:
    total = sum(adjustments)
    count = len(adjustments)
    quotient = total / count
    print(total, count, quotient, total // count, int(quotient))`,
      output: '16 2 8.0 8 8\n15 2 7.5 7 7\n-15 2 -7.5 -8 -7' },
    prediction: { question: 'Which list would expose accidental floor division: [4, 8, 9] or [4, 8, 10]?',
      answer: 'The second list. The first totals 21 and divides evenly by 3. The second totals 22, so the mean is between 7 and 8. Using // would give 7.' },
    sources: ['python-division']
  },
  {
    section: 'arithmetic-and-division', lesson: 'expressions-order',
    id: 'keep-track-of-what-a-rate-multiplies', title: 'Keep track of what a rate multiplies',
    paragraphs: [
      'A printing budget is 24 credits. Setup costs 4 credits once and each sheet costs 5. Decide what intermediate number should represent: after setup, 20 credits remain for sheets. Only then divide that balance into complete groups of 5.',
      'In budget - setup // rate the division runs first. It counts how many complete sheets could be bought with the setup charge and subtracts that count from credits. Those numbers have different units. Parentheses change which expression is evaluated and what the division measures.',
      'A budget equal to setup allows zero sheets. Run that boundary alongside a larger budget with a remainder. The boundary catches a misplaced subtraction, and the remainder tells you whether the answer is a sheet count or a fractional quotient.'
    ],
    comparison: { code: `setup, rate = 4, 5
for budget in [4, 24, 28]:
    remaining = budget - setup
    print(budget, remaining // rate, budget - setup // rate, remaining % rate)`,
      output: '4 0 4 0\n24 4 24 0\n28 4 28 4' },
    prediction: { question: 'With a budget of 29, how many sheets fit and how many credits remain?',
      answer: 'Five sheets and zero credits. After setup the balance is 25, an exact multiple of the rate.' },
    sources: ['python-numbers']
  },
  {
    section: 'combine-conditions', lesson: 'conditionals-logic',
    id: 'guard-the-operation-before-it-can-fail', title: 'Put the guard before the operation it protects',
    paragraphs: [
      'The first half of an and expression is evaluated on its own. If it is false, Python already knows the condition fails and skips the second half. This makes the order of the tests matter when the second operation needs a safety check.',
      'In the example, checking the list first lets an empty list fail quietly. Checking readings[0] first raises IndexError before any safety check can run. With a nonempty list, both versions inspect the first reading, and a first value of 0 is a real reading that fails the positive test.',
      'The expression readings and readings[0] > 0 can yield the empty list itself. When the caller needs a Boolean result, writing len(readings) > 0 and readings[0] > 0 makes both paths return True or False.'
    ],
    comparison: { code: `for readings in [[], [0], [8]]:
    safe = len(readings) > 0 and readings[0] > 0
    try:
        reversed_tests = readings[0] > 0 and len(readings) > 0
    except IndexError:
        reversed_tests = "IndexError"
    print(readings, safe, reversed_tests)`,
      output: '[] False IndexError\n[0] False False\n[8] True True' },
    prediction: { question: 'How does the safe version behave for [0, 8]?',
      answer: 'It returns False. The guard passes, but the second condition only reads index 0.' },
    sources: ['python-truth']
  },
  {
    section: 'running-state', lesson: 'loops-total',
    id: 'trace-two-counts-with-different-jobs', title: 'Trace a visit count and an accepted count separately',
    paragraphs: [
      'Before the loop, no reading has been seen or accepted. After a visit, the visit count describes all readings seen so far. The accepted count describes only those satisfying the test. Write both descriptions before deciding which update belongs under the if.',
      'When a reading is rejected, the visit count grows and the accepted count stays steady. If both always grow together, all-accepted input hides the mistake. Place a rejected reading between accepted ones to see the first point where the counts should differ.',
      'Empty input leaves both counts zero. That is a useful test of initialization, but it cannot show whether an update is inside the right block.'
    ],
    comparison: { code: `visited = accepted = 0
for duration in [9, 2, 6, 4]:
    visited += 1
    if duration >= 6:
        accepted += 1
    print(duration, visited, accepted)`, output: '9 1 1\n2 2 1\n6 3 2\n4 4 2' },
    prediction: { question: 'If the limit goes up from 6 to 7, which printed count changes on the visit to 6?',
      answer: 'Visited is still 3. Accepted stays at 1 instead of rising to 2.' },
    sources: ['python-for']
  },
  {
    section: 'guards-and-contracts', lesson: 'functions-guard',
    id: 'draw-the-exit-on-each-path', title: 'Draw the return path for an empty call and an ordinary call',
    paragraphs: [
      'A helper reports the first reading as a whole unit by truncating it toward zero. A call reaches one return and immediately goes back to its caller. The other lines of that call cannot change the result after that exit.',
      'Follow an empty list through the guarded version: the condition succeeds, None is returned, and indexing never runs. With a real reading, the guard is skipped and the next line computes the value. The number 0 remains a possible answer.',
      'The faulty version handles only the empty branch. A call with a reading runs off the end and also yields None. Test [0.2] and [] together to tell “zero after conversion” from “there was no reading.”'
    ],
    comparison: { code: `def whole_reading(readings):
    if not readings:
        return None
    return int(readings[0])

def guard_only(readings):
    if not readings:
        return None

for readings in [[], [0.2], [-2.7]]:
    print(whole_reading(readings), guard_only(readings))`, output: 'None None\n0 None\n-2 None' },
    prediction: { question: 'Would testing only [] catch the missing ordinary return?', answer: 'No. Both versions return None there. A nonempty list reaches the path that the second function forgot.' },
    sources: ['python-functions']
  },
  {
    section: 'positions-and-aliases', lesson: 'lists-index',
    id: 'build-independent-inner-lists', title: 'Give each row its own list',
    paragraphs: [
      'Repeating a one-item list copies its references into several positions. When the one item is a mutable list, all those positions refer to the same object. Appending through the first position is visible from every position.',
      'An expression such as [[] for position in range(3)] instead constructs a new empty list on every visit. Appending through position zero reaches just that row. This also explains why copying only the outer list cannot repair shared inner rows.',
      'Test by editing after construction and checking a neighbor. Initial equality is only a statement about contents. It cannot tell you whether the rows are separate objects.'
    ],
    comparison: { code: `shared = [[]] * 3
separate = [[] for position in range(3)]
shared[0].append("tag")
separate[0].append("tag")
print(shared)
print(separate)`, output: "[['tag'], ['tag'], ['tag']]\n[['tag'], [], []]" },
    prediction: { question: 'After changing shared[0] to a new empty list, which other positions still contain "tag"?',
      answer: 'Both other positions. Reassigning the first slot leaves the previously shared inner list in the other two slots.' },
    sources: ['python-sequence-types']
  },
  {
    section: 'read-the-first-error', lesson: 'debugging-errors',
    id: 'separate-a-type-error-from-a-bad-value', title: 'Separate a wrong type from a bad value',
    paragraphs: [
      'If raw text reaches arithmetic, the failing addition tells you which operation received incompatible types. Work backward to the point where the number should have been decoded. Correct that boundary before trying to repair the formula.',
      'Moving int to the input boundary makes the valid case work, but now a bad field fails earlier and differently. TypeError meant an operation received the wrong type. ValueError here means the string type was acceptable to int, but its contents did not describe an integer.',
      'Use the smallest input that reproduces each failure. In the comparison, "6" should become a number, "six" should be reported as bad data, and neither should be silently changed into zero.'
    ],
    comparison: { code: `for field in ["6", "six"]:
    try:
        print(field + 2)
    except TypeError:
        print("addition received text")
    try:
        value = int(field)
        print(value + 2)
    except ValueError:
        print("field is not an integer")`, output: 'addition received text\n8\naddition received text\nfield is not an integer' },
    prediction: { question: 'What changes if the first field becomes " 6 "?', answer: 'int still produces 6. Raw text still cannot be added directly to 2.' },
    sources: ['python-errors', 'python-int']
  },
  {
    section: 'dictionary-counts', lesson: 'text-count',
    id: 'separate-update-order-from-display-order', title: 'Separate first-seen order from display order',
    paragraphs: [
      'Three updates happen here. The first visit to wax creates a key. The first visit to ink appends another key to the iteration order. The second visit to wax replaces its value in the original position.',
      'Python 3.7 made insertion order a language guarantee. Looking at sorted(counts) gives keys in sorted order without rearranging the dictionary. This lets you maintain tallies independently of the presentation rule.',
      'Removing a key and adding it back is a fresh insertion. That can change iteration order even when the final key-value pairs compare equal. Use an explicitly ordered list of keys if the order is part of what a caller receives.'
    ],
    comparison: { code: `counts = {}
for label in ["wax", "ink", "wax"]:
    counts[label] = counts.get(label, 0) + 1
print(list(counts), sorted(counts))
saved = counts.pop("wax")
counts["wax"] = saved
print(list(counts), counts == {"wax": 2, "ink": 1})`, output: "['wax', 'ink'] ['ink', 'wax']\n['ink', 'wax'] True" },
    prediction: { question: 'After restoring wax, what happens to the key order when you add one more to ink?',
      answer: 'It stays ink, wax. Updating a present key changes its value, not its place.' },
    sources: ['python-order', 'python-dict-type']
  },
  {
    section: 'sort-policies', lesson: 'py-record-order',
    id: 'sort-the-secondary-key-before-the-primary', title: 'Apply a secondary order before a stable primary sort',
    paragraphs: [
      'Suppose higher demand should come first, with names A to Z only when demand ties. A tuple of negative demand and name expresses those directions once. A second way uses two stable passes: name first, demand second.',
      'After the first pass the names are in alphabetical order. The second pass rearranges entire demand groups. Inside a group, stability keeps the earlier name order. Reversing the two passes makes the final pass order by name everywhere, even across different demand values.',
      'Test one tie and one unequal pair whose alphabetical order conflicts with demand order. The tie shows whether the secondary choice works; the unequal pair shows which field actually controls the result.'
    ],
    comparison: { code: `requests = [("Zinc", 5), ("Elm", 3), ("Alder", 5), ("Birch", 7)]
by_name = sorted(requests, key=lambda row: row[0])
two_pass = sorted(by_name, key=lambda row: row[1], reverse=True)
tuple_key = sorted(requests, key=lambda row: (-row[1], row[0]))
wrong_last = sorted(sorted(requests, key=lambda row: -row[1]), key=lambda row: row[0])
print(two_pass == tuple_key)
print([row[0] for row in two_pass])
print([row[0] for row in wrong_last])`, output: "True\n['Birch', 'Alder', 'Zinc', 'Elm']\n['Alder', 'Birch', 'Elm', 'Zinc']" },
    prediction: { question: 'If all four rows have equal demand, can this fixture distinguish the reversed passes?',
      answer: 'No. The primary sort has no preference among those rows, so both approaches end up alphabetical.' },
    sources: ['python-sort']
  },
  {
    section: 'one-to-many-pairs', lesson: 'py-combine-trace',
    id: 'decide-what-a-pair-stands-for', title: 'Decide what one output row is supposed to represent',
    paragraphs: [
      'A tool catalogue has two requests for the same model. The shelf has two physical tools of that model. Listing possible request–tool pairings legitimately gives four rows. It is useful to know which request could use which tool.',
      'The same four rows are a poor inventory ledger. Every tool’s weight appears once for each matching request, and a tool with no requests disappears from the paired report. Removing equal weights cannot repair either issue because two physical tools can weigh the same amount.',
      'Test both output contracts on one fixture: four possible pairings, two same-weight tools, and one tool without a request. The pair list and the inventory total each have their own correct result.'
    ],
    comparison: { code: `requests = [("Eli", "clamp"), ("Mara", "clamp")]
tools = [("C1", "clamp", 4), ("C2", "clamp", 4), ("F1", "file", 3)]
pairs = [(name, serial, weight)
         for name, requested in requests
         for serial, model, weight in tools if requested == model]
print(len(pairs), sum(row[2] for row in pairs))
print(len(tools), sum(row[2] for row in tools))`, output: '4 16\n3 11' },
    prediction: { question: 'If one more person requests a file, what happens to the inventory total and the pair count?',
      answer: 'The inventory stays at 11 units of weight. The pair count becomes five because the request matches one existing file.' },
    sources: ['python-for']
  },
  {
    section: 'verify-combined-summaries', lesson: 'py-combine-verify',
    id: 'predict-the-delta-of-one-new-record', title: 'Predict what one new ledger entry should change',
    paragraphs: [
      'Take a report that already has a receipt and dispatch total for the same site. Add one more dispatch. The new transaction should affect just that site and just the dispatch subtotal. The balance changes because it is calculated from those two subtotals.',
      'A report that recomputes amounts from matched pairs might add the new dispatch more than once or repeat an existing receipt. Keep one other site in the test to show that untouched entries really stay equal.',
      'Change one input at a time and predict its exact effect on the output. Also test adding the first transaction for an absent site. The receipt or dispatch on the other side should then be zero.'
    ],
    comparison: { code: `received = {"East": 24, "West": 7}
dispatched = {"East": 9}
for site, crates in [("East", 0), ("East", 3), ("North", 2)]:
    dispatched[site] = dispatched.get(site, 0) + crates
    a = received.get(site, 0)
    b = dispatched[site]
    print(site, a, b, a - b)
print(received["West"], dispatched.get("West", 0))`, output: 'East 24 9 15\nEast 24 12 12\nNorth 0 2 -2\n7 0' },
    prediction: { question: 'If East receives another 5 crates instead, which three report values should East have after the shown updates?',
      answer: 'Received 29, dispatched 12, and balance 17. A receipt changes just that side and the derived balance.' },
    sources: ['python-dict']
  },
  {
    section: 'shrink-a-search-interval', lesson: 'py-search-half',
    id: 'keep-an-earlier-qualifying-midpoint-in-play', title: 'Find the first qualifying position when several values tie',
    paragraphs: [
      'An exact search can stop at any matching position when the contract allows any match. Finding the first value at or above a threshold asks a different question. Even when the midpoint qualifies, a position to its left might also qualify.',
      'For ascending values the test value >= limit switches from false to true at most once. Start at lo = 0 and hi = len(values), with nothing proved on either side. As the search progresses, valid indexes below lo are proved too small and valid indexes from hi onward are proved to qualify. The undecided indexes are [lo, hi). The possible insertion positions include both ends, [lo, hi].',
      'A midpoint below the limit proves the indexes through mid are too small, so set lo = mid + 1. A qualifying midpoint proves the indexes from mid onward qualify, so set hi = mid. Both moves strictly shrink [lo, hi). The meeting point is the insertion position. It can equal len(values) if no setting qualifies, including on empty input. The sensor exercise converts that position to −1.'
    ],
    comparison: { code: `def first_fit(values, limit):
    lo, hi = 0, len(values)
    while lo < hi:
        mid = (lo + hi) // 2
        if values[mid] < limit:
            lo = mid + 1
        else:
            hi = mid
    return lo if lo < len(values) else -1

slots = [1, 4, 4, 4, 10]
for limit in [0, 4, 6, 11]:
    print(limit, first_fit(slots, limit))
print(first_fit([], 4))`, output: '0 0\n4 1\n6 4\n11 -1\n-1' },
    prediction: { question: 'If the loop returned as soon as it saw a qualifying midpoint, what would it return for limit 4?',
      answer: 'Index 2, the first midpoint. Index 1 also contains 4 and is the correct answer under the first-position contract.' },
    sources: ['cs50-search', 'python-bisect']
  },
  {
    section: 'stable-order-or-tie-break', lesson: 'py-sort-ties',
    id: 'check-the-output-and-the-input-after-sorting', title: 'Check the returned order and the caller’s original list',
    paragraphs: [
      'When a sort helper must preserve the supplied list, there are two observations to check. The returned labels should match the requested key order, and the caller should still see the original rows in arrival order.',
      'list.sort rearranges the list the caller supplied. sorted builds a new outer list. The rows still refer to the same inner objects, so sorted alone is enough for reorder-only code, but it does not make each row safe to edit later.',
      'In this example the original order contains a leading late job and two equal-priority jobs in reverse alphabetical order. That single fixture distinguishes an in-place edit, a stable key sort, and an accidental label tie-break. A list already in order would hide the in-place edit.'
    ],
    comparison: { code: `jobs = [[5, "Key"], [2, "Zebra"], [2, "Ant"]]
working = jobs.copy()
new_order = sorted(jobs, key=lambda row: row[0])
working.sort(key=lambda row: row[0])
print([row[1] for row in new_order])
print([row[1] for row in working])
print(jobs == working)`, output: "['Zebra', 'Ant', 'Key']\n['Zebra', 'Ant', 'Key']\nFalse" },
    prediction: { question: 'If the first job’s priority were also 2, would an equality check of jobs and working expose an in-place reorder?',
      answer: 'No. The stable sort would leave the equal-key rows in their original order. Choose out-of-order priorities to make a mutation observable.' },
    sources: ['python-sort']
  },
  {
    section: 'track-the-queue-front', lesson: 'py-structure-index',
    id: 'do-not-consume-a-future-arrival', title: 'Keep the front still when service is idle',
    paragraphs: [
      'An empty service request reads no waiting item. That means the front should not move. Any new arrival appends at the old length, which is exactly where the front should still point.',
      'In the flawed implementation, an idle request advances the front anyway. The first later arrival is then behind the front before anyone served it. Trace the length and the index immediately after the idle request to see how a job becomes unreachable.',
      'Test an idle request before an arrival, then one more request to serve it. Also test two arrivals before the first service to check FIFO rather than LIFO order.'
    ],
    comparison: { code: `for advance_when_idle in [False, True]:
    arrivals = []
    front = 0
    served = []
    for event in [None, "file", None]:
        if event is not None:
            arrivals.append(event)
        elif front < len(arrivals):
            served.append(arrivals[front])
            front += 1
        elif advance_when_idle:
            front += 1
    print(served, front)`, output: "['file'] 1\n[] 2" },
    prediction: { question: 'Suppose events uses None for service and includes the empty string as an arrival label. How can you keep those distinct?',
      answer: 'Check event is None for service. A truthiness test would treat the empty string as a service request too.' },
    sources: ['python-truth']
  },
  {
    section: 'minimum-hop-contract', lesson: 'py-graph-hops',
    id: 'separate-fewest-edges-from-lowest-cost', title: 'Check whether the question asks for hops or cost',
    paragraphs: [
      'A hop counts one directed edge. Breadth-first search visits nodes in increasing hop layers. For unweighted edges the first discovery gives the fewest hops, because any shorter route would have discovered the node in an earlier layer.',
      'Costs can disagree with layers when edges have different weights. An express route might be one expensive edge while a two-edge route is cheaper. FIFO still gives the right hop answer but cannot use that result as the cheapest price.',
      'For a graph with directed connections, verify that the reverse query is legal before trying it. In the comparison, the two candidate routes go to T, and no edge out of T lets you reverse them.'
    ],
    comparison: { code: `costs = {"S": {"T": 14, "H": 3}, "H": {"T": 4}, "T": {}}
for route in [["S", "T"], ["S", "H", "T"]]:
    price = sum(costs[route[i]][route[i + 1]] for i in range(len(route) - 1))
    print(route, len(route) - 1, price)
print("S" in costs["T"])`, output: "['S', 'T'] 1 14\n['S', 'H', 'T'] 2 7\nFalse" },
    prediction: { question: 'If every edge instead costs 4, which route has the lowest total cost?',
      answer: 'S → T, because it uses one edge and costs 4. With a single positive price per edge, minimizing the number of edges also minimizes the total cost.' },
    sources: ['runestone-bfs']
  }
]
