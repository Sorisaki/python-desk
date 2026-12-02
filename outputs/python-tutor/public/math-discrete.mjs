import { codingTask, mathBlock, mathCheck } from './math-linear.mjs'

const skill = 'math-discrete'
const logic = 'math-logic-truth-tables', invariant = 'math-loop-invariant', machine = 'math-state-machine'
const counting = 'math-product-rule', induction = 'math-induction'

const truthTable = (left, right) => [
  'for p in [False, True]:',
  '    for q in [False, True]:',
  '        left = ' + left,
  '        right = ' + right,
  '        print(p, q, left, right)'
].join('\n')

const halvingSearch = target => [
  'items = [3, 8, 12, 15, 21, 30, 42]',
  'target = ' + target,
  'lo, hi = 0, len(items)',
  'while lo < hi:',
  '    mid = (lo + hi) // 2',
  '    print(lo, hi, mid, items[mid])',
  '    if items[mid] < target:',
  '        lo = mid + 1',
  '    else:',
  '        hi = mid',
  'print("first position", lo)'
].join('\n')

const parity = [
  'step = {',
  '    "even": {"0": "even", "1": "odd"},',
  '    "odd": {"0": "odd", "1": "even"},',
  '}',
  'state = "even"',
  'for symbol in "1011":',
  '    state = step[state][symbol]',
  '    print(symbol, state)',
  'print("accepted" if state == "even" else "rejected")'
].join('\n')

const blocks = [
  mathBlock(logic, 'Evaluate compound conditions with a truth table', [
    'A proposition is a statement that is either true or false. “The badge is valid” is one. Call it p, and call “the door is locked” q. Connectives build larger propositions from smaller ones: not p, p and q, p or q. Mathematics writes them ¬p, p ∧ q and p ∨ q. Python spells them not, and, or.',
    'A truth table lists every combination of input values and the result for each. Two propositions give 2 × 2 = 4 rows. Each further proposition doubles the count, because every earlier row appears once with the new proposition false and once with it true. Three propositions give 8 rows.',
    'An implication, “if p then q”, written p → q, is a promise about the rows where p is true. It is broken only when p is true and q is false. When p is false the promise is not tested, so the implication counts as true. Mathematicians call this vacuous truth.',
    'Two expressions are equivalent when their columns agree on every row. De Morgan’s laws are two such equivalences: not (p and q) matches (not p) or (not q), and not (p or q) matches (not p) and (not q). One disagreeing row is a counterexample. It shows the expressions are not equivalent.',
    'The program visits all four rows with two nested loops over [False, True]. Each printed line shows p, q, then both sides of the first law. Read down the last two columns to compare them.'
  ], truthTable('not (p and q)', '(not p) or (not q)'),
  'False False True True\nFalse True True True\nTrue False True True\nTrue True False False',
  ['Which assignment makes “p and not q” true?', ['p true, q false', 'p false, q true', 'p true, q true'], 0, 'not q is true only when q is false, and an and also needs p to be true.'],
  { predict: 'Before running, predict the one row where not (p and q) is false. Then decide whether the right-hand side agrees on that row and on the other three.',
    columns: ['p', 'q', 'p and q', 'not (p and q)', '(not p) or (not q)'],
    rows: [['False', 'False', 'False', 'True', 'True'], ['False', 'True', 'False', 'True', 'True'], ['True', 'False', 'False', 'True', 'True'], ['True', 'True', 'True', 'False', 'False']],
    mistakes: { 1: 'With p false the and is already false. Its first part must be true.', 2: 'With q true, not q is false, and an and with a false part is false.' },
    experiment: { prompt: 'Only the expressions change. Before running, predict which rows will still have matching columns.', inputs: [
      { id: 'wrong-law', label: 'right = (not p) and (not q) · a tempting mistake', code: truthTable('not (p and q)', '(not p) and (not q)'),
        observed: 'False False True True\nFalse True True False\nTrue False True False\nTrue True False False',
        explanation: 'The columns now disagree in the two middle rows, where exactly one of p and q is true. A single disagreeing row already proves the two expressions are not equivalent.' },
      { id: 'second-law', label: 'left = not (p or q) · the second law', code: truthTable('not (p or q)', '(not p) and (not q)'),
        observed: 'False False True True\nFalse True False False\nTrue False False False\nTrue True False False',
        explanation: 'not (p or q) is true only when both propositions are false. (not p) and (not q) agrees on all four rows. This is De Morgan’s second law.' }
    ] },
    reflection: { question: 'Why can checking a few rows fail to show that two expressions are equivalent?', answer: 'Equivalence is a claim about every row. A row you skipped could be the counterexample. With two propositions you can check all four rows. With many propositions the table grows quickly, which is when a proved law such as De Morgan’s saves the work.' } }),
  mathBlock(invariant, 'State a loop invariant and show each pass keeps it', [
    'A loop invariant is a statement about a loop’s variables that is true before the first pass and still true after every pass. If you can show both facts, it is true when the loop stops. Combined with the reason the loop stopped, it tells you what the loop computed.',
    'Take a halving search for the first position whose item is at least a target in a sorted list. Keep two positions, lo and hi. The invariant has two parts: every item before lo is smaller than the target, and every item from hi onward is at least the target. Positions lo up to hi are still undecided.',
    'Before the loop, lo is 0 and hi is the length of the list. Both described regions are empty, so the invariant holds vacuously, just as an implication with a false premise is true. If items[mid] is smaller than the target, sorted order makes every item up to mid smaller too, so lo = mid + 1 keeps the first part. Otherwise items[mid] and everything after it are at least the target, so hi = mid keeps the second part.',
    'Every pass makes hi − lo smaller, so the loop stops, and it stops with lo equal to hi. The two parts of the invariant then meet: lo is the first position whose item is at least the target, or the length of the list if no item is. The program prints the window and the probe before each decision.'
  ], halvingSearch(21), '0 7 3 15\n4 7 5 30\n4 5 4 21\nfirst position 4',
  ['After a pass of the search for 21, lo = 4 and hi = 5. What does the invariant guarantee about items[0] to items[3]?', ['Each is smaller than 21', 'Each is at least 21', 'Nothing until the loop ends'], 0, 'Every position before lo holds an item smaller than the target. That is the first part of the invariant, and it holds after every pass.'],
  { predict: 'Before running, predict lo and hi after the first pass. Which part of the invariant does that pass extend?',
    columns: ['Pass', 'Window lo..hi', 'Probe', 'Decision', 'Now known'],
    rows: [['1', '0..7', 'items[3] = 15', '15 < 21, so lo = 4', 'Positions 0–3 are smaller than 21'], ['2', '4..7', 'items[5] = 30', '30 ≥ 21, so hi = 5', 'Positions 5–6 are at least 21'],
      ['3', '4..5', 'items[4] = 21', '21 ≥ 21, so hi = 4', 'Positions 4–6 are at least 21'], ['Stop', '4..4', 'None', 'lo equals hi', 'Position 4 is the first item at least 21']],
    mistakes: { 1: 'Those items sit before lo. The invariant says each of them is smaller than the target.', 2: 'The invariant holds after every pass, not only at the end. That is what makes it useful while debugging.' },
    reflection: { question: 'What goes wrong if the smaller-item branch sets lo = mid instead of lo = mid + 1?', answer: 'The invariant still holds, because items[mid] is smaller than the target. But when hi = lo + 1, mid equals lo, the window stops shrinking and the loop never ends. A complete argument needs progress as well as an invariant.' } }),
  mathBlock(machine, 'Trace a finite-state machine over an input', [
    'A finite-state machine has a fixed set of states, one start state, and a transition rule. For the current state and the next input symbol, the rule names the next state. The machine remembers nothing except its current state. Some states are marked accepting. After the last symbol, the input is accepted when the machine is in an accepting state.',
    'A parity checker reads a string of bits. Its two states, even and odd, say whether it has seen an even or odd number of 1s so far. It starts in even. A 0 leaves the state alone and a 1 switches to the other state. It accepts in even. The machine never stores a count. Two states are enough because the question only asks whether the count is even.',
    'In Python the rule can be a dictionary of dictionaries: step[state][symbol] is the next state. The loop carries one variable, state, and replaces it on every symbol. This is the update pattern of a running total, except that the new value is looked up instead of added.',
    'A rule must say what happens for every state and symbol. When the table has no entry, the machine is stuck. In this course a stuck machine rejects the input. Saying what a missing entry means is part of the model, not an afterthought.'
  ], parity, '1 odd\n0 odd\n1 even\n1 odd\nrejected',
  ['The parity checker starts in even. Which input ends in odd?', ['0110', '1101', '0000'], 1, '1101 contains three 1s, an odd count. Each 1 switches the state and each 0 leaves it alone.'],
  { predict: 'Before running, predict the state after each symbol of 1011. Will the input be accepted?',
    columns: ['Symbol', 'State before', 'Entry used', 'State after'],
    rows: [['1', 'even', 'step["even"]["1"]', 'odd'], ['0', 'odd', 'step["odd"]["0"]', 'odd'], ['1', 'odd', 'step["odd"]["1"]', 'even'], ['1', 'even', 'step["even"]["1"]', 'odd']],
    mistakes: { 0: '0110 contains two 1s. The second switch returns the machine to even.', 2: 'A 0 never changes the state, so 0000 stays in even.' },
    reflection: { question: 'Could a finite-state machine accept exactly the bit strings with as many 0s as 1s, of any length?', answer: 'No. It would have to remember the difference between the two counts, and that difference can grow without limit. Finitely many states can only tell apart finitely many differences. Parity works because only the count modulo 2 matters.' } }),
  mathBlock(counting, 'Count possibilities with the product rule', [
    'A truth table for p and q has four rows. Add a third proposition r and every old row splits into one row with r false and one with r true, so there are eight. Each new proposition doubles the count, so n propositions need 2ⁿ rows.',
    'That doubling is the product rule. If an outcome is built in stages, and stage i always offers kᵢ choices whatever happened earlier, the number of outcomes is k₁ × k₂ × … × kₙ. A three-letter code from A, B, C and D, with repeats allowed, has 4 × 4 × 4 = 64 possibilities.',
    'Forbid repeats and the later stages have fewer choices: 4, then 3, then 2, giving 24 codes. Which letters remain depends on the earlier choices, but how many remain does not, so the product rule still applies. Arranging all n different items in a row gives n × (n − 1) × … × 1 orders, written n!.',
    'A list comprehension with one for clause per stage lists the outcomes, so a program can check a formula on small cases. The last loop builds truth-table rows by doubling the list once per proposition. The formula is what lets you count cases too many to list, and it tells you why the count comes out as it does.'
  ], 'symbols = "ABCD"\nwith_repeats = [a + b + c for a in symbols for b in symbols for c in symbols]\nno_repeats = [code for code in with_repeats if len(set(code)) == 3]\nprint(len(with_repeats), 4 * 4 * 4)\nprint(len(no_repeats), 4 * 3 * 2)\nrows = [[]]\nfor _ in range(5):\n    rows = [row + [value] for row in rows for value in [False, True]]\nprint(len(rows), 2 ** 5)',
  '64 64\n24 24\n32 32',
  ['A bike lock has three dials, each showing a digit from 0 to 9. How many settings are there?', ['1000', '30', '720'], 0,
    'Each dial offers 10 choices whatever the other dials show, so there are 10 × 10 × 10 = 1000 settings.'],
  { predict: 'Predict each pair of numbers before running. Which line would change if the code had four letters instead of three?',
    columns: ['Question', 'Stages', 'Choices at each stage', 'Count'],
    rows: [['Codes with repeats', '3 letters', '4, 4, 4', '64'], ['Codes without repeats', '3 letters', '4, 3, 2', '24'], ['Truth-table rows', '5 propositions', '2 each', '32']],
    mistakes: { 1: '30 adds the choices. Every setting of the first two dials combines with all 10 digits on the third, so multiply.', 2: '720 = 10 × 9 × 8 forbids repeated digits. A dial may show the same digit as another.' },
    reflection: { question: 'How many two-digit codes have a second digit larger than the first? Why can’t you just multiply?', answer: 'The number of choices for the second digit depends on the first: 9 after a 0, 8 after a 1, down to 0 after a 9. Add the cases: 9 + 8 + … + 0 = 45. Alternatively, each pair of different digits can be written in increasing order in exactly one way, and there are 10 × 9 ÷ 2 = 45 pairs.' } }),
  mathBlock(induction, 'Prove a pattern for every n by induction', [
    'Add odd numbers in order: 1 = 1, 1 + 3 = 4, 1 + 3 + 5 = 9, 1 + 3 + 5 + 7 = 16. The sums look like the squares n². More examples are evidence, not proof. The formula n² + n + 41 gives a prime for every n from 0 to 39, yet at n = 40 it gives 1681 = 41 × 41.',
    'Induction proves a statement P(n) for every whole number n ≥ 1 in two steps. The base case shows P(1). The inductive step shows that for an arbitrary k, if P(k) is true then P(k + 1) is true. Together they reach every n, like a row of dominoes where the first falls and each one knocks over the next.',
    'Here P(n) says 1 + 3 + … + (2n − 1) = n². The base case is 1 = 1². For the step, assume 1 + 3 + … + (2k − 1) = k². The next odd number is 2k + 1. Adding it gives k² + 2k + 1 = (k + 1)², which is P(k + 1). In a picture, an L-shaped layer of 2k + 1 dots turns a k × k square into a (k + 1) × (k + 1) square.',
    'This is the loop invariant argument again. The base case is initialization and the inductive step is maintenance, proved for any pass. The program checks the invariant total == k * k on five passes. The proof covers them all.'
  ], 'total = 0\nfor k in range(1, 6):\n    odd = 2 * k - 1\n    total += odd\n    print(k, odd, total, total == k * k)\nn = 40\nprint(n * n + n + 41, 41 * 41)',
  '1 1 1 True\n2 3 4 True\n3 5 9 True\n4 7 16 True\n5 9 25 True\n1681 1681',
  ['In the inductive step for 1 + 3 + … + (2k − 1) = k², what do you add to k² to reach the next sum?', ['2k + 1', '2k − 1', 'k + 1'], 0,
    'The next odd number is 2(k + 1) − 1 = 2k + 1, and k² + 2k + 1 = (k + 1)².'],
  { predict: 'Predict the odd number and the running total on each pass. Will the check ever print False?',
    columns: ['k', 'kth odd number', 'Running total', 'k²'],
    rows: [['1', '1', '1', '1'], ['2', '3', '4', '4'], ['3', '5', '9', '9'], ['4', '7', '16', '16'], ['5', '9', '25', '25']],
    mistakes: { 1: '2k − 1 is the kth odd number, which is already in the sum. The next one is 2k + 1.', 2: 'k + 1 is the next value of n, not the next term. (k + 1)² − k² = 2k + 1.' },
    reflection: { question: 'A claim passes its base case, and you check the step for k = 1, 2 and 3. Is it proved for every n?', answer: 'No. The inductive step must be shown for an arbitrary k, using only the assumption P(k). Checking three values of k gives three more examples. The pattern n² + n + 41 shows how a long run of examples can still end.' } })
]

const pair = (fn, args, want, label, next) => [fn, args, want, label, next]
const lock = {
  idle: { A: 'armed', B: 'idle' },
  armed: { A: 'armed', B: 'open' },
  open: { A: 'open', B: 'open' }
}
const door = {
  closed: { badge: 'unlocked', force: 'alarm' },
  unlocked: { open: 'open', timeout: 'closed' },
  open: { close: 'closed' },
  alarm: { reset: 'closed' }
}

const openingLab = codingTask('math-discrete-implies-opening', skill, logic, 'lab', 'Evaluate an if–then promise',
  'A fictional lab rule promises: if the freezer alarm is on (p), then the door log shows a check (q). Complete implies(p, q) so it returns the truth value of p → q for two booleans. The promise is broken only when p is true and q is false. Before editing, predict what the starter returns when the alarm is off.',
  'def implies(p, q):\n    return p and q',
  'def implies(p, q):\n    return (not p) or q',
  [pair('implies', [true, true], true, 'Promise kept', 'Both parts hold, so the promise is kept.'),
   pair('implies', [true, false], false, 'Promise broken', 'This is the only row that breaks an if–then promise.'),
   pair('implies', [false, true], true, 'Alarm off, check logged', 'With p false the promise is not tested, so it counts as true.'),
   pair('implies', [false, false], true, 'Alarm off, no check', 'An untested promise is not broken. Return True.')],
  ['Write the four rows. In which single row is the promise broken?', 'Return False only when p is true and q is false. (not p) or q says exactly that.'],
  'Reading if–then as and gets both false-premise rows wrong. Those rows never test the promise, so the implication is true there.')

const lab = codingTask('math-discrete-keypad-lab', skill, machine, 'lab', 'Trace a keypad lock through its states',
  'A fictional keypad lock opens after key A is followed directly by key B. Its rule is a dictionary of dictionaries: step[state][key] is the next state. Write trace_states(step, start, keys). Return a list of the states visited: start first, then the state after each key in order. Every lookup in these cases is defined. Before editing, predict the list for the keys A, B.',
  'def trace_states(step, start, keys):\n    visited = [start]\n    for key in keys:\n        visited.append(step[start][key])\n    return visited',
  'def trace_states(step, start, keys):\n    state = start\n    visited = [state]\n    for key in keys:\n        state = step[state][key]\n        visited.append(state)\n    return visited',
  [pair('trace_states', [lock, 'idle', ['A', 'B']], ['idle', 'armed', 'open'], 'A then B opens', 'Look up B from armed, the state the first key produced, not from idle.'),
   pair('trace_states', [lock, 'idle', ['B', 'A']], ['idle', 'idle', 'armed'], 'Keys in the wrong order', 'B in idle changes nothing. Then A arms the lock.'),
   pair('trace_states', [lock, 'idle', ['A', 'A', 'B', 'A']], ['idle', 'armed', 'armed', 'open', 'open'], 'Repeated A, then B', 'A second A keeps the lock armed, and an open lock stays open.'),
   pair('trace_states', [lock, 'armed', []], ['armed'], 'No keys', 'The start state is still the first state visited.')],
  ['Write the state after each key in a column. Which state do you use for the next lookup?', 'Keep a variable state. Replace it with step[state][key] on each visit, then append it.'],
  'Looking up every key from the start state forgets what earlier keys did. The machine’s only memory is its current state, so each lookup must use it.')

const application = codingTask('math-discrete-door-log', skill, machine, 'application', 'Audit a door controller’s event log',
  'A fictional lab door controller is a finite-state machine. Write accepts(step, start, accepting, events). step is a dictionary of dictionaries: step[state][event] is the next state when that entry exists, and a state may have no entry at all. accepting is a list of accepting states. Start in start and apply the events in order. If the current state has no entry for the next event, the controller is stuck: return False without raising an error, whatever events follow. Otherwise return True when the final state is accepting and False when it is not. With no events the answer depends only on start.',
  'def accepts(step, start, accepting, events):\n    pass',
  'def accepts(step, start, accepting, events):\n    state = start\n    for event in events:\n        row = step.get(state, {})\n        if event not in row:\n            return False\n        state = row[event]\n    return state in accepting',
  [pair('accepts', [door, 'closed', ['closed'], ['badge', 'open', 'close']], true, 'Normal entry', 'Trace closed, unlocked, open, closed. The final state is accepting.'),
   pair('accepts', [door, 'closed', ['closed'], ['badge', 'open']], false, 'Log ends with the door open', 'Every lookup succeeds, but open is not an accepting state.'),
   pair('accepts', [door, 'closed', ['closed'], ['open', 'close']], false, 'Open without a badge', 'closed has no entry for open. The controller is stuck, so reject without raising KeyError.'),
   pair('accepts', [door, 'closed', ['closed'], ['badge', 'close', 'timeout']], false, 'Stuck, then a valid event', 'unlocked has no entry for close. Once stuck, a later timeout cannot rescue the log.'),
   pair('accepts', [door, 'unlocked', ['closed', 'open'], ['timeout', 'badge', 'open']], true, 'Several accepting states', 'Trace unlocked, closed, unlocked, open. Any listed accepting state counts.'),
   pair('accepts', [door, 'closed', ['closed'], ['force', 'reset']], true, 'Alarm then reset', 'force reaches alarm and reset returns to closed.'),
   pair('accepts', [door, 'maintenance', ['closed'], ['badge']], false, 'A state with no rules', 'step has no row for maintenance. Use a default before looking for the event.'),
   pair('accepts', [door, 'closed', ['closed'], []], true, 'Empty log', 'No events leave the controller in its start state.')],
  ['Make a table with one row per event: state before, entry looked up, state after. Where does the table end early?', 'Check that the entry exists before using it, for example with event in step.get(state, {}). After the loop, test membership in accepting.'],
  'Skipping an undefined event pretends the controller recovered. A stuck run rejects the whole log, and a log that finishes in a non-accepting state is rejected even when every lookup succeeded.')

const prices = { tea: { small: 2, large: 3 }, soup: { large: 5 } }
const diagnostic = codingTask('math-discrete-python-lookup', skill, machine, 'diagnostic', 'Python readiness · read a nested entry with a default',
  'prices is a dictionary whose values are dictionaries, such as {"tea": {"small": 2, "large": 3}}. Write price_or_none(prices, item, size). Return prices[item][size] when both keys exist, otherwise None. A stored price of 0 is a real price.',
  'def price_or_none(prices, item, size):\n    pass', 'def price_or_none(prices, item, size):\n    return prices.get(item, {}).get(size)',
  [pair('price_or_none', [prices, 'soup', 'large'], 5, 'Both keys present', 'Select the inner dictionary for soup, then its large entry.'),
   pair('price_or_none', [prices, 'soup', 'small'], null, 'Missing inner key', 'soup exists but has no small entry.'),
   pair('price_or_none', [prices, 'cake', 'small'], null, 'Missing outer key', 'Use a default for the outer lookup so a missing item does not raise KeyError.'),
   pair('price_or_none', [{ tea: { small: 0 } }, 'tea', 'small'], 0, 'A stored zero', 'Keep a stored 0. It is a price, not a missing entry.')],
  ['Do the two lookups one at a time.', 'get with a default of {} lets the second lookup run even when the item is missing.'], 'Testing the value with or treats a stored 0 as missing. Test for the key instead.')

const diagnostic2 = codingTask('math-discrete-python-follow', skill, machine, 'diagnostic', 'Python readiness · follow a chain of next stops',
  'next_stop maps each stop on a loop line to the stop after it, for example {"A": "B", "B": "C", "C": "A"}. Write stop_after(next_stop, start, moves). Return the stop reached after moving forward moves times from start. moves is 0 or more.',
  'def stop_after(next_stop, start, moves):\n    pass', 'def stop_after(next_stop, start, moves):\n    stop = start\n    for _ in range(moves):\n        stop = next_stop[stop]\n    return stop',
  [pair('stop_after', [{ A: 'B', B: 'C', C: 'A' }, 'A', 2], 'C', 'Two moves', 'A moves to B, then B moves to C.'),
   pair('stop_after', [{ A: 'B', B: 'C', C: 'A' }, 'B', 4], 'C', 'Wrap around the loop', 'Trace B, C, A, B, C.'),
   pair('stop_after', [{ A: 'B', B: 'C', C: 'A' }, 'C', 0], 'C', 'No moves', 'With no moves you stay at the start.')],
  ['Keep the current stop in one variable.', 'Each move looks up the current stop, not the start.'], 'Looking up the start on every move only ever reaches the stop after start.')

const check = mathCheck('math-discrete-machine-check', 'Math readiness · trace a machine to its last state', skill, machine,
  'A machine starts in S. On a: S → T, T → U, U → U. On b: S → S, T → S, U → T. Only U is accepting. Is the input a, b, a, a accepted?',
  ['Yes, it ends in U', 'No, it ends in T', 'No, it ends in S'], 0,
  'The states are S, T, S, T, U. The b sends the machine back to S, so it needs two more a symbols to reach U.')
const check2 = mathCheck('math-discrete-machine-stuck', 'Math readiness · read a missing transition', skill, machine,
  'A vending machine starts in ready, its only accepting state. On coin, ready → paid. On item, paid → ready. There is no entry for item in ready, and a missing entry rejects the input. Which input is accepted?',
  ['coin, item', 'item, coin, item', 'coin, item, item'], 0,
  'coin then item returns to ready. Both other inputs ask for item while the machine is in ready, which has no entry, so they are rejected at that point.')

export const discrete = {
  id: 'discrete', title: 'Discrete Mathematics', skill, summary: 'Use logic, invariants, and finite-state models to reason about programs and machines.',
  blocks, openingLab, lab, application, diagnostics: [diagnostic, diagnostic2], checks: [check, check2],
  mathObjective: machine, pythonObjectives: ['text-dict', 'text-count'],
  pythonEvidence: [{ key: 'python-text-tally@1@original', objective: 'text-count' }],
  mathNeeds: 'Trace a finite-state machine to its last state, including a missing transition.',
  pythonNeeds: 'Read dictionary entries with a default and update one value across a loop.',
  pythonBridge: {
    heading: 'Look up a nested entry and carry one value through a loop',
    prose: ['A dictionary of dictionaries stores a dictionary as each value. table["closed"] selects the inner dictionary for one state, and table["closed"]["badge"] reads one entry inside it. If either key might be missing, table.get("closed", {}) gives an empty dictionary instead of raising KeyError, and a second get then gives None.',
      'To follow a table through several events, keep one variable and replace it on each visit. The new value depends on the old one, as in a running total, but the update is a lookup.'],
    example: { code: 'table = {"closed": {"badge": "unlocked"}, "unlocked": {"open": "open"}}\nstate = "closed"\nfor event in ["badge", "open", "close"]:\n    state = table.get(state, {}).get(event)\n    print(event, state)', observed: 'badge unlocked\nopen open\nclose None' },
    prompt: 'Predict the state printed after each event. Why does the last line print None instead of raising an error?',
    answer: 'badge moves closed to unlocked, and open moves unlocked to open. The table has no row for open, so the first get returns an empty dictionary and the second returns None. A program that must reject a stuck input can test for that None, or for the missing key, at exactly that point.'
  },
  reading: {
    [logic]: { heading: 'Read a condition as a truth table', prose: ['Each row of a truth table is one possible situation. The table for p and q has four rows because p and q can each be true or false independently. An and is true in one row, an or is false in one row, and an implication p → q is false in one row: p true with q false.', 'To decide whether two conditions can replace each other in a program, compare their columns. If they agree on every row they are equivalent. If one row differs, that row is a concrete input on which the two programs would behave differently.'], prompt: 'Is not (p or q) equivalent to (not p) or (not q)? Find a row that decides it.', answer: 'They are not equivalent. With p true and q false, not (p or q) is false but (not p) or (not q) is true. One row is enough as a counterexample. The correct law pairs not (p or q) with (not p) and (not q).', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Propositional logic', 'https://discrete.openmathbooks.org/dmoi3/sec_propositional.html'] },
    [invariant]: { heading: 'Explain why a loop is correct', prose: ['An invariant argument has three steps. Show that the statement holds before the loop. Show that one pass, starting from any state where the statement and the loop condition hold, leaves the statement true. Then combine it with the exit condition to get the result. The middle step covers an arbitrary pass, not only the passes you happened to trace.', 'A trace is still useful. It shows the invariant on real values and can expose a wrong invariant quickly. It cannot replace the general argument, because a different list or target could produce passes the trace never showed.'], prompt: 'A loop starts with total = 0 and i = 0. While i < len(items), each pass runs total += items[i] and then i += 1. State an invariant that explains the final total.', answer: 'After each pass, total equals sum(items[:i]), the sum of the first i items. It holds at the start because the empty sum is 0. A pass adds items[i] and then moves i forward, so it stays true. When the loop stops, i equals len(items), so total is the sum of the whole list.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Induction', 'https://discrete.openmathbooks.org/dmoi3/sec_seq-induction.html'] },
    [machine]: { heading: 'Model a process by its states', prose: ['Choosing the states is the modelling step. A state must record everything about the past that still matters for the future, and nothing else. The parity checker forgets the exact count because only even or odd affects the answer. A keypad lock that opens after A then B must remember whether the last key was A.', 'Draw each state as a circle and each transition as an arrow labelled with its symbol. Following arrows for an input is the same work as looking up step[state][symbol] in a loop. A missing arrow is a missing dictionary entry, and the model must say what that means.'], prompt: 'Design a machine that accepts the bit strings ending in 1. How many states does it need, and what does each one mean?', answer: 'Two states are enough: “the last symbol was 1”, and “anything else”, which includes the empty input. Start in the second. A 1 moves to the first state and a 0 moves to the second, whatever the current state. Accept in the first. Each state answers one question: was the most recent symbol a 1?', source: ['MIT OpenCourseWare · 6.004 Computation Structures', 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/'] },
    [counting]: { heading: 'Count outcomes without listing them', prose: ['The product rule needs two things: the outcome is built in stages, and the number of choices at each stage does not depend on earlier choices. Then the count is the product of the stage sizes. When the number of choices does depend on earlier choices, split into cases and add the counts.', 'Counting tells you how many cases a program must handle. A function of n boolean inputs has 2ⁿ input rows. Testing every row is easy for 3 inputs and impossible for 60, which is why proofs such as invariants matter.'], prompt: 'How many four-character codes use letters A–Z for the first two characters and digits 0–9 for the last two? How many if no character may repeat?', answer: 'With repeats, 26 × 26 × 10 × 10 = 67,600. Without repeats, 26 × 25 × 10 × 9 = 58,500. Letters and digits never clash, so only the second letter and the second digit lose a choice.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Additive and multiplicative principles', 'https://discrete.openmathbooks.org/dmoi3/sec_counting-addmult.html'] },
    [induction]: { heading: 'Prove a statement for every n', prose: ['Write the statement P(n) clearly before starting. The base case checks the smallest n. The inductive step starts from “assume P(k)” for an arbitrary k and ends with P(k + 1). The assumption is used, not proved, and it is only about k.', 'A common slip is to assume the very thing to be proved, P(k + 1), and work backwards. Another is to prove the step only from k = 1 to k = 2. Write the step so that each line follows from the line before, for any k.'], prompt: 'Prove that 1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1 for every n ≥ 1.', answer: 'Base case: 1 = 2¹ − 1. Step: assume 1 + 2 + … + 2ᵏ⁻¹ = 2ᵏ − 1. Add the next term 2ᵏ to get 2ᵏ − 1 + 2ᵏ = 2ᵏ⁺¹ − 1, which is the statement for k + 1.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Induction', 'https://discrete.openmathbooks.org/dmoi3/sec_seq-induction.html'] }
  }
}
