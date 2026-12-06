import { block, chapter, choice, exercise, practice, short, unit, versioned } from './studio-defs.mjs'

const diagnosis = {
  id: 'python-repeated-pairs', title: 'Diagnose repeated pairs',
  summary: 'Trace what a nested loop repeats when many records match on both sides.', requires: ['python-testable-functions']
}
const summary = {
  id: 'python-combine-totals', title: 'Combine and test customer totals',
  summary: 'Summarize each collection, include unmatched customers, and check the result.', requires: [diagnosis.id]
}

const example = (code, observed) => ({ code, observed })
const rows = (...entries) => entries.map(([customer, cents]) => ({ customer, cents }))
const caseFor = (orders, refunds, want, label) => [orders, refunds, want, label]
function coding(id, objective, prompt, name, body, cases, explanation, starter = 'pass') {
  const functionCode = text => 'def ' + name + '(orders, refunds):\n' + text.split('\n').map(line => '    ' + line).join('\n')
  const tests = cases.map(([orders, refunds, want, label]) => ({ fn: name, args: [orders, refunds], want, label, category: 'return' }))
  return exercise(id, objective, prompt, functionCode(starter), functionCode(body), tests, explanation)
}
const task = (skill, kind, title, item) => practice(item.id, skill.id, kind, title, { ...item, kind, hints: [item.explanation] })
const lesson = (id, objective, prose, exampleObj, checkpoint, teaching) => ({
  ...block(id, objective, prose, exampleObj, checkpoint),
  teaching
})
const worked = (skill, lessonBlock, why, reasoning) => practice(skill.id + '-example', skill.id, 'worked', lessonBlock.objective, {
  objective: lessonBlock.id, difficulty: 'intro', prompt: lessonBlock.prose[0], example: { code: lessonBlock.example.code, why, reasoning }
})

const pairs = lesson('py-combine-trace', 'Trace every matching pair', [
  'These are two collections of transactions whose customer IDs repeat because each order or refund is recorded separately using integer cents. When a report pairs orders and refunds inside a nested loop checking order["customer"] == refund["customer"], two orders and three refunds for A print 3750 ordered and 350 refunded instead of the true 1250 and 175!',
  'Model nested loops as a Cartesian pair grid: for each outer order, the inner loop walks through every refund from start to finish. With m orders and k refunds matching customer A, the inner body executes m × k times—adding each order k times and each refund m times.',
  'Only two special sizes hide the bug: 1 × 1 produces 1 pair and reports the exact sum by sheer luck, while 1 × 0 visits 0 pairs and silently omits the unmatched order! Whenever two independent transaction streams share a key, trace how many times a single record enters the inner body before trusting a total.'
], example(`orders = [{"customer": "A", "cents": 1000},
          {"customer": "A", "cents": 250}]
refunds = [{"customer": "A", "cents": 100},
           {"customer": "A", "cents": 25},
           {"customer": "A", "cents": 50}]
ordered = refunded = count = 0
for order in orders:
    for refund in refunds:
        if order["customer"] == refund["customer"]:
            count += 1
            ordered += order["cents"]
            refunded += refund["cents"]
print(count, ordered, refunded)`, '6 3750 350'),
short('cp-py-combine-trace', 'py-combine-trace', 'Customer B has three orders and two refunds. How many times does the nested loop add the cents for one particular refund?', 3,
  'That refund matches all three orders for B. It should contribute its cents only once to the refund total.'),
{
  predict: 'Hold the 1,000-cent order fixed and trace the three refund visits. Predict how many times it is added.',
  subgoals: [
    { lines: [1, 5], label: 'Define 2 orders and 3 refunds sharing customer "A"' },
    { lines: [6, 12], label: 'Run nested pair loop: each matching pair adds both cents again' },
    { lines: [13, 13], label: 'Print pair count (6) and inflated totals (3750, 350)' }
  ],
  columns: ['Completed outer visit', 'Pairs so far', 'Order cents so far', 'Refund cents so far'],
  rows: [['1,000-cent order', '3', '3,000', '175'], ['250-cent order', '6', '3,750', '350']],
  walkthrough: {
    id: 'walk-py-combine-trace',
    title: 'Watch nested loops multiply orders and refunds across matching pairs',
    purpose: 'Track how many times the same 1,000-cent order and the same 100/25/50 refunds get added.',
    code: [
      'for order in orders:            # 1000, then 250',
      '    for refund in refunds:      # 100, 25, 50',
      '        if order["customer"] == refund["customer"]:',
      '            count += 1',
      '            ordered += order["cents"]',
      '            refunded += refund["cents"]'
    ],
    steps: [
      {
        title: 'Outer pass 1 (order = 1000), first refund (100)',
        line: 5,
        memory: [{ label: 'pair', value: '(1000, 100)' }, { label: 'count', value: '1', tag: 'updated' }, { label: 'ordered / refunded', value: '1000 / 100' }],
        note: 'First matching pair adds 1000 to ordered and 100 to refunded.',
        predict: 'What happens to ordered when the inner loop steps to refund = 25 and 50?'
      },
      {
        title: 'Finish outer pass 1 (3 refunds against 1000)',
        line: 6,
        memory: [{ label: 'order', value: '1000 (added 3×!)' }, { label: 'count', value: '3', tag: 'updated' }, { label: 'ordered / refunded', value: '3000 / 175', tag: 'changed' }],
        note: 'The single 1000-cent order has now been added 3 times (once per refund).',
        predict: 'When outer pass 2 runs for order = 250, will the 3 refunds be added again?'
      },
      {
        title: 'Finish outer pass 2 (3 refunds against 250)',
        line: 6,
        memory: [{ label: 'order', value: '250 (added 3×!)' }, { label: 'count', value: '6', tag: 'updated' }, { label: 'ordered / refunded', value: '3750 / 350', tag: 'changed' }],
        note: 'Each refund was added a second time (175 × 2 = 350), and 250 was added 3 times (3000 + 750 = 3750).'
      }
    ]
  },
  experiment: {
    prompt: 'Compare the 2×3 pair trap against a 1×1 fixture (which hides the bug) and an unmatched order (which drops to 0).',
    inputs: [
      {
        id: 'one-by-one-hides-bug',
        label: '1 order + 1 refund for A hides nested-loop inflation (1 == 1)',
        code: 'orders = [{"customer": "A", "cents": 1000}]\nrefunds = [{"customer": "A", "cents": 100}]\nordered = refunded = count = 0\nfor o in orders:\n    for r in refunds:\n        if o["customer"] == r["customer"]:\n            count += 1\n            ordered += o["cents"]\n            refunded += r["cents"]\nprint(count, ordered, refunded)',
        observed: '1 1000 100',
        explanation: 'With 1 order and 1 refund, 1 × 1 = 1 pair, so the nested loop returns the right numbers by coincidence.'
      },
      {
        id: 'zero-refunds-omits-order',
        label: 'Order with 0 matching refunds produces 0 instead of 1000',
        code: 'orders = [{"customer": "A", "cents": 1000}]\nrefunds = []\nordered = refunded = count = 0\nfor o in orders:\n    for r in refunds:\n        if o["customer"] == r["customer"]:\n            count += 1\n            ordered += o["cents"]\n            refunded += r["cents"]\nprint(count, ordered, refunded)',
        observed: '0 0 0',
        explanation: 'When refunds is empty (or holds only another customer), the inner loop runs 0 times and silently erases the 1000-cent order.'
      }
    ]
  },
  reflection: {
    question: 'If customer A has m orders and k refunds, how many times is each order added and how many times is each refund added in the nested loop?',
    answer: 'Each order is added k times (once per matching refund) and each refund is added m times (once per matching order), yielding m × k pairs.'
  }
})

const witness = lesson('py-combine-witness', 'Choose input that exposes a repeated total', [
  'Testing a ledger summary with one order and one refund per customer passes both a buggy nested loop and a correct single-pass aggregator. Worse, noticing repeated 400-cent amounts and trying to "deduplicate" with a set drops a real second transaction and under-bills by 400 cents!',
  'Construct a *witness*—the smallest input designed specifically to break a plausible bug. To expose inflation on *both* sides simultaneously, one customer key must appear in at least two orders (m >= 2) and at least two refunds (k >= 2). Then 2 × 2 = 4 pairs double both sides, whereas 1 × 1 hides both and 1 × 2 hides refund inflation.',
  'Also keep equal amounts as separate records: two 400-cent orders and two 50-cent refunds are four distinct transactions whose true net is 700 cents rather than 350 or 1,400.'
], example(`orders = [400, 400]
refunds = [50, 50]
correct = sum(orders) - sum(refunds)
paired = sum(order - refund for order in orders for refund in refunds)
print(correct, paired)`, '700 1400'),
{ ...choice('cp-py-combine-witness', 'py-combine-witness', 'Which fixture exposes repetition of both the order and refund amounts?', [
  'Two orders for A and two refunds for B',
  'Two orders and two refunds, all for A',
  'One order and one refund for A'
], 1, 'The records must share the same key, with more than one matching row on both sides.'),
  mistakes: {
    0: 'A and B do not match each other, so a key-matching nested loop visits 0 pairs and omits both.',
    2: 'One order and one refund form only 1 pair, hiding both order and refund repetition.'
  } },
{
  predict: 'Compare sum(orders) - sum(refunds) against summing (order - refund) across all 2 × 2 pairs. What two numbers print?',
  subgoals: [
    { lines: [1, 2], label: 'Build minimal 2×2 witness with equal transaction amounts' },
    { lines: [3, 4], label: 'Compare independent difference against 2×2 Cartesian pair sum' },
    { lines: [5, 5], label: 'Print true net (700) vs doubled pair net (1400)' }
  ],
  columns: ['Fixture (same ID)', 'Pairs visited', 'Order adds per row', 'Refund adds per row', 'Exposes both?'],
  rows: [
    ['1 order, 1 refund', '1', '1×', '1×', 'No (hides bug)'],
    ['2 orders, 1 refund', '2', '1×', '2× (refund only)', 'Partial'],
    ['2 orders, 2 refunds', '4', '2×', '2×', 'Yes (witness)']
  ],
  experiment: {
    prompt: 'Test a 1×1 fixture vs 2×2 witness, and see how deduplicating equal amounts corrupts real transactions.',
    inputs: [
      {
        id: 'wrong-dedupe-loses-money',
        label: 'Deduplicating with set() drops real second 400-cent order',
        code: 'orders = [400, 400]\nrefunds = [50, 50]\ntrue_net = sum(orders) - sum(refunds)\ndeduped_net = sum(set(orders)) - sum(set(refunds))\nprint("true:", true_net, "deduped:", deduped_net)',
        observed: 'true: 700 deduped: 350',
        explanation: 'Two 400-cent orders are two separate transactions; deduplicating equal amounts discards half the revenue and refunds.'
      },
      {
        id: 'one-by-two-partial-inflation',
        label: 'Test 1 order (400) + 2 refunds (50, 50): inflates order only',
        code: 'orders = [400]\nrefunds = [50, 50]\nprint("correct:", sum(orders) - sum(refunds), "paired:", sum(o - r for o in orders for r in refunds))',
        observed: 'correct: 300 paired: 700',
        explanation: 'With [400] and [50, 50], nested pairs add (400 - 50) + (400 - 50) = 700, doubling the single 400-cent order while keeping each 50-cent refund once.'
      }
    ]
  },
  reflection: {
    question: 'Why does deduplicating equal cents values solve the wrong problem when fixing a nested-loop report?',
    answer: 'Separate real purchases can legitimately share the exact same amount; the bug is cross-multiplying records across collections, not duplicate amounts in the data.'
  }
})

const tally = `def total_by_customer(records):
    result = {}
    for record in records:
        customer = record["customer"]
        result[customer] = result.get(customer, 0) + record["cents"]
    return result`
const combine = `def totals(orders, refunds):
    ordered = total_by_customer(orders)
    refunded = total_by_customer(refunds)
    result = {}
    for customer in ordered.keys() | refunded.keys():
        charge = ordered.get(customer, 0)
        credit = refunded.get(customer, 0)
        result[customer] = [charge, credit, charge - credit]
    return result`

const aggregate = lesson('py-combine-aggregate', 'Aggregate one collection at a time', [
  'Scan orders once and add each order to its customer’s total, then scan refunds separately using the exact same helper. Trying to pair transactions while accumulating inevitably forces some records to be skipped or visited multiple times; splitting aggregation into two independent linear passes guarantees every single record is counted once and only once.',
  'In Python’s dictionary model, total_by_customer(records) initializes one empty result dictionary before the loop and builds a map from customer ID to running integer cents via result.get(customer, 0) + record["cents"]. Equal amounts on separate rows still add separately because the loop visits every dictionary in the list in order.',
  'For A, the order pass goes 0 → 1,000 → 1,250 and the refund pass goes 0 → 100 → 125 → 175 before subtracting once at the end. Even a zero-cent record ({"customer": "Z", "cents": 0}) inserts "Z": 0 into the subtotal map—distinguishing an active customer with zero-cent activity from an absent customer.'
], example(tally + `

orders = [{"customer": "A", "cents": 1000},
          {"customer": "A", "cents": 250}]
refunds = [{"customer": "A", "cents": 100},
           {"customer": "A", "cents": 25},
           {"customer": "A", "cents": 50}]
charge = total_by_customer(orders)["A"]
credit = total_by_customer(refunds)["A"]
print(charge, credit, charge - credit)`, '1250 175 1075'),
short('cp-py-combine-aggregate', 'py-combine-aggregate', 'A customer has two distinct refunds of 25 cents. What amount goes in the refund totals dictionary?', 50,
  'Each record contributes once. Matching amounts do not make two records one transaction.'),
{
  predict: 'Predict the two subtotals separately. Which subtotal changes on a refund visit?',
  subgoals: [
    { lines: [1, 6], label: 'Define reusable single-pass subtotal helper total_by_customer' },
    { lines: [8, 12], label: 'Define independent order and refund lists' },
    { lines: [13, 15], label: 'Aggregate orders once, refunds once, and subtract final subtotals' }
  ],
  columns: ['Stage', 'Running totals for A'],
  rows: [['Scan orders', '0 → 1,000 → 1,250 ordered'], ['Scan refunds', '0 → 100 → 125 → 175 refunded'], ['Combine', '1,250 − 175 = 1,075 net']],
  experiment: {
    prompt: 'Verify that zero-cent transactions register a key and that equal amounts add independently.',
    inputs: [
      {
        id: 'zero-cent-creates-key',
        label: 'Zero-cent record still registers customer key at 0',
        code: tally + '\n\nprint(total_by_customer([{"customer": "Z", "cents": 0}, {"customer": "B", "cents": 45}, {"customer": "B", "cents": 45}]))',
        observed: "{'Z': 0, 'B': 90}",
        explanation: 'Adding 0 stores key "Z": 0 cleanly and adds both 45-cent orders for "B" into 90.'
      },
      {
        id: 'empty-collection-subtotal',
        label: 'Empty records list returns {} without crashing',
        code: tally + '\n\nprint(total_by_customer([]))',
        observed: '{}',
        explanation: 'Pre-initializing result = {} before the loop returns {} when a collection has zero records.'
      }
    ]
  },
  reflection: {
    question: 'Why does calling total_by_customer once on orders and once on refunds run in linear O(m + k) visits instead of quadratic O(m × k)?',
    answer: 'Each pass visits only its own list once and performs constant-time dictionary updates, completely avoiding nested cross-pairing.'
  }
})

const include = lesson('py-combine-union', 'Keep IDs from either side', [
  'Suppose customer A has only orders (80 cents) and customer B has only a refund (25 cents). Writing for customer in ordered: omits B completely from the final ledger—making 25 cents of refunded money vanish without trace!',
  'Model the combined key space as a set union of both dictionaries’ keys: ordered.keys() | refunded.keys(). The bitwise | operator on dictionary key views produces every unique customer present on either side (or both), with zero duplicates.',
  'Inside that loop, ordered.get(customer, 0) and refunded.get(customer, 0) safely supply 0 whenever a customer appears on only one side, producing [80, 0, 80] for A and [0, 25, -25] for B. A balanced customer whose orders and refunds cancel to zero ([40, 40, 0]) still stays in the ledger because they appeared in the key union.'
], example(tally + '\n\n' + combine + `

report = totals([{"customer": "A", "cents": 80}],
                [{"customer": "B", "cents": 25}])
print(report["A"], report["B"])`, '[80, 0, 80] [0, 25, -25]'),
{ ...choice('cp-py-combine-union', 'py-combine-union', 'C has no orders and a 40-cent refund. Which [ordered, refunded, net] belongs to C?', [
  '[40, 0, 40]', '[0, 40, -40]', 'Omit C'
], 1, 'Include the refund-only ID. Subtract 40 from an order total of zero.'),
  mistakes: {
    0: 'C had 0 ordered and 40 refunded, not 40 ordered; net is 0 - 40 = -40.',
    2: 'Omitting refund-only customers loses real transactions; the union ordered.keys() | refunded.keys() keeps C.'
  } },
{
  predict: 'Which customer keys belong to ordered.keys() | refunded.keys(), and what does ordered.get("B", 0) supply?',
  subgoals: [
    { lines: [1, 6], label: 'Subtotal helper total_by_customer' },
    { lines: [8, 16], label: 'Combine key union ordered.keys() | refunded.keys() with 0 fallbacks' },
    { lines: [18, 20], label: 'Print order-only A [80, 0, 80] and refund-only B [0, 25, -25]' }
  ],
  columns: ['Customer', 'ordered.get(k, 0)', 'refunded.get(k, 0)', 'Net (charge - credit)'],
  rows: [
    ['"A" (order-only)', '80', '0 (fallback)', '80'],
    ['"B" (refund-only)', '0 (fallback)', '25', '-25']
  ],
  experiment: {
    prompt: 'Contrast key union (|) against iterating only ordered keys or taking key intersection (&).',
    inputs: [
      {
        id: 'order-keys-only-drops-b',
        label: 'Looping over ordered alone drops refund-only B',
        code: tally + '\n\ndef order_only_totals(orders, refunds):\n    ordered = total_by_customer(orders)\n    refunded = total_by_customer(refunds)\n    return {c: [ordered[c], refunded.get(c, 0), ordered[c] - refunded.get(c, 0)] for c in ordered}\n\nprint(order_only_totals([{"customer": "A", "cents": 80}], [{"customer": "B", "cents": 25}]))',
        observed: "{'A': [80, 0, 80]}",
        explanation: 'Looping only over ordered omits B completely, hiding the 25-cent refund.'
      },
      {
        id: 'intersection-drops-both',
        label: 'Using intersection (&) instead of union (|) drops both A and B',
        code: tally + '\n\nordered = total_by_customer([{"customer": "A", "cents": 80}])\nrefunded = total_by_customer([{"customer": "B", "cents": 25}])\nprint("union:", sorted(ordered.keys() | refunded.keys()), "intersection:", sorted(ordered.keys() & refunded.keys()))',
        observed: "union: ['A', 'B'] intersection: []",
        explanation: 'Key intersection (&) requires appearance on both sides and drops every one-sided customer.'
      }
    ]
  },
  reflection: {
    question: 'Why does the ledger include a customer whose orders and refunds sum to [40, 40, 0] rather than omitting zero-net balances?',
    answer: 'Because the customer participated in real transactions on both sides; [40, 40, 0] records both volumes and shows they balanced.'
  }
})

const verify = lesson('py-combine-verify', 'Test duplicates, absent sides, and row order', [
  'Passing a single smoke check without raising an error can still hide silent ledger defects: dropping repeated equal 20-cent orders, stripping zero-net customers from the output, omitting refund-only keys, or producing answers that accidentally depend on input arrival order!',
  'Verify summary code against four explicit invariants before trusting it: (1) repeated transactions with equal amounts sum independently; (2) one-sided customers remain in the report with 0 on the missing side; (3) balanced zero-net entries such as [40, 40, 0] stay present; and (4) reversing both input lists (orders[::-1], refunds[::-1]) preserves the exact multiset of records and must yield an equal summary dictionary.',
  'Because Python compares dictionaries with == by matching keys and values regardless of insertion order, asserting totals(orders[::-1], refunds[::-1]) == totals(orders, refunds) tests order invariance directly. Also verify both empty inputs ([], []), which must yield {}.'
], example(tally + '\n\n' + combine + `

orders = [{"customer": "A", "cents": 20},
          {"customer": "A", "cents": 20}]
refunds = [{"customer": "B", "cents": 5},
           {"customer": "A", "cents": 40}]
assert totals(orders, refunds) == {"A": [40, 40, 0], "B": [0, 5, -5]}
assert totals(orders[::-1], refunds[::-1]) == totals(orders, refunds)
print("Totals match after reordering")`, 'Totals match after reordering'),
{ ...choice('cp-py-combine-verify', 'py-combine-verify', 'Which change should preserve every customer’s totals?', [
  'Drop the second 20-cent order', 'Reverse both lists without dropping records', 'Keep only IDs that appear on both sides'
], 1, 'The lists contain the same transactions after reordering. The totals depend on the records, not their positions.'),
  mistakes: {
    0: 'Dropping the second 20-cent order cuts customer A’s ordered total in half from 40 to 20.',
    2: 'Keeping only shared IDs drops refund-only customer B ([0, 5, -5]).'
  } },
{
  predict: 'Trace A and B in both original and reversed order. What exact dictionary values satisfy both assertions?',
  subgoals: [
    { lines: [1, 16], label: 'Load separate subtotal helper and union combiner' },
    { lines: [18, 21], label: 'Build fixture with duplicate 20s, zero-net A, and refund-only B' },
    { lines: [22, 24], label: 'Assert exact summary dict and order invariance under [::-1]' }
  ],
  columns: ['Invariant tested', 'Fixture feature', 'Expected result'],
  rows: [
    ['Equal amounts preserved', 'Two 20-cent orders for A', 'A ordered = 40'],
    ['Zero-net retained', 'A ordered 40, refunded 40', '"A": [40, 40, 0]'],
    ['One-sided key retained', 'B has only 5-cent refund', '"B": [0, 5, -5]'],
    ['Order invariance', 'orders[::-1], refunds[::-1]', 'Equal dictionary']
  ],
  experiment: {
    prompt: 'Watch the verification suite catch a buggy zero-net filter and check empty-collection handling.',
    inputs: [
      {
        id: 'drop-zero-net-caught',
        label: 'Filtering out net == 0 breaks the assertion on A: [40, 40, 0]',
        code: tally + '\n\ndef buggy_drop_zero(orders, refunds):\n    o, r = total_by_customer(orders), total_by_customer(refunds)\n    return {c: [o.get(c,0), r.get(c,0), o.get(c,0)-r.get(c,0)] for c in o.keys() | r.keys() if o.get(c,0) - r.get(c,0) != 0}\n\norders = [{"customer": "A", "cents": 20}, {"customer": "A", "cents": 20}]\nrefunds = [{"customer": "B", "cents": 5}, {"customer": "A", "cents": 40}]\nprint("buggy:", buggy_drop_zero(orders, refunds))',
        observed: "buggy: {'B': [0, 5, -5]}",
        explanation: 'Dropping net == 0 silently erases customer A even though 80 cents of transactions occurred.'
      },
      {
        id: 'empty-inputs-and-reorder',
        label: 'Verify empty collections ([], []) -> {} and key-order independence',
        code: tally + '\n\n' + combine + '\n\nprint("empty:", totals([], []))\nprint("dict equality ignores insertion order:", {"B": [0, 5, -5], "A": [40, 40, 0]} == {"A": [40, 40, 0], "B": [0, 5, -5]})',
        observed: 'empty: {}\ndict equality ignores insertion order: True',
        explanation: 'Reversing inputs inserts B before A, yet Python dict == evaluates True when every key and list value matches.'
      }
    ]
  },
  reflection: {
    question: 'Why does reversing both input lists catch bugs that rely on first-seen order or overwrite instead of summing?',
    answer: 'Reordering changes which record arrives first and which key inserts first; only a true order-independent sum over the key union produces an identical summary dictionary.'
  }
})

const aOrders = rows(['A', 1000], ['A', 250])
const aRefunds = rows(['A', 100], ['A', 25], ['A', 50])
const across = [rows(['B', 45], ['C', 70], ['B', 45], ['Z', 0]), rows(['D', 8], ['B', 15], ['B', 15], ['C', 70])]
const customerCases = [
  caseFor(aOrders, aRefunds, { A: [1250, 175, 1075] }, 'Two orders and three refunds for A'),
  caseFor(...across, { B: [90, 30, 60], C: [70, 70, 0], D: [0, 8, -8], Z: [0, 0, 0] }, 'Repeated amounts, zero totals, and unmatched IDs'),
  caseFor(...across.map(side => [...side].reverse()), { B: [90, 30, 60], C: [70, 70, 0], D: [0, 8, -8], Z: [0, 0, 0] }, 'Same totals with both inputs reversed'),
  caseFor(rows(['X', 19]), [], { X: [19, 0, 19] }, 'Only orders'),
  caseFor([], rows(['Q', 9], ['Q', 9]), { Q: [0, 18, -18] }, 'Only refunds'),
  caseFor([], [], {}, 'Both collections empty')
]
const summaryBody = tally + '\n\n' + combine
const customerTotals = { ...coding('py-combine-customer-totals', include.id,
  'Write customer_totals(orders, refunds). Return a dictionary mapping each customer in either list to [ordered_cents, refunded_cents, net_cents]. Both lists contain records with customer and cents fields. Use 0 for a missing side and subtract refunds from orders. Count every transaction.',
  'customer_totals', 'return {}', customerCases, 'Sum each collection separately. Combine the two sets of keys and use zero for a missing subtotal.'),
  solution: summaryBody.replace('def totals(', 'def customer_totals(') }

const countBody = side => `counts = {}
for row in ${side}:
    key = row["customer"]
    counts[key] = counts.get(key, 0) + 1`
const netBody = `net = {}
for order in orders:
    key = order["customer"]
    net[key] = net.get(key, 0) + order["cents"]
for refund in refunds:
    key = refund["customer"]
    net[key] = net.get(key, 0) - refund["cents"]
return net`
const diagnosticBank = [
  worked(diagnosis, pairs, 'Why is the 1,000-cent order counted three times?', 'The inner loop visits all three refunds for that order. Each visit adds its cents to the order sum.'),
  task(diagnosis, 'guided', 'Count visits in the original nested loop', coding('py-combine-pair-guided', pairs.id,
    'Complete pair_visits(orders, refunds). Return the number of pairs sharing a customer ID. This helper measures how many times the faulty loop visits its body. The cents fields do not affect the count.',
    'pair_visits', 'return sum(1 for order in orders for refund in refunds if order["customer"] == refund["customer"])',
    [caseFor(aOrders, aRefunds, 6, 'Two times three'), caseFor(...across, 5, 'Two customers match'), caseFor([], aRefunds, 0, 'No pairs')],
    'Each matching trip through the inner loop adds one.', 'visits = 0\nfor order in orders:\n    for refund in refunds:\n        # Count a visit when the customer IDs match.\n        pass\nreturn visits')),
  task(diagnosis, 'independent', 'Measure inflated order cents', coding('py-combine-order-inflation', pairs.id,
    'Write inflated_order_cents(orders, refunds). For each order, count its matching refunds. When at least two match, add the order’s cents for every match beyond the first. Return the total extra cents. Orders with zero matches are omitted by the buggy loop, so they contribute zero extra cents here.',
    'inflated_order_cents', countBody('refunds') + '\nreturn sum(row["cents"] * max(0, counts.get(row["customer"], 0) - 1) for row in orders)',
    [caseFor(aOrders, aRefunds, 2500, 'Two extra copies per order'), caseFor(...across, 90, 'Unmatched orders contribute no extra cents'),
      caseFor(rows(['X', 50]), rows(['X', 5]), 0, 'One pair repeats nothing'), caseFor(aOrders, [], 0, 'No refunds')],
    'Each order contributes its cents one extra time per matching refund after the first.')),
  task(diagnosis, 'delayed', 'Measure extra visits to refund records', coding('py-combine-extra-refund-visits', pairs.id,
    'Write extra_refund_visits(orders, refunds). In the nested pairs loop, a refund is revisited once for every matching order after the first. Count the revisits, across all refunds. Unmatched refunds contribute zero. Count separate refund records even when their cents match.',
    'extra_refund_visits', countBody('orders') + '\nreturn sum(max(0, counts.get(row["customer"], 0) - 1) for row in refunds)',
    [caseFor(aOrders, aRefunds, 3, 'Each refund appears twice'), caseFor(...across, 2, 'Repeated refunds and unmatched customers'), caseFor([], aRefunds, 0, 'No orders')],
    'Find the number of matching orders per refund, then count visits beyond the first.')),
  task(diagnosis, 'delayed', 'Find customers whose rows repeat in the loop', coding('py-combine-repeat-customers', witness.id,
    'Write repeated_customers(orders, refunds). Return a sorted list of IDs that appear on both sides and have multiple records on either side. A customer with exactly one order and one refund does not qualify.',
    'repeated_customers', countBody('orders') + '\norders_per_id = counts\n' + countBody('refunds') +
      '\nreturn sorted(customer for customer in orders_per_id if customer in counts and (orders_per_id[customer] > 1 or counts[customer] > 1))',
    [caseFor(rows(['Z', 1], ['Z', 1], ['A', 3], ['B', 5], ['OneSide', 2], ['OneSide', 2]),
      rows(['Z', 1], ['A', 3], ['A', 3], ['B', 1]), ['A', 'Z'], 'Repeats on either side and sorted IDs'),
      caseFor(rows(['A', 5]), rows(['B', 5]), [], 'Disjoint IDs'), caseFor([], [], [], 'No records')],
    'Count each ID on each side. Restrict the result to shared IDs before testing counts above one.')),
  task(diagnosis, 'delayed', 'Find orders the nested loop would omit', coding('py-combine-omitted-orders', witness.id,
    'Write omitted_order_cents(orders, refunds). Total the order cents for customers with no refund records. A refund of 0 cents still creates a matching pair.',
    'omitted_order_cents', 'refunded_ids = {row["customer"] for row in refunds}\nreturn sum(row["cents"] for row in orders if row["customer"] not in refunded_ids)',
    [caseFor(rows(['Z', 20], ['X', 12], ['Z', 20]), rows(['X', 0], ['Y', 8]), 40, 'Zero refund is still a match'),
      caseFor(aOrders, [], 1250, 'Every order omitted'), caseFor([], aRefunds, 0, 'No orders')],
    'Check whether an ID exists in the refund records. The total refund amount does not establish whether a record is present.')),
  task(diagnosis, 'transfer', 'Audit a volunteer check-in report', coding('py-combine-volunteer-audit', witness.id,
    'For this task orders are check-in records and refunds are checkout records. The customer field holds a volunteer ID. Write missing_checkout(orders, refunds) to return a dictionary counting each check-in for volunteers with no checkout record. Ignore the cents field.',
    'missing_checkout', countBody('orders') + '\nchecked_out = {row["customer"] for row in refunds}\nreturn {key: count for key, count in counts.items() if key not in checked_out}',
    [caseFor(rows(['Lia', 0], ['Ren', 0], ['Lia', 0]), rows(['Ren', 0]), { Lia: 2 }, 'Repeat check-ins without checkout'),
      caseFor(rows(['Una', 0]), [], { Una: 1 }, 'Only check-ins'), caseFor([], rows(['Una', 0]), {}, 'Only checkouts')],
    'Use the presence of an ID on the checkout side. Count every qualifying check-in.'))
]

const summaryBank = [
  worked(summary, aggregate, 'Why do equal refund amounts both belong in the subtotal?', 'Each row represents a transaction. Group by customer and add the cents of every row.'),
  task(summary, 'guided', 'Fill in the order subtotals', coding('py-combine-order-guide', aggregate.id,
    'Complete order_amounts(orders, refunds). Return total order cents per customer. This helper handles the order side only, so its second argument is unused.',
    'order_amounts', 'result = {}\nfor row in orders:\n    key = row["customer"]\n    result[key] = result.get(key, 0) + row["cents"]\nreturn result',
    [caseFor(aOrders, aRefunds, { A: 1250 }, 'Multiple orders for one customer'), caseFor(...across, { B: 90, C: 70, Z: 0 }, 'Duplicate amounts and zero total'), caseFor([], aRefunds, {}, 'No orders')],
    'Add each record’s cents to the preceding subtotal for that key.', 'result = {}\nfor row in orders:\n    key = row["customer"]\n    # Add the row to this customer\'s subtotal.\n    pass\nreturn result')),
  task(summary, 'independent', 'Build customer totals from orders and refunds', customerTotals),
  task(summary, 'delayed', 'Calculate net balances from two collections', coding('py-combine-net-balances', include.id,
    'Write net_balances(orders, refunds). Return a dictionary with one integer balance per customer who appears in either list. Add order cents and subtract refund cents. Retain customers with a zero balance.',
    'net_balances', netBody,
    [caseFor(aOrders, aRefunds, { A: 1075 }, 'Both sides have repeated IDs'),
      caseFor(...across, { B: 60, C: 0, D: -8, Z: 0 }, 'Zero and refund-only balances'),
      caseFor([], rows(['R', 3], ['R', 3]), { R: -6 }, 'Only repeated refunds'), caseFor([], [], {}, 'No transactions')],
    'Accumulate each order with a plus and each refund with a minus. Keep the dictionary entry even if the balance reaches zero.')),
  task(summary, 'delayed', 'Report totals for refund-only customers', coding('py-combine-refund-only', include.id,
    'Write refund_only(orders, refunds). Return a dictionary of total refund cents per customer who has refund records and has no order records. An order for 0 cents still makes its customer ineligible.',
    'refund_only', 'ordered_ids = {row["customer"] for row in orders}\nresult = {}\nfor row in refunds:\n    key = row["customer"]\n    if key not in ordered_ids:\n        result[key] = result.get(key, 0) + row["cents"]\nreturn result',
    [caseFor(rows(['A', 0], ['B', 90]), rows(['C', 2], ['A', 8], ['C', 2], ['D', 0]), { C: 4, D: 0 }, 'Exclude zero-cent order, keep zero-cent refund'),
      caseFor([], aRefunds, { A: 175 }, 'All refunds are eligible'), caseFor(aOrders, [], {}, 'No refunds')],
    'Use a set of order IDs for the presence check, then add all qualifying refund records.')),
  task(summary, 'delayed', 'Flag refunds above the order subtotal', coding('py-combine-refund-excess', verify.id,
    'Write refund_excess(orders, refunds). Return a dictionary only for customers whose total refunds exceed total orders. For each, return the extra refund cents. Include refund-only customers with positive refunds. A zero difference is omitted.',
    'refund_excess', netBody.replace('return net', 'return {key: -balance for key, balance in net.items() if balance < 0}'),
    [caseFor(rows(['A', 30], ['A', 30], ['B', 10]), rows(['A', 40], ['A', 30], ['B', 10], ['C', 5]), { A: 10, C: 5 }, 'Compare final totals and keep refund-only customer'),
      caseFor(rows(['B', 6]), rows(['B', 3], ['B', 3]), {}, 'Exact balance is omitted'),
      caseFor([], rows(['R', 1], ['R', 1]), { R: 2 }, 'Duplicate refunds add separately'), caseFor([], [], {}, 'No transactions')],
    'Compute a balance per customer before filtering. A negative balance gives the refund excess.')),
  task(summary, 'transfer', 'Compare planned and delivered supplies', coding('py-combine-supply-audit', verify.id,
    'Here orders are planned deliveries and refunds are actual deliveries. customer is a site ID and cents holds a whole crate count. Write shortages(orders, refunds). Return the number of missing crates per site with a positive shortage. Ignore extra deliveries.',
    'shortages', netBody.replace('return net', 'return {key: shortage for key, shortage in net.items() if shortage > 0}'),
    [caseFor(rows(['North', 3], ['North', 3], ['West', 4]), rows(['North', 2], ['North', 2], ['East', 6]), { North: 2, West: 4 }, 'Repeated quantities, missing site, and surplus'),
      caseFor([], rows(['East', 1]), {}, 'Only actual deliveries'), caseFor(rows(['North', 3]), rows(['North', 3]), {}, 'No shortfall')],
    'Total all units at each site before subtracting or deciding whether a shortage exists.'))
]

const diagnosticQuiz = [
  short('q-py-combine-pair-count', pairs.id, 'Four orders and three refunds share one customer ID. How many matching pairs does the nested loop visit?', 12, 'Each order visits three refunds. Four times three is twelve.'),
  short('q-py-combine-times-refund', pairs.id, 'Five orders share the ID of a particular refund. How many times will its cents be added in the nested loop?', 5, 'Every matching order adds that refund once.'),
  choice('q-py-combine-detect-same', witness.id, 'Which fixture can hide the pairing bug?', ['Four orders and three refunds for the same ID', 'One order and one refund for the same ID', 'Two of each for the same ID'], 1, 'One match on each side creates one pair and repeats neither amount.'),
  choice('q-py-combine-duplicates', witness.id, 'Two separate refunds for A are both for 40 cents. What can you infer from the equal amounts?', ['Only the first refund should count', 'Only the second refund should count', 'Each refund should count once'], 2, 'Separate transactions may have the same amount.'),
  coding('q-py-combine-count-unmatched', witness.id, 'Write unmatched_orders(orders, refunds). Count order records whose customer does not appear in the refund list. Repeated orders count separately. Ignore cents.',
    'unmatched_orders', 'matched = {row["customer"] for row in refunds}\nreturn sum(row["customer"] not in matched for row in orders)',
    [caseFor(rows(['D', 2], ['D', 2], ['H', 6]), rows(['H', 0]), 2, 'Repeated orders and 0-cent match'),
      caseFor(rows(['A', 3]), [], 1, 'No refunds'), caseFor([], aRefunds, 0, 'No orders')], 'Collect refund IDs and count each order with a missing ID.')
]
const summaryQuiz = [
  short('q-py-combine-subtotal', aggregate.id, 'An order list has 38, 38, and 2 cents for the same customer. What is its order subtotal?', 78, 'Add each transaction once, including both orders for 38 cents.'),
  short('q-py-combine-signed', include.id, 'A refund-only customer has two refunds of 8 cents. What is the net balance?', -16, 'Start with zero order cents and subtract the full refund subtotal.'),
  choice('q-py-combine-keys', include.id, 'An ID appears only in the refund list. Which key set includes it and all order-only IDs?', ['The keys the dictionaries share', 'The order dictionary keys', 'The union of the key sets'], 2, 'The union includes a key from either collection.'),
  choice('q-py-combine-reordered', verify.id, 'What should happen to the entries of the summary dictionary when both input lists are reversed?', ['The entries stay equal', 'Refund-only IDs disappear', 'The balances change signs'], 0, 'Summing the same transactions gives the same result for each customer.'),
  coding('q-py-combine-open-balances', verify.id, 'Write open_balances(orders, refunds). Return a dictionary of net cents per customer, omitting balances of exactly zero. Include positive and negative nonzero balances.',
    'open_balances', netBody.replace('return net', 'return {key: balance for key, balance in net.items() if balance != 0}'),
    [caseFor(...across, { B: 60, D: -8 }, 'Duplicate amounts and zero balances omitted'), caseFor([], rows(['T', 30]), { T: -30 }, 'Only refunds'),
      caseFor(rows(['S', 1]), [], { S: 1 }, 'Only orders'), caseFor([], [], {}, 'No transactions')], 'Accumulate the balance completely before dropping zero entries.')
]
const integration = { ...coding('q-py-combine-account-ledger', verify.id,
  'Write account_ledger(orders, refunds) for a prepaid workshop. The orders list represents deposits and refunds represents withdrawals. Each row has customer and cents fields. Return every customer’s [deposited_cents, withdrawn_cents, remaining_cents]. Preserve separate transactions of equal value and use 0 for an absent side.',
  'account_ledger', 'return {}', [
    caseFor(rows(['J', 30], ['W', 0], ['J', 30]), rows(['J', 2], ['R', 7], ['J', 2], ['J', 4]), { J: [60, 8, 52], W: [0, 0, 0], R: [0, 7, -7] }, 'Repeated charges and withdrawals, unmatched accounts'),
    caseFor(rows(['K', 42], ['K', 42]), rows(['K', 84]), { K: [84, 84, 0] }, 'Balanced account remains'), caseFor([], [], {}, 'Nothing to report'),
    caseFor([], rows(['Q', 9]), { Q: [0, 9, -9] }, 'Only withdrawals'), caseFor(rows(['Q', 9]), [], { Q: [9, 0, 9] }, 'Only deposits')
  ], 'Total deposits and withdrawals independently, then combine the union of the account IDs.'),
  solution: summaryBody.replace('def totals(', 'def account_ledger(') }

export const pythonCombine = {
  skills: [diagnosis, summary],
  chapters: [chapter(diagnosis, [pairs, witness], diagnosticBank, diagnosticQuiz),
    chapter(summary, [aggregate, include, verify], summaryBank, summaryQuiz)],
  bank: [...diagnosticBank, ...summaryBank],
  unit: { ...unit('python-combine-unit', 'Combine records without double-counting', [diagnosis.id, summary.id]),
    quiz: versioned('python-combine-unit-quiz', { title: 'Combine records without double-counting quiz', items: [
      short('q-py-combine-unit-pairs', pairs.id, 'Two deposits and four withdrawals share the same ID. How many pairs does the inner loop visit?', 8, 'Each of two deposits pairs with four withdrawals.'),
      short('q-py-combine-unit-charge', pairs.id, 'One 200-cent order is paired with three refunds. How many cents are added to the order total by that loop?', 600, 'The loop adds the same 200 cents three times.'),
      choice('q-py-combine-unit-fixture', witness.id, 'Which test distinguishes grouping every transaction from dropping repeated amounts?', [
        'One order for 10 cents', 'Two orders for the same customer, each for 10 cents', 'An empty order list'
      ], 1, 'The two orders must sum to 20 cents, even though their amounts match.'),
      short('q-py-combine-unit-total', aggregate.id, 'A customer ordered 120 and 20 cents and received refunds of 10 and 20 cents. What is its net balance?', 110, 'The order subtotal is 140 and the refund subtotal is 30.'),
      choice('q-py-combine-unit-absent', include.id, 'What subtotal do you use for a customer who exists on only the other side?', [
        'The same subtotal as the other side', 'The most recent subtotal', 'Zero'
      ], 2, 'An absent side contributes zero for that customer.'),
      choice('q-py-combine-unit-zero', include.id, 'An order and refund fully cancel. The report includes every customer with a transaction. What happens to the ID?', [
        'Keep the ID with a zero net', 'Drop the ID because its balance is zero', 'Keep it only when the refund arrived first'
      ], 0, 'The customer is present on both sides, even though the net is zero.'),
      choice('q-py-combine-unit-input-order', verify.id, 'Which expected result is suitable for comparing the same transactions in a different order?', [
        'A dictionary of totals keyed by customer', 'The first input row', 'A list of customer IDs in visit order'
      ], 0, 'The dictionary compares customers and totals independently of visit order.'),
      choice('q-py-combine-unit-premature', verify.id, 'Which check best catches a function that silently drops customers absent from the order list?', [
        'A customer has only one order', 'A customer has a refund and no orders', 'A customer has two orders and one refund'
      ], 1, 'A refund-only customer must still be in the report.'),
      integration
    ] })
  }
}
