import { block, chapter, choice, exercise, practice, short, unit, versioned } from './studio-defs.mjs'

const records = {
  id: 'python-transform-records', title: 'Transform collections of records',
  summary: 'Filter, project, group, and order records without losing their meaning.', requires: ['python-text']
}
const checks = {
  id: 'python-testable-functions', title: 'Build and test small functions',
  summary: 'Separate rules from input and output and test the boundaries between them.', requires: [records.id]
}

const call = (fn, args, want, label) => ({ fn, args, want, label, category: 'return' })
function functionTask(id, objective, prompt, signature, body, cases, explanation, starter = 'pass') {
  const fn = signature.split('(')[0]
  const source = lines => 'def ' + signature + ':\n' + lines.split('\n').map(line => '    ' + line).join('\n')
  return exercise(id, objective, prompt, source(starter), source(body), cases.map(row => call(fn, ...row)), explanation)
}
const task = (skill, kind, title, item) => practice(item.id, skill.id, kind, title, { ...item, kind, hints: [item.explanation] })
const example = (code, observed) => ({ code, observed })
const worked = (skill, lesson, why, reasoning) => practice(skill.id + '-example', skill.id, 'worked', lesson.objective, {
  objective: lesson.id, difficulty: 'intro', prompt: lesson.prose[0], example: { code: lesson.example.code, why, reasoning }
})

const projection = block('py-record-project', 'Filter rows and build a new result', [
  'A record is a dictionary with named fields. A list of records preserves the order in which those records arrived. Read the input fields with square brackets. Build output with append.',
  'Trace labels after each row. Oak is added, Pine is skipped because its count is zero, and the second Oak is added. Each qualifying row contributes one value, even when two labels match.'
], example('stock = [\n    {"label": "Oak", "count": 2},\n    {"label": "Pine", "count": 0},\n    {"label": "Oak", "count": 5},\n]\nlabels = []\nfor row in stock:\n    if row["count"] > 0:\n        labels.append(row["label"])\nprint(labels)', "['Oak', 'Oak']"),
choice('cp-py-record-project', 'py-record-project', 'A second scan visits A with 0, B with 3, then A with 2. What does the same rule collect?', ['A, B, A', 'B, A', 'A, B'], 1, 'Skip the first row. Keep each remaining label in its input position.'))

const grouping = block('py-record-group', 'Accumulate a total per key', [
  'Projection creates one output per matching row. Grouping creates one entry per key and combines matching rows. Use one dictionary for the whole scan.',
  'For a first entry, get returns the supplied default of zero. Add the row’s quantity and assign the new total to the same key. The second North row therefore adds 3 to 2. When you need to keep a first value instead of summing, check key not in totals before assigning.'
], example('deliveries = [\n    {"zone": "North", "units": 2},\n    {"zone": "South", "units": 4},\n    {"zone": "North", "units": 3},\n]\ntotals = {}\nfor row in deliveries:\n    key = row["zone"]\n    totals[key] = totals.get(key, 0) + row["units"]\nprint(totals["North"], totals["South"])', '5 4'),
short('cp-py-record-group', 'py-record-group', 'The first two rows for Bay carry 6 and 4 units. What total is stored for Bay?', 10, 'Both quantities contribute to the same dictionary entry.'))

const ordering = block('py-record-order', 'Order a result with an explicit tie-break', [
  'sorted returns a new list. The key function computes the comparison value for one row. In lambda row: expression, row is the input and expression is the returned value. A tuple compares its first field first, then its second field if the first fields tie.',
  'Use a negative score to put larger scores first. Use the names unchanged as the second key so they sort A to Z. If every key field ties, sorted preserves arrival order. A slice such as ordered[:2] takes up to the first two rows, including when the list is empty.'
], example('rows = [\n    {"name": "Bea", "score": 4},\n    {"name": "Ali", "score": 4},\n    {"name": "Cy", "score": 6},\n]\nordered = sorted(rows, key=lambda row: (-row["score"], row["name"]))\nprint([row["name"] for row in ordered])', "['Cy', 'Ali', 'Bea']"),
short('cp-py-record-order', 'py-record-order', 'Under the same rule, which name comes first among Zoe with 3, Ari with 3, and Max with 2?', 'Ari', 'Ari and Zoe tie on score. Ari sorts first by name.'))

const recordBank = [
  worked(records, projection, 'Why is the result a list instead of a dictionary keyed by label?', 'Each qualifying record contributes one label, including repeats. A dictionary keyed by label would combine the repeated Oak labels.'),
  task(records, 'guided', 'Pull labels from returned equipment', functionTask('py-record-returned', projection.id,
    'Complete returned(rows). Return the labels of rows whose returned field is True. Preserve visit order and repeated labels. Return [] for empty input.',
    'returned(rows)', 'result = []\nfor row in rows:\n    if row["returned"]:\n        result.append(row["label"])\nreturn result',
    [[[[{ label: 'Meter', returned: true }, { label: 'Tape', returned: false }, { label: 'Meter', returned: true }]], ['Meter', 'Meter'], 'Repeated returned equipment'],
      [[[{ label: 'Cable', returned: false }]], [], 'No returns'], [[[]], [], 'No rows']],
    'Build a new list and append each qualifying row’s label.', 'result = []\nfor row in rows:\n    # Check the row and add its label.\n    pass\nreturn result')),
  task(records, 'independent', 'Prepare a repair desk collection', functionTask('py-record-repairs', projection.id,
    'Write repair_labels(rows). Keep rows with at least 2 faults. Return their labels stripped and casefolded, in input order, with duplicates preserved.',
    'repair_labels(rows)', 'return [row["label"].strip().casefold() for row in rows if row["faults"] >= 2]',
    [[[[{ label: ' Fan ', faults: 2 }, { label: 'Lamp', faults: 1 }, { label: 'FAN', faults: 4 }]], ['fan', 'fan'], 'Boundary, exclusion, and repeated label'],
      [[[]], [], 'Empty worklist'], [[[{ label: ' Tool Cabinet ', faults: 3 }, { label: 'Desk', faults: 2 }]], ['tool cabinet', 'desk'], 'Keep spaces inside labels and input order']],
    'Compare faults before transforming the label. Append rather than assigning by label.')),
  task(records, 'delayed', 'Group donations by shelf', functionTask('py-record-shelf-totals', grouping.id,
    'Write shelf_totals(rows). Return a dictionary mapping each shelf to the sum of its quantity. Include shelves that appear only with quantity 0.',
    'shelf_totals(rows)', 'result = {}\nfor row in rows:\n    shelf = row["shelf"]\n    result[shelf] = result.get(shelf, 0) + row["quantity"]\nreturn result',
    [[[[{ shelf: 'Art', quantity: 2 }, { shelf: 'Maps', quantity: 0 }, { shelf: 'Art', quantity: 5 }]], { Art: 7, Maps: 0 }, 'Repeat and zero-only shelf'],
      [[[]], {}, 'No donations'], [[[{ shelf: 'East', quantity: 1 }, { shelf: 'West', quantity: 4 }]], { East: 1, West: 4 }, 'Separate groups']],
    'Each row updates the previous total for its own shelf.')),
  task(records, 'delayed', 'Keep the first scan for each crate', functionTask('py-record-first-scan', grouping.id,
    'Write first_scans(rows). Return a dictionary mapping each crate to the minute of its first appearance in the list. Scans may arrive out of time order. Later appearances must leave the earlier recorded value unchanged, including minute 0.',
    'first_scans(rows)', 'seen = {}\nfor row in rows:\n    crate = row["crate"]\n    if crate not in seen:\n        seen[crate] = row["minute"]\nreturn seen',
    [[[[{ crate: 'B', minute: 9 }, { crate: 'A', minute: 0 }, { crate: 'B', minute: 2 }, { crate: 'A', minute: 4 }]], { B: 9, A: 0 }, 'Visit order and a zero minute'],
      [[[]], {}, 'No scans'], [[[{ crate: 'C', minute: 6 }, { crate: 'D', minute: 6 }]], { C: 6, D: 6 }, 'Different crates at the same minute']],
    'Check dictionary membership before assigning. Test the presence of the key even when the stored minute is zero.')),
  task(records, 'delayed', 'Rank inspection cards before taking two', functionTask('py-record-top-inspections', ordering.id,
    'Write top_cards(rows). Return the names of up to two cards. Choose the lowest reading first and, on a tie, the higher urgency first. Cards with both keys equal keep their arrival order. Select the top two from the entire input, including cards with duplicate names.',
    'top_cards(rows)', 'ranked = sorted(rows, key=lambda row: (row["reading"], -row["urgency"]))\nreturn [row["name"] for row in ranked[:2]]',
    [[[[{ name: 'A', reading: 9, urgency: 10 }, { name: 'Z', reading: 2, urgency: 4 }, { name: 'B', reading: 2, urgency: 4 }, { name: 'M', reading: 2, urgency: 1 }]], ['Z', 'B'], 'Entire input and stable ties'],
      [[[{ name: 'N', reading: 2, urgency: 1 }, { name: 'N', reading: 2, urgency: 9 }, { name: 'C', reading: 2, urgency: 0 }]], ['N', 'N'], 'Reverse urgency and keep repeats'],
      [[[{ name: 'Pen', reading: 2, urgency: 3 }]], ['Pen'], 'Only one card'], [[[]], [], 'No cards']],
    'Sort the full list using reading and negated urgency. Take the first two only after sorting.')),
  task(records, 'transfer', 'Make a workshop waitlist', functionTask('py-record-waitlist', ordering.id,
    'Write waitlist(rows). Exclude rows with cancelled=True. Return names in descending points order and ascending name order on ties.',
    'waitlist(rows)', 'active = [row for row in rows if not row["cancelled"]]\nreturn [row["name"] for row in sorted(active, key=lambda row: (-row["points"], row["name"]))]',
    [[[[{ name: 'Zoe', points: 7, cancelled: false }, { name: 'Ali', points: 7, cancelled: false }, { name: 'Bea', points: 8, cancelled: true }, { name: 'Dev', points: 9, cancelled: false }]], ['Dev', 'Ali', 'Zoe'], 'Tie plus cancellation'],
      [[[]], [], 'No registrations'], [[[{ name: 'Lou', points: 2, cancelled: true }]], [], 'All cancelled']],
    'Filter first. Sort on a two-part key, and project the names after sorting.'))
]

const recordQuestions = [
  short('q-py-record-field', projection.id, 'A row is {"label": "Valve", "count": 3}. What does row["count"] return?', 3, 'Use the named key to read the stored integer.'),
  choice('q-py-record-zero', projection.id, 'A projection keeps only quantities greater than zero. Which list results from [0, 5, 5]?', ['[5]', '[0, 5, 5]', '[5, 5]'], 2, 'Zero is excluded. Both qualifying rows produce an output.'),
  short('q-py-record-add', grouping.id, 'The key Red receives quantities 2, 0, and 4. What total should Red hold?', 6, 'Each row adds to its previous total, including a zero contribution.'),
  choice('q-py-record-key', ordering.id, 'Which key puts high priority first and names A to Z on a tie?', ['(priority, name)', '(-priority, name)', '(name, -priority)'], 1, 'Negating the primary numeric key reverses its direction.'),
  functionTask('q-py-record-shortlist', ordering.id, 'Write shortlist(rows). Return the names with score at least 4, sorted by descending score and then ascending name.', 'shortlist(rows)',
    'kept = [row for row in rows if row["score"] >= 4]\nreturn [row["name"] for row in sorted(kept, key=lambda row: (-row["score"], row["name"]))]',
    [[[[{ name: 'Eli', score: 4 }, { name: 'Ada', score: 4 }, { name: 'Sam', score: 7 }, { name: 'Bo', score: 3 }]], ['Sam', 'Ada', 'Eli'], 'Exact boundary and tie'],
      [[[]], [], 'No applicants'], [[[{ name: 'Zed', score: 3 }]], [], 'Below the threshold']],
    'Filter qualifying records, order the records, then keep the name field.')
]

const rule = block('py-test-rule', 'Write a rule with a clear input and return value', [
  'Name the values a helper needs and decide what it returns. A helper that uses only its inputs can be tested with a direct call. Print the result in the caller when you need to display it.',
  'For 10 planned and 3 picked up, the difference is 7. For 4 planned and 9 picked up, the negative difference is clamped to zero. Both paths return an integer.'
], example('def remaining(planned, picked):\n    return max(0, planned - picked)\n\nprint(remaining(10, 3), remaining(4, 9))', '7 0'),
short('cp-py-test-rule', 'py-test-rule', 'What does remaining(6, 6) return at the exact boundary?', 0, 'The difference is zero. The clamp keeps it at zero.'))

const boundary = block('py-test-boundary', 'Use a small test set to distinguish plausible bugs', [
  'A useful test gives an input and its expected return. Choose ordinary, boundary, and empty cases when the contract allows them. One passing ordinary case can miss an off-by-one error.',
  'The three calls below exercise a value below the threshold, at the threshold, and above the threshold. Only the middle call distinguishes >= from >. An assert checks a claim and raises AssertionError if it is false.',
  'You can write down a test before running it. A pair such as [5, True] means “call the function with 5 and expect True.” The expected value comes from the rule the function promises to follow.'
], example('def qualifies(weight, minimum):\n    return weight >= minimum\n\nassert not qualifies(4, 5)\nassert qualifies(5, 5)\nassert qualifies(6, 5)\nprint("3 cases checked")', '3 cases checked'),
choice('cp-py-test-boundary', 'py-test-boundary', 'A room accepts at most 12 visitors. Which test distinguishes <= from < ?', ['11 visitors, accepted', '12 visitors, accepted', '13 visitors, rejected'], 1, 'Only equality behaves differently under the two rules.'))

const composition = block('py-test-compose', 'Compose helpers and check the handoff', [
  'Let one helper collect or transform values, then pass its result to a second helper. Test each one in isolation. An integration test checks that the output of the first satisfies the second helper’s input contract.',
  'Follow the inner call first. positive decides which values reach average. The average helper then checks its own input before dividing, even if the original list contained values.',
  'A filter loses information about where its empty result came from. When the caller needs to distinguish “no input” from “nothing qualified,” inspect the original input before filtering and check the filtered result separately.'
], example('def positive(values):\n    return [value for value in values if value > 0]\n\ndef average(values):\n    return sum(values) / len(values) if values else 0\n\nprint(average(positive([0, 4, 9])), average(positive([0, -2])))', '6.5 0'),
choice('cp-py-test-compose', 'py-test-compose', 'Which input tests an empty handoff even though the original list had two entries?', ['[2, 0]', '[0, -4]', '[2, 4]'], 1, 'Both entries are rejected by positive. The average helper receives an empty list.'))

const testBank = [
  worked(checks, composition, 'Where should a fallback for an empty list live?', 'The average helper owns the division and guards its own input. The filter returns an empty list when nothing qualifies.'),
  task(checks, 'guided', 'Return a safe per-bag average', functionTask('py-check-bags', boundary.id,
    'Complete per_bag(weights). The caller supplies a list of numeric weights. Return their mean as a number, including any fractional part. When the list is empty, return 0.',
    'per_bag(weights)', 'if not weights:\n    return 0\nreturn sum(weights) / len(weights)',
    [[[[2, 4, 6]], 4, 'Ordinary mean'], [[[]], 0, 'Empty collection'], [[[3, 4]], 3.5, 'Fractional mean']],
    'Guard zero length before doing the division.', 'if not weights:\n    return 0\n# Compute the ordinary average here.\nreturn 0')),
  task(checks, 'independent', 'Summarize qualifying reading times', functionTask('py-check-reading', composition.id,
    'Write mean_long(sessions, minimum). The caller supplies a list of durations in minutes and a minimum duration. Return the mean of durations at or above the minimum, counting repeated durations separately. Return 0 if none qualify, including when the input is empty.',
    'mean_long(sessions, minimum)', 'qualifying = [minutes for minutes in sessions if minutes >= minimum]\nif not qualifying:\n    return 0\nreturn sum(qualifying) / len(qualifying)',
    [[[[5, 10, 15], 10], 12.5, 'Threshold and fractional mean'], [[[1, 2], 3], 0, 'Nonempty input, empty handoff'], [[[], 4], 0, 'No input'], [[[8, 8, 4], 4], 20 / 3, 'Repeated qualifying durations'],
      [[[10, 2, 17], 10], 13.5, 'A rejected session between two qualifying visits']],
    'Build the qualifying list first. Base the empty check and divisor on that list.')),
  task(checks, 'delayed', 'Find the cheapest in-stock item', functionTask('py-check-price', composition.id,
    'Write lowest_price(rows). Return the lowest price among rows with stock > 0. Return None if nothing qualifies. A qualifying price of 0 is valid.',
    'lowest_price(rows)', 'prices = [row["price"] for row in rows if row["stock"] > 0]\nreturn min(prices) if prices else None',
    [[[[{ price: 2, stock: 0 }, { price: 8, stock: 1 }, { price: 0, stock: 2 }]], 0, 'Free item in stock'],
      [[[{ price: 10, stock: 0 }]], null, 'No qualifying stock'], [[[]], null, 'Empty inventory'], [[[{ price: 9, stock: 3 }, { price: 6, stock: 2 }]], 6, 'Two qualifying prices']],
    'Select prices by stock, then check whether the list has entries before calling min.')),
  task(checks, 'delayed', 'Tell a missing delivery apart from rejected readings', functionTask('py-check-delivery-status', composition.id,
    'Write delivery_status(readings). Return ["missing", 0] when no readings arrived. A reading qualifies if it is at least 1. If readings arrived but none qualify, return ["rejected", 0]. Otherwise return ["ready", number of qualifying readings]. Count repeated readings separately.',
    'delivery_status(readings)', 'if not readings:\n    return ["missing", 0]\nqualified = [reading for reading in readings if reading >= 1]\nreturn ["ready", len(qualified)] if qualified else ["rejected", 0]',
    [[[[]], ['missing', 0], 'No delivery'], [[[0, -3, 0]], ['rejected', 0], 'Delivery with no qualifying readings'],
      [[[0, 1, 1, -2, 5]], ['ready', 3], 'Inclusive boundary and repeated readings'], [[[9]], ['ready', 1], 'One qualifying reading']],
    'Check the original list for missing input. Then count qualifying readings and choose the status using that count.')),
  task(checks, 'delayed', 'Write a test that catches an inclusive-limit bug', functionTask('py-check-limit-test', boundary.id,
    'A belt accepts a box when its weight is at most limit. A buggy implementation uses weight < limit. Write belt_case(limit). Return [weight, expected_acceptance] for one test that distinguishes the promised rule from the bug. Use a Boolean for expected_acceptance.',
    'belt_case(limit)', 'return [limit, True]',
    [[[12], [12, true], 'At a limit of 12'], [[0], [0, true], 'At a limit of zero'], [[25], [25, true], 'At a different limit']],
    'Only weight equal to limit differs between the rules. The promised rule accepts that box.')),
  task(checks, 'transfer', 'Calculate a capped rebate', functionTask('py-check-rebate', rule.id,
    'Write rebate(prices, minimum, cap). Each price at least minimum earns a rebate of 2. Return the total rebate up to cap. Prices may be empty and cap is nonnegative.',
    'rebate(prices, minimum, cap)', 'eligible = [price for price in prices if price >= minimum]\nreturn min(cap, 2 * len(eligible))',
    [[[[4, 7, 7, 9], 7, 5], 5, 'Boundary and cap'], [[[7, 6], 7, 8], 2, 'Uncapped result'], [[[], 4, 8], 0, 'No prices'], [[[9, 9], 9, 0], 0, 'Zero cap']],
    'Count all qualifying prices, multiply by the rebate amount, and apply the cap to the total.'))
]

const testQuestions = [
  choice('q-py-test-contract', rule.id, 'Which contract makes a shipping helper easiest to test?', ['Read the address from a prompt and print everything.', 'Receive weight and return the fee.', 'Change a global variable named result.'], 1, 'A direct call and returned value make input and output explicit.'),
  short('q-py-test-at-cap', boundary.id, 'A helper returns min(amount, 9). What should the test at amount 9 expect?', 9, 'The call evaluates min(9, 9), so the result is 9. Add a test at 10 to check that the cap stops the result from increasing.'),
  { ...choice('q-py-test-handoff', composition.id, 'Which case exercises empty input to the second helper after filtering?', ['One row qualifies', 'Three rows arrive but none qualify', 'Three rows arrive and all qualify'], 1, 'Only the middle case sends an empty result to the second helper.'),
    mistakes: { 0: 'The qualifying row stays in the handoff. Count how many entries the second helper receives.', 2: 'All three rows pass the filter. Follow the list into the second helper and check its length.' } },
  choice('q-py-test-assert', boundary.id, 'A test says assert fee(5) == 4 but fee(5) returns 5. What happens?', ['The assertion fails', 'The assertion changes the returned value to 4', 'The check is ignored'], 0, 'An assertion checks the expression. It does not change the result.'),
  functionTask('q-py-test-largest', composition.id, 'Write largest_even(values). Select the even numbers, then return the largest one or None if none exist. Negative even values are valid.',
    'largest_even(values)', 'even = [value for value in values if value % 2 == 0]\nreturn max(even) if even else None',
    [[[[5, -4, 6, 7]], 6, 'Mixed values'], [[[-8, -2]], -2, 'Only negative even values'], [[[1, 3]], null, 'No qualifying values'], [[[]], null, 'Empty input']],
    'Handle an empty result separately. Starting at zero would give a wrong answer for negative values.')
]

const unitTask = exercise('q-py-unit-report', composition.id,
  'Complete both functions. room_counts(rows) totals the seats per room for confirmed rows. busiest_room(rows) uses those counts and returns the room with the most seats, breaking ties alphabetically. With no confirmed rooms, return an empty string.',
  'def room_counts(rows):\n    pass\n\ndef busiest_room(rows):\n    pass',
  'def room_counts(rows):\n    counts = {}\n    for row in rows:\n        if row["confirmed"]:\n            room = row["room"]\n            counts[room] = counts.get(room, 0) + row["seats"]\n    return counts\n\ndef busiest_room(rows):\n    counts = room_counts(rows)\n    if not counts:\n        return ""\n    return min(counts, key=lambda room: (-counts[room], room))',
  [call('room_counts', [[{ confirmed: true, room: 'Elm', seats: 3 }, { confirmed: false, room: 'Oak', seats: 50 }, { confirmed: true, room: 'Elm', seats: 2 }]], { Elm: 5 }, 'Test the counting helper directly'),
    call('room_counts', [[]], {}, 'No records in counting helper'),
    call('busiest_room', [[{ confirmed: true, room: 'Zinc', seats: 7 }, { confirmed: true, room: 'Ash', seats: 3 }, { confirmed: true, room: 'Ash', seats: 4 }]], 'Ash', 'Combined totals tie'),
    call('busiest_room', [[{ confirmed: false, room: 'Lab', seats: 12 }]], '', 'No confirmed rooms'),
    call('busiest_room', [[{ confirmed: true, room: 'North', seats: 4 }, { confirmed: true, room: 'South', seats: 5 }]], 'South', 'Highest total wins')],
  'Test the counting helper alone. Then handle empty counts before ordering by total and name.')

export const pythonPractical = {
  skills: [records, checks],
  chapters: [chapter(records, [projection, grouping, ordering], recordBank, recordQuestions),
    chapter(checks, [rule, boundary, composition], testBank, testQuestions)],
  bank: [...recordBank, ...testBank],
  unit: { ...unit('python-practical-unit', 'Practical Python', [records.id, checks.id]), quiz: versioned('python-practical-quiz', {
    title: 'Practical Python unit quiz', items: [
      choice('q-py-unit-gate', projection.id, 'A list can include two rows with the same label. Which approach preserves both qualifying labels in input order?', ['Append each label to a list', 'Use a set of labels', 'Use labels as dictionary keys'], 0, 'A list retains a separate element for each qualifying row.'),
      short('q-py-unit-total', grouping.id, 'Durations for the same room are 8, 3, and 5. What is the grouped total?', 16, 'Add each duration to the value already stored for the room.'),
      choice('q-py-unit-tie', ordering.id, 'A result sorts by descending points, then name A to Z. Which name wins a tie between Noor and Jade?', ['Noor', 'Jade', 'The last input row'], 1, 'Jade sorts before Noor under an alphabetical tie-break.'),
      { ...choice('q-py-unit-zero', boundary.id, 'A function divides by the number of qualifying rows. Which first test exposes an unguarded division?', ['Three qualifying rows', 'Rows exist, but none qualify', 'Two qualifying rows with different values'], 1, 'The qualifying count is zero even though the original input was nonempty.'),
        mistakes: { 0: 'The divisor in this test is 3. Look for a test whose filter produces no rows.', 2: 'Different values can expose bad arithmetic. For this bug, write down the divisor and look for the case where it becomes zero.' } },
      short('q-py-unit-return', rule.id, 'A helper returns min(7, 4). What integer is available to the caller?', 4, 'The smaller integer is returned.'),
      choice('q-py-unit-contract', composition.id, 'A helper takes a list of integers. Which value should a filter with no matches pass it?', ['An empty list', 'The text "no matches"', 'A dictionary'], 0, 'The empty list still satisfies the helper’s input contract.'),
      choice('q-py-unit-missed-edge', boundary.id, 'Which test distinguishes “at least 40” from “above 40”?', ['39', '40', '41'], 1, 'Only the exact threshold changes the comparison result.'),
      choice('q-py-unit-isolation', rule.id, 'Which helper is most directly testable with assert?', ['One that asks three questions with input()', 'One that reads a global list and prints it', 'One that accepts a list and returns a total'], 2, 'A direct call can provide the input and compare the returned total.'),
      unitTask
    ]
  }) }
}
