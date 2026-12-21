import { codingTask, mathBlock, mathCheck } from './math-linear.mjs'
import { inTopicOrder } from './lesson-topics.mjs'

const skill = 'math-discrete'
const logic = 'math-logic-truth-tables', invariant = 'math-loop-invariant', machine = 'math-state-machine'
const counting = 'math-product-rule', induction = 'math-induction'
const choose = 'math-combinations', modular = 'math-modular', recurrence = 'math-recurrence', graphs = 'math-graphs'
const topo = 'math-topological-order', binary = 'math-binary-representation', bitwise = 'math-bitwise'
const spread = 'math-measurement-spread', contradiction = 'math-proof-contradiction'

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
    'Why does the promise “if the freezer alarm is on, the door log shows a check” still count as kept when the alarm never turns on, and why does negating “p and q” turn an and into an or? Intuitions about everyday English often clash with formal Boolean rules unless every truth-table row is laid out.',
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
    subgoals: [
      { lines: [1, 2], label: 'Enumerate all four (p, q) truth assignments', note: 'Every row of the truth table is tested exhaustively.' },
      { lines: [3, 5], label: 'Evaluate both sides of De Morgan’s law and print', note: 'Columns match on every row, proving equivalence.' }
    ],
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
    'Suppose you swap one tiny line in binary search—lo = mid instead of lo = mid + 1—and run a hundred random inputs. Almost every test finds the answer until one sorted list hangs forever when hi = lo + 1. Why does an invariant hold on every pass yet still need a strict progress guarantee?',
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
    subgoals: [
      { lines: [1, 3], label: 'Initialize sorted items, target, and half-open window [0, len)', note: 'Both known regions start empty (vacuously true).' },
      { lines: [4, 10], label: 'Probe mid and shrink [lo, hi) while preserving both invariants', note: 'lo = mid + 1 ensures strict progress when items[mid] < target.' },
      { lines: [11, 11], label: 'Read boundary index lo after lo == hi', note: 'Returns len(items) when every element is below target.' }
    ],
    walkthrough: {
      id: 'walk-math-loop-invariant',
      title: 'Walk the lower-bound invariant through halving search for 21',
      purpose: 'Watch [0, lo) stay strictly < 21 and [hi, len) stay >= 21 across every pass until lo == hi.',
      code: [
        'items = [3, 8, 12, 15, 21, 30, 42]',
        'lo, hi = 0, len(items)',
        'while lo < hi:',
        '    mid = (lo + hi) // 2',
        '    if items[mid] < 21: lo = mid + 1',
        '    else: hi = mid'
      ],
      steps: [
        { title: 'Initialization: [0, 0) and [7, 7) are both empty', line: 2,
          memory: [{ label: 'lo', value: '0', tag: 'updated' }, { label: 'hi', value: '7', tag: 'updated' }, { label: 'undecided', value: '[0, 7)' }],
          note: 'Invariant holds vacuously before the first pass.',
          predict: 'At mid = 3, items[3] = 15 < 21. Which bound changes?' },
        { title: 'Pass 1: 15 < 21 moves lo to mid + 1 = 4', line: 5,
          memory: [{ label: 'mid', value: '3' }, { label: 'lo', value: '4', tag: 'updated' }, { label: 'hi', value: '7' }, { label: '< 21', value: 'indexes 0..3' }],
          note: 'Sorted order guarantees indexes 0..3 are all < 21; window shrinks 7 -> 3.',
          predict: 'Next mid = (4 + 7) // 2 = 5, where items[5] = 30. Which bound moves?' },
        { title: 'Pass 2: 30 >= 21 moves hi to mid = 5', line: 6,
          memory: [{ label: 'mid', value: '5' }, { label: 'lo', value: '4' }, { label: 'hi', value: '5', tag: 'updated' }, { label: '>= 21', value: 'indexes 5..6' }],
          note: 'Index 5 could still be the first qualifying item, so hi keeps 5 out of the open window while [5, 7) is proved >= 21.' },
        { title: 'Pass 3: 21 >= 21 moves hi to 4; lo == hi ends loop', line: 6,
          memory: [{ label: 'mid', value: '4' }, { label: 'lo', value: '4' }, { label: 'hi', value: '4', tag: 'updated' }, { label: 'answer', value: 'index 4 (21)' }],
          note: 'All items before 4 are < 21 and all items from 4 onward are >= 21, proving index 4 is exact.' }
      ]
    },
    mistakes: { 1: 'Those items sit before lo. The invariant says each of them is smaller than the target.', 2: 'The invariant holds after every pass, not only at the end. That is what makes it useful while debugging.' },
    experiment: { prompt: 'Test what breaks termination if lo = mid is used, and what happens when no element reaches the target.', inputs: [
      { id: 'lo-mid-infinite', label: 'Buggy lo = mid · invariant holds yet loop hangs at [4, 5)', code: 'items = [3, 8, 12, 15, 21, 30, 42]\nlo, hi, steps = 0, len(items), 0\nwhile lo < hi and steps < 6:\n    mid = (lo + hi) // 2\n    print(steps, lo, hi, mid)\n    if items[mid] < 21:\n        lo = mid  # missing + 1!\n    else:\n        hi = mid\n    steps += 1', observed: '0 0 7 3\n1 3 7 5\n2 3 5 4\n3 3 4 3\n4 3 4 3\n5 3 4 3', explanation: 'Once window hits [3, 4), mid = (3 + 4) // 2 = 3 and items[3] = 15 < 21 sets lo = 3 again forever—showing why strict progress is separate from maintenance.' },
      { id: 'target-past-end', label: 'target = 99 · converges cleanly to len(items) = 7', code: halvingSearch(99), observed: '0 7 3 15\n4 7 5 30\n6 7 6 42\nfirst position 7', explanation: 'Starting hi at len(items) = 7 lets the search step past index 6 and return 7 when no item is at least 99.' }
    ] },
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
    subgoals: [
      { lines: [1, 4], label: 'Define transition table step[state][symbol]', note: 'Outer keys are states; inner keys are valid input symbols.' },
      { lines: [5, 8], label: 'Start in "even" and step through each bit in "1011"', note: 'State variable carries the entire memory modulo 2.' },
      { lines: [9, 9], label: 'Accept iff final state is "even"', note: 'Only the state after the last symbol determines acceptance.' }
    ],
    mistakes: { 0: '0110 contains two 1s. The second switch returns the machine to even.', 2: 'A 0 never changes the state, so 0000 stays in even.' },
    experiment: { prompt: 'Test how missing symbols behave and whether passing through an accepting state mid-input counts.', inputs: [
      { id: 'stuck-symbol-rejects', label: 'Unknown symbol "x" · stuck transition must reject safely', code: 'step = {"even": {"0": "even", "1": "odd"}, "odd": {"0": "odd", "1": "even"}}\nstate = "even"\nfor symbol in "10x1":\n    if symbol not in step.get(state, {}):\n        state = None\n        break\n    state = step[state][symbol]\nprint("accepted" if state == "even" else "rejected", "final:", state)', observed: 'rejected final: None', explanation: 'Without checking symbol in step.get(state, {}), "x" raises KeyError; guarding it makes any missing transition stick and reject.' },
      { id: 'mid-accept-ignored', label: 'Passes through "even" on "101" yet ends in "odd"', code: 'step = {"even": {"0": "even", "1": "odd"}, "odd": {"0": "odd", "1": "even"}}\nfor bits in ["110", "111", ""]:\n    state = "even"\n    for s in bits:\n        state = step[state][s]\n    print(repr(bits), state, "accepted" if state == "even" else "rejected")', observed: "'110' even accepted\n'111' odd rejected\n'' even accepted", explanation: 'Even the empty string "" is accepted because start state "even" is accepting and holds zero 1s; "111" is rejected despite visiting "even" mid-run.' }
    ] },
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
    subgoals: [
      { lines: [1, 3], label: 'Generate all 3-letter codes with and without repeats', note: 'Checks product rule empirically by enumeration.' },
      { lines: [4, 5], label: 'Match enumerated counts against 4³ and 4×3×2', note: 'Removing repeats reduces stage counts 4 → 3 → 2.' },
      { lines: [6, 9], label: 'Double truth-table rows 5 times for 2⁵ = 32', note: 'Each new Boolean input doubles every existing row.' }
    ],
    mistakes: { 1: '30 adds the choices. Every setting of the first two dials combines with all 10 digits on the third, so multiply.', 2: '720 = 10 × 9 × 8 forbids repeated digits. A dial may show the same digit as another.' },
    experiment: { prompt: 'Test when the product rule applies (independent stage counts) versus when you must add cases instead.', inputs: [
      { id: 'dependent-second-digit', label: 'Second digit > first digit · count depends on first choice', code: 'pairs = [(a, b) for a in range(10) for b in range(10) if b > a]\nprint("actual count:", len(pairs), "sum 9+8+...+0:", sum(range(10)))', observed: 'actual count: 45 sum 9+8+...+0: 45', explanation: 'Choice a = 0 leaves 9 options for b, whereas a = 9 leaves 0—the stage count varies by choice, so you sum the 10 disjoint cases instead of multiplying.' },
      { id: 'add-vs-multiply-stages', label: 'Sum rule (either/or) vs product rule (both)', code: 'shirts = ["S1", "S2"]\nhats = ["H1", "H2", "H3"]\noutfits = [(s, h) for s in shirts for h in hats]\neither = shirts + hats\nprint("both (multiply):", len(outfits), "one only (add):", len(either))', observed: 'both (multiply): 6 one only (add): 5', explanation: 'Picking a shirt AND a hat pairs every shirt with every hat (2 × 3 = 6); picking just one item from either rack adds (2 + 3 = 5).' }
    ] },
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
    subgoals: [
      { lines: [1, 5], label: 'Check loop invariant total == k² for k = 1..5', note: 'Each pass adds the next odd number 2k − 1.' },
      { lines: [6, 7], label: 'Show Euler’s prime pattern failing at n = 40', note: '1681 = 41² breaks 40 consecutive examples.' }
    ],
    mistakes: { 1: '2k − 1 is the kth odd number, which is already in the sum. The next one is 2k + 1.', 2: 'k + 1 is the next value of n, not the next term. (k + 1)² − k² = 2k + 1.' },
    experiment: { prompt: 'Test why examples alone deceive (Euler at n = 40) and why skipping the base case lets false claims pass the step.', inputs: [
      { id: 'euler-40-break', label: 'n² + n + 41 · 40 primes in a row, then fails at n = 40', code: 'def is_prime(x):\n    return x > 1 and all(x % d for d in range(2, int(x ** 0.5) + 1))\n\nhits = [n for n in range(41) if is_prime(n * n + n + 41)]\nprint("primes in 0..39:", len(hits), "at n=40:", 40*40 + 40 + 41, is_prime(40*40 + 40 + 41))', observed: 'primes in 0..39: 40 at n=40: 1681 False', explanation: 'Testing n = 0 through 39 gives 40 straight primes, yet n = 40 factors as 41 × 41—finite tests never prove universal claims.' },
      { id: 'missing-base-case', label: 'Claim sum = n² + 1 · inductive step works yet base fails', code: 'total = 0\nfor k in range(1, 5):\n    total += 2 * k - 1\n    print(k, "actual:", total, "bogus k^2+1:", k * k + 1)', observed: '1 actual: 1 bogus k^2+1: 2\n2 actual: 4 bogus k^2+1: 5\n3 actual: 9 bogus k^2+1: 10\n4 actual: 16 bogus k^2+1: 17', explanation: 'Because (k² + 1) + (2k + 1) = (k + 1)² + 1, the step P(k) -> P(k + 1) holds algebraically, yet P(1) fails (1 != 2), so every n fails!' }
    ] },
    reflection: { question: 'A claim passes its base case, and you check the step for k = 1, 2 and 3. Is it proved for every n?', answer: 'No. The inductive step must be shown for an arbitrary k, using only the assumption P(k). Checking three values of k gives three more examples. The pattern n² + n + 41 shows how a long run of examples can still end.' } }),
  mathBlock(choose, 'Choose subsets when order does not matter', [
    'The product rule counts ordered outcomes. A podium of gold, silver and bronze from 5 runners has 5 × 4 × 3 = 60 outcomes. A relay team of 3 from the same 5 runners has no order. Each team appears on the podium in 3! = 6 different orders, so there are 60 ÷ 6 = 10 teams.',
    'The number of ways to choose k items from n different items, ignoring order, is written C(n, k) and read “n choose k”. Count the ordered choices, n × (n − 1) × … × (n − k + 1), then divide by the k! orders of each group. Choosing the k items to include is the same as choosing the n − k to leave out, so C(n, k) = C(n, n − k).',
    'Pascal’s rule builds every count from smaller ones: C(n, k) = C(n − 1, k − 1) + C(n − 1, k). Fix one item. A group either contains it, and the other k − 1 members come from the remaining n − 1 items, or it does not, and all k come from those n − 1. The two kinds never overlap, so add. Pascal’s triangle writes each row from the one above with this rule.',
    'Every subset of n items has some size from 0 to n, so row n of the triangle adds up to 2ⁿ, the count of all subsets from the product-rule lesson. The program lists the 3-person teams in alphabetical order to check 10, then builds rows 1 to 5 and their sums.'
  ], 'names = "ABCDE"\nteams = [a + b + c for a in names for b in names for c in names if a < b < c]\nprint(len(teams), 5 * 4 * 3 // (3 * 2 * 1))\nprint(teams[:4])\nrow = [1]\nfor n in range(1, 6):\n    row = [1] + [row[i - 1] + row[i] for i in range(1, n)] + [1]\n    print(n, row, sum(row))',
  "10 10\n['ABC', 'ABD', 'ABE', 'ACD']\n1 [1, 1] 2\n2 [1, 2, 1] 4\n3 [1, 3, 3, 1] 8\n4 [1, 4, 6, 4, 1] 16\n5 [1, 5, 10, 10, 5, 1] 32",
  ['A pizza offers 6 toppings. How many ways can you choose 2 different toppings?', ['15', '30', '36'], 0,
    'There are 6 × 5 = 30 ordered pairs, and each pair of toppings appears in 2 orders, so 30 ÷ 2 = 15.'],
  { predict: 'Predict the number of teams and the sum of each row before running. Which entry of row 5 counts the teams?',
    columns: ['n', 'Row n of Pascal’s triangle', 'Row sum', '2ⁿ'],
    rows: [['1', '1, 1', '2', '2'], ['2', '1, 2, 1', '4', '4'], ['3', '1, 3, 3, 1', '8', '8'], ['4', '1, 4, 6, 4, 1', '16', '16'], ['5', '1, 5, 10, 10, 5, 1', '32', '32']],
    subgoals: [
      { lines: [1, 4], label: 'Generate sorted 3-runner subsets and compare with C(5, 3)', note: 'a < b < c picks each unordered group once.' },
      { lines: [5, 8], label: 'Build Pascal rows 1..5 from adjacent sums and verify row sum = 2ⁿ', note: 'Each row totals all subsets of size 0..n.' }
    ],
    mistakes: { 1: '30 counts ordered pairs. Olives then ham and ham then olives are the same choice, so divide by 2.', 2: '36 = 6 × 6 lets the same topping be chosen twice and counts each pair in both orders.' },
    experiment: { prompt: 'Compare ordered arrangements vs unordered groups and inspect boundary cases k = 0, k = n, and k > n.', inputs: [
      { id: 'ordered-vs-groups', label: 'Podiums (60) ÷ 3! = teams (10)', code: 'names = "ABCDE"\npodiums = [a + b + c for a in names for b in names for c in names if len({a, b, c}) == 3]\nteams = [p for p in podiums if p == "".join(sorted(p))]\nprint("ordered:", len(podiums), "groups:", len(teams), "ratio:", len(podiums) // len(teams))', observed: 'ordered: 60 groups: 10 ratio: 6', explanation: 'Each unordered group of 3 appears in 3! = 6 permutations among the 60 ordered podiums.' },
      { id: 'boundary-k', label: 'Edge counts k = 0, k = 5, and k = 6 from 5 items', code: 'import math\nfor k in [0, 2, 3, 5, 6]:\n    print(f"C(5, {k}) = {math.comb(5, k)}")', observed: 'C(5, 0) = 1\nC(5, 2) = 10\nC(5, 3) = 10\nC(5, 5) = 1\nC(5, 6) = 0', explanation: 'There is 1 way to choose nothing (the empty set), 1 way to choose everything, C(5, 2) == C(5, 3) by symmetry, and 0 ways to choose 6 items from 5.' }
    ] },
    reflection: { question: 'Why is C(5, 2) equal to C(5, 3) without computing either?', answer: 'Each choice of 2 runners to leave out leaves exactly one team of 3, and each team of 3 leaves exactly 2 out. The two kinds of choice pair up one to one, so they have the same count. Both are 10.' } }),
  mathBlock(modular, 'Wrap around with remainders and modular arithmetic', [
    'Nine o’clock plus 5 hours is 2 o’clock, because only the remainder after dividing by 12 matters. For a whole number a and a modulus m ≥ 1 there is exactly one way to write a = q × m + r with a whole number q and 0 ≤ r < m. The remainder r is a mod m. Python writes it a % m, and a // m gives q.',
    'Two numbers are congruent modulo m, written a ≡ b (mod m), when they leave the same remainder, which happens exactly when m divides a − b. Remainders survive addition and multiplication: to find (a + b) mod m or (a × b) mod m you may reduce a and b first. So the last digit of 7¹⁰⁰ follows from last digits alone: 7, 9, 3, 1, then the cycle repeats every four powers, and 100 is a multiple of 4, so 7¹⁰⁰ ends in 1.',
    'Negative numbers need care. Python keeps 0 ≤ r < m for a positive modulus, so −3 % 12 is 9 and −3 // 12 is −1, because −1 × 12 + 9 = −3. Three hours before midnight is 9 o’clock. C++ rounds the quotient toward zero instead and gives −3 % 12 = −3, so check the language before porting a formula.',
    'With modulus m there are only m possible remainders. So among any m + 1 whole numbers, two share a remainder. This is the pigeonhole principle: more pigeons than holes forces a shared hole. A table that files 13 keys into 12 buckets by key % 12 must put two keys in one bucket. The principle proves a collision exists but does not say where.'
  ], 'for a in [14, 26, -3, -15]:\n    print(a, a // 12, a % 12)\nprint([7 ** k % 10 for k in range(1, 9)], pow(7, 100, 10))\nkeys = [5, 17, 30, 44, 61, 72, 86, 95, 103, 118, 126, 139, 150]\nbuckets = {}\nfor key in keys:\n    buckets.setdefault(key % 12, []).append(key)\nprint(len(keys), len(buckets), [b for b in buckets.values() if len(b) > 1])',
  '14 1 2\n26 2 2\n-3 -1 9\n-15 -2 9\n[7, 9, 3, 1, 7, 9, 3, 1] 1\n13 9 [[5, 17], [30, 126, 150], [103, 139]]',
  ['What does Python print for -7 % 5?', ['3', '-2', '2'], 0,
    '−7 = −2 × 5 + 3, and Python keeps the remainder between 0 and 4. So −7 % 5 is 3.'],
  { predict: 'Predict q and r for each number before running. Which numbers are congruent modulo 12?',
    columns: ['a', 'q = a // 12', 'r = a % 12', 'Check q × 12 + r'],
    rows: [['14', '1', '2', '12 + 2 = 14'], ['26', '2', '2', '24 + 2 = 26'], ['−3', '−1', '9', '−12 + 9 = −3'], ['−15', '−2', '9', '−24 + 9 = −15']],
    subgoals: [
      { lines: [1, 2], label: 'Check floored quotient // and canonical remainder % on positive and negative a', note: 'Python keeps 0 ≤ a % m < m for positive m.' },
      { lines: [3, 3], label: 'Observe 4-step power cycle of 7 mod 10 and fast pow(7, 100, 10)', note: 'Reducing after each step avoids huge intermediate values.' },
      { lines: [4, 8], label: 'Hash 13 keys into 12 buckets (pigeonhole collision)', note: '13 > 12 guarantees at least one shared bucket.' }
    ],
    mistakes: { 1: '−2 is the C++ answer, which rounds the quotient toward zero. Python keeps the remainder between 0 and 4.', 2: '2 is 7 % 5. −7 sits 3 above −10, the multiple of 5 just below it.' },
    experiment: { prompt: 'Test two classic modular traps: negative remainders across languages and cancelling a common factor modulo 12.', inputs: [
      { id: 'neg-python-vs-cpp', label: 'Negative remainder · Python (−8 % 3 == 1) vs C++ truncation (−2)', code: 'for a, m in [(-8, 3), (-3, 12), (-7, 5)]:\n    py_r = a % m\n    cpp_q = int(a / m)  # truncates toward zero\n    cpp_r = a - cpp_q * m\n    print(a, m, "Python:", py_r, "C++:", cpp_r)', observed: '-8 3 Python: 1 C++: -2\n-3 12 Python: 9 C++: -3\n-7 5 Python: 3 C++: -2', explanation: 'Python floors the quotient so remainders stay in [0, m − 1]; C++ truncates toward zero, returning negative remainders for negative dividends.' },
      { id: 'cancellation-trap', label: '2 × 3 ≡ 2 × 9 (mod 12) yet 3 ≢ 9 (mod 12) · division fails', code: 'print("2*3 mod 12:", (2 * 3) % 12, "2*9 mod 12:", (2 * 9) % 12)\nprint("3 mod 12:", 3 % 12, "9 mod 12:", 9 % 12)\nprint("after dividing modulus by gcd(2, 12)=2:", 3 % 6 == 9 % 6)', observed: '2*3 mod 12: 6 2*9 mod 12: 6\n3 mod 12: 3 9 mod 12: 9\nafter dividing modulus by gcd(2, 12)=2: True', explanation: 'Because gcd(2, 12) = 2 ≠ 1, cancelling 2 from 2×3 ≡ 2×9 (mod 12) breaks the congruence modulo 12—it only holds modulo 12/2 = 6.' }
    ] },
    reflection: { question: 'A hash table has 100 buckets and stores 101 keys. Must some bucket hold two keys? Could one bucket hold all 101?', answer: 'Yes to both. 101 keys and only 100 remainders force a shared bucket. The pigeonhole principle gives only that minimum. If every key leaves the same remainder, for example 0, 100, 200 and so on, all of them land in one bucket. That is why a good hash spreads typical keys out.' } }),
  mathBlock(recurrence, 'Unroll a recurrence and prove its closed form', [
    'A recurrence defines each term from earlier ones. In the Tower of Hanoi puzzle, n disks of different sizes sit on one of three pegs, largest at the bottom. Move them all to another peg, one disk at a time, never putting a larger disk on a smaller one. To move n disks, move the top n − 1 to the spare peg, move the largest disk, then move the n − 1 back on top of it.',
    'If M(n) is the number of moves that plan makes, then M(1) = 1 and M(n) = 2 × M(n − 1) + 1. Unrolling gives 1, 3, 7, 15, 31. Each term is one less than a power of 2, which suggests the closed form M(n) = 2ⁿ − 1. A closed form computes a term directly, without the earlier ones.',
    'A guess is proved by induction. The base case is M(1) = 1 = 2¹ − 1. For the step, assume M(k) = 2ᵏ − 1. Then M(k + 1) = 2(2ᵏ − 1) + 1 = 2ᵏ⁺¹ − 1. Each disk added doubles the work, so 20 disks need more than a million moves.',
    'Recurrences also count the work a program does. A loop that compares every pair of n items does n − 1 new comparisons when the nth item arrives, so W(1) = 0 and W(n) = W(n − 1) + (n − 1). Unrolled, W(n) = 0 + 1 + … + (n − 1) = n(n − 1)/2, which is C(n, 2), the number of pairs. The program runs both recurrences and prints each closed form beside them.'
  ], 'moves, work = 1, 0\nfor n in range(1, 7):\n    if n > 1:\n        moves = 2 * moves + 1\n        work = work + (n - 1)\n    print(n, moves, 2 ** n - 1, work, n * (n - 1) // 2)',
  '1 1 1 0 0\n2 3 3 1 1\n3 7 7 3 3\n4 15 15 6 6\n5 31 31 10 10\n6 63 63 15 15',
  ['A sequence has a₀ = 2 and aₙ = 3 × aₙ₋₁. What is a₃?', ['54', '18', '11'], 0,
    'Apply the rule three times: a₁ = 6, a₂ = 18, a₃ = 54. The closed form is aₙ = 2 × 3ⁿ.'],
  { predict: 'Predict the next row of each recurrence before running. Does either column ever disagree with its closed form?',
    columns: ['n', 'M(n) = 2M(n − 1) + 1', '2ⁿ − 1', 'W(n) = W(n − 1) + (n − 1)', 'n(n − 1)/2'],
    rows: [['1', '1', '1', '0', '0'], ['2', '3', '3', '1', '1'], ['3', '7', '7', '3', '3'], ['4', '15', '15', '6', '6'], ['5', '31', '31', '10', '10'], ['6', '63', '63', '15', '15']],
    subgoals: [
      { lines: [1, 1], label: 'Seed base values M(1) = 1 and W(1) = 0', note: 'Recurrence needs explicit starting values.' },
      { lines: [2, 6], label: 'Step both recurrences and compare with closed forms 2ⁿ − 1 and n(n − 1)//2', note: 'Matches across n = 1..6.' }
    ],
    mistakes: { 1: '18 is a₂. Count the steps from a₀: three applications of the rule reach a₃.', 2: '11 adds 3 each time: 2, 5, 8, 11. This rule multiplies by 3.' },
    experiment: { prompt: 'Test how changing only the base value alters the closed form, and compare growth rates across linear, quadratic, and exponential recurrences.', inputs: [
      { id: 'base-value-shift', label: 'Same rule M(n) = 2M(n − 1) + 1, different start M(1) = 2', code: 'm = 2\nfor n in range(1, 6):\n    if n > 1:\n        m = 2 * m + 1\n    print(n, m, 2 ** n - 1, 3 * 2 ** (n - 1) - 1)', observed: '1 2 1 2\n2 5 3 5\n3 11 7 11\n4 23 15 23\n5 47 31 47', explanation: 'Changing M(1) from 1 to 2 shifts the closed form from 2ⁿ − 1 to 3 × 2ⁿ⁻¹ − 1—the base case fixes which solution the rule selects.' },
      { id: 'growth-rates', label: 'Compare 5n vs n(n − 1)//2 vs 2ⁿ − 1 at n = 1, 5, 10, 20', code: 'for n in [1, 5, 10, 20]:\n    print(n, 5 * n, n * (n - 1) // 2, 2 ** n - 1)', observed: '1 5 0 1\n5 25 10 31\n10 50 45 1023\n20 100 190 1048575', explanation: 'Even at n = 5 quadratic work looks smaller than 5n, yet by n = 20 exponential 2ⁿ − 1 explodes past a million moves.' }
    ] },
    reflection: { question: 'Six rows agree with 2ⁿ − 1. Why is that still not a proof?', answer: 'Six rows are six examples. Remember n² + n + 41, which held for forty. The inductive step shows that agreement at any k forces agreement at k + 1, and that is what covers every n.' } }),
  mathBlock(graphs, 'Model connections with a graph and search it breadth first', [
    'A graph is a set of vertices and a set of edges, each edge joining two vertices. Roads between towns, cables between computers and links between pages are all graphs. A state diagram is a directed graph, where each edge has a direction. In an undirected graph the degree of a vertex is the number of edges that meet it.',
    'A program usually stores a graph as an adjacency list: a dictionary from each vertex to the list of its neighbours. In an undirected graph each edge appears twice, once in the list of each end. So adding up all the degrees counts every edge twice. This is the handshake lemma: the degree total is twice the number of edges. It follows that the number of vertices with odd degree is even.',
    'A path is a sequence of vertices in which each neighbouring pair is joined by an edge. Breadth-first search finds every vertex reachable from a start, and the fewest edges needed to reach each one. Give the start distance 0 and put it in a queue. Repeatedly take the vertex at the front. Each neighbour not seen before gets that vertex’s distance plus 1 and joins the back of the queue.',
    'The queue always holds vertices in order of distance, so they leave it layer by layer: distance 0, then every vertex at distance 1, then distance 2. Each vertex enters the queue at most once. The example graph has six edges, A–B, A–C, B–D, C–D, D–E and F–G. The program prints the degree total, then the queue after each vertex is taken, then the distances.'
  ], 'adj = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "D"], "D": ["B", "C", "E"],\n       "E": ["D"], "F": ["G"], "G": ["F"]}\nprint(sum(len(neighbours) for neighbours in adj.values()))\ndist = {"A": 0}\nqueue = ["A"]\nwhile queue:\n    v = queue.pop(0)\n    for w in adj[v]:\n        if w not in dist:\n            dist[w] = dist[v] + 1\n            queue.append(w)\n    print(v, queue)\nprint(dist)',
  "12\nA ['B', 'C']\nB ['C', 'D']\nC ['D']\nD ['E']\nE []\n{'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 3}",
  ['A graph has five vertices with degrees 3, 3, 2, 2 and 2. How many edges does it have?', ['6', '12', '5'], 0,
    'The degrees add up to 12. Each edge adds 1 to the degree of both of its ends, so there are 12 ÷ 2 = 6 edges.'],
  { predict: 'Predict the order in which vertices leave the queue and the distance to E. Which vertices are never reached from A?',
    columns: ['Taken from the queue', 'New neighbours (distance)', 'Queue afterwards'],
    rows: [['A', 'B (1), C (1)', 'B, C'], ['B', 'D (2)', 'C, D'], ['C', 'none, D is already seen', 'D'], ['D', 'E (3)', 'E'], ['E', 'none', 'empty']],
    subgoals: [
      { lines: [1, 3], label: 'Represent undirected edges and sum vertex degrees (2 × edges)', note: 'Each edge adds 1 to both endpoints.' },
      { lines: [4, 5], label: 'Seed distance map and FIFO queue from start vertex A', note: 'dist tracks both distance and visited membership.' },
      { lines: [6, 13], label: 'Expand queue layer by layer, recording shortest edge distances', note: 'Disconnected component {F, G} is never enqueued.' }
    ],
    walkthrough: {
      id: 'walk-math-graphs-bfs',
      title: 'Step through breadth-first search layers from A',
      purpose: 'Watch FIFO queue ordering guarantee shortest edge counts and leave disconnected {F, G} unvisited.',
      code: [
        'dist = {"A": 0}',
        'queue = ["A"]',
        'while queue:',
        '    v = queue.pop(0)',
        '    for w in adj[v]:',
        '        if w not in dist: dist[w] = dist[v] + 1; queue.append(w)'
      ],
      steps: [
        { title: 'Seed layer 0 with start A', line: 2,
          memory: [{ label: 'queue', value: "['A']", tag: 'updated' }, { label: 'dist', value: "{'A': 0}", tag: 'updated' }],
          note: 'Only A is known so far at distance 0.',
          predict: 'When A leaves the queue, which neighbours enter at distance 1?' },
        { title: 'Pop A: enqueue B and C at distance 1', line: 6,
          memory: [{ label: 'v', value: 'A' }, { label: 'queue', value: "['B', 'C']", tag: 'updated' }, { label: 'dist', value: "{'A':0,'B':1,'C':1}", tag: 'updated' }],
          note: 'Layer 1 is now queued in order.',
          predict: 'Next B leaves the front. What new neighbour enters, and where?' },
        { title: 'Pop B: enqueue D at distance 2', line: 6,
          memory: [{ label: 'v', value: 'B' }, { label: 'queue', value: "['C', 'D']", tag: 'updated' }, { label: 'dist', value: "{'A':0,'B':1,'C':1,'D':2}", tag: 'updated' }],
          note: 'C is still ahead of D so all distance-1 vertices finish before distance 2.' },
        { title: 'Pop C, D, then E: {F, G} never entered dist', line: 6,
          memory: [{ label: 'queue', value: '[]', tag: 'updated' }, { label: 'dist', value: "{'A':0,'B':1,'C':1,'D':2,'E':3}", tag: 'updated' }],
          note: 'When queue empties, every reachable vertex has its minimum edge count while F and G remain unseen.' }
      ]
    },
    mistakes: { 1: '12 is the degree total. Every edge is counted once at each end, so halve it.', 2: 'The number of vertices does not fix the number of edges. Add the degrees and halve.' },
    experiment: { prompt: 'Test what breaks shortest distances when you pop from the back (stack/DFS) and verify the handshake lemma on isolated nodes.', inputs: [
      { id: 'pop-end-breaks-bfs', label: 'queue.pop() instead of pop(0) · finds 4-edge path instead of 2-edge shortest path', code: 'adj = {"A": ["C", "B"], "B": ["A", "D"], "C": ["A", "E"], "D": ["B", "F"], "E": ["C", "F"], "F": ["D", "E"]}\ndef run_on(fifo):\n    dist, q = {"A": 0}, ["A"]\n    while q:\n        v = q.pop(0) if fifo else q.pop()\n        for w in adj[v]:\n            if w not in dist:\n                dist[w] = dist[v] + 1\n                q.append(w)\n    return dist["E"], dist\n\nprint("FIFO (BFS) E:", run_on(True)[0], run_on(True)[1])\nprint("LIFO (pop) E:", run_on(False)[0], run_on(False)[1])', observed: "FIFO (BFS) E: 2 {'A': 0, 'C': 1, 'B': 1, 'E': 2, 'D': 2, 'F': 3}\nLIFO (pop) E: 4 {'A': 0, 'C': 1, 'B': 1, 'D': 2, 'F': 3, 'E': 4}", explanation: 'Popping from the back walks deep down A→B→D→F→E and stamps E with distance 4 before C ever gets a turn, whereas FIFO BFS explores distance 1 before distance 2 and finds E at 2.' },
      { id: 'isolated-and-handshake', label: 'Isolated node "Z" and empty graph · handshake still holds', code: 'adj = {"A": ["B"], "B": ["A"], "Z": []}\ndeg_sum = sum(len(ns) for ns in adj.values())\nodd_deg = sum(1 for ns in adj.values() if len(ns) % 2)\nprint("degree sum:", deg_sum, "odd-degree vertices:", odd_deg)\nprint("empty graph sum:", sum(len(ns) for ns in {}.values()))', observed: 'degree sum: 2 odd-degree vertices: 2\nempty graph sum: 0', explanation: 'An isolated vertex has degree 0; the degree sum is always twice the edge count and the count of odd-degree vertices is always even.' }
    ] },
    reflection: { question: 'Why does breadth-first search find the fewest edges to each vertex, and not just some path?', answer: 'Vertices leave the queue in order of distance. A vertex is first reached from the earliest-taken neighbour, which has the smallest distance among its neighbours. A shorter path would end with a neighbour at a smaller distance, and that neighbour would have been taken earlier and reached the vertex first. F and G are never reached because no edge joins them to A’s part of the graph.' } }),
  mathBlock(topo, 'Order tasks so that every prerequisite comes first', [
    'Many jobs come with rules of the form “this must happen before that”. Code must be compiled before it is tested, and a course must be passed before the next one is taken. Such a rule is a partial order. Nothing comes before itself, and the rule is transitive: if a comes before b and b before c, then a comes before c. It is partial because some pairs are not ordered at all. Writing the documentation and running the tests can happen in either order.',
    'Draw each task as a vertex and each rule as a directed edge u → v, meaning u must finish before v starts. A topological order lists every task once so that every edge points forward. It exists exactly when the graph has no directed cycle. If a waits for b and b waits for a, neither can ever start. When the tasks are processes and the edges mean “waits for a lock held by”, that cycle is a deadlock.',
    'Kahn’s algorithm builds an order by peeling off tasks that wait for nothing. The in-degree of a vertex is the number of edges coming into it, the prerequisites it is still waiting for. Put every vertex with in-degree 0 in a queue. Repeatedly take the vertex at the front and add it to the order. Each edge leaving it is now satisfied, so lower the in-degree at the other end by 1. A vertex whose in-degree reaches 0 joins the back of the queue.',
    'If the order ends shorter than the number of vertices, the remaining vertices all still wait for something, so they contain a cycle. Vertices waiting in the queue together have no rule between them, so they could run at the same time. Build tools and spreadsheets schedule work this way. The example has six build tasks. The program prints each in-degree, the queue after each task is taken, and the order.'
  ], "adj = {\"fetch\": [\"compile\", \"docs\"], \"compile\": [\"test\", \"package\"],\n       \"docs\": [\"release\"], \"test\": [\"release\"], \"package\": [\"release\"], \"release\": []}\nindeg = {v: 0 for v in adj}\nfor v in adj:\n    for w in adj[v]:\n        indeg[w] += 1\nprint(indeg)\nqueue = [v for v in adj if indeg[v] == 0]\norder = []\nwhile queue:\n    v = queue.pop(0)\n    order.append(v)\n    for w in adj[v]:\n        indeg[w] -= 1\n        if indeg[w] == 0:\n            queue.append(w)\n    print(v, queue)\nprint(order)",
  "{'fetch': 0, 'compile': 1, 'docs': 1, 'test': 1, 'package': 1, 'release': 3}\nfetch ['compile', 'docs']\ncompile ['docs', 'test', 'package']\ndocs ['test', 'package']\ntest ['package']\npackage ['release']\nrelease []\n['fetch', 'compile', 'docs', 'test', 'package', 'release']",
  ['Tasks have the rules a → b, a → c, b → d and c → d. How many topological orders are there?', ['2', '1', '4'], 0,
    'a must come first because it waits for nothing, and d last because it waits for b and c. No rule joins b and c, so both a, b, c, d and a, c, b, d work.'],
  { predict: 'Predict the in-degree of release and the step at which it joins the queue. Could docs have been taken before compile?',
    columns: ['Taken from the queue', 'In-degrees lowered', 'Queue afterwards'],
    rows: [['fetch', 'compile 1 → 0, docs 1 → 0', 'compile, docs'], ['compile', 'test 1 → 0, package 1 → 0', 'docs, test, package'], ['docs', 'release 3 → 2', 'test, package'], ['test', 'release 2 → 1', 'package'], ['package', 'release 1 → 0', 'release'], ['release', 'none', 'empty']],
    subgoals: [
      { lines: [1, 7], label: 'Count remaining prerequisites (in-degree) for each task', note: 'Tasks with in-degree 0 have no waiting dependencies.' },
      { lines: [8, 16], label: 'Queue ready tasks, peel front, and decrement successor in-degrees', note: 'A successor joins queue only once its last prerequisite finishes.' },
      { lines: [17, 18], label: 'Check final order against all 6 tasks', note: 'A shorter order exposes a directed cycle (deadlock).' }
    ],
    walkthrough: {
      id: 'walk-math-topological-order',
      title: 'Step through Kahn’s queue and in-degrees on the 6-task build graph',
      purpose: 'Track how release stays blocked at in-degree 3 until docs, test, and package all finish.',
      code: [
        'queue = ["fetch"]',
        'order = []',
        'while queue:',
        '    v = queue.pop(0); order.append(v)',
        '    for w in adj[v]:',
        '        indeg[w] -= 1',
        '        if indeg[w] == 0: queue.append(w)'
      ],
      steps: [
        { title: 'Start with only fetch ready (in-degree 0)', line: 1,
          memory: [{ label: 'queue', value: "['fetch']" }, { label: 'indeg[release]', value: '3' }],
          note: 'Every other task waits on at least one edge.',
          predict: 'Taking fetch satisfies edges to compile and docs. What enters queue?' },
        { title: 'Take fetch: compile and docs reach in-degree 0', line: 7,
          memory: [{ label: 'order', value: "['fetch']", tag: 'updated' }, { label: 'queue', value: "['compile', 'docs']", tag: 'updated' }],
          note: 'compile and docs are independent, so either could come next.',
          predict: 'Take compile: which two tasks become ready?' },
        { title: 'Take compile: test and package join queue behind docs', line: 7,
          memory: [{ label: 'order', value: "['fetch', 'compile']", tag: 'updated' }, { label: 'queue', value: "['docs', 'test', 'package']", tag: 'updated' }, { label: 'indeg[release]', value: '3' }],
          note: 'release still waits on all three remaining tasks.' },
        { title: 'Take docs, test, then package: release finally reaches 0', line: 7,
          memory: [{ label: 'order', value: "['fetch', 'compile', 'docs', 'test', 'package']", tag: 'updated' }, { label: 'indeg[release]', value: '0', tag: 'updated' }, { label: 'queue', value: "['release']", tag: 'updated' }],
          note: 'Only after package decrements release from 1 to 0 does release enter the queue.' }
      ]
    },
    mistakes: { 1: 'b and c have no rule between them, so either can go second. That gives two orders.', 2: 'a waits for nothing and d waits for both b and c, so a is always first and d always last. Only b and c can swap.' },
    experiment: { prompt: 'Test how Kahn’s algorithm exposes a cycle deadlock and handles tasks only mentioned as targets.', inputs: [
      { id: 'cycle-deadlock', label: 'Add test → fetch · cycle stalls queue at []', code: 'adj = {"fetch": ["compile", "docs"], "compile": ["test", "package"], "docs": ["release"], "test": ["release", "fetch"], "package": ["release"], "release": []}\nindeg = {v: 0 for v in adj}\nfor v in adj:\n    for w in adj[v]:\n        indeg[w] += 1\nqueue = [v for v in adj if indeg[v] == 0]\norder = []\nwhile queue:\n    v = queue.pop(0)\n    order.append(v)\n    for w in adj[v]:\n        indeg[w] -= 1\n        if indeg[w] == 0:\n            queue.append(w)\nprint("order:", order, "stuck?", len(order) < len(adj))', observed: 'order: [] stuck? True', explanation: 'Now fetch waits for test which waits for compile which waits for fetch—no vertex has in-degree 0, so Kahn produces [] and flags a cycle.' },
      { id: 'missing-sink-and-empty', label: 'Empty graph and sink omitted from adj keys', code: 'def kahn(adj):\n    nodes = list(dict.fromkeys([*adj, *[w for ns in adj.values() for w in ns]]))\n    indeg = {v: 0 for v in nodes}\n    for ns in adj.values():\n        for w in ns:\n            indeg[w] += 1\n    q = [v for v in nodes if indeg[v] == 0]\n    out = []\n    while q:\n        v = q.pop(0)\n        out.append(v)\n        for w in adj.get(v, []):\n            indeg[w] -= 1\n            if indeg[w] == 0:\n                q.append(w)\n    return out\n\nprint("empty:", kahn({}), "implicit sink:", kahn({"compile": ["test"]}))', observed: "empty: [] implicit sink: ['compile', 'test']", explanation: 'An empty graph gives [] with zero cycles; collecting target nodes into nodes ensures a sink like "test" is not skipped.' }
    ] },
    reflection: { question: 'Suppose a new rule says test must come before fetch. What does the program print, and why?', answer: 'The rules fetch → compile → test → fetch now form a cycle. fetch has in-degree 1, so no task has in-degree 0, the queue starts empty and the order is []. Kahn’s algorithm stops early exactly when the remaining tasks wait for each other, directly or through a cycle, so an order shorter than the task list means no valid order exists.' } }),
  mathBlock(binary, 'Write whole numbers in binary and in a fixed number of bits', [
    'Decimal gives each place a power of 10. Binary gives each place a power of 2, and its only digits, called bits, are 0 and 1. Reading 1101 in binary from the right gives 1 × 1 + 0 × 2 + 1 × 4 + 1 × 8 = 13. Hexadecimal uses powers of 16 and the digits 0–9 and a–f, so one hex digit stands for exactly four bits: 1101 is d, and 1111 1111 is ff, which is 255. Python shows these forms with bin(13) and hex(255), and int("1101", 2) reads a binary string back.',
    'Each extra bit doubles the number of patterns. n bits have 2ⁿ patterns, so they can hold the whole numbers 0 to 2ⁿ − 1. A byte is 8 bits and holds 0 to 255. Python’s integers grow as large as needed, but a processor register or a C variable has a fixed number of bits. When a result needs more bits than that, the extra high bits are dropped. That is arithmetic modulo 2ⁿ: in 8 bits, 250 + 10 = 260 is stored as 260 mod 256 = 4. The value wraps around, exactly as hours do on a clock, and no error is raised.',
    'Negative numbers use the same patterns. In two’s complement, a pattern whose leading bit is 0 means its usual value, and a pattern whose leading bit is 1 means its usual value minus 2ⁿ. In 8 bits, 1111 1111 means 255 − 256 = −1, and 1000 0000 means −128. So −x is stored as the pattern for 2ⁿ − x, which is (−x) mod 2ⁿ, the remainder Python already gives for −x % 256. The 8-bit signed range is −128 to 127.',
    'Because both readings are remainders modulo 2ⁿ, one adder circuit serves both: it adds the patterns and drops the carry. What differs is where each reading wraps. Unsigned values wrap between 255 and 0. Signed values wrap between 127 and −128, so 127 + 1 stores the pattern of −128. The program converts numbers with bin and hex, then stores five numbers in 8 bits and reads each pattern both ways.'
  ], "for n in [13, 255, 256]:\n    print(n, bin(n), hex(n), int(bin(n), 2))\n\ndef to_bits(x, width):\n    return format(x % 2 ** width, '0' + str(width) + 'b')\n\ndef signed(bits):\n    value = int(bits, 2)\n    return value - 2 ** len(bits) if bits[0] == '1' else value\n\nfor x in [5, -1, 127 + 1, -128, 250 + 10]:\n    bits = to_bits(x, 8)\n    print(x, bits, int(bits, 2), signed(bits))",
  '13 0b1101 0xd 13\n255 0b11111111 0xff 255\n256 0b100000000 0x100 256\n5 00000101 5 5\n-1 11111111 255 -1\n128 10000000 128 -128\n-128 10000000 128 -128\n260 00000100 4 4',
  ['An 8-bit unsigned counter holds 250. What does it hold after 10 is added?', ['4', '260', '10'], 0,
    '250 + 10 = 260 needs nine bits. The ninth bit, worth 256, is dropped, so the counter holds 260 − 256 = 4.'],
  { predict: 'Predict the eight bits and the signed reading of −1 before running. Which two inputs end up with the same pattern?',
    columns: ['x', 'x mod 256', '8 bits', 'Unsigned reading', 'Signed reading'],
    rows: [['5', '5', '0000 0101', '5', '5'], ['−1', '255', '1111 1111', '255', '−1'], ['128', '128', '1000 0000', '128', '−128'], ['−128', '128', '1000 0000', '128', '−128'], ['260', '4', '0000 0100', '4', '4']],
    subgoals: [
      { lines: [1, 2], label: 'Inspect Python binary/hex literals for 13, 255, and 256', note: '256 spills into a 9th bit (0b100000000).' },
      { lines: [4, 9], label: 'Keep lowest width bits mod 2ʷ and decode unsigned vs two’s complement', note: 'Leading bit 1 subtracts 2ʷ for signed reading.' },
      { lines: [11, 13], label: 'Compare unsigned and signed wrap on 8-bit patterns', note: '128 and −128 collide on the exact same pattern 10000000.' }
    ],
    mistakes: { 1: '260 needs nine bits, 1 0000 0100. An 8-bit counter has nowhere to keep the ninth bit, worth 256, so it is lost.', 2: 'The counter does not stop or restart at the top. It counts 251, …, 255, then 0, 1, 2, 3, 4, which is ten steps.' },
    experiment: { prompt: 'Test the exact boundary where unsigned and signed 8-bit values wrap—and why Python hides overflow.', inputs: [
      { id: 'wrap-boundaries', label: 'Unsigned 255→0 vs signed 127→−128 boundaries', code: 'for label, x in [("u_max", 255), ("u_wrap", 256), ("s_max", 127), ("s_wrap", 128), ("file_300", 300)]:\n    u = x % 256\n    s = u - 256 if u >= 128 else u\n    print(label, format(u, "08b"), "unsigned:", u, "signed:", s)', observed: 'u_max 11111111 unsigned: 255 signed: -1\nu_wrap 00000000 unsigned: 0 signed: 0\ns_max 01111111 unsigned: 127 signed: 127\ns_wrap 10000000 unsigned: 128 signed: -128\nfile_300 00101100 unsigned: 44 signed: 44', explanation: 'The bits just count modulo 256: 255 + 1 wraps unsigned to 0, while 127 + 1 crosses the signed boundary to −128.' },
      { id: 'python-vs-8bit', label: 'Unbounded Python int vs 8-bit register truncation', code: 'size = 255\nprint("Python size + 1:", size + 1, "8-bit register:", (size + 1) & 0xff)', observed: 'Python size + 1: 256 8-bit register: 0', explanation: 'Python allocates another bit instead of overflowing; fixed-width hardware keeps only the bottom 8 bits (& 0xff).' }
    ] },
    reflection: { question: 'A program keeps a file size in an 8-bit unsigned variable, and the file has 300 bytes. What does the variable report, and which test cases would have caught it?', answer: '300 mod 256 = 44, so it reports 44 bytes with no error. Boundary cases catch it: 255 is the largest size that fits and 256 is the first that wraps to 0. A size such as 300 then confirms the wrap. Testing only small files would never show the problem.' } }),
  mathBlock(bitwise, 'Test and set bits with masks and shifts', [
    'A bitwise operator applies a truth table to every bit position on its own. In a & b, a result bit is 1 only where both bits are 1. In a | b it is 1 where either bit is 1, and in a ^ b, exclusive or, it is 1 where the two bits differ. So 12 & 10 lines up 1100 with 1010 and gives 1000, which is 8. These are not Python’s and and or: those treat a whole number as one true or false value, so 12 and 10 is simply 10.',
    'A mask is a number chosen for its pattern of 1s. Programs often keep several yes-or-no settings, called flags, in one number, one bit each. With a mask that has a 1 in the flag’s place, flags & mask tests the flag, flags | mask sets it, flags & ~mask clears it and flags ^ mask flips it. Setting, clearing and flipping leave every bit where the mask has a 0 as it was, so one setting changes without disturbing the others. Testing is different: flags & mask keeps only the marked bits and clears the rest in its result, which is why it is used to read a flag and not stored back into flags.',
    'A shift slides every bit sideways. x << k moves the bits k places left and fills with 0s, which multiplies by 2ᵏ, just as appending a 0 multiplies a decimal number by 10. x >> k moves them right and drops the lowest k bits, which is x // 2ᵏ. 1 << k is the mask with only bit k set. In a fixed number of bits, the bits pushed past the top are lost, so a left shift multiplies modulo 2ⁿ, the same wrap as in the previous lesson.',
    'Python’s integers have no fixed width, so ~x is −x − 1, the pattern with every bit flipped in two’s complement. In a fixed width that is just the flipped bits: ~5 & 0xff is 250 in a byte. The program keeps read, write and execute flags in three bits, as a file’s permissions do, and changes one flag at a time. Each line shows the bits and whether each flag is on.'
  ], "READ, WRITE, EXECUTE = 0b100, 0b010, 0b001\n\ndef show(step, mode):\n    print(step, format(mode, '03b'), mode & READ != 0, mode & WRITE != 0, mode & EXECUTE != 0)\n\nmode = READ | WRITE\nshow('start', mode)\nmode = mode | EXECUTE\nshow('set-x', mode)\nmode = mode & ~WRITE\nshow('clear-w', mode)\nmode = mode ^ READ\nshow('flip-r', mode)\nprint(12 & 10, 12 | 10, 12 ^ 10, 12 and 10)",
  'start 110 True True False\nset-x 111 True True True\nclear-w 101 True False True\nflip-r 001 False False True\n8 14 6 10',
  ['flags holds 1010 in binary. Which expression turns on the bit worth 1 and leaves the other bits as they were?', ['flags | 1', 'flags & 1', 'flags ^ 0b1111'], 0,
    'Or with a 1 sets a bit, and or with a 0 leaves a bit unchanged, so 1010 | 0001 = 1011.'],
  { predict: 'Before running, predict the three bits after each step. Which step changes a flag that was already in the state it asks for, and does 12 and 10 print the same as 12 & 10?',
    columns: ['Step', 'Expression', 'Mask', 'Bits after', 'Flags on'],
    rows: [['start', 'READ | WRITE', '100 | 010', '110', 'read, write'], ['set-x', 'mode | EXECUTE', '001', '111', 'read, write, execute'], ['clear-w', 'mode & ~WRITE', '~010 = …101', '101', 'read, execute'], ['flip-r', 'mode ^ READ', '100', '001', 'execute']],
    subgoals: [
      { lines: [1, 4], label: 'Define 1-bit flag masks and bit-testing printer', note: 'mode & MASK != 0 reads one bit without mutating mode.' },
      { lines: [6, 13], label: 'Set (|), clear (& ~), and toggle (^) individual flags', note: 'All unmasked bits stay untouched.' },
      { lines: [14, 14], label: 'Contrast bitwise &/|/^ against boolean 12 and 10', note: '12 & 10 = 8, whereas 12 and 10 returns 10.' }
    ],
    mistakes: { 1: 'flags & 1 keeps only the bit worth 1, which is 0 in 1010, and clears every other bit. The result is 0.', 2: 'Xor with 1111 flips every bit, so 1010 becomes 0101. The bit worth 1 turns on, but the other three change too.' },
    experiment: { prompt: 'Test boolean vs bitwise operators and idempotent clear (& ~) vs toggling (^).', inputs: [
      { id: 'bitwise-vs-boolean', label: '12 & 10 vs 12 and 10, plus mask test 0b1010 & 1 vs | 1', code: 'print("12 & 10:", 12 & 10, "12 and 10:", 12 and 10)\nflags = 0b1010\nprint("flags & 1:", bin(flags & 1), "flags | 1:", bin(flags | 1))\nprint("left shift mod 16:", (12 << 1) & 0xf, "unmasked:", 12 << 1)', observed: '12 & 10: 8 12 and 10: 10\nflags & 1: 0b0 flags | 1: 0b1011\nleft shift mod 16: 8 unmasked: 24', explanation: 'Logical `and` treats nonzero integers as truthy and returns the second operand (10); bitwise `&` pairs columns. In 4 bits, 12 << 1 drops the 16 bit leaving 8.' },
      { id: 'xor-vs-clear-twice', label: 'Running ^ WRITE twice vs & ~WRITE twice', code: 'WRITE = 0b010\nfor label, start in [("from on", 0b110), ("from off", 0b100)]:\n    x1, x2 = start ^ WRITE, (start ^ WRITE) ^ WRITE\n    c1, c2 = start & ~WRITE, (start & ~WRITE) & ~WRITE\n    print(label, "xor:", format(x1, "03b"), format(x2, "03b"), "clear:", format(c1, "03b"), format(c2, "03b"))', observed: 'from on xor: 100 110 clear: 100 100\nfrom off xor: 110 100 clear: 100 100', explanation: 'XOR reverses whatever bit was there (turning an already-off bit ON!), whereas & ~WRITE idempotently forces the bit to 0.' }
    ] },
    reflection: { question: 'Running mode = mode ^ WRITE twice in a row leaves mode as it was. What does running mode = mode & ~WRITE twice do? To make sure writing is off whatever the starting state, which would you use, and why?', answer: 'Clearing twice is the same as clearing once: the write bit is 0 after the first time and stays 0, and every other bit is untouched both times. Xor flips the bit, so it turns writing on when it was off. When you know the state you want, use | mask to set and & ~mask to clear. Use ^ only when you mean “the opposite of what it is now”.' } }),
  mathBlock(spread, 'Summarise repeated measurements', [
    'Time the same program twice and you get two different numbers: other programs, caches and the clock itself all vary from run to run. So a single timing is one draw from a spread of possible timings, and a claim that one version is faster is a claim about two spreads, not two numbers. The tools for that claim are a typical value, a measure of spread, and a rule for runs that do not fit.',
    'The median is the middle value once the runs are sorted: sorted(values) returns a new list in increasing order, and with n values the middle one is at index n // 2. With an even number of values there are two in the middle and the median is their average. Half the runs are at or below the median and half at or above, however far away the extremes are. The mean, the sum divided by n, is pulled by every value, so a single run of 30 ms among runs near 12 ms drags it up while the median does not move. Statistics that one extreme value barely changes are called robust.',
    'Spread says how far apart typical runs are. The quartiles split the sorted runs into quarters: here Q1 is the median of the lower half and Q3 the median of the upper half, leaving out the middle value when n is odd. The interquartile range, IQR = Q3 − Q1, is the width of the middle half of the runs, and like the median it ignores the extremes. A common rule flags a run as an outlier when it lies more than 1.5 × IQR below Q1 or above Q3. Flagged runs are worth investigating, not deleting: a slow run may be a real cost that users will meet.',
    'The program summarises nine timings, in milliseconds, of an old and a new version of the same function. It prints the median, Q1, Q3, IQR and flagged runs of each, then their means, then the difference between the versions run by run.'
  ], "def median(values):\n    s = sorted(values)\n    n = len(s)\n    mid = n // 2\n    if n % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\ndef quartiles(values):\n    s = sorted(values)\n    half = len(s) // 2\n    return median(s[:half]), median(s[len(s) - half:])\n\ndef summary(values):\n    q1, q3 = quartiles(values)\n    iqr = q3 - q1\n    low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr\n    flagged = [x for x in sorted(values) if x < low or x > high]\n    return median(values), q1, q3, iqr, flagged\n\nold = [12, 11, 13, 12, 30, 12, 11, 13, 12]\nnew = [11, 13, 9, 12, 10, 11, 12, 10, 11]\nprint(summary(old))\nprint(summary(new))\nprint(sum(old) / len(old), sum(new) / len(new))\nprint([old[i] - new[i] for i in range(len(old))])",
  '(12, 11.5, 13.0, 1.5, [30])\n(11, 10.0, 12.0, 2.0, [])\n14.0 11.0\n[1, -2, 4, 0, 20, 1, -1, 3, 1]',
  ['Five runs take 8, 9, 9, 10 and 40 ms. Which summary is least affected by the 40?', ['The median, 9 ms', 'The mean, 15.2 ms', 'The range from fastest to slowest, 32 ms'], 0,
    'The median depends only on which value is in the middle once the runs are sorted. The 40 could be 11 or 400 and the median would still be 9.'],
  { predict: 'Before running, predict both medians and both means. Which version’s mean is further from its median, and why? Then predict how many of the nine run-by-run differences say the new version was slower.',
    columns: ['Summary', 'old', 'new'],
    rows: [['Sorted runs', '11 11 12 12 12 12 13 13 30', '9 10 10 11 11 11 12 12 13'], ['Median', '12', '11'], ['Q1 and Q3', '11.5 and 13', '10 and 12'], ['IQR', '1.5', '2'], ['Outlier fences', '9.25 to 15.25', '7 to 15'], ['Flagged', '30', 'none'], ['Mean', '14', '11']],
    subgoals: [
      { lines: [1, 12], label: 'Sort runs and compute median and half-medians Q1, Q3', note: 'Odd lengths exclude the centre element from both halves.' },
      { lines: [14, 19], label: 'Compute IQR = Q3 − Q1 and 1.5 × IQR outlier fences', note: 'Flags extreme spikes without deleting them.' },
      { lines: [21, 26], label: 'Compare summaries, means, and paired differences of old vs new', note: 'Median moves less than mean under the 30 ms spike.' }
    ],
    mistakes: { 1: 'The mean adds every value, so the 40 pulls it up from 9 to 15.2 ms, higher than four of the five runs.', 2: 'The range is the largest minus the smallest, so it is set entirely by the extremes. Without the 40 it would be 2 ms.' },
    experiment: { prompt: 'Compare a clean symmetric sample against a skewed spike, and see what forgetting to sort does to the median.', inputs: [
      { id: 'skew-vs-clean', label: 'Clean sample vs one 40 ms outlier · median stays put, mean jumps', code: 'clean = [11, 11, 12, 12, 12, 13, 13]\nskewed = [11, 11, 12, 12, 12, 13, 40]\nfor name, xs in [("clean", clean), ("skewed", skewed)]:\n    s = sorted(xs)\n    med = s[len(s) // 2]\n    mean = sum(s) / len(s)\n    print(name, "median:", med, "mean:", round(mean, 2))', observed: 'clean median: 12 mean: 12.0\nskewed median: 12 mean: 15.86', explanation: 'One slow run shifts the mean from 12.0 to 15.86—higher than six of the seven timings—while the median remains 12.' },
      { id: 'unsorted-median-bug', label: 'Forgetting sorted() · middle index reads raw arrival order', code: 'runs = [12, 30, 11, 13, 12]\nprint("without sort:", runs[len(runs) // 2])\nprint("with sort:", sorted(runs)[len(runs) // 2])', observed: 'without sort: 11\nwith sort: 12', explanation: 'Without sorting first, index len // 2 grabs whichever measurement happened to run third instead of the middle of the distribution.' }
    ] },
    reflection: { question: 'A colleague runs each version once, sees 13 ms for the old one and 9 ms for the new one, and reports that the new version is 4 ms faster. What would you ask for before believing it, and why?', answer: 'Many runs of each, ideally alternating between the versions so that a change in the machine affects both. From one run each there is no way to see the spread: in the program above, single pairs of runs disagree, from the new version being 2 ms slower to 20 ms faster. Compare the medians and put their difference next to the IQRs. Here it is 1 ms against IQRs of 1.5 and 2 ms, small next to how much single runs vary. Whether even a small difference is real depends on how many runs there are, and settling it takes a test that uses that number, which these summaries do not.' } }),
  mathBlock(contradiction, 'Prove a statement by contradiction', [
    'Some statements say that something cannot happen: no fraction equals √2, no list of primes is complete. There is nothing to build, so a direct proof has nowhere to start. A proof by contradiction assumes the opposite, the negation of the statement, and reasons from it with valid steps until it reaches something impossible, such as a number that is both even and odd. Valid steps cannot turn a true assumption into a falsehood, so the assumption was false and the statement is true.',
    'The first step is to write the negation correctly. The negation of “for every n, P(n)” is “there is some n for which P(n) fails”, and the negation of “there is no fraction equal to √2” is “some fraction p/q equals √2”. Proving that a few cases fail is not enough: the contradiction must come from the assumption alone, with p and q standing for any numbers that make it true.',
    'Here is the classic proof that √2 is irrational. Suppose √2 = p/q for whole numbers p and q, and cancel common factors first, so that gcd(p, q) = 1. Squaring gives p² = 2q², so p² is even. Then p is even, because an odd number squared is odd: (2m + 1)² = 2(2m² + 2m) + 1. Write p = 2r. Then 4r² = 2q², so q² = 2r², and by the same reason q is even. Now 2 divides both p and q, which contradicts gcd(p, q) = 1. So no fraction equals √2.',
    'A second pattern argues from the smallest counterexample. Every non-empty set of positive whole numbers has a smallest member; this is the well-ordering principle. To prove that every n ≥ 2 has a prime divisor (a divisor whose only positive divisors are 1 and itself), suppose some do not, and take the smallest such n. It cannot be prime, or it would be its own prime divisor, so n = a × b with 1 < a < n. Since a is smaller, it has a prime divisor p, and p ∣ a ∣ n. So n has one after all, a contradiction.',
    'A program can only check finitely many cases. The search below finds no p and q up to 1000 with p² = 2q², and it finds pairs that miss by exactly 1 forever. That is evidence; the proof is what covers every q.'
  ], 'import math\n\nnear = []\nfor q in range(1, 1001):\n    p = math.isqrt(2 * q * q)\n    for c in (p, p + 1):\n        if c * c == 2 * q * q:\n            print("exact", c, q)\n        if abs(c * c - 2 * q * q) == 1:\n            near.append((c, q))\nprint(near)\nprint(len(near), "near misses and no exact fraction")',
  '[(1, 1), (3, 2), (7, 5), (17, 12), (41, 29), (99, 70), (239, 169), (577, 408), (1393, 985)]\n9 near misses and no exact fraction',
  ['You want to prove by contradiction that there is no largest even number. What do you assume first?', ['There is a largest even number N', 'Every even number is smaller than some other even number', 'N + 2 is even'], 0,
    'A proof by contradiction starts from the negation of the statement. The negation of “there is no largest even number” is “there is a largest even number”. Then N + 2 is even and larger than N, which is impossible.'],
  { predict: 'Before running, predict whether the search prints any exact fraction. Then look at the near misses: what do you notice about how p and q grow?',
    columns: ['Step', 'Statement', 'Reason'],
    rows: [['1', '√2 = p/q with gcd(p, q) = 1', 'The negation, in lowest terms'], ['2', 'p² = 2q²', 'Square both sides and multiply by q²'], ['3', 'p is even', 'An odd p would make p² odd'], ['4', 'q² = 2r², where p = 2r', 'Substitute p = 2r and divide by 2'], ['5', 'q is even', 'The same reason as step 3'], ['6', '2 divides p and q', 'Contradicts gcd(p, q) = 1']],
    subgoals: [
      { lines: [1, 4], label: 'Scan denominators q up to 1000 and compute closest p ≈ √2·q', note: 'Tests both floor and ceiling integer candidates.' },
      { lines: [5, 10], label: 'Check for exact p² = 2q² hits and ±1 Pell near misses', note: 'Exact hit never triggers; misses by 1 keep repeating.' },
      { lines: [11, 12], label: 'Print collected Pell near misses', note: 'Empirical search suggests irrationality; proof covers all q.' }
    ],
    mistakes: { 1: 'That is what the proof will show, not what it assumes. Assuming the statement you want to prove is circular.', 2: 'That is a step inside the argument. The proof begins by assuming the opposite of the statement.' },
    experiment: { prompt: 'Test why Pell near-misses can get arbitrarily close without reaching 0, and why √4 breaks the prime-divisor step.', inputs: [
      { id: 'pell-closer-misses', label: 'Near misses p² − 2q² = ±1 up to q = 5000 · gap shrinks, never 0', code: 'import math\np, q = 1, 1\nwhile q <= 5000:\n    miss = p * p - 2 * q * q\n    diff = abs(p / q - math.sqrt(2))\n    if q >= 12:\n        print(f"{p}/{q} miss={miss:+d} |p/q-sqrt2|={diff:.2e}")\n    p, q = p + 2 * q, p + q', observed: '17/12 miss=+1 |p/q-sqrt2|=2.45e-03\n41/29 miss=-1 |p/q-sqrt2|=4.20e-04\n99/70 miss=+1 |p/q-sqrt2|=7.22e-05\n239/169 miss=-1 |p/q-sqrt2|=1.24e-05\n577/408 miss=+1 |p/q-sqrt2|=2.12e-06\n1393/985 miss=-1 |p/q-sqrt2|=3.64e-07\n3363/2378 miss=+1 |p/q-sqrt2|=6.25e-08', explanation: 'Every new pair shrinks the distance to √2 by ~5.8× while p² − 2q² alternates between +1 and −1—never hitting 0.' },
      { id: 'composite-four-breaks', label: 'Why 4 ∣ p² fails to force 4 ∣ p (unlike prime 2 or 3)', code: 'for k in [2, 3, 4]:\n    bad = [p for p in range(1, 13) if (p * p) % k == 0 and p % k != 0]\n    print("k =", k, "exceptions:", bad)', observed: 'k = 2 exceptions: []\nk = 3 exceptions: []\nk = 4 exceptions: [2, 6, 10]', explanation: 'For prime k = 2 or 3, k ∣ p² forces k ∣ p. For composite k = 4, p = 6 has 4 ∣ 36 while 4 ∤ 6—which is why √4 = 2 escapes the contradiction.' }
    ] },
    reflection: { question: 'The search found no exact fraction with q up to 1000. Why is that not a proof, and what exactly does the proof add?', answer: 'There are infinitely many q, and the search stopped at 1000. The near misses show that some fractions come very close, so a fraction with a huge q is not ruled out by looking. The proof uses only p² = 2q² and gcd(p, q) = 1, so it rules out every p and q at once.' } })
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
  blocks: inTopicOrder('discrete', blocks), openingLab, lab, application, diagnostics: [diagnostic, diagnostic2], checks: [check, check2],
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
    [induction]: { heading: 'Prove a statement for every n', prose: ['Write the statement P(n) clearly before starting. The base case checks the smallest n. The inductive step starts from “assume P(k)” for an arbitrary k and ends with P(k + 1). The assumption is used, not proved, and it is only about k.', 'A common slip is to assume the very thing to be proved, P(k + 1), and work backwards. Another is to prove the step only from k = 1 to k = 2. Write the step so that each line follows from the line before, for any k.'], prompt: 'Prove that 1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1 for every n ≥ 1.', answer: 'Base case: 1 = 2¹ − 1. Step: assume 1 + 2 + … + 2ᵏ⁻¹ = 2ᵏ − 1. Add the next term 2ᵏ to get 2ᵏ − 1 + 2ᵏ = 2ᵏ⁺¹ − 1, which is the statement for k + 1.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Induction', 'https://discrete.openmathbooks.org/dmoi3/sec_seq-induction.html'] },
    [choose]: { heading: 'Count groups by dividing out order', prose: ['Decide first whether order matters. A podium, a password and a queue are ordered, and the product rule counts them. A team, a hand of cards and a set of toppings are not. Count them as if they were ordered, then divide by the number of orders each group has.', 'Pascal’s rule gives the same counts by adding. Splitting the groups into those that contain one chosen item and those that do not is a pattern you will meet again: it is how many recursive programs split a problem in two.'], prompt: 'A committee of 4 is chosen from 7 people. How many committees are there, and how many include a particular person, Sam?', answer: 'C(7, 4) = 7 × 6 × 5 × 4 ÷ 4! = 840 ÷ 24 = 35. Committees with Sam choose the other 3 from the remaining 6: C(6, 3) = 20. The other 15 = C(6, 4) leave Sam out, and 20 + 15 = 35 is Pascal’s rule.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Binomial coefficients', 'https://discrete.openmathbooks.org/dmoi3/sec_counting-binom.html'] },
    [modular]: { heading: 'Calculate with remainders', prose: ['Modular arithmetic keeps only the remainder. Because remainders survive addition and multiplication, you can reduce at every step and keep the numbers small. That is how a computer finds the last digits of an enormous power, and how a check digit is computed.', 'Two cautions. Division does not always survive: 2 × 3 ≡ 2 × 9 (mod 12), yet 3 and 9 are not congruent modulo 12. And languages differ for negative numbers, so state which remainder you mean.'], prompt: 'What day of the week is 100 days after a Monday?', answer: '100 = 14 × 7 + 2, so 100 ≡ 2 (mod 7). 100 days after a Monday is the same weekday as 2 days after it: Wednesday.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Introduction to number theory', 'https://discrete.openmathbooks.org/dmoi3/sec_addtops-numbth.html'] },
    [recurrence]: { heading: 'Solve a recurrence by unrolling and induction', prose: ['A recurrence needs a starting value and a rule. Write out the first few terms, look for a pattern, then prove the pattern by induction. The rule hands you the inductive step almost for free: substitute the guessed form for the earlier term and simplify.', 'Two simple families cover many programs. Adding a constant each time, aₙ = aₙ₋₁ + d, gives aₙ = a₀ + nd. Multiplying each time, aₙ = r × aₙ₋₁, gives aₙ = a₀ × rⁿ. Doubling and adding 1, as in the tower puzzle, mixes the two.'], prompt: 'A savings box starts with 5 coins and gains 4 coins each week. Write the recurrence and a closed form, and find the count after 10 weeks.', answer: 'a₀ = 5 and aₙ = aₙ₋₁ + 4, so aₙ = 5 + 4n. After 10 weeks there are 45 coins. Induction: 5 + 4k + 4 = 5 + 4(k + 1).', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Solving recurrence relations', 'https://discrete.openmathbooks.org/dmoi3/sec_recurrence.html'] },
    [graphs]: { heading: 'Find what a graph connects', prose: ['Modelling with a graph means deciding what a vertex is and when two vertices are joined. After that, questions about the situation become questions about the graph: can I get from here to there, how many steps does it take, which parts are cut off from each other.', 'Breadth-first search answers the first two for every vertex at once. It is the same queue loop whether the vertices are rooms, web pages or the states of a machine. Reachable states of a finite-state machine are found exactly this way.'], prompt: 'Six computers are joined by cables 1–2, 2–3, 3–1, 4–5 and 5–6. Which computers can 1 reach, and what is the degree total?', answer: '1 reaches 2 and 3 only. Computers 4, 5 and 6 form a separate group. There are 5 cables, so the degree total is 10: computers 1, 2, 3 and 5 have degree 2, and 4 and 6 have degree 1.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Graph theory definitions', 'https://discrete.openmathbooks.org/dmoi3/sec_gt-intro.html'] },
    [topo]: { heading: 'Order tasks that depend on each other', prose: ['A partial order says which things must come before which, and leaves other pairs unordered. Drawn as a directed graph, it has no directed cycle, and every topological order is one way to do the tasks one at a time without breaking a rule.', 'Tasks with no rule between them could run at the same time. If every task takes one unit of time and there are enough workers, the work takes as many rounds as the longest chain of rules. That is why making a long chain shorter speeds a build up, and adding workers alone does not.'], prompt: 'Five courses have prerequisites: Logic before Proofs, Logic before Programming, Proofs before Algorithms, Programming before Algorithms, and Programming before Systems. Give one valid order, and the fewest terms needed if any number of courses can be taken in one term.', answer: 'Logic, Proofs, Programming, Algorithms, Systems is valid, and so is Logic, Programming, Systems, Proofs, Algorithms. Three terms are enough: Logic, then Proofs and Programming, then Algorithms and Systems. Fewer is impossible because Logic → Programming → Algorithms is a chain of three courses that must fall in three different terms.', source: ['MIT OpenCourseWare · 6.042J Mathematics for Computer Science · Directed graphs and partial orders', 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/'] },
    [binary]: { heading: 'Write numbers in binary and in a fixed number of bits', prose: ['A pattern of bits has no meaning until you choose a reading. 1111 1111 is 255 as an unsigned byte, −1 as a signed byte, and ff in hexadecimal shorthand. The bits do not change; the reading does. Programs go wrong when one part writes a value with one reading and another part reads it with a different one.', 'Fixed width turns every calculation into arithmetic modulo 2ⁿ. So overflow is not a rare accident. It is the ordinary behaviour of the machine whenever a result leaves the range, and it happens silently. Knowing the range, 0 to 2ⁿ − 1 or −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1, tells you which inputs a test must include.'], prompt: 'A 16-bit signed counter holds 32,767 and is increased by 1. What does it hold, and what is its pattern in hexadecimal?', answer: '32,767 is the largest 16-bit signed value, 7fff. Adding 1 gives the pattern 8000. Its leading bit is 1, so it reads as 32,768 − 65,536 = −32,768, the smallest 16-bit signed value.', source: ['Dive into Systems · Binary and data representation', 'https://diveintosystems.org/book/C4-Binary/index.html'] },
    [bitwise]: { heading: 'Test and set bits with masks and shifts', prose: ['Bitwise operators let one number hold many small facts. Each bit can be a flag, and groups of neighbouring bits can be small fields, such as the red, green and blue parts of a colour or the owner, group and others parts of a file’s permissions. Masks and shifts read or change one part without touching the rest.', 'Each operator is a truth table you already know, applied to every column at once. That makes them easy to check by hand: line the bits up, work one column at a time, and read the result. A shift moves the columns instead of combining them, and a fixed width decides which bits fall off the end.'], prompt: 'A file’s permissions are 0o640 in octal, three bits each for owner, group and others. Write the nine bits, then work out (0o640 >> 3) & 0b111, and say whether the group may write.', answer: '0o640 is 110 100 000. Shifting right by 3 drops the others field and leaves 110 100. Masking with 111 keeps the low three bits, 100, which is 4: the group may read but not write or execute.', source: ['Dive into Systems · Bitwise operators', 'https://diveintosystems.org/book/C4-Binary/bitwise.html'] },
    [spread]: { heading: 'Summarise repeated measurements', prose: ['Every measurement of a running program is noisy, so a single number cannot tell you how fast it is. Repeat the measurement, sort the results and describe them with a centre and a spread: the median and the interquartile range resist the occasional very slow run, while the mean and the range are pulled by it.', 'A comparison is only as good as the spreads behind it. Putting the difference between two medians next to their IQRs says how large it is compared with run-to-run variation, but not whether it is real: that also depends on the number of runs, and needs a method such as a randomization test. Report the number of runs, the medians and the IQRs together, and look into any run the 1.5 × IQR rule flags instead of dropping it.'], prompt: 'Seven runs of a query take 40, 42, 41, 39, 95, 41 and 40 ms. Find the median, Q1, Q3 and IQR with the median-of-halves rule, and say whether any run is flagged.', answer: 'Sorted: 39, 40, 40, 41, 41, 42, 95. The median is the 4th value, 41. The lower half is 39, 40, 40, so Q1 = 40; the upper half is 41, 42, 95, so Q3 = 42. IQR = 2, and the fences are 40 − 3 = 37 and 42 + 3 = 45, so 95 is flagged. The mean, 48.3, is higher than six of the seven runs.', source: ['Çetinkaya-Rundel and Hardin, Introduction to Modern Statistics 2e · Robust statistics', 'https://openintro-ims.netlify.app/explore-numerical#robust-statistics'] },
    [contradiction]: { heading: 'Prove a statement by contradiction', prose: ['A proof by contradiction assumes the negation of what you want to prove and reasons, step by valid step, to something impossible. Then the negation was false. It suits statements that say something cannot exist or cannot happen, where there is nothing to construct.', 'Write the negation before anything else, and make sure the contradiction comes from the assumption alone, with no particular numbers chosen. The smallest-counterexample form adds one tool: if a statement about whole numbers fails anywhere, it fails at a smallest place, and the proof shows that place cannot exist.'], prompt: 'Prove that √3 is irrational. You may use that if 3 divides p² then 3 divides p.', answer: 'Suppose √3 = p/q with gcd(p, q) = 1. Then p² = 3q², so 3 divides p². So 3 divides p; write p = 3r. Then 9r² = 3q², so q² = 3r², and 3 divides q too. That contradicts gcd(p, q) = 1, so √3 is irrational.', source: ['Richard Hammack, Book of Proof, 3rd ed. · Chapter 6, Proof by Contradiction', 'https://richardhammack.github.io/BookOfProof/'] }
  }
}
