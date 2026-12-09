export const records = [
  {
    id: 'normalize-text', chapter: 'python-text', blocks: ['text-normalize'],
    title: 'Normalize labels before comparing them', terms: ['normalization', 'key'],
    reading: [
      'Decide which differences matter in a label. When an input arrives from a form, spaces at the ends may be accidental. Strip those edges with strip(). Spaces in the middle carry different information and stay as supplied.',
      'Casefold makes strings more comparable when case is irrelevant, including some character pairs that lower does not align. Use the cleaned value as the lookup key and keep the original separately if someone needs to see what was typed.'
    ],
    example: { code: `for label in ["  Maẞe ", "MASSE", " Loading  bay ", "   "]:
    key = label.strip().casefold()
    if key:
        print(repr(key))
    else:
        print("blank label")`, output: "'masse'\n'masse'\n'loading  bay'\nblank label",
      trace: ['The first two labels produce the same comparison key.', 'strip removes the outside spaces from Loading  bay and preserves the two inside spaces.', 'The last label becomes an empty string, so it takes the blank-label branch.'] },
    boundary: 'Applying the cleanup to one side of a comparison leaves the other side inconsistent. Avoid collapsing internal whitespace unless the input contract calls for it.',
    use: 'Normalize at an input boundary when several spellings should represent the same category. Retain originals for display or audit when the spelling matters.',
    prediction: { question: 'Would “Loading bay” become the same key as “ Loading  bay ”?', answer: 'No. One internal space and two internal spaces remain different after strip and casefold.' },
    takeaways: ['Agree on a comparison key before counting or searching.', 'Choose which changes are allowed and apply them symmetrically.'],
    practice: ['python-text-tally', 'python-text-words'], sources: ['helsinki-dictionary', 'python-strings'], related: ['dictionary-counts'],
    topics: [
      { id: 'check-for-key-collisions', title: 'Detect two spellings that become the same key', aliases: ['canonical key', 'duplicate labels'],
        paragraphs: [
          'A room directory uses cleaned labels to find an entry but shows the first spelling people entered. For each nonblank label, calculate the search key before assigning to the dictionary. Check membership before storing it. When a later spelling produces the same key, the original is still there to display.',
          'Predict which entries the directory will skip and which are aliases. If the cleaned names must identify different rooms, a collision signals a data problem to report rather than something to merge. If the goal is counting room mentions, keep the collision and increase the tally instead.'
        ],
        comparison: { code: `originals = {}
for label in [" West Wing ", "WEST WING", "   ", "West  Wing"]:
    key = label.strip().casefold()
    if key == "":
        print("blank")
    elif key in originals:
        print("alias:", originals[key])
    else:
        originals[key] = label.strip()
print(list(originals.values()))`, output: "alias: West Wing\nblank\n['West Wing', 'West  Wing']" }
      }
    ]
  },
  {
    id: 'dictionary-counts', chapter: 'python-text', blocks: ['text-dict', 'text-count'],
    title: 'Use a dictionary to count by key', terms: ['key', 'lookup', 'hash-table', 'accumulator'],
    reading: [
      'A dictionary gives each key one stored value. On the first visit to a category, get supplies zero for a missing tally. Add one and write it back under that category. A later visit uses the earlier tally because the dictionary lives outside the loop.',
      'Think of separate tally boxes labeled by category. Visiting bus changes the bus box. It has no effect on tram. Reading an absent category with get does not add a new box. Only assigning a value to that key creates the entry.'
    ],
    example: { code: `counts = {}
for mode in ["tram", "bus", "tram"]:
    before = counts.get(mode, 0)
    counts[mode] = before + 1
    print(mode, before, counts[mode])
print(counts.get("ferry", 0), "ferry" in counts)
print(list(counts), sorted(counts))`, output: "tram 0 1\nbus 0 1\ntram 1 2\n0 False\n['tram', 'bus'] ['bus', 'tram']",
      trace: ['The first tram visit creates a count of 1.', 'Bus starts at zero for a different key. The second tram visit increases its own count to 2.', 'Looking up ferry returns the default. Listing the keys keeps insertion order, while sorted gives the comparison order.'] },
    boundary: 'A dictionary created inside the loop forgets every earlier count. A single integer shared across categories would also lose which category contributed.',
    use: 'Use dictionaries when you need to retrieve or update a value by label rather than by position. The same pattern can accumulate counts, minutes, or prices.',
    prediction: { question: 'If tram is visited again after printing the sorted keys, where will tram appear in list(counts)?', answer: 'First. Updating an existing key leaves its insertion position alone.' },
    depth: { title: 'A lookup can avoid a scan', text: 'In a simplified hash table, a calculation on the key suggests where to look instead of searching every label. Different keys can suggest the same place, so a real table must resolve collisions. This model explains why dictionary lookup is a useful choice for repeated counts. Python 3.7 made insertion order a language guarantee. That guarantee does not require keys to be in sorted order.', sources: ['ods-hash', 'python-order'] },
    takeaways: ['Read and update the count for the current key.', 'Use membership for presence and sorted when the order is part of the result.'],
    practice: ['python-text-count-known', 'python-text-inventory'], sources: ['python-dict', 'helsinki-dictionary', 'python-order'], related: ['normalize-text', 'filter-project-group'],
    topics: [
      { id: 'distinguish-missing-from-zero', title: 'Distinguish an unseen key from a stored zero', aliases: ['dictionary membership', 'default value'],
        paragraphs: [
          'An inventory ledger can store 0 for an item that sold out. A lookup with counts.get("pencils", 0) returns 0 both when pencils sold out and when they have no entry. Test "pencils" in counts when the report needs to say which situation occurred.',
          'For a tally, the two cases can share the same starting value. Read the default, add the contribution, then store it where that key belongs. Test a first visit, a repeat after another key, and a read of an absent key. That last read should leave the dictionary unchanged.'
        ] }
    ]
  },
  {
    id: 'filter-project-group', chapter: 'python-transform-records', blocks: ['py-record-project', 'py-record-group'],
    title: 'Choose rows and decide what each row contributes', terms: ['record', 'filter', 'projection', 'aggregation'],
    reading: [
      'A record gives related values names. As you read a repair log, first decide whether the whole row qualifies. Then decide what to keep from it. Taking only the bench name is a projection. It still produces one entry per qualifying row, including repeated names.',
      'Grouping answers a different question. If you need minutes per bench, add a row’s minutes to the subtotal stored for its bench. The list of accepted names describes visits, while the dictionary of totals describes groups. Both views can be built while reading the same rows.'
    ],
    example: { code: `jobs = [{"bench": "A", "minutes": 15},
        {"bench": "B", "minutes": 5},
        {"bench": "A", "minutes": 20}]
names = []
totals = {}
for job in jobs:
    if job["minutes"] >= 10:
        name = job["bench"]
        names.append(name)
        totals[name] = totals.get(name, 0) + job["minutes"]
print(names)
print(totals)`, output: "['A', 'A']\n{'A': 35}",
      trace: ['The first A qualifies, is appended, and gives group A a subtotal of 15.', 'The B row fails the selection test and changes neither result.', 'The second A appends a second visit and increases the same subtotal to 35.'] },
    boundary: 'Using a dictionary alone to represent the accepted names would merge the two A visits. Assigning totals[name] to just the current minutes would also erase that group’s earlier time.',
    use: 'Choose an output shape that matches the question. Use a list for individual results and a dictionary when you need totals by category.',
    prediction: { question: 'Raise the cutoff to 20. What changes?', answer: 'Only the last job qualifies. The outputs become [\'A\'] and {\'A\': 20}.' },
    takeaways: ['Separate selection from the value contributed.', 'Initialize the list or dictionary before visiting the records.'],
    practice: ['py-record-returned', 'py-record-shelf-totals'], sources: ['python-lists', 'python-dict'], related: ['sort-policies', 'dictionary-counts'],
    topics: [
      { id: 'keep-fields-until-selection', title: 'Filter while you still have the fields you need', aliases: ['filter before projection', 'group by'],
        paragraphs: [
          'A volunteer log keeps only completed deliveries. In the sample, the two North records represent different events, one complete and one pending. Projecting every row to its area first loses the completion flag. With the whole row available, decide whether it qualifies before choosing what contributes.',
          'After the filter, you can count qualifying visits or total their individual cargo. The dictionary uses the same area keys for both, but the updates answer distinct questions. Include a pending record between two completed records to check that neither the pending amount nor a reset changes the completed subtotal.'
        ],
        comparison: { code: `deliveries = [
    {"area": "North", "boxes": 2, "done": True},
    {"area": "North", "boxes": 9, "done": False},
    {"area": "North", "boxes": 3, "done": True},
    {"area": "South", "boxes": 4, "done": True},
]
visits = {}
cargo = {}
for row in deliveries:
    if row["done"]:
        area = row["area"]
        visits[area] = visits.get(area, 0) + 1
        cargo[area] = cargo.get(area, 0) + row["boxes"]
print(visits)
print(cargo)`, output: "{'North': 2, 'South': 1}\n{'North': 5, 'South': 4}" }
      }
    ]
  },
  {
    id: 'sort-policies', chapter: 'python-transform-records', blocks: ['py-record-order'],
    title: 'Order records with a tie-break', terms: ['sort-key', 'stable-sort', 'record'],
    reading: [
      'Write the ordering rule before writing the code. In a shipment queue, earlier deadlines go first. If two deadlines match, the heavier shipment goes first. If both fields match, keep arrival order.',
      'A key is a value computed for each row to guide sorting. A tuple key compares the first field first and the second only when the first ties. Python sorts smaller keys first by default. Negating just the weight reverses that field while leaving the deadline in ascending order.'
    ],
    example: { code: `shipments = [("R3", 4, 9), ("Q8", 2, 7),
             ("B5", 2, 11), ("A1", 2, 11)]
ordered = sorted(shipments, key=lambda row: (row[1], -row[2]))
print([row[0] for row in ordered])
print(shipments[0][0])`, output: "['B5', 'A1', 'Q8', 'R3']\nR3",
      trace: ['The deadline-2 rows have smaller first keys than R3.', 'B5 and A1 use -11, which comes before Q8’s -7.', 'The keys for B5 and A1 are equal. The original B5-before-A1 order survives. sorted leaves shipments unchanged.'] },
    boundary: 'reverse=True would reverse the deadline direction as well. A sort that includes the shipment name as another key would also change the order of otherwise tied arrivals.',
    use: 'Use tuple keys for rankings that combine several criteria. Choose sorted when the original collection order is still needed by the caller.',
    prediction: { question: 'Remove the minus sign on row[2]. Which shipment with deadline 2 moves first?', answer: 'Q8 moves first because 7 is less than 11. B5 still precedes A1 when both keys match.' },
    depth: { title: 'Stable sorting', text: 'A stable sort preserves the input order for entries with equal sort keys. It can act as the last tie-break when the arrival order already carries the desired meaning.', sources: ['python-sort'] },
    takeaways: ['Apply the direction of each field to that field’s key.', 'Distinguish an intentional tie-break from preserving arrival order.'],
    practice: ['py-record-waitlist', 'py-record-top-inspections'], sources: ['python-sort'], related: ['filter-project-group'],
    topics: [
      { id: 'test-the-tie-break-in-isolation', title: 'Choose tied rows that expose the second sort key', aliases: ['ascending', 'descending', 'tie break'],
        paragraphs: [
          'A help queue sorts by earliest day, then by highest priority within each day. With an Alpha request due day 2 at priority 8 and a Beta request due day 2 at priority 5, the tuple keys (2, -8) and (2, -5) distinguish the tie-break. A Gamma request due day 1 at priority 2 should still come first.',
          'To test arrival order on an exact tie, put a request with the same key as Alpha first in the input, with a name that would sort after Alpha. Stability keeps the input order. A hidden extra name key would reorder those tied rows. If the contract asks for name order, put it in the key and test it explicitly.'
        ] }
    ]
  },
  {
    id: 'compose-small-functions', chapter: 'python-testable-functions', blocks: ['py-test-rule', 'py-test-compose'],
    title: 'Give each helper one rule and a clear handoff', terms: ['contract', 'guard', 'function-composition'],
    reading: [
      'A crew report needs the largest delay from a set of readings. Each negative value marks an early arrival and should be left out, while zero is a valid on-time reading. One helper produces a list of nonnegative values. A second helper finds the largest member of the list it receives.',
      'The helpers link through a contract. If the first returns an empty list, the second must have a meaningful result for that list. Here None means there was no usable reading. You can exercise each rule on its own, then test what happens where they meet.'
    ],
    example: { code: `def usable(values):
    return [value for value in values if value >= 0]

def largest_or_none(values):
    if not values:
        return None
    return max(values)

for readings in [[-3, 0, 5], [-8, -2], []]:
    selected = usable(readings)
    print(selected, largest_or_none(selected))`, output: '[0, 5] 5\n[] None\n[] None',
      trace: ['Zero and five qualify in the first call. The largest helper receives those two values.', 'The second input contains readings, but both are excluded. The helper receives an empty list.', 'The last input starts empty and creates the same empty handoff.'] },
    boundary: 'Checking only whether the original input contains anything would miss the second case. The helper that takes a maximum needs to handle its own empty input.',
    use: 'Separate processing steps when they have different responsibilities or edge cases. Test the step producing a value and the step consuming it.',
    prediction: { question: 'What prints for readings [-1, 0]? Why is this different from [-1]?', answer: '[0] 0. The zero qualifies and is a usable value, so the second helper has an item.' },
    takeaways: ['Define the type and meaning of each returned value.', 'Test both an empty input and a nonempty input that produces an empty handoff.'],
    practice: ['py-check-reading', 'py-check-price'], sources: ['python-functions', 'think-functions'], related: ['test-for-a-bug', 'guards-and-contracts'],
    topics: [
      { id: 'test-the-value-between-helpers', title: 'Inspect the handoff that reaches a second helper', aliases: ['compose', 'empty input', 'no qualifying data'],
        paragraphs: [
          'A thermometer accepts readings from 0 through 12 degrees Celsius. The reporting helper counts how many accepted readings are exactly at freezing. It distinguishes no accepted readings from a recorded zero degree reading. Trace the value that the filter actually returns before debugging the report.',
          'The all-rejected input starts with two readings and reaches the same empty handoff as an empty input. The last example includes a legitimate zero and the upper boundary. If one helper drops zero accidentally, checking only the reported category might miss it. Inspect the filtered list independently.'
        ],
        comparison: { code: `def accepted(readings):
    return [value for value in readings if 0 <= value <= 12]

def describe(values):
    if not values:
        return "no accepted readings"
    return str(values.count(0)) + " at freezing"

for original in [[], [-2, 15], [0, 12, 13]]:
    received = accepted(original)
    print(original, "->", received, describe(received))`, output: '[] -> [] no accepted readings\n[-2, 15] -> [] no accepted readings\n[0, 12, 13] -> [0, 12] 1 at freezing' }
      }
    ]
  },
  {
    id: 'test-for-a-bug', chapter: 'python-testable-functions', blocks: ['py-test-boundary'],
    title: 'Design a test that distinguishes a mistake', terms: ['test-case', 'boundary', 'contract'],
    reading: [
      'A badge printer can pack complete sets of four. The rule returns the number of complete sets. Imagine a calculation that accidentally adds one badge before dividing. Large-looking inputs can sit far from the boundary and give the same result under both rules.',
      'Choose test values from the point where the two versions disagree. One ordinary example confirms that the rule works as intended on a common input. Another case should reveal the specific mistake. Record the expected value from the stated rule before you run either implementation.'
    ],
    example: { code: `def sets(badges):
    return badges // 4

def with_extra(badges):
    return (badges + 1) // 4

for badges in [0, 2, 3, 4]:
    print(badges, sets(badges), with_extra(badges))`, output: '0 0 0\n2 0 0\n3 0 1\n4 1 1',
      trace: ['Zero and two badges agree in both versions.', 'Three badges cannot fill a set, but the extra badge pushes the buggy version to one.', 'Four badges fill exactly one set and the versions agree again.'] },
    boundary: 'Trying only an exact multiple of four would miss this particular mistake. The informative input is the value one short of the packing boundary.',
    use: 'When debugging or writing tests, name a possible mistake and find a small input that forces it to show a different result.',
    prediction: { question: 'What is the next badge count after 4 where the two functions disagree?', answer: '7. The correct result is one complete set, and the extra badge pushes the buggy result to two.' },
    takeaways: ['Find an input that distinguishes the intended rule from the suspected bug.', 'Use ordinary, empty, and boundary cases to check different risks.'],
    practice: ['py-check-bags', 'py-check-limit-test'], sources: ['python-functions', 'python-numbers'], related: ['compose-small-functions', 'trace-and-reproduce'],
    topics: [
      { id: 'separate-neighbor-cases', title: 'Test neighboring inputs with different promises', aliases: ['edge cases', 'inclusive boundary', 'regression test'],
        paragraphs: [
          'A page range permits a request of up to 12 pages. A case of 11 helps show the ordinary rule, but both < and <= pass it. A case of 12 distinguishes those operators, while 13 catches a comparison shifted to a larger limit. Write the expected true, true, false before trying the code.',
          'If the helper also returns an explanatory message, keep the boundary assertion focused on acceptance. Then test the message in a separate case at a known rejection. When a test fails, a smaller contract tells you whether to investigate the decision or its presentation.'
        ] }
    ],
    depth: { title: 'Give cases names that describe the rule', text: 'A case named at_limit_included tells a future reader what failed even before opening its input. Keep a minimal bug-reproducing case around as a regression test after the fix. A group of named cases can document the edge of a contract more clearly than many unlabelled inputs.' }
  },
  {
    id: 'one-to-many-pairs', chapter: 'python-repeated-pairs', blocks: ['py-combine-trace'],
    title: 'Trace what a one-to-many match repeats', terms: ['one-to-many', 'multiplicity', 'key'],
    reading: [
      'A pallet has two weigh slips and three inspection records. Each slip pairs with all three inspections if you combine the lists by pallet ID. Those pairs are real matches, but they do not represent six separate weight measurements.',
      'With one slip and three inspections, the slip contributes to three pairs. That is a one-to-many relationship. When both collections contain repeats for the same key, that key produces the product of its two row counts. The total pair count adds those products across all shared keys. This can be useful when you need a result per pair, and misleading when you want a total per original collection.'
    ],
    example: { code: `loads = [("P4", 120), ("P4", 30)]
inspections = [("P4", "seal"), ("P4", "label"), ("P4", "wrap")]
pairs = 0
paired_weight = 0
for pallet, weight in loads:
    for inspected_pallet, name in inspections:
        if pallet == inspected_pallet:
            pairs += 1
            paired_weight += weight
print(pairs, paired_weight)
print(sum(weight for pallet, weight in loads))`, output: '6 450\n150',
      trace: ['With the 120 slip fixed, three inspections match and add 360 weight units.', 'The 30 slip also matches three times and adds 90.', 'The loop visits six pairs. The original two weight readings total 150.'] },
    boundary: 'With one matching inspection the paired weight happens to be correct. With no matching inspection the paired loop skips that pallet’s weight entirely.',
    use: 'Before joining data, decide whether the result represents pairings or original observations. Use a direct total of the slips when inspection records should have no effect on weight.',
    prediction: { question: 'Add a fourth inspection for P4 without changing its weight slips. What happens to pairs and paired_weight?', answer: 'They become 8 and 600. The true weight stays 150.' },
    takeaways: ['Count how many times each original row appears after matching.', 'Choose totals based on the records that actually measured the quantity.'],
    practice: ['py-combine-pair-guided', 'py-combine-order-inflation'], sources: ['python-for'], related: ['witness-for-repeats', 'aggregate-before-combining'],
    topics: [
      { id: 'show-both-amounts-repeat', title: 'Trace both amounts as matching pairs accumulate', aliases: ['double counting', 'join fanout'],
        paragraphs: [
          'A school garden logs new seedlings and seedlings replaced under warranty. Bed Oak has deliveries of 9 and 4, with replacement reports of 2, 3, and 1. Fix the first delivery at 9. The inner loop visits three reports, adds 9 three times, and adds 2, 3, and 1 once each. Moving to the second delivery repeats all three reports again.',
          'The matched pairs describe a real set of links. Adding their columns answers a different question from adding the original deliveries and reports. To spot the error, total each ledger before matching. The paired values of 39 and 12 should disagree with the original totals of 13 and 6.'
        ],
        comparison: { code: `deliveries = [("Oak", 9), ("Oak", 4)]
replacements = [("Oak", 2), ("Oak", 3), ("Oak", 1)]
paired_received = 0
paired_replaced = 0
for bed, received in deliveries:
    for replaced_bed, replaced in replacements:
        if bed == replaced_bed:
            paired_received += received
            paired_replaced += replaced
    print("after delivery:", paired_received, paired_replaced)
print("ledger totals:", sum(qty for bed, qty in deliveries),
      sum(qty for bed, qty in replacements))`, output: 'after delivery: 27 6\nafter delivery: 39 12\nledger totals: 13 6' },
        trace: { caption: 'What each delivery adds to the pair totals', columns: ['Fixed delivery', 'Matching reports', 'Received added', 'Replaced added'], rows: [
          ['Oak, 9', '2, 3, 1', '9 + 9 + 9 = 27', '2 + 3 + 1 = 6'], ['Oak, 4', '2, 3, 1', '4 + 4 + 4 = 12', '2 + 3 + 1 = 6']
        ] }
      }
    ]
  },
  {
    id: 'witness-for-repeats', chapter: 'python-repeated-pairs', blocks: ['py-combine-witness'],
    title: 'Expose repeated amounts and missing partners', terms: ['multiplicity', 'test-case', 'one-to-many'],
    reading: [
      'A lab sends samples and logs acknowledgments. Acknowledgments may arrive twice for the same batch, and some batches may still be waiting. A one-row-per-side test only covers a situation where pairing works by coincidence.',
      'Use a fixture containing a repeated key and an unmatched key. Batch A below has two boxes with equal quantities and two acknowledgment records. Batch B has boxes but no acknowledgment. A correct total keeps both boxes for A and the boxes for B.'
    ],
    example: { code: `sent = [("A", 3), ("B", 4), ("A", 3)]
acknowledged = ["A", "A"]
paired_count = 0
for batch, boxes in sent:
    for ack in acknowledged:
        if batch == ack:
            paired_count += boxes
print("count from pairs:", paired_count)
print("boxes sent:", sum(boxes for batch, boxes in sent))`, output: 'count from pairs: 12\nboxes sent: 10',
      trace: ['Each A shipment contributes its three boxes twice, for 12 across the matched pairs.', 'B has no matching acknowledgment and contributes nothing to the pair total.', 'Adding the sent rows once gives 3 + 4 + 3, which is 10.'] },
    boundary: 'Deduplicating the equal A amounts would lose a real shipment. Match presence and transaction multiplicity are separate facts.',
    use: 'Use distinct test cases for duplicate amounts and missing partners. A rolled-up answer can appear correct if extra copies for one key happen to cancel omissions for another.',
    prediction: { question: 'If B also has an acknowledgment, what does count from pairs become?', answer: '16. B adds four once. A still adds twelve because its acknowledgment matches twice.' },
    takeaways: ['Equal amounts can belong to different observations.', 'Check matched repeats and unmatched rows separately.'],
    practice: ['py-combine-repeat-customers', 'py-combine-volunteer-audit'], sources: ['python-for'], related: ['one-to-many-pairs', 'verify-combined-summaries'],
    topics: [
      { id: 'check-inflation-and-omission-separately', title: 'Separate inflated rows from missing partners', aliases: ['unmatched records', 'cancelling errors'],
        paragraphs: [
          'Suppose a delivery of 6 matches two reports for North and a separate delivery of 6 for South has no report. The paired sum is 12. The real sum is also 12. Compare subtotals: North has 12 instead of 6, and South has vanished. A grand total can hide both errors.',
          'Test the repeated match without South first, then test an unpaired delivery without North. When both are in one fixture, assert the key set and each side’s amount for each key. If the output requires an entry for every delivery, a missing report should affect its status or default amount while leaving the delivery itself present.'
        ] }
    ],
    depth: { title: 'Match count is a product for each key', text: 'Three matching rows on one side and two on the other yield six pairs for that key. For a key with zero rows on the second side, the product is zero. This explains both duplicate contributions and missing rows in a pairing loop. Calculate the match count per key because rows with different keys never enter the same product.' }
  },
  {
    id: 'aggregate-before-combining', chapter: 'python-combine-totals', blocks: ['py-combine-aggregate', 'py-combine-union'],
    title: 'Summarize each side before combining keys', terms: ['aggregation', 'union', 'key'],
    reading: [
      'A teaching program logs scheduled and completed practice minutes, grouped by topic. Each list can contain several entries for one topic. Sum each collection separately so every time record contributes once. Then add topics to the report from either side.',
      'Combine by taking the union of the dictionaries’ keys. A missing side contributes zero. A topic with one completed session and no schedule is still a topic in the report. For each key, compute the difference just once from the two totals.'
    ],
    example: { code: `def by_topic(entries):
    totals = {}
    for topic, minutes in entries:
        totals[topic] = totals.get(topic, 0) + minutes
    return totals

planned = by_topic([("scales", 8), ("rhythm", 6), ("scales", 8)])
done = by_topic([("scales", 5), ("reading", 4), ("scales", 7)])
for topic in sorted(planned.keys() | done.keys()):
    goal = planned.get(topic, 0)
    actual = done.get(topic, 0)
    print(topic, goal, actual, goal - actual)`, output: 'reading 0 4 -4\nrhythm 6 0 6\nscales 16 12 4',
      trace: ['The two eight-minute scales entries both contribute to a planned subtotal of 16.', 'The done dictionary tracks completed minutes independently. For scales it holds 12.', 'The union keeps both single-sided topics. Each difference uses the two finished subtotals.'] },
    boundary: 'Iterating only planned leaves out reading. Pairing the original records repeats amounts when both sides have several entries. The method here avoids both errors.',
    use: 'Summarize separately when the question is about totals per key, such as planned versus actual time or orders versus refunds.',
    prediction: { question: 'Remove all completed entries. Can rhythm and scales still appear?', answer: 'Yes. Their keys exist on the planned side and their completed subtotals default to zero.' },
    takeaways: ['Aggregate each collection before comparing the results.', 'Use the union for coverage and a default for a missing side.'],
    practice: ['py-combine-order-guide', 'py-combine-customer-totals'], sources: ['python-dict'], related: ['one-to-many-pairs', 'verify-combined-summaries'],
    topics: [
      { id: 'reduce-each-ledger-once', title: 'Finish each ledger before comparing its keys', aliases: ['outer join', 'group before joining', 'pre-aggregate'],
        paragraphs: [
          'Imagine three entries for one trail’s supply receipts and two entries for its issues. Scan the receipts into their own dictionary, then scan the issues into a second dictionary. At the end of either scan, each subtotal represents every original entry for that trail on just that side. You can check those subtotals against the ledgers before computing any differences.',
          'When one ledger starts empty, its dictionary has no keys. A union still carries every key from the other ledger. A default of zero is appropriate for an absent contribution when calculating the balance. If the report also needs to say whether a trail had activity on a side, check membership in that ledger separately.'
        ] }
    ]
  },
  {
    id: 'verify-combined-summaries', chapter: 'python-combine-totals', blocks: ['py-combine-verify'],
    title: 'Check totals, keys, and order separately', terms: ['test-case', 'aggregation', 'key'],
    reading: [
      'A station tracks bicycles checked out and returned. A net change counts the records, with each return adding one and each checkout subtracting one. A station with activity can end at zero and still belong in the report.',
      'Name the behaviors the result must preserve. Reversing a list should preserve every dictionary entry because the underlying visits are the same. Removing a repeated checkout or dropping a zero-valued station changes the answer. These checks exercise different parts of the contract.'
    ],
    example: { code: `def station_change(returns, checkouts):
    change = {}
    for station in returns:
        change[station] = change.get(station, 0) + 1
    for station in checkouts:
        change[station] = change.get(station, 0) - 1
    return change

returns = ["East", "West", "East"]
checkouts = ["East", "North", "East"]
expected = {"East": 0, "North": -1, "West": 1}
print(station_change(returns, checkouts) == expected)
print(station_change(returns[::-1], checkouts[::-1]) == expected)
print(station_change([], []))`, output: 'True\nTrue\n{}',
      trace: ['East has two visits on each side and ends at zero.', 'West and North each occur on just one side. Both remain present.', 'Reversing both lists preserves their contents. The keys and totals still match even if insertion order changes.'] },
    boundary: 'Dictionary equality checks entries regardless of their insertion order. If the contract instead asks for a printed order, test the ordered output separately.',
    use: 'Pair a small test for each edge with a rearrangement of a known input. That can expose accidental dependence on visit position.',
    prediction: { question: 'Remove both checkouts from East. What should happen to its entry?', answer: 'East stays present and changes from 0 to 2 because it has two returns.' },
    takeaways: ['Test both membership and the stored totals.', 'Test an order guarantee only when the requested output has one.'],
    practice: ['py-combine-net-balances', 'py-combine-supply-audit'], sources: ['python-dict', 'python-order'], related: ['aggregate-before-combining', 'witness-for-repeats'],
    topics: [
      { id: 'verify-side-totals-before-net', title: 'Verify component totals even when the net agrees', aliases: ['zero balance', 'paired totals', 'missing partners'],
        paragraphs: [
          'The East depot receives 7 and 5 kits and issues 2 and 10. A paired total doubles each side to 24. A ledger total reads each record once and gets 12 on each side. Both methods agree that East balances to zero. The net alone cannot validate either component.',
          'West has a receipt without an issue, and South has an issue without a receipt. In the summary below, each value is (received, issued, balance). Check the key set separately, then each component. East’s zero balance is a reason to exercise the test, since an implementation might incorrectly filter it out.'
        ],
        comparison: { code: `def total(rows):
    amounts = {}
    for depot, kits in rows:
        amounts[depot] = amounts.get(depot, 0) + kits
    return amounts

received = [("East", 7), ("East", 5), ("West", 3)]
issued = [("East", 2), ("East", 10), ("South", 4)]
in_totals = total(received)
out_totals = total(issued)
summary = {}
for depot in in_totals.keys() | out_totals.keys():
    added = in_totals.get(depot, 0)
    removed = out_totals.get(depot, 0)
    summary[depot] = (added, removed, added - removed)

bad_in = 0
bad_out = 0
for depot, added in received:
    for other, removed in issued:
        if depot == other == "East":
            bad_in += added
            bad_out += removed
print("East from pairs:", (bad_in, bad_out, bad_in - bad_out))
for depot in sorted(summary):
    print(depot, summary[depot])`, output: 'East from pairs: (24, 24, 0)\nEast (12, 12, 0)\nSouth (0, 4, -4)\nWest (3, 0, 3)' }
      }
    ],
    depth: { title: 'Check what input rearrangement may change', text: 'If amounts have exact integer units, changing visit order preserves each sum and key count. It can change dictionary insertion order. Compare dictionary contents to test the totals, and sort the keys at the output boundary if the report promises a consistent order.', sources: ['python-order'] }
  }
]

export const recordsChapters = [
  { id: 'python-text', summary: 'Choose which changes make labels comparable, then save and read totals by key.',
    synthesis: 'Use one cleanup rule on inputs that need to match. Choose whether a collision should merge, count, or signal an error. Distinguish a missing entry from a known zero when the output cares about presence.',
    transfer: { question: 'A stock report uses a label key for lookup. The labels "Blue  Pen" and " blue pen " produce separate entries. What would you check before changing the cleaning rule?',
      answer: 'Strip and casefold leave the first label’s two inner spaces alone. Ask whether the spacing carries meaning in the stock system. If it does not, choose a rule for repeated inner spaces and apply it to stored labels and searches. Keep a fixture with an intentional separator to test what must survive.' },
    related: ['running-state', 'filter-project-group']
  },
  { id: 'python-transform-records', summary: 'Filter the right rows, build the right summary, and state how records with equal keys should sort.',
    synthesis: 'Decide which rows qualify while their fields are available. Pick an output that preserves the evidence you need, then test order with records that actually tie on the main field.',
    transfer: { question: 'A gallery report shows paid orders by collection, with collections having the most paintings first and title order breaking ties. What should survive the filter, and what input would test the tie-break?',
      answer: 'Keep the collection and painting count of each paid row. Sum the counts per collection. Use two collections with equal totals that arrive in reverse title order. A key such as (-total, title) must put those two in title order without reversing the primary ranking.' },
    related: ['dictionary-counts', 'test-for-a-bug']
  },
  { id: 'python-testable-functions', summary: 'Make helper handoffs visible and choose test cases that distinguish plausible bugs from correct code.',
    synthesis: 'Test the result between helpers as well as the final result. Use different cases for an empty source, an empty intermediate result, and a boundary that must qualify.',
    transfer: { question: 'A cooling report keeps temperatures at or below 5 and returns the lowest retained reading, or None if there are none. Which three inputs check the handoff and the inclusive limit?',
      answer: 'Use [], [6, 9], and [6, 5]. The first two reach the minimum helper with an empty list. The third should reach it with [5] and report 5. Dropping the equality passes the first two tests and fails the third.' },
    related: ['guards-and-contracts', 'trace-and-reproduce']
  },
  { id: 'python-repeated-pairs', summary: 'See how many times a match repeats each record, and use separate tests for inflated and missing amounts.',
    synthesis: 'Count pairs when pairs are what you need. To total original observations, read each ledger once and test repeated keys and unpaired keys separately.',
    transfer: { question: 'A farmer has two report rows for one delivery, each with a different review. A summary adds the delivery amount to each review. What should you change if the farmer wants both a review count and total kilograms delivered?',
      answer: 'Count the review rows in the review ledger and sum kilograms in the delivery ledger. For a single delivery of 8 kg with two reviews, the results are 2 and 8. Add a delivery without a review to test that its weight still contributes.' },
    related: ['aggregate-before-combining', 'test-for-a-bug']
  },
  { id: 'python-combine-totals', summary: 'Aggregate both sides, preserve every key present in either, and verify the components of the result.',
    synthesis: 'Build both subtotals before combining keys. Verify which keys appear, what each side contributes, and whether the output order matters. A correct balance can hide a faulty subtotal.',
    transfer: { question: 'A tool library compares reservations with pickups. Indoor has 4 and 3 reserved and 7 picked up. Garden has 2 reserved and no pickup. Mobile has 1 pickup and no reservation. What three rows should the report show?',
      answer: 'With fields (reserved, picked up, reserved minus picked up), Indoor is (7, 7, 0), Garden is (2, 0, 2), and Mobile is (0, 1, -1). Check all three keys before comparing amounts. Indoor belongs in the report even though its difference is zero.' },
    related: ['witness-for-repeats', 'test-for-a-bug']
  }
]
