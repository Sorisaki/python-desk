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
const lesson = (id, objective, prose, exampleObj, checkpoint, teaching) => ({
  ...block(id, objective, prose, exampleObj, checkpoint),
  teaching
})
const worked = (skill, lessonBlock, why, reasoning) => practice(skill.id + '-example', skill.id, 'worked', lessonBlock.objective, {
  objective: lessonBlock.id, difficulty: 'intro', prompt: lessonBlock.prose[0], example: { code: lessonBlock.example.code, why, reasoning }
})

const projection = lesson('py-record-project', 'Filter rows and build a new result', [
  'Suppose a warehouse log holds multiple shipments of the same item name, such as two separate Oak entries separated by a zero-count Pine entry. If you store qualifying labels in a dictionary keyed by label or in a set, the second Oak disappears—reporting one shipment instead of two!',
  'Model each record as a dictionary mapping field names ("label", "count") to values inside an ordered list of row references. In a projection pipeline, the loop walks through the input rows one by one, tests a field predicate (row["count"] > 0), and appends the extracted field into a brand-new accumulator list initialized once before the loop.',
  'Unlike grouping, projection keeps a 1-to-1 slot in the output for every qualifying row: original visit order survives, duplicate labels (both Oak rows) remain distinct entries, and rejected rows (Pine with 0) leave earlier entries untouched. On empty input [] or when zero rows pass the filter, the loop skips appending and returns [].'
], example('stock = [\n    {"label": "Oak", "count": 2},\n    {"label": "Pine", "count": 0},\n    {"label": "Oak", "count": 5},\n]\nlabels = []\nfor row in stock:\n    if row["count"] > 0:\n        labels.append(row["label"])\nprint(labels)', "['Oak', 'Oak']"),
{ ...choice('cp-py-record-project', 'py-record-project', 'A second scan visits A with 0, B with 3, then A with 2. What does the same rule collect?', ['A, B, A', 'B, A', 'A, B'], 1, 'Skip the first row. Keep each remaining label in its input position.'),
  mistakes: {
    0: 'The first A has count 0, so row["count"] > 0 rejects it before appending.',
    2: 'Projection appends in arrival order (B arrives before the qualifying A) rather than alphabetically.'
  } },
{
  predict: 'Trace labels before you run. What should happen when a later row contributes the same label?',
  subgoals: [
    { lines: [1, 5], label: 'Bind input list of record dictionaries' },
    { lines: [6, 9], label: 'Initialize labels = [], filter count > 0, and append each matching label' },
    { lines: [10, 10], label: 'Print projected labels keeping duplicates and order' }
  ],
  columns: ['Row', 'Qualifies?', 'labels after the row'],
  rows: [['Oak, 2', 'Yes', '["Oak"]'], ['Pine, 0', 'No', '["Oak"]'], ['Oak, 5', 'Yes', '["Oak", "Oak"]']],
  experiment: {
    prompt: 'Compare list projection against accidental deduplication with a set, and check all-rejected or empty inputs.',
    inputs: [
      {
        id: 'set-loses-duplicate-oak',
        label: 'Using a set drops the second qualifying Oak shipment',
        code: 'stock = [{"label": "Oak", "count": 2}, {"label": "Pine", "count": 0}, {"label": "Oak", "count": 5}]\nas_list = [r["label"] for r in stock if r["count"] > 0]\nas_set = {r["label"] for r in stock if r["count"] > 0}\nprint("list:", as_list, "set_len:", len(as_set))',
        observed: "list: ['Oak', 'Oak'] set_len: 1",
        explanation: 'A list preserves both qualifying Oak deliveries in visit order; a set collapses them into one entry and loses order.'
      },
      {
        id: 'empty-and-all-rejected',
        label: 'Empty input [] and all-rejected rows return []',
        code: 'def project_labels(rows):\n    return [r["label"] for r in rows if r["count"] > 0]\n\nprint(project_labels([]), project_labels([{"label": "Pine", "count": 0}]))',
        observed: '[] []',
        explanation: 'Both empty input and nonempty input with zero qualifying rows cleanly return [].'
      }
    ]
  },
  reflection: {
    question: 'When should a scan project into a list instead of grouping into a dictionary?',
    answer: 'Project into a list whenever each qualifying record must stay a separate entry in arrival order—even when multiple records share the same label.'
  }
})

const grouping = lesson('py-record-group', 'Accumulate a total per key', [
  'Suppose North receives two deliveries (2 units, then 3 units). Writing totals[key] = row["units"] drops the earlier 2 and reports North: 3; meanwhile, writing totals[key] += row["units"] before the key exists crashes immediately with KeyError!',
  'Model grouping as one dictionary of key-to-bucket accumulators initialized before the loop. For each record, read its grouping key and update only that key’s bucket: totals.get(key, 0) safely supplies 0 when key is not yet in totals, adds row["units"], and stores the updated sum back under key.',
  'Because Python dictionaries preserve insertion order, first-seen keys stay in order while later matching records update their bucket in place. When a task wants the *first* record per key instead of a sum (even if its value is 0!), test key not in seen explicitly rather than relying on truthiness, so a valid 0 is never mistaken for missing.'
], example('deliveries = [\n    {"zone": "North", "units": 2},\n    {"zone": "South", "units": 4},\n    {"zone": "North", "units": 3},\n]\ntotals = {}\nfor row in deliveries:\n    key = row["zone"]\n    totals[key] = totals.get(key, 0) + row["units"]\nprint(totals["North"], totals["South"])', '5 4'),
short('cp-py-record-group', 'py-record-group', 'The first two rows for Bay carry 6 and 4 units. What total is stored for Bay?', 10, 'Both quantities contribute to the same dictionary entry.'),
{
  predict: 'Trace totals["North"] and totals["South"] row by row. What does totals.get("North", 0) return on row 1 vs row 3?',
  subgoals: [
    { lines: [1, 5], label: 'Bind delivery records list' },
    { lines: [6, 9], label: 'Initialize empty dict and accumulate each row into its zone bucket via .get(key, 0)' },
    { lines: [10, 10], label: 'Read combined zone totals (5 and 4)' }
  ],
  columns: ['Row', 'totals.get(key, 0)', 'Updated entry', 'totals dict'],
  rows: [
    ['North, 2', '0 (absent)', 'totals["North"] = 2', '{"North": 2}'],
    ['South, 4', '0 (absent)', 'totals["South"] = 4', '{"North": 2, "South": 4}'],
    ['North, 3', '2 (existing)', 'totals["North"] = 5', '{"North": 5, "South": 4}']
  ],
  walkthrough: {
    id: 'walk-py-record-group',
    title: 'Trace dictionary bucket updates across interleaved keys',
    purpose: 'Watch totals.get(key, 0) return 0 on a first visit and the saved bucket value on a later visit.',
    code: [
      'totals = {}',
      'for row in deliveries:',
      '    key = row["zone"]',
      '    totals[key] = totals.get(key, 0) + row["units"]'
    ],
    steps: [
      {
        title: 'Start with empty bucket dict',
        line: 1,
        memory: [{ label: 'totals', value: '{}', tag: 'updated' }],
        note: 'One dictionary is created before the loop to hold every zone total.',
        predict: 'On row 1 ("North", 2), what does totals.get("North", 0) return?'
      },
      {
        title: 'Row 1: create North bucket with 0 + 2',
        line: 4,
        memory: [{ label: 'row', value: 'North: +2' }, { label: 'get("North", 0)', value: '0' }, { label: 'totals', value: '{"North": 2}', tag: 'updated' }],
        note: 'North is absent so get returns 0; totals["North"] becomes 2.'
      },
      {
        title: 'Row 2: create South bucket without touching North',
        line: 4,
        memory: [{ label: 'row', value: 'South: +4' }, { label: 'get("South", 0)', value: '0' }, { label: 'totals', value: '{"North": 2, "South": 4}', tag: 'updated' }],
        note: 'Updating key "South" leaves "North" untouched at 2.',
        predict: 'On row 3 ("North", 3), what does totals.get("North", 0) return now?'
      },
      {
        title: 'Row 3: add +3 onto existing North bucket',
        line: 4,
        memory: [{ label: 'row', value: 'North: +3' }, { label: 'get("North", 0)', value: '2' }, { label: 'totals', value: '{"North": 5, "South": 4}', tag: 'changed' }],
        note: 'North already holds 2, so 2 + 3 updates the North bucket to 5.'
      }
    ]
  },
  experiment: {
    prompt: 'Expose the overwrite bug vs KeyError, and test keeping a valid 0 with key not in seen.',
    inputs: [
      {
        id: 'overwrite-and-keyerror',
        label: 'Compare totals[k] = units (overwrite) and += without get (KeyError)',
        code: 'deliveries = [{"zone": "North", "units": 2}, {"zone": "South", "units": 4}, {"zone": "North", "units": 3}]\noverwritten = {}\nfor r in deliveries:\n    overwritten[r["zone"]] = r["units"]\ntry:\n    bad = {}\n    bad["North"] += 2\nexcept KeyError as err:\n    print("overwrite North:", overwritten["North"], "KeyError:", err)',
        observed: "overwrite North: 3 KeyError: 'North'",
        explanation: 'Direct assignment overwrites 2 with 3, while += on a missing key raises KeyError; get(key, 0) avoids both.'
      },
      {
        id: 'keep-first-zero-value',
        label: 'Keep first appearance including minute 0 using key not in seen',
        code: 'scans = [{"crate": "A", "minute": 0}, {"crate": "A", "minute": 9}]\nseen = {}\nfor r in scans:\n    if r["crate"] not in seen:\n        seen[r["crate"]] = r["minute"]\nprint(seen)',
        observed: "{'A': 0}",
        explanation: 'Checking "A" not in seen preserves 0; checking if not seen.get("A"): would mistake 0 for missing and overwrite with 9.'
      }
    ]
  },
  reflection: {
    question: 'Why does totals[key] = totals.get(key, 0) + amount work for both the first delivery and every later delivery to that zone?',
    answer: 'On the first visit, get returns the neutral additive identity 0; on subsequent visits, it returns the accumulated subtotal already stored at that key.'
  }
})

const ordering = lesson('py-record-order', 'Order a result with an explicit tie-break', [
  'Suppose two rows tie with score 4 (Bea arriving before Ali) while Cy has score 6. Sorting only by -row["score"] puts Cy first but leaves Bea ahead of Ali by arrival order; adding reverse=True flips both score and name backward; and writing -row["name"] crashes with TypeError because strings cannot be negated!',
  'Python’s sorted(rows, key=...) calls the key function once per record to build a comparison key without mutating the original list. When the key returns a tuple (-row["score"], row["name"]), Python compares primary fields first and consults the secondary field only when primary fields tie.',
  'Because Python’s Timsort is guaranteed stable, records whose entire key tuples match keep their original arrival order. Always sort the full qualifying collection *before* slicing top-k items such as ordered[:2]; slicing before sorting misses high-scoring records sitting near the back, and slicing [:2] safely handles 0 or 1 records without IndexError.'
], example('rows = [\n    {"name": "Bea", "score": 4},\n    {"name": "Ali", "score": 4},\n    {"name": "Cy", "score": 6},\n]\nordered = sorted(rows, key=lambda row: (-row["score"], row["name"]))\nprint([row["name"] for row in ordered])', "['Cy', 'Ali', 'Bea']"),
short('cp-py-record-order', 'py-record-order', 'Under the same rule, which name comes first among Zoe with 3, Ari with 3, and Max with 2?', 'Ari', 'Ari and Zoe tie on score. Ari sorts first by name.'),
{
  predict: 'Compute the comparison tuple (-row["score"], row["name"]) for Bea, Ali, and Cy. Which tuple compares smallest?',
  subgoals: [
    { lines: [1, 5], label: 'Bind unsorted input records (Bea and Ali tie at 4)' },
    { lines: [6, 6], label: 'Sort with tuple key (-score, name) without mutating rows' },
    { lines: [7, 7], label: 'Project ordered names [Cy, Ali, Bea]' }
  ],
  columns: ['Record', 'Key tuple (-score, name)', 'Sorted rank'],
  rows: [
    ['Cy (6)', '(-6, "Cy")', '1st (-6 < -4)'],
    ['Ali (4)', '(-4, "Ali")', '2nd ("Ali" < "Bea")'],
    ['Bea (4)', '(-4, "Bea")', '3rd']
  ],
  experiment: {
    prompt: 'Compare score-only sorting, slicing before sorting, and trying to negate a string field.',
    inputs: [
      {
        id: 'score-only-and-negate-str',
        label: 'Score-only omits tie-break; -row["name"] raises TypeError',
        code: 'rows = [{"name": "Bea", "score": 4}, {"name": "Ali", "score": 4}, {"name": "Cy", "score": 6}]\nscore_only = [r["name"] for r in sorted(rows, key=lambda r: -r["score"])]\ntry:\n    sorted(rows, key=lambda r: (r["score"], -r["name"]))\nexcept TypeError as err:\n    print("score-only:", score_only, "neg-str:", err)',
        observed: "score-only: ['Cy', 'Bea', 'Ali'] neg-str: bad operand type for unary -: 'str'",
        explanation: 'Without name in the tuple, stable sort leaves Bea before Ali; strings cannot be negated with unary minus.'
      },
      {
        id: 'slice-after-vs-before-sort',
        label: 'Slice [:2] after sorting full list vs slicing before sorting',
        code: 'rows = [{"name": "Bea", "score": 4}, {"name": "Ali", "score": 4}, {"name": "Cy", "score": 6}]\nwrong_top2 = [r["name"] for r in sorted(rows[:2], key=lambda r: (-r["score"], r["name"]))]\nright_top2 = [r["name"] for r in sorted(rows, key=lambda r: (-r["score"], r["name"]))[:2]]\nsingle_top2 = [r["name"] for r in sorted(rows[:1], key=lambda r: (-r["score"], r["name"]))[:2]]\nprint("before:", wrong_top2, "after:", right_top2, "1-item:", single_top2)',
        observed: "before: ['Ali', 'Bea'] after: ['Cy', 'Ali'] 1-item: ['Bea']",
        explanation: 'Slicing [:2] before sorting misses Cy at index 2; slicing after sorting finds [Cy, Ali] and handles 0–1 items safely.'
      }
    ]
  },
  reflection: {
    question: 'What is the difference between a stable sort on -score alone vs sorting with key (-score, name)?',
    answer: 'Stable sort on -score preserves arrival order among tied rows (Bea stays before Ali), whereas (-score, name) overrides arrival order on ties with ascending alphabetical order.'
  }
})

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

const rule = lesson('py-test-rule', 'Write a rule with a clear input and return value', [
  'Suppose a shipping helper prompts with input(), reads a shared global counter, or prints its answer instead of returning it. Automated assertions cannot supply typed lines or inspect stdout easily—and returning raw planned - picked gives -5 instead of 0 when more items were picked up than planned!',
  'Design every testable helper around a pure input-to-return contract: accept every piece of needed state explicitly through parameters, mutate no shared globals, and return the result directly to the caller. Let the caller decide whether to print, store, or assert on that returned value.',
  'Here max(0, planned - picked) clamps negative over-pick counts at the zero floor: (10, 3) yields 7, (6, 6) yields 0, and (4, 9) clamps to 0. Note that returning integer 0 is a valid non-negative answer rather than a signal of absence like None.'
], example('def remaining(planned, picked):\n    return max(0, planned - picked)\n\nprint(remaining(10, 3), remaining(4, 9))', '7 0'),
short('cp-py-test-rule', 'py-test-rule', 'What does remaining(6, 6) return at the exact boundary?', 0, 'The difference is zero. The clamp keeps it at zero.'),
{
  predict: 'Evaluate planned - picked and max(0, ...) for both calls (10, 3) and (4, 9). What integers return to print?',
  subgoals: [
    { lines: [1, 2], label: 'Accept inputs via parameters and return clamped difference' },
    { lines: [4, 4], label: 'Call directly on normal (10, 3) and over-picked (4, 9) cases' }
  ],
  columns: ['Call', 'planned - picked', 'max(0, ...)', 'Returned'],
  rows: [
    ['remaining(10, 3)', '7', 'max(0, 7) = 7', '7'],
    ['remaining(6, 6)', '0', 'max(0, 0) = 0', '0'],
    ['remaining(4, 9)', '-5', 'max(0, -5) = 0', '0']
  ],
  experiment: {
    prompt: 'Test removing the zero clamp vs printing instead of returning inside an assert check.',
    inputs: [
      {
        id: 'unclamped-negative-vs-max',
        label: 'Unclamped planned - picked returns -5 on (4, 9)',
        code: 'def unclamped(planned, picked):\n    return planned - picked\n\nprint("unclamped:", unclamped(10, 3), unclamped(4, 9))\nprint("clamped:", max(0, 4 - 9))',
        observed: 'unclamped: 7 -5\nclamped: 0',
        explanation: 'Without max(0, ...), picked > planned leaks a negative difference (-5) instead of clamping at 0.'
      },
      {
        id: 'print-breaks-assert',
        label: 'Printing helper returns None and fails assert check',
        code: 'def prints_only(planned, picked):\n    print("displayed:", max(0, planned - picked))\n\ntry:\n    assert prints_only(10, 3) == 7\nexcept AssertionError:\n    print("AssertionError: helper returned", prints_only(10, 3))',
        observed: 'displayed: 7\ndisplayed: 7\nAssertionError: helper returned None',
        explanation: 'A helper that prints without returning supplies None to assert, even though the right number appeared on stdout.'
      }
    ]
  },
  reflection: {
    question: 'Why does separating calculation (return) from display (print in the caller) make a helper far easier to test?',
    answer: 'Callers can invoke the function repeatedly with edge inputs and check exact return values with == or assert without parsing printed text or modifying globals.'
  }
})

const boundary = lesson('py-test-boundary', 'Use a small test set to distinguish plausible bugs', [
  'Studies of introductory programmers show that nearly four out of five believe they test systematically, yet they pick happy-path inputs from memory of their own code—like testing qualifies(4, 5) and qualifies(6, 5)—and miss that weight > minimum fails silently at the exact boundary!',
  'Derive test cases directly from the *specification* before inspecting or writing code. Partition the domain into equivalence classes and test every boundary neighbor: strictly below (4), exact threshold (5), strictly above (6), plus empty or zero inputs whenever allowed by the contract.',
  'An assert statement evaluates a boolean expectation and halts immediately with AssertionError when false, confirming your spec assumptions against real runs. Keep ordinary interior tests alongside boundary tests so a boundary fix never breaks regular behavior.'
], example('def qualifies(weight, minimum):\n    return weight >= minimum\n\nassert not qualifies(4, 5)\nassert qualifies(5, 5)\nassert qualifies(6, 5)\nprint("3 cases checked")', '3 cases checked'),
{ ...choice('cp-py-test-boundary', 'py-test-boundary', 'A room accepts at most 12 visitors. Which test distinguishes <= from < ?', ['11 visitors, accepted', '12 visitors, accepted', '13 visitors, rejected'], 1, 'Only equality behaves differently under the two rules.'),
  mistakes: {
    0: 'Both <= 12 and < 12 accept 11 visitors, so that test lets the bug pass silently.',
    2: 'Both <= 12 and < 12 reject 13 visitors, so neither operator is distinguished there.'
  } },
{
  predict: 'Trace qualifies(weight, 5) across 4, 5, and 6. Which single call would fail if >= were accidentally written as >?',
  subgoals: [
    { lines: [1, 2], label: 'Define inclusive threshold predicate weight >= minimum' },
    { lines: [4, 6], label: 'Assert below (4), exact boundary (5), and above (6)' },
    { lines: [7, 7], label: 'Print confirmation only if all three assertions pass' }
  ],
  columns: ['Case', 'weight >= 5', 'Buggy weight > 5', 'Distinguishes?'],
  rows: [
    ['qualifies(4, 5)', 'False', 'False', 'No (both reject)'],
    ['qualifies(5, 5)', 'True', 'False', 'Yes (catches > mutant!)'],
    ['qualifies(6, 5)', 'True', 'True', 'No (both accept)']
  ],
  experiment: {
    prompt: 'Run the exact 3-case suite against the strict > mutant, and watch why interior-only tests fail to catch it.',
    inputs: [
      {
        id: 'strict-gt-mutant-caught',
        label: 'Run 3-case suite against mutant weight > minimum',
        code: 'def mutant(weight, minimum):\n    return weight > minimum\n\nassert not mutant(4, 5)\ntry:\n    assert mutant(5, 5)\nexcept AssertionError:\n    print("Caught mutant at exact boundary (5, 5)!")\nassert mutant(6, 5)',
        observed: 'Caught mutant at exact boundary (5, 5)!',
        explanation: 'Interior inputs 4 and 6 both pass the strict > mutant; only exact equality (5, 5) triggers AssertionError.'
      },
      {
        id: 'empty-and-singleton-guards',
        label: 'Test empty [] and singleton [10] against an unguarded mean helper',
        code: 'def buggy_mean(xs):\n    return sum(xs) / len(xs)\n\nprint("singleton [10]:", buggy_mean([10]))\ntry:\n    print(buggy_mean([]))\nexcept ZeroDivisionError:\n    print("Caught ZeroDivisionError on []")',
        observed: 'singleton [10]: 10.0\nCaught ZeroDivisionError on []',
        explanation: 'Testing only non-empty lists hides the missing empty guard until [] hits division by zero.'
      }
    ]
  },
  reflection: {
    question: 'Why should you write equivalence partitions and boundary tests from the specification before reading the implementation?',
    answer: 'Basing tests on code you already wrote risks repeating the same assumptions (such as forgetting >= or []), whereas reading the specification forces you to cover every promised boundary.'
  }
})

const composition = lesson('py-test-compose', 'Compose helpers and check the handoff', [
  'Let one helper collect or transform values, then pass its result to a second helper. Even when positive and average pass their own unit tests separately, calling average(positive([0, -2])) crashes an unguarded average with ZeroDivisionError because a nonempty input turns into an empty handoff []!',
  'Model helper composition as a contract handoff: helper 1 guarantees what shape of output it emits (positive always returns a list, possibly empty), and helper 2 must safely handle every value allowed by that contract—including [] when nothing survives filtering—while using true division / rather than floor division //.',
  'Notice that filtering loses history: positive([]) and positive([0, -2]) both hand [] to average. Whenever the caller must distinguish missing input ([]) from nonempty input with zero qualifying items ([0, -2]), check the original list before calling the filter.'
], example('def positive(values):\n    return [value for value in values if value > 0]\n\ndef average(values):\n    return sum(values) / len(values) if values else 0\n\nprint(average(positive([0, 4, 9])), average(positive([0, -2])))', '6.5 0'),
{ ...choice('cp-py-test-compose', 'py-test-compose', 'Which input tests an empty handoff even though the original list had two entries?', ['[2, 0]', '[0, -4]', '[2, 4]'], 1, 'Both entries are rejected by positive. The average helper receives an empty list.'),
  mistakes: {
    0: '2 is strictly positive, so positive([2, 0]) hands [2] to average rather than an empty list.',
    2: 'Both 2 and 4 survive positive([2, 4]), so average receives a two-element list.'
  } },
{
  predict: 'Predict what positive hands to average for each call. Which answer needs a fraction, and which call reaches the empty guard?',
  subgoals: [
    { lines: [1, 2], label: 'Filter strictly positive values (output may be [])' },
    { lines: [4, 5], label: 'Guard empty handoff before true division /' },
    { lines: [7, 7], label: 'Test fractional mean [0, 4, 9] and empty handoff [0, -2]' }
  ],
  columns: ['Input', 'List passed to average', 'Total and divisor', 'Return value'],
  rows: [['[0, 4, 9]', '[4, 9]', '13 ÷ 2', '6.5'], ['[0, -2]', '[]', 'Guard returns before division', '0']],
  walkthrough: {
    id: 'walk-py-test-compose',
    title: 'Trace the list handoff and empty guard between helpers',
    purpose: 'Follow how positive transforms each input before average receives it.',
    code: [
      'def positive(values):',
      '    return [value for value in values if value > 0]',
      'def average(values):',
      '    return sum(values) / len(values) if values else 0',
      'print(average(positive([0, 4, 9])), average(positive([0, -2])))'
    ],
    steps: [
      {
        title: 'Filter [0, 4, 9] in positive',
        line: 2,
        memory: [{ label: 'input', value: '[0, 4, 9]' }, { label: 'handoff', value: '[4, 9]', tag: 'updated' }],
        note: '0 fails value > 0; 4 and 9 pass and enter the returned list.',
        predict: 'What do sum([4, 9]) / len([4, 9]) evaluate to with / vs //?'
      },
      {
        title: 'Divide 13 / 2 in average',
        line: 4,
        memory: [{ label: 'values', value: '[4, 9]' }, { label: 'return', value: '6.5', tag: 'updated' }],
        note: 'True division / keeps the fractional .5, returning 6.5.',
        predict: 'Now trace positive([0, -2]). Is the list passed to average nonempty?'
      },
      {
        title: 'Filter [0, -2] -> empty handoff []',
        line: 2,
        memory: [{ label: 'input', value: '[0, -2]' }, { label: 'handoff', value: '[]', tag: 'changed' }],
        note: 'Neither 0 nor -2 is strictly positive, so positive returns [] even though the original list had 2 items.'
      },
      {
        title: 'Guard catches [] in average before dividing',
        line: 5,
        memory: [{ label: 'values', value: '[]' }, { label: 'return', value: '0', tag: 'updated' }, { label: 'stdout', value: '6.5 0', tag: 'changed' }],
        note: 'if values evaluates False for [], so average returns 0 safely instead of dividing by len([]) == 0.'
      }
    ]
  },
  experiment: {
    prompt: 'Expose what happens when average lacks an empty guard or uses floor division //, and test missing vs all-rejected.',
    inputs: [
      {
        id: 'unguarded-handoff-crash',
        label: 'Unguarded average crashes when positive([0, -2]) hands off []',
        code: 'def positive(xs): return [x for x in xs if x > 0]\ndef unguarded_avg(xs): return sum(xs) / len(xs)\n\nprint("ok:", unguarded_avg(positive([0, 4, 9])))\ntry:\n    print(unguarded_avg(positive([0, -2])))\nexcept ZeroDivisionError:\n    print("ZeroDivisionError on empty handoff []")',
        observed: 'ok: 6.5\nZeroDivisionError on empty handoff []',
        explanation: 'A nonempty outer input [0, -2] still triggers ZeroDivisionError inside average when all elements are filtered out.'
      },
      {
        id: 'floor-div-truncates-mean',
        label: 'Compare // vs / on [8, 12] (hides bug) vs [8, 11] (exposes 9 vs 9.5)',
        code: 'for xs in [[8, 12], [8, 11]]:\n    print(xs, "true:", sum(xs) / len(xs), "floor:", sum(xs) // len(xs))',
        observed: '[8, 12] true: 10.0 floor: 10\n[8, 11] true: 9.5 floor: 9',
        explanation: 'Even sums like [8, 12] disguise // truncation; odd sums like [8, 11] or [4, 9] separate 9.5 from 9.'
      }
    ]
  },
  reflection: {
    question: 'If a caller must return "missing" for [] and "rejected" for [0, -2], why can that decision not happen inside average alone?',
    answer: 'By the time average receives [], positive has discarded whether the original list was empty or simply had no qualifying values; the caller must check for [] before filtering.'
  }
})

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
