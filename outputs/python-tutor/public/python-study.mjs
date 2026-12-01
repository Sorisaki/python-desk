// Presentation guidance for existing problems. Task keys and grading live in their banks.
export const lessonTraces = {
  'py-stream-resume': {
    title: 'Follow the same iterator through two loops',
    purpose: 'Predict the next unread item. The lists below describe what the iterator will yield, even though an iterator need not store a list.',
    steps: [
      { title: 'Create scan', fields: [['Consumed', 'None'], ['Unread', 'header, BEGIN, bay 2, bay 4']],
        predict: 'What does the first loop receive before checking for BEGIN?' },
      { title: 'Visit header', fields: [['Current row', 'header'], ['Consumed', 'header'], ['Unread', 'BEGIN, bay 2, bay 4']],
        predict: 'When the next pass breaks, will BEGIN still be unread?' },
      { title: 'Receive BEGIN and break', fields: [['Current row', 'BEGIN'], ['Consumed', 'header, BEGIN'], ['Unread', 'bay 2, bay 4']],
        note: 'The loop tests the condition after receiving BEGIN.',
        predict: 'If the second loop uses scan, what does it receive first?' },
      { title: 'Start the second loop', fields: [['Current row', 'bay 2'], ['Consumed', 'header, BEGIN, bay 2'], ['Unread', 'bay 4']],
        predict: 'After this loop completes, what remains for a third loop on scan?' },
      { title: 'Finish the scan', fields: [['Consumed', 'header, BEGIN, bay 2, bay 4'], ['Unread', 'None']],
        note: 'The iterator is exhausted. The original list can still supply a fresh traversal.' }
    ]
  },
  'py-test-compose': {
    title: 'Follow the list between helpers',
    purpose: 'Predict what positive passes to average and when average can divide.',
    steps: [
      { title: 'First call · input', fields: [['Original list', '[0, 4, 9]']],
        predict: 'Which values survive the strictly positive filter?' },
      { title: 'First call · handoff', fields: [['Original list', '[0, 4, 9]'], ['List passed to average', '[4, 9]']],
        predict: 'What total and divisor will average use?' },
      { title: 'First call · return', fields: [['List passed to average', '[4, 9]'], ['Total and divisor', '13 ÷ 2'], ['Return value', '6.5']],
        note: 'Only the filtered list contributes values or affects the divisor.' },
      { title: 'Second call · input', fields: [['Original list', '[0, -2]']],
        predict: 'Will average receive any values this time?' },
      { title: 'Second call · handoff', fields: [['Original list', '[0, -2]'], ['List passed to average', '[]']],
        predict: 'Which branch of average now runs?' },
      { title: 'Second call · return', fields: [['List passed to average', '[]'], ['Division', 'Skipped'], ['Return value', '0']],
        note: 'The empty guard checks the list that actually reaches average.' }
    ]
  },
  'py-search-half': {
    title: 'See which candidates survive',
    purpose: 'Find 12 in an ascending list. Predict what each comparison rules out.',
    values: [5, 12, 25, 33, 41, 56],
    steps: [
      { title: 'Before the first comparison', bounds: [0, 6], fields: [['Candidate indexes', '0 through 5']],
        predict: 'The first midpoint is index 3. Which value will the code inspect?' },
      { title: 'Compare at index 3', bounds: [0, 6], probe: 3, fields: [['Midpoint value', '33'], ['Target', '12']],
        ask: 'Which bound should move? Explain why sorted order lets you rule out those indexes.' },
      { title: 'Move the upper bound', bounds: [0, 3], fields: [['Candidate indexes', '0 through 2'], ['New exclusive upper bound', '3']],
        note: 'Index 3 and everything to its right are too large.',
        predict: 'Which index will the next midpoint calculation choose?' },
      { title: 'Find the match at index 1', bounds: [0, 3], probe: 1, match: true, fields: [['Midpoint value', '12'], ['Found at index', '1']],
        note: 'The equality check breaks the loop before changing either bound again.' }
    ]
  },
  'py-graph-layers': {
    title: 'Follow the waiting queue and seen set',
    purpose: 'Predict who joins the queue. Hops count edges, and each edge has the same cost.',
    steps: [
      { title: 'Queue the starting point', fields: [['Waiting · front first', 'Dock (0)'], ['Seen so far', 'Dock']],
        predict: 'Which two neighbors will Dock add, and at what hop count?' },
      { title: 'After visiting Dock', fields: [['Waiting · front first', 'Hall (1), Ramp (1)'], ['Seen so far', 'Dock, Hall, Ramp']],
        predict: 'Hall is next. Where will Deck enter the queue?' },
      { title: 'After visiting Hall', fields: [['Waiting · front first', 'Ramp (1), Deck (2)'], ['Seen so far', 'Deck, Dock, Hall, Ramp']],
        predict: 'Ramp points to Dock and Deck. Will either join again?' },
      { title: 'After visiting Ramp', fields: [['Waiting · front first', 'Deck (2)'], ['Seen so far', 'Deck, Dock, Hall, Ramp']],
        note: 'Deck was marked seen when Hall queued it. Dock was marked at the start.',
        predict: 'What happens to the queue when Deck has no neighbors?' },
      { title: 'After visiting Deck', fields: [['Waiting · front first', 'Empty'], ['Seen so far', 'Deck, Dock, Hall, Ramp']],
        note: 'The loop stops. Deck was two hops away. FIFO visits all waiting one-hop nodes before a two-hop node.' }
    ]
  }
}

export const lessonStudy = {
  'lists-copy-study': {
    predict: 'Before you run, predict which names will see the 7 appended through alias.',
    columns: ['Names that see the list', 'After setup', 'After alias.append(7)', 'After separate.append(9)'],
    rows: [['original and alias · shared', '[4]', '[4, 7]', '[4, 7]'], ['separate · own outer list', '[4]', '[4]', '[4, 9]']],
    caption: 'Follow the list objects across both appends'
  },
  'expressions-order': {
    predict: 'Predict which two numbers combine first. What changes if you remove the parentheses?',
    columns: ['Purpose', 'Expression', 'Value'],
    rows: [['Items in one set', '2 + 3', '5'], ['Items in all four sets', '5 * 4', '20'], ['Without parentheses', '2 + (3 * 4)', '14']],
    history: { title: 'Choose a quotient by meaning',
      text: 'Classic division could give a floored result when both operands were integers, but a fractional result for floats. PEP 238 separated these meanings. In Python 3, / is true division and // requests flooring. Use // to count complete groups from a nonnegative balance. For signed numbers, -7 // 2 is -4 because floor goes down.',
      url: 'https://peps.python.org/pep-0238/', source: 'PEP 238',
      prediction: { question: 'Which gives the number of complete 5-unit groups in 17, 17 / 5 or 17 // 5?',
        answer: '17 // 5 gives 3 complete groups. 17 / 5 gives 3.4, a useful quotient when fractions matter.' } }
  },
  'conditionals-boundary': {
    predict: 'Before you run, decide which branch owns the exact threshold. Then predict the output if stock were 13.',
    columns: ['Stock', 'stock <= 12', 'Printed'],
    rows: [['11', 'True', 'reserve'], ['12', 'True', 'reserve'], ['13', 'False', 'available']]
  },
  'conditionals-logic': {
    history: { title: 'Guard a condition before checking the risky part',
      text: 'Python evaluates the left side of and first. When it is false, the right side cannot make the whole condition succeed, so Python skips it. Put an availability check first when the next operation needs an item that might be missing.',
      url: 'https://docs.python.org/3.14/library/stdtypes.html#boolean-operations-and-or-not', source: 'Python Boolean operations' }
  },
  'loops-total': {
    predict: 'Predict the total after each visit. Which earlier contribution must survive when crate reaches 3?',
    columns: ['Crate', 'Total before', 'Contribution', 'Total after'],
    rows: [['1', '0', '3', '3'], ['2', '3', '6', '9'], ['3', '9', '9', '18']]
  },
  'functions-return': {
    predict: 'Predict what gets stored in subtotal before you predict the number printed.',
    columns: ['Step', 'Argument', 'What the caller receives'],
    rows: [['Call add_fee(7)', '7', '9, then stored in subtotal'], ['Call add_fee(subtotal)', '9', '11, then printed']]
  },
  'functions-guard': {
    history: { title: 'Every completed call hands a value back',
      text: 'A call that finishes normally ends at return or at the end of the function body. A bare return or a fall-through gives the caller None. If your function should return a number, trace each branch to the line that supplies it.',
      url: 'https://docs.python.org/3.14/tutorial/controlflow.html#defining-functions', source: 'Python tutorial on functions' }
  },
  'lists-index': {
    history: { title: 'A separate list can still share its items',
      text: 'Python lists hold references to their items. A shallow copy makes new outer positions, with references to the same items. An update to an outer position stays in that list. An update inside a shared inner list can be seen through both copies.',
      url: 'https://docs.python.org/3.14/tutorial/datastructures.html#more-on-lists', source: 'Python tutorial on lists' }
  },
  'lists-shared-state': {
    predict: 'Which names see the edit to the first position? Which list does view refer to after the final assignment?',
    columns: ['After this line', 'schedule', 'view', 'draft'],
    rows: [['draft = schedule.copy()', 'List A [4, 8]', 'List A [4, 8]', 'List B [4, 8]'],
      ['view[0] = 6', 'List A [6, 8]', 'List A [6, 8]', 'List B [4, 8]'],
      ['view = [2]', 'List A [6, 8]', 'List C [2]', 'List B [4, 8]']]
  },
  'lists-build': {
    predict: 'Write down kept after each visit, including the rejected value and the repeated 5.',
    columns: ['Visit', 'Decision', 'kept after the visit'],
    rows: [['First 5', 'Append', '[5]'], ['2', 'Skip', '[5]'], ['Second 5', 'Append again', '[5, 5]'], ['3', 'Append', '[5, 5, 3]']]
  },
  'debugging-trace': {
    predict: 'Predict the printed total. Identify the first visit where the observed total and intended total differ.',
    columns: ['Value', 'After resetting', 'Observed after addition', 'Intended'],
    rows: [['2', '0', '2', '2'], ['3', '0', '3', '5'], ['4', '0', '4', '9']]
  },
  'text-count': {
    predict: 'Predict how many keys exist after the blank label. Which key changes when the lowercase a arrives?',
    columns: ['Raw label', 'Normalized key', 'Counts after the visit'],
    rows: [['"A "', '"a"', '{"a": 1}'], ['""', 'Skipped', '{"a": 1}'], ['"a"', '"a"', '{"a": 2}'], ['" b"', '"b"', '{"a": 2, "b": 1}']],
    history: { title: 'First-seen order became a language guarantee',
      text: 'Code could observe insertion order in CPython 3.6, but it was an implementation detail. Python 3.7 made it part of the language. Updating a present key keeps its position, so the tally preserves the order keys first appeared. Use sorted(counts) when the display calls for sorted keys.',
      url: 'https://docs.python.org/3.14/whatsnew/3.7.html#summary-release-highlights', source: 'Python 3.7 release notes',
      prediction: { question: 'If b enters a tally before a and a’s count is updated twice, what are its insertion and sorted key orders?',
        answer: 'Iteration gives b then a. sorted(counts) gives a then b without changing the tally.' } }
  },
  'py-record-project': {
    predict: 'Trace labels before you run. What should happen when a later row contributes the same label?',
    columns: ['Row', 'Qualifies?', 'labels after the row'],
    rows: [['Oak, 2', 'Yes', '["Oak"]'], ['Pine, 0', 'No', '["Oak"]'], ['Oak, 5', 'Yes', '["Oak", "Oak"]']]
  },
  'py-record-order': {
    history: { title: 'Equal keys keep their relative order',
      text: 'Python’s sort compares the result of the key function. If those keys are equal, the rows keep their input order. An explicit second field in a tuple key can order that tie. If you sort by two successive keys, apply the secondary key first.',
      url: 'https://docs.python.org/3.14/howto/sorting.html#sort-stability-and-complex-sorts', source: 'Python sorting guide' }
  },
  'py-test-boundary': {
    history: { title: 'Use assert to check a test expectation',
      text: 'In the example, a false assertion raises AssertionError and execution stops before the success message. Python can omit assertions in optimized runs. Use them to express expectations in a test, and use explicit checks for input rules that must run in normal use.',
      url: 'https://docs.python.org/3.14/reference/simple_stmts.html#the-assert-statement', source: 'Python language reference on assert' }
  },
  'py-test-compose': {
    predict: 'Predict what positive hands to average for each call. Which answer needs a fraction, and which call reaches the empty guard?',
    columns: ['Input', 'List passed to average', 'Total and divisor', 'Return value'],
    rows: [['[0, 4, 9]', '[4, 9]', '13 ÷ 2', '6.5'], ['[0, -2]', '[]', 'Guard returns before division', '0']],
    history: {
      title: 'Why an average uses /',
      text: 'Under classic division, integer inputs could floor a quotient that a caller expected to preserve. PEP 238 separated the operations: / became true division by default in Python 3, while // explicitly asks for the floor. Here the two positive readings total 13. Use / so the caller receives 6.5. On a negative quotient flooring goes down, so -13 // 2 is -7.',
      url: 'https://peps.python.org/pep-0238/#motivation', source: 'PEP 238',
      prediction: { question: 'To expose // in a helper that averages every supplied value, would you test [8, 12] or [8, 11] first?',
        answer: 'Test [8, 11]. The mean is 9.5, while floor division returns 9. The means for [8, 12] agree numerically, so that input cannot distinguish the operators.' }
    }
  },
  'py-combine-trace': {
    predict: 'Hold the 1,000-cent order fixed and trace the three refund visits. Predict how many times it is added.',
    columns: ['Completed outer visit', 'Pairs so far', 'Order cents so far', 'Refund cents so far'],
    rows: [['1,000-cent order', '3', '3,000', '175'], ['250-cent order', '6', '3,750', '350']]
  },
  'py-combine-aggregate': {
    predict: 'Predict the two subtotals separately. Which subtotal changes on a refund visit?',
    columns: ['Stage', 'Running totals for A'],
    rows: [['Scan orders', '0 → 1,000 → 1,250 ordered'], ['Scan refunds', '0 → 100 → 125 → 175 refunded'], ['Combine', '1,250 − 175 = 1,075 net']]
  }
}

export const studyPaths = {
  'expressions-order': ['expressions-notebooks', 'expressions-update'],
  'conditionals-boundary': ['conditionals-locker', 'conditionals-garden'],
  'loops-total': ['loops-boxes', 'loops-pages'],
  'functions-return': ['functions-boxes', 'functions-repair-return'],
  'lists-build': ['lists-lengths', 'lists-endpoints'],
  'lists-shared-state': ['py-list-state-proof', 'py-list-state-manifest'],
  'debugging-trace': ['debugging-balance', 'debugging-last-book'],
  'text-count': ['python-text-count-known', 'python-text-tally'],
  'py-record-project': ['py-record-returned', 'py-record-repairs'],
  'py-test-compose': ['py-check-bags', 'py-check-reading'],
  'py-combine-trace': ['py-combine-pair-guided', 'py-combine-order-inflation'],
  'py-combine-aggregate': ['py-combine-order-guide', 'py-combine-customer-totals'],
  'py-search-half': ['py-search-shelf-guide', 'py-search-badge'],
  'py-sort-prefix': ['py-sort-readings-guide', 'py-sort-print-jobs'],
  'py-structure-index': ['py-stack-stamps-guide', 'py-queue-desk'],
  'py-graph-layers': ['py-graph-neighbor-guide', 'py-graph-galleries'],
  'py-stream-resume': ['py-stream-after-start', 'py-stream-partition'],
  'py-stream-report': ['py-stream-station-parser', 'py-stream-station-audit']
}

export const taskStudy = {
  'py-stream-after-start': {
    hints: ['At what point has scan already yielded START?', 'Check what list(scan) reads immediately after break.'],
    takeaway: 'Stop after consuming the marker and collect only the unread suffix.',
    walkthrough: ['Construct the generator once so both operations share its progress.',
      'Visit items until the first START. The loop has already received that item before break.',
      'Collect the unread items. If START never appears, the first loop already consumed everything.']
  },
  'py-stream-partition': {
    hints: ['What belongs in the prefix before you reach the first separator?', 'Mark the exact visit on which you decide whether the current row belongs to either result.'],
    takeaway: 'Store the rows before the first separator and keep the unread tail in order.',
    walkthrough: ['Initialize the prefix before reading any rows.',
      'At each visit, check for the separator before appending the current row to the prefix.',
      'After the first separator, collect all remaining rows. A later separator is ordinary data.'],
    feedback: ['The first separator is consumed and excluded. The second separator belongs in the tail.',
      'Without a separator, the prefix contains the full list, including duplicates.',
      'The first row is a separator. Check whether your prefix adds it before deciding to stop.',
      'There are no unread items after a final separator.',
      'With no input, both sides should remain empty.']
  },
  'py-stream-station-parser': {
    hints: ['A well-shaped row can still contain a value int cannot read.', 'Place the try around the conversion and decide what to return on ValueError.'],
    takeaway: 'Check the field count and identify a failed conversion without discarding valid signed integers.',
    walkthrough: ['Split the string with no separator argument to handle runs of whitespace.',
      'After exactly two fields, attempt conversion of the second field. Return None for a ValueError.',
      'Return the label and the converted number, including legitimate zero.']
  },
  'py-stream-station-audit': {
    hints: ['Which position should an error carry if a blank line came before it?', 'On each visit, classify the line as blank, malformed, or valid before updating any result.'],
    takeaway: 'Number physical lines before filtering and keep totals separate from malformed positions.',
    walkthrough: ['Number the input strings starting at 1 and skip blank text after keeping its position.',
      'Classify bad field count or failed conversion as one diagnostic on that line.',
      'Add every valid adjustment to the existing total and leave its dictionary key present at zero.'],
    feedback: ['Check line numbers after the blank, and keep both zero totals and repeated adjustments.',
      'Apply whitespace splitting to the fields and preserve the original label spelling.',
      'With only malformed and blank text, keep the dictionary empty and record the malformed positions.',
      'An empty source has no labels or diagnostic positions.']
  },
  'expressions-tickets': { objective: 'expressions-order' },
  'expressions-download': { objective: 'expressions-order' },
  'conditionals-studio': { objective: 'conditionals-logic',
    hints: ['Predict the answer with no room free, even if both other conditions are true.',
      'Put the membership and duration alternatives together, then use and to require room availability.'] },
  'loops-sensor': { objective: 'loops-filter',
    hints: ['Trace 4, 12, and 24 separately. The last two satisfy more than one divisibility test.',
      'Use a remainder of zero for the multiple-of-four test and a nonzero remainder for the multiple-of-six exclusion.'] },
  'functions-inches': { objective: 'functions-inputs',
    hints: ['For inches(2, 3), which parameter is already expressed in inches?',
      'Convert only feet. Check a call with zero feet and nonzero extra before submitting.'] },
  'functions-quota': { objective: 'functions-guard',
    hints: ['Make a three-row trace for used below, equal to, and above included.',
      'The gap may be negative, but the returned excess stops at zero.'] },
  'lists-playlist': { objective: 'lists-empty',
    hints: ['Try [180, 10, 200]. Decide whether the last long track belongs to the opening.',
      'Stop on a duration strictly below 180. Keep the count of visits before that stop.'] },
  'py-search-shelf-guide': {
    hints: ['What do you know after reading an item that differs from the target?',
      'Trace the first two visits when the match is at index 1. Which of those visits justifies returning?'],
    takeaway: 'Return on the first equality. Return the missing result after exhausting the scan.',
    walkthrough: ['enumerate lets each visit read the current value and its position together.',
      'On a match, the index is the first matching position because every earlier position already differed.',
      'Test a match after a mismatch, then an empty list. Both distinguish where the missing return belongs.']
  },
  'py-search-badge': {
    hints: ['Write down which end of your candidate interval is excluded.',
      'Trace what happens when the target is immediately next to a midpoint that is too large. Is the target still inside your bounds?'],
    takeaway: 'Use sorted order to discard the midpoint and the impossible side on every miss.',
    walkthrough: ['Start with every valid position eligible. Check the midpoint for equality.',
      'A too-small midpoint rules out everything through that position. A too-large midpoint can become the exclusive upper bound.',
      'Try the first and last positions, a target beside the midpoint, and a miss. The interval should shrink even on a one-item miss.'],
    feedback: ['Mark the first midpoint and the next position to its right. Check whether the update skips that neighbor.',
      'Mark the first midpoint and the candidate immediately to its left. Translate the upper bound into the last usable index.',
      'Trace the last interval containing index 0. Check whether your loop still probes it.',
      'Trace the last interval containing the largest badge. Check whether your first bounds include its position.',
      'The missing badge lies inside the register’s value range. Trace the bounds until the interval empties.',
      'On a one-item miss below the only badge, check that the next interval contains zero candidates.',
      'No index exists in the empty list. Check the loop condition before the first lookup.']
  },
  'py-sort-readings-guide': {
    hints: ['Trace the saved reading and the empty position separately.',
      'When the neighbor before the opening is too large, where does that neighbor need to go?'],
    takeaway: 'Move only larger neighbors right, then restore the saved value in the opening.',
    walkthrough: ['Copy the readings so shifts affect a separate list.',
      'Save the next reading before you move anything. Move the larger neighbors and bring the opening one position left per shift.',
      'Try a value that moves to index zero and another that already belongs after its neighbor.']
  },
  'py-sort-print-jobs': {
    hints: ['For two jobs with the same priority, decide which one was already in the prefix.',
      'During the inner loop, what should happen at the first neighbor whose priority equals the saved job’s?'],
    takeaway: 'Compare priorities and leave earlier equal priorities ahead of the current job.',
    walkthrough: ['When inserting a job, store its entire row so the label stays with its priority.',
      'Shift strictly larger priorities. An equal predecessor keeps its place before the job you are inserting.',
      'Extract labels from the final order. Test a tie with names in reverse alphabetical order to catch an accidental name tie-break.',
      'Check the caller’s rows once more after the call. Reordering a shallow copy is sufficient when you leave the inner job rows intact.'],
    feedback: ['Trace Zebra and Ape. They share priority 4, so check which one was already in the prefix.',
      'All three priorities match. If the order changed, inspect what your comparison does on equality.',
      'Compare the priorities as numbers. -3 must go before -2.',
      'No job contributes a label. Check the result on the path with no insertion passes.']
  },
  'py-stack-stamps-guide': {
    hints: ['Picture which end of the list represents the top of the history.',
      'Trace two saves, one undo, and another save. Which remaining action is newest now?'],
    takeaway: 'Pop from the end after checking that the undo stack has an action.',
    walkthrough: ['Append each new action to the same end that you pop from.',
      'When there is an undo event, record the removed value only if the stack is nonempty.',
      'Test a second undo after the only item is gone to check that empty requests are ignored.']
  },
  'py-queue-desk': {
    hints: ['Track which arrival is the next one still waiting.',
      'After serving the only arrival, compare the front index with the stored list length. What should a second serve request do?'],
    takeaway: 'Serve the oldest waiting arrival and advance the front only after successful service.',
    walkthrough: ['Append arrivals. Positions before the front are historical entries.',
      'When there is an item at the front, record it and advance. An idle service leaves the index where it is.',
      'Try an idle request followed by a new arrival. That arrival should still be available to the next service request.'],
    feedback: ['On the first service, both Ada and Bo are waiting. Trace which end your code takes from.',
      'Trace the front on the idle requests. It should stay where it is so each later Lee arrival is still available.',
      'This input only adds arrivals. Check which event is allowed to add a name to the served list.',
      'With no events, the served list stays at its initial value.']
  },
  'py-graph-neighbor-guide': {
    hints: ['Which dictionary entry describes outgoing links from the current node?',
      'Try a visited name in the middle of the neighbors. What should be returned for the two neighbors around it?'],
    takeaway: 'Read the current node’s neighbor list and retain the entries absent from visited.',
    walkthrough: ['Look up one node rather than scanning all adjacency lists.',
      'Visit its neighbors in their given order, appending each that is absent from visited.',
      'Try an empty neighbor list and a list where one already-visited name sits between two new names.']
  },
  'py-graph-galleries': {
    hints: ['Trace the waiting queue after discovering the two routes.',
      'When a return door leads back to start, should it add a queue entry? Consider when start first becomes seen.'],
    takeaway: 'Visit the graph in increasing hop layers and mark discoveries when they enter the queue.',
    walkthrough: ['Initialize the waiting queue and visited set with start at distance zero.',
      'Take the oldest waiting node. When it matches the target, its layer is the minimum distance. Add only new neighbors at one more hop.',
      'Test start equal to target and a disconnected room. Reverse a node’s neighbor list to confirm the minimum stays the same.'],
    feedback: ['Compare the waiting rooms after Start. If your code takes the most recent discovery first, trace whether it follows the longer branch.',
      'Reversing the neighbor list changes visit order within the first layer. Check whether the shortest route still gets visited first.',
      'Start is already the target. Trace the distance you store before taking any door.',
      'Island remains outside the discovered set. Check the return reached when no room is waiting.',
      'Read the outgoing list for Exit. A door into Exit does not give it a way back.',
      'Count the edges A → B and B → C. Check where the distance increases.']
  },
  'expressions-notebooks': {
    objective: 'expressions-order', example: 'Sample output is 14. The check also changes the values assigned to notebooks, price, and fee.',
    hints: ['Which cost repeats for every notebook, and which cost occurs just once?', 'On paper, record the notebook subtotal and the final total on separate lines. Where should the fee enter?'],
    takeaway: 'Compute the repeating cost first, then add the one-time fee.',
    walkthrough: ['The count and unit price produce the subtotal. Only the subtotal enters the final line with the fee.',
      'With two notebooks at 5 and a fee of 3, the result is 13. Putting the fee inside the multiplication charges it twice.',
      'Try zero notebooks and a nonzero fee in the editor to isolate when the fee applies.'],
    feedback: ['Separate the item subtotal from the fee and follow the expression’s evaluation order.', 'Which names change in this case? Compare the calculation with a fixed answer or a fee charged per item.']
  },
  'expressions-update': {
    objective: 'expressions-update',
    hints: ['Track one current value for balance.', 'For each assignment, write the value read on the right before recording the new value on the left.'],
    takeaway: 'The right-hand side reads the current value before the assignment replaces it.',
    walkthrough: ['The first assignment gives balance the value 7. The next line reads 7 and stores 11.',
      'The final assignment multiplies the current 11 by 2 and subtracts 3. The printed value is 19.',
      'Add a temporary print between assignments to find the first line where your trace disagrees.']
  },
  'conditionals-locker': {
    objective: 'conditionals-boundary', example: 'At width 40 the program should print small. The grader also checks narrower and wider bags.',
    hints: ['Which locker owns a bag that measures exactly the limit?', 'Trace the condition for widths 39, 40, and 41. Which outcome needs to change in the starter?'],
    takeaway: 'An inclusive limit assigns equality to the small-locker branch.',
    walkthrough: ['Decide whether the small locker fits from the width alone. The else branch covers every wider bag.',
      'The strict comparison in the starter accepts 39 but rejects 40. Adding equality changes the boundary outcome.',
      'Run 39, 40, and 41 after the edit. The first and last cases check that the neighboring results still work.'],
    feedback: ['Compare 40 with the limit and check whether the comparison includes equality.', 'Trace the same comparison with a smaller width.', 'Trace where a width above the threshold lands.']
  },
  'conditionals-garden': {
    objective: 'conditionals-boundary', example: 'At moisture 30 the result is wait. Preserve the moisture assignment so the grader can try other readings.',
    hints: ['Read “below 30” as a rule about the boundary itself.', 'Predict the result for 29, 30, and 31 before editing the condition.'],
    takeaway: '“Below” excludes the threshold itself.',
    walkthrough: ['Compare moisture with 30. If it is strictly lower, print water. The other readings reach the wait branch.',
      'At 30, a comparison that includes equality would print water incorrectly.',
      'Check 29 and 30 together. That pair distinguishes the two comparisons with little tracing.'],
    feedback: ['The reading is exactly 30. Check which branch owns equality.', 'Trace what the program prints when the strict comparison is true.', 'Trace what the program prints when the strict comparison is false.']
  },
  'loops-boxes': {
    objective: 'loops-total', example: 'For the three boxes in the starter, print one line containing 12 after the scan.',
    hints: ['What should total mean just before each box is visited?', 'The first box adds 2. Write down what should remain in total when the second box adds 4.'],
    takeaway: 'A running total must keep every earlier contribution.',
    walkthrough: ['Initialize once before the loop. Use the box number to compute the current contribution.',
      'Add that contribution to the previous total. The totals are 2, 6, and 12.',
      'A temporary print inside the loop helps trace the state. Remove it before submitting the single output line.'],
    feedback: ['Trace total after all three visits. Check whether the second visit adds to the first or replaces it.']
  },
  'loops-pages': {
    objective: 'loops-total', example: 'The final line should be 45 for the five days. Include day 5 and print only the final total.',
    hints: ['Separate the days you visit from the contribution of each day.', 'List the first and last values your range actually visits. Then trace the total on the first two visits.'],
    takeaway: 'Set the loop bounds and the running total separately.',
    walkthrough: ['Visit days 1 through 5. Because the end of a range is excluded, its stop is 6.',
      'On each visit add 3 times the current day to the existing total. A reset would leave only 15.',
      'List the visited days before testing the sum. Once the bounds match, inspect the total between visits.'],
    feedback: ['First list the visited days. If day 5 is present, trace whether earlier page counts survive each update.']
  },
  'functions-boxes': {
    objective: 'functions-return', sample: 0,
    hints: ['What value does the caller need to receive from shipping?', 'Trace what the expression should produce for four boxes and for zero boxes. How does the caller get each result?'],
    takeaway: 'The function gives the caller the calculated cost via return.',
    walkthrough: ['The call binds boxes to its argument. The number of boxes determines how many times the per-box cost applies.',
      'Returning zero for zero boxes follows the same rule. There is no fixed fee in this contract.',
      'Call shipping(0) and shipping(7). Using only the sample call can hide a fixed result.'],
    feedback: ['Follow the calculated amount from inside the function back to the caller.', 'Check the value returned for zero boxes.', 'Compare with the sample that used four boxes. The cost must depend on the argument.']
  },
  'functions-repair-return': {
    objective: 'functions-return', example: 'coupon(9) should return 7. The starter’s commented print can display what the caller receives.',
    hints: ['The program can display a number without giving it to the caller. What does this function currently give back?', 'Trace a caller that stores result = coupon(9). Inspect result separately from any printed text.'],
    takeaway: 'A printed number and the value returned to a caller are separate.',
    walkthrough: ['Calculate price minus 2 inside the function. Return that result so the caller can store it or do more arithmetic with it.',
      'With price 2, returning 0 gives the caller a usable value. A print-only function would give it None.',
      'Print the result from outside the function when debugging the handoff.'],
    feedback: ['Compare what coupon prints with what the caller receives from the call.', 'Try tracing the return for a different price. It should still use the argument.', 'The whole price is covered here. Check that the caller receives the numeric value zero.']
  },
  'lists-lengths': {
    objective: 'lists-build', sample: 0,
    hints: ['What should kept contain just before you visit the next ribbon?', 'Trace 8, then 3, then 8. Write what kept should contain after each visit.'],
    takeaway: 'Use one result list and add each qualifying ribbon in visit order.',
    walkthrough: ['Create the result before scanning. Only qualifying lengths contribute, and each appearance gets its own entry.',
      'A rejected ribbon leaves the result alone. An equal-length ribbon is a new visit even when that value is already in the result.',
      'Try [8, 3, 8] to expose either dropped duplicate values or a reset on rejection.'],
    feedback: ['Trace the boundary length and both visits to 8. Each qualifying visit contributes one entry.', 'Follow the empty loop. Check what the result contains before any visits.', 'What should happen to the result list on a rejected visit?', 'Trace the result before and after 3. If the first 8 disappears, inspect where kept is initialized or replaced.']
  },
  'lists-endpoints': {
    objective: 'lists-index', sample: 0,
    hints: ['Which positions matter, and when are they safe to read?', 'Trace a list with one stop. Which two positions refer to that same item?'],
    takeaway: 'Guard the empty list, then read the two endpoint positions.',
    walkthrough: ['An empty list has no valid index. Return the requested empty result before any indexing.',
      'Index 0 reads the first item. Index -1 reads the last one without computing its position yourself. Both are the same item when there is one stop.',
      'Test zero, one, and three stops. The one-stop case catches code that assumes two distinct positions.'],
    feedback: ['Compare the indexes used for the first and last stops.', 'On this input both endpoint positions are the same item. Check that the return still has two entries.', 'Check whether either index is evaluated on the empty path.']
  },
  'debugging-balance': {
    objective: 'debugging-trace', example: 'deposits([4, 6]) should return 10. Run sample uses the print call already in the editor.',
    hints: ['Find the first point where the observed running total disagrees with the intended total.', 'Write down total at the end of the first visit and at the start of the second. Which line runs between those points?'],
    takeaway: 'A reset on each visit erases the previous deposit.',
    walkthrough: ['Keep the total alive between visits. The loop body should add the current deposit once.',
      'For [4, 6], the broken code reaches the second visit with 4 and immediately erases it. An empty list also skips the initialization in the broken code.',
      'Test [4, 6] and [] after a single edit. The latter proves the total exists even when the body never runs.'],
    feedback: ['Write the total after the first deposit. Check which line next assigns to it.', 'The loop never starts with this input. Check whether total exists when return executes.', 'Check the total after the zero-valued deposit. Adding zero should keep the earlier amount.']
  },
  'debugging-last-book': {
    objective: 'debugging-errors', example: 'last_book(["Dune", "Emma"]) should return "Emma". Run sample uses the caller in the editor.',
    hints: ['Which operation fails first? Write down the index it tries to use.', 'For a two-title list, compare len(books) with the valid indexes. Then repeat the comparison for a shelf with no titles.'],
    takeaway: 'The length is one beyond the last valid nonnegative index.',
    walkthrough: ['Find a valid endpoint for nonempty input. You can use -1 or subtract 1 from the length.',
      'No index is valid for an empty list. Handle that case before trying a lookup.',
      'A one-title shelf and an empty shelf distinguish the two problems with the original code.'],
    feedback: ['Inspect the list length and the index used on this call.', 'List the valid indexes for exactly one title.', 'Check which line the empty shelf reaches before any index lookup.']
  },
  'python-text-count-known': {
    objective: 'text-count', sample: 0,
    hints: ['What does a count of one mean the first time you see a label?', 'Trace oak, elm, then oak. Make a separate column for the old count carried by each key.'],
    takeaway: 'Each visit increases the count belonging to that particular key.',
    walkthrough: ['Start with one empty dictionary for the whole scan. For each key, read its previous count, using zero for a new key.',
      'Update only the key you are currently visiting. An intervening elm should not affect how many times oak has appeared.',
      'Test three visits with the first label repeated at the end, then test an empty list.'],
    feedback: ['Compare the old count before the second oak visit with the new count stored afterward.', 'Trace what happens when a single key is encountered for the first time.', 'Check the dictionary before any visits.']
  },
  'python-text-tally': {
    objective: 'text-count', sample: 0,
    hints: ['Decide when different spellings should refer to one dictionary entry.', 'Trace the key for " Saw ", "SAW", and " ". Which of those visits should update an existing key?'],
    takeaway: 'Normalize a label before you decide whether to count it.',
    walkthrough: ['Strip outside whitespace and casefold first. That makes different spellings comparable before dictionary lookup.',
      'A whitespace-only label becomes empty and contributes no key. Spaces inside a nonblank label stay in place.',
      'Try two spellings around an unrelated label to catch counts that restart or use the unnormalized key.'],
    feedback: ['Compare the normalized key on both Saw visits and verify that the blank label adds nothing.', 'Trace the same key across two visits with spaces on different sides.', 'Verify that the dictionary starts empty and needs no visits to produce a result.', 'A caseless match can need more than lowercasing. Compare the keys produced by casefold for the two spellings.']
  },
  'py-record-returned': {
    sample: 0,
    hints: ['Identify the field that determines whether a row belongs in the result.', 'Trace the two Meter rows and the Tape row. What information survives after a row qualifies?'],
    takeaway: 'Choose qualifying rows first, then take one label from each qualifying row.',
    walkthrough: ['Read the returned flag before reading the label into the result. Append into one list as you scan.',
      'Two different qualifying records can share the same label. Each visit still contributes one result.',
      'Test two matching labels separated by a rejected one. Then test a list where every row is rejected.'],
    feedback: ['Follow the result list across the rejected Tape row and the second Meter row.', 'The only record is rejected. Trace what the result starts with and what it returns.', 'Check the result before any visits.']
  },
  'py-record-repairs': {
    sample: 0,
    hints: ['Separate the test for a qualifying row from the change to its label.', 'Trace what happens when the 2-fault row appears, then the 1-fault row, then another spelling of Fan.'],
    takeaway: 'Each qualifying row contributes one normalized label in the same visit order.',
    walkthrough: ['Check the fault count first. Only then strip whitespace from the ends and casefold the label.',
      'Exactly two faults qualifies. Both Fan rows contribute even though their normalized names match.',
      'Use a two-word label to check the space inside, and keep a duplicate around a rejected row to check retention.'],
    feedback: ['Trace the two Fan rows and the intervening Lamp row. Check both eligibility and how many labels are added.', 'The result for zero rows is the starting list.', 'Strip only the edges. Track both qualifying labels in their input order.']
  },
  'py-combine-pair-guided': {
    sample: 1,
    hints: ['Focus on the one event the counter represents.', 'Hold a single order fixed. Look at each refund ID in turn and ask whether this pair should add one.'],
    takeaway: 'Count one nested-loop visit only when the two customer IDs match.',
    walkthrough: ['The outer loop fixes one order. The inner loop visits each refund for that order. Compare the customer fields.',
      'Keep the counter outside both loops. A customer can contribute several matching pairs even when all amounts are different.',
      'Try one unrelated refund alongside two matching refunds. The cents fields should not affect the count.'],
    feedback: ['Trace the number of matching refund visits for each order.', 'Separate matches by customer before summing the pair counts.', 'With no orders, there are no inner visits.']
  },
  'py-combine-order-inflation': {
    sample: 1,
    hints: ['Ask how many of an order’s appearances should count as extra copies.', 'Compare one order with zero, one, and three matching refunds. In which calls should the excess be zero?'],
    takeaway: 'Only matches beyond the first create extra order cents.',
    walkthrough: ['Count refunds per customer. For each order, turn that count into extra copies by removing the first and keeping the result at or above zero.',
      'Multiply the extra copies by the order amount and add them together. Unmatched orders are an omission problem, so they add no extra cents here.',
      'Test the same order against zero and one matching refund. Both should contribute zero excess for different reasons.'],
    feedback: ['Work with one order first. How many of its three matching visits are extra?', 'Check each customer separately. Zero matches contribute zero extra cents.', 'One paired visit uses the order only once.', 'With no matches, none of the order cents repeat.']
  },
  'py-combine-order-guide': {
    sample: 1,
    hints: ['Which subtotal should a single order change?', 'Trace both B orders, with the C order between them. What subtotal must the later B visit read?'],
    takeaway: 'Use one order subtotal per customer and add each order once.',
    walkthrough: ['Look up the existing order subtotal for the row’s customer. Add its cents and write back to that same key.',
      'Equal amounts still represent separate orders. A zero-cent order also gives its customer an entry.',
      'Test B, C, B in that order and check that the second B combines with the first.'],
    feedback: ['Compare the two visits to A. The second should incorporate the first amount.', 'Trace both equal B amounts and the zero amount for Z.', 'Check the result before visiting any orders.']
  },
  'py-combine-customer-totals': {
    sample: 3,
    hints: ['Keep the questions “how much ordered?” and “how much refunded?” separate while you read the input.', 'Trace a customer with orders only and a different customer with refunds only. Which IDs should appear after combining?'],
    takeaway: 'Total each collection independently, then include every customer from either side.',
    walkthrough: ['For each order, add cents to the order subtotal. For each refund, add cents to the refund subtotal. Next, combine by customer and subtract the refund subtotal.',
      'A missing side contributes zero. A valid zero-net customer still belongs in the report. Pairing individual records would add the same cents more than once.',
      'Test repeated amounts and an unmatched customer together. Then reverse the lists and compare dictionary entries. A single dictionary with two subtotal slots also works, though each slot must be updated carefully.'],
    feedback: ['Trace A’s orders and refunds in separate columns. Compare the two subtotals before inspecting the net.', 'Check both duplicate amounts and IDs present on only one side. Which subtotal or key first differs?', 'Compare totals before and after the reorder. Look for an update that depends on visit position.', 'Check that an order without a refund is still represented.', 'Check that a refund without an order is represented with zero ordered.', 'Trace the set of keys before reading either collection.']
  },
  'py-check-bags': {
    objective: 'py-test-compose', sample: 2,
    hints: ['What does a caller need back when there are no bags? Start by identifying the line that handles that case.',
      'Compare [3, 4] and []. For the first list, write down the total and count separately. For the second, find the first line the function can return from.'],
    takeaway: 'Handle the empty input before dividing. A nonempty mean can have a fractional part.',
    walkthrough: ['The guard returns 0 only when there are no weights. Then find the combined weight and divide by the bag count.',
      'With [3, 4], the total is 7 and the count is 2. The division must preserve the half. Floor division would give 3.',
      'Call per_bag([]) and per_bag([3, 4]) separately. These calls exercise different paths.'],
    feedback: ['For three bags the total is 12 and the divisor is 3. Write those two values beside your division and rerun the case.',
      'The empty list has count 0. Follow the first return to check that the call produces 0 before any division.',
      'The total is 7 and the count is 2. Check both first. If they agree but the returned value is 3, inspect whether the division used // or converted the quotient to an integer. Rerun with the same two bags.']
  },
  'py-check-reading': {
    sample: 0,
    hints: ['Identify which sessions qualify before thinking about the average.',
      'Trace the total and count for 5, then 10, then 15 with a minimum of 10. What changes on the first visit?'],
    takeaway: 'The same qualifying sessions determine both the total and the divisor.',
    walkthrough: ['Compare each duration with the minimum. The duration exactly at the minimum contributes once.',
      'A nonempty input can still have zero qualifying sessions. Return 0 when the qualifying count is zero.',
      'Use [5, 10, 15] with minimum 10 to check equality and the divisor. A second valid approach keeps a running total and count without building a list, at the cost of tracing two variables.'],
    feedback: ['The qualifying durations are 10 and 15. Compare your qualifying total and count with 25 and 2 before inspecting the division.',
      'Compare the original list’s size with the size after filtering. Which size controls the empty result?',
      'Follow the empty path from the first line and check whether it reaches a division.',
      'Trace the repeated duration twice. Each occurrence is a separate session.',
      'Write down the qualifying total and count before and after the rejected visit. A rejected visit should leave both unchanged.']
  },
  'py-check-price': {
    sample: 0,
    hints: ['Separate what makes an item eligible from what makes it the cheapest.', 'Compare an in-stock item priced at zero with a low-priced item with no stock. Which field decides whether each is considered?'],
    takeaway: 'Use stock to choose candidates. Zero is a real price, and None means there was no candidate.',
    walkthrough: ['Keep prices only for rows with positive stock. Find the minimum of those prices if the result has entries.',
      'An eligible free item produces 0. An empty inventory and an inventory with no stock both produce None.',
      'Check an eligible zero price and a nonempty out-of-stock list separately. Testing the truthiness of one price can confuse these cases.'],
    feedback: ['Trace whether the zero-price row is dropped and whether stock is checked before price.', 'This input has a row but no candidates. Trace the filtered collection.', 'Check what you return before finding a minimum.', 'Trace the minimum over all eligible prices.']
  },
  'py-check-delivery-status': {
    hints: ['Name the two different ways the qualifying count can be zero.',
      'Compare the original lengths of [] and [0, -3, 0] before checking the result of the filter.'],
    takeaway: 'Check whether anything arrived before checking how many readings qualify.',
    walkthrough: ['Return the missing status when the original list is empty.',
      'For a nonempty list, count readings of at least 1. A zero qualifying count now means rejected.',
      'Trace repeated values of 1 separately. Both count under the inclusive rule.'],
    feedback: ['Check which return sees the original list before any filtering.',
      'A delivery arrived but all readings failed the threshold. The zero count does not make it missing.',
      'Both 1s and the 5 qualify. Compare the count with the number of actual visits that pass.',
      'The only reading qualifies. Make sure the ready result includes its count.']
  },
  'py-search-threshold': {
    hints: ['The first qualifying position can be earlier than a qualifying midpoint.',
      'Trace the three numbers 2, 5, 5 at the lower end. Which potential answer would an early return miss?'],
    takeaway: 'Continue toward the left when a midpoint qualifies, preserving the first possible position.',
    walkthrough: ['An amount below the limit rules out itself and everything earlier.',
      'A qualifying midpoint sets an upper bound, even when it is exactly the limit.',
      'When the bounds meet, check whether that position is still within the list. The insertion point can be just past the end.'],
    feedback: ['Both 5s qualify. Check whether your search stops at a match before ruling out earlier positions.',
      'When the limit is 6, the first fit is 9. Check whether your return incorrectly requires equality.',
      'The first possible position is past the last index. Check it before returning or indexing.',
      'The start of the list can be the first qualifying position.',
      'The empty interval needs no probe and yields the missing result.']
  },
  'python-text-inventory': {
    objective: 'text-count', sample: 1,
    hints: ['Separate counting labels from choosing the winner.', 'Compare two labels that occur once. Imagine the alphabetically earlier one arrived last. Which tie rule decides the winner?'],
    takeaway: 'Choose a leader from the completed counts. Resolve a tie alphabetically.',
    walkthrough: ['Normalize each input and update the count for its nonblank key. Now visit the unique keys and keep a candidate plus its count.',
      'Replace the candidate when its count is smaller or, on a tie, its key comes later alphabetically. A scan over no usable labels leaves an empty string.',
      'Try two equally frequent labels in both input orders. The winner should stay the same.'],
    feedback: ['Trace the total count for each normalized label before comparing them.', 'The counts tie here. Check the two normalized labels in alphabetical order.', 'Trace the candidate before any usable label is visited.']
  },
  'debugging-warehouse': {
    objective: 'debugging-cases', sample: 2,
    hints: ['Separate the rule that stops the scan from the rule that selects a reading.', 'Trace [4, -1, 2]. For each visit, ask whether you should add, skip, or stop.'],
    takeaway: 'Check for the stopping marker before deciding whether a reading contributes.',
    walkthrough: ['Initialize one total before scanning. End the scan when a negative value appears.',
      'For the remaining visits, add only readings strictly below 10. A reading of exactly 10 is skipped, and values after a negative are never visited.',
      'Test the marker, the exact threshold, and the empty list separately. This helps isolate which rule is broken.'],
    feedback: ['Trace whether all positive qualifying readings accumulate.', 'Check the strict comparison at exactly 10.', 'Check which line runs when the negative marker is reached, before any addition.', 'Verify that the total exists when the loop makes no visits.']
  },
  'py-combine-refund-only': {
    sample: 0,
    hints: ['Decide whether eligibility depends on having an order record or on the amount paid.', 'Compare a customer with a zero-cent order and a customer with no order. How should each affect the key test?'],
    takeaway: 'Check the presence of an order ID separately from its order subtotal.',
    walkthrough: ['Collect the IDs that appear among the orders. Then scan refund rows and count amounts for the IDs outside that collection.',
      'A zero-cent order still makes that ID an order customer. For refund-only customers, a zero-cent refund still gives the ID a subtotal entry.',
      'Use one zero-cent order and one repeated refund-only key to test eligibility and accumulation independently.'],
    feedback: ['Trace ID presence for the zero-cent order, then add each C refund once.', 'There are no order IDs. Every refund customer here is eligible.', 'An empty refunds list leaves no eligible records to report.']
  }
}

// Coached help for advanced tasks that formerly displayed their solution summary first.
export const objectiveHints = {
  'text-count': ['Decide what one dictionary key represents for this task.', 'Trace two inputs that should contribute to the same key. What information must the second visit preserve?'],
  'py-record-project': ['Decide which part of a record determines whether it belongs in the output.', 'Compare the result after one accepted row with the result after a rejected row.'],
  'py-record-group': ['Decide what makes two records belong to the same group.', 'Trace one new key and then a repeat of that key. Do the two visits need the same update?'],
  'py-record-order': ['Identify the primary sort field and the rule for a tie.', 'Use two rows with the same primary value and find which one belongs first before trying the full input.'],
  'py-test-rule': ['Identify the inputs and the value the caller needs back.', 'Choose one input on either side of the limit. Work out which part of the return rule changes.'],
  'py-test-boundary': ['Find where the promised rule and the buggy rule might disagree.', 'Compare the results immediately below the limit, at the limit, and immediately above it. Which is informative?'],
  'py-test-compose': ['Ask what intermediate result the next step will receive.', 'Compare an empty input with a nonempty input that leaves nothing to process. Do they reach the same path for this contract?'],
  'py-combine-trace': ['Trace what one outer-loop visit fixes and what the inner loop repeats.', 'For one customer, count matching visits from the perspective of a single transaction. Compare with an unmatched or one-to-one case.'],
  'py-combine-witness': ['Identify what distinguishes the cases the prompt describes.', 'Try a customer with a record worth zero cents. Does it count as an existing record for this check?'],
  'py-combine-aggregate': ['Decide what belongs in each subtotal.', 'Write down the state after two equal amounts for the same key. What changes on the second visit?'],
  'py-combine-union': ['Check which IDs belong in the output before thinking about their values.', 'Compare an ID with only an order, an ID with only a refund, and an ID with both. Which values are missing in each case?'],
  'py-combine-verify': ['Identify the decision that depends on the complete totals.', 'Choose a customer with several transactions whose first amount suggests the wrong decision. Trace its final total before filtering.']
}

export function pythonLiteral(value) {
  if (value === null) return 'None'
  if (typeof value === 'boolean') return value ? 'True' : 'False'
  if (Array.isArray(value)) return '[' + value.map(pythonLiteral).join(', ') + ']'
  if (typeof value === 'object') return '{' + Object.entries(value).map(([key, entry]) => pythonLiteral(key) + ': ' + pythonLiteral(entry)).join(', ') + '}'
  return JSON.stringify(value)
}

export function studySample(task) {
  const sample = task.tests?.[task.study?.sample]
  return sample?.fn ? { call: `${sample.fn}(${sample.args.map(pythonLiteral).join(', ')})`, want: pythonLiteral(sample.want) } : null
}
