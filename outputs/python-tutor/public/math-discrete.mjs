import { codingTask, mathBlock, mathCheck } from './math-linear.mjs'

const skill = 'math-discrete'
const logic = 'math-logic-truth-tables', invariant = 'math-loop-invariant', machine = 'math-state-machine'
const counting = 'math-product-rule', induction = 'math-induction'
const choose = 'math-combinations', modular = 'math-modular', recurrence = 'math-recurrence', graphs = 'math-graphs'
const topo = 'math-topological-order', binary = 'math-binary-representation', bitwise = 'math-bitwise'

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
    mistakes: { 1: '30 counts ordered pairs. Olives then ham and ham then olives are the same choice, so divide by 2.', 2: '36 = 6 × 6 lets the same topping be chosen twice and counts each pair in both orders.' },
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
    mistakes: { 1: '−2 is the C++ answer, which rounds the quotient toward zero. Python keeps the remainder between 0 and 4.', 2: '2 is 7 % 5. −7 sits 3 above −10, the multiple of 5 just below it.' },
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
    mistakes: { 1: '18 is a₂. Count the steps from a₀: three applications of the rule reach a₃.', 2: '11 adds 3 each time: 2, 5, 8, 11. This rule multiplies by 3.' },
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
    mistakes: { 1: '12 is the degree total. Every edge is counted once at each end, so halve it.', 2: 'The number of vertices does not fix the number of edges. Add the degrees and halve.' },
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
    mistakes: { 1: 'b and c have no rule between them, so either can go second. That gives two orders.', 2: 'a waits for nothing and d waits for both b and c, so a is always first and d always last. Only b and c can swap.' },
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
    mistakes: { 1: '260 needs nine bits, 1 0000 0100. An 8-bit counter has nowhere to keep the ninth bit, worth 256, so it is lost.', 2: 'The counter does not stop or restart at the top. It counts 251, …, 255, then 0, 1, 2, 3, 4, which is ten steps.' },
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
    mistakes: { 1: 'flags & 1 keeps only the bit worth 1, which is 0 in 1010, and clears every other bit. The result is 0.', 2: 'Xor with 1111 flips every bit, so 1010 becomes 0101. The bit worth 1 turns on, but the other three change too.' },
    reflection: { question: 'Running mode = mode ^ WRITE twice in a row leaves mode as it was. What does running mode = mode & ~WRITE twice do? To make sure writing is off whatever the starting state, which would you use, and why?', answer: 'Clearing twice is the same as clearing once: the write bit is 0 after the first time and stays 0, and every other bit is untouched both times. Xor flips the bit, so it turns writing on when it was off. When you know the state you want, use | mask to set and & ~mask to clear. Use ^ only when you mean “the opposite of what it is now”.' } })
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
    [induction]: { heading: 'Prove a statement for every n', prose: ['Write the statement P(n) clearly before starting. The base case checks the smallest n. The inductive step starts from “assume P(k)” for an arbitrary k and ends with P(k + 1). The assumption is used, not proved, and it is only about k.', 'A common slip is to assume the very thing to be proved, P(k + 1), and work backwards. Another is to prove the step only from k = 1 to k = 2. Write the step so that each line follows from the line before, for any k.'], prompt: 'Prove that 1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1 for every n ≥ 1.', answer: 'Base case: 1 = 2¹ − 1. Step: assume 1 + 2 + … + 2ᵏ⁻¹ = 2ᵏ − 1. Add the next term 2ᵏ to get 2ᵏ − 1 + 2ᵏ = 2ᵏ⁺¹ − 1, which is the statement for k + 1.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Induction', 'https://discrete.openmathbooks.org/dmoi3/sec_seq-induction.html'] },
    [choose]: { heading: 'Count groups by dividing out order', prose: ['Decide first whether order matters. A podium, a password and a queue are ordered, and the product rule counts them. A team, a hand of cards and a set of toppings are not. Count them as if they were ordered, then divide by the number of orders each group has.', 'Pascal’s rule gives the same counts by adding. Splitting the groups into those that contain one chosen item and those that do not is a pattern you will meet again: it is how many recursive programs split a problem in two.'], prompt: 'A committee of 4 is chosen from 7 people. How many committees are there, and how many include a particular person, Sam?', answer: 'C(7, 4) = 7 × 6 × 5 × 4 ÷ 4! = 840 ÷ 24 = 35. Committees with Sam choose the other 3 from the remaining 6: C(6, 3) = 20. The other 15 = C(6, 4) leave Sam out, and 20 + 15 = 35 is Pascal’s rule.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Binomial coefficients', 'https://discrete.openmathbooks.org/dmoi3/sec_counting-binom.html'] },
    [modular]: { heading: 'Calculate with remainders', prose: ['Modular arithmetic keeps only the remainder. Because remainders survive addition and multiplication, you can reduce at every step and keep the numbers small. That is how a computer finds the last digits of an enormous power, and how a check digit is computed.', 'Two cautions. Division does not always survive: 2 × 3 ≡ 2 × 9 (mod 12), yet 3 and 9 are not congruent modulo 12. And languages differ for negative numbers, so state which remainder you mean.'], prompt: 'What day of the week is 100 days after a Monday?', answer: '100 = 14 × 7 + 2, so 100 ≡ 2 (mod 7). 100 days after a Monday is the same weekday as 2 days after it: Wednesday.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Introduction to number theory', 'https://discrete.openmathbooks.org/dmoi3/sec_addtops-numbth.html'] },
    [recurrence]: { heading: 'Solve a recurrence by unrolling and induction', prose: ['A recurrence needs a starting value and a rule. Write out the first few terms, look for a pattern, then prove the pattern by induction. The rule hands you the inductive step almost for free: substitute the guessed form for the earlier term and simplify.', 'Two simple families cover many programs. Adding a constant each time, aₙ = aₙ₋₁ + d, gives aₙ = a₀ + nd. Multiplying each time, aₙ = r × aₙ₋₁, gives aₙ = a₀ × rⁿ. Doubling and adding 1, as in the tower puzzle, mixes the two.'], prompt: 'A savings box starts with 5 coins and gains 4 coins each week. Write the recurrence and a closed form, and find the count after 10 weeks.', answer: 'a₀ = 5 and aₙ = aₙ₋₁ + 4, so aₙ = 5 + 4n. After 10 weeks there are 45 coins. Induction: 5 + 4k + 4 = 5 + 4(k + 1).', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Solving recurrence relations', 'https://discrete.openmathbooks.org/dmoi3/sec_recurrence.html'] },
    [graphs]: { heading: 'Find what a graph connects', prose: ['Modelling with a graph means deciding what a vertex is and when two vertices are joined. After that, questions about the situation become questions about the graph: can I get from here to there, how many steps does it take, which parts are cut off from each other.', 'Breadth-first search answers the first two for every vertex at once. It is the same queue loop whether the vertices are rooms, web pages or the states of a machine. Reachable states of a finite-state machine are found exactly this way.'], prompt: 'Six computers are joined by cables 1–2, 2–3, 3–1, 4–5 and 5–6. Which computers can 1 reach, and what is the degree total?', answer: '1 reaches 2 and 3 only. Computers 4, 5 and 6 form a separate group. There are 5 cables, so the degree total is 10: computers 1, 2, 3 and 5 have degree 2, and 4 and 6 have degree 1.', source: ['Oscar Levin, Discrete Mathematics: An Open Introduction · Graph theory definitions', 'https://discrete.openmathbooks.org/dmoi3/sec_gt-intro.html'] },
    [topo]: { heading: 'Order tasks that depend on each other', prose: ['A partial order says which things must come before which, and leaves other pairs unordered. Drawn as a directed graph, it has no directed cycle, and every topological order is one way to do the tasks one at a time without breaking a rule.', 'Tasks with no rule between them could run at the same time. If every task takes one unit of time and there are enough workers, the work takes as many rounds as the longest chain of rules. That is why making a long chain shorter speeds a build up, and adding workers alone does not.'], prompt: 'Five courses have prerequisites: Logic before Proofs, Logic before Programming, Proofs before Algorithms, Programming before Algorithms, and Programming before Systems. Give one valid order, and the fewest terms needed if any number of courses can be taken in one term.', answer: 'Logic, Proofs, Programming, Algorithms, Systems is valid, and so is Logic, Programming, Systems, Proofs, Algorithms. Three terms are enough: Logic, then Proofs and Programming, then Algorithms and Systems. Fewer is impossible because Logic → Programming → Algorithms is a chain of three courses that must fall in three different terms.', source: ['MIT OpenCourseWare · 6.042J Mathematics for Computer Science · Directed graphs and partial orders', 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/'] },
    [binary]: { heading: 'Write numbers in binary and in a fixed number of bits', prose: ['A pattern of bits has no meaning until you choose a reading. 1111 1111 is 255 as an unsigned byte, −1 as a signed byte, and ff in hexadecimal shorthand. The bits do not change; the reading does. Programs go wrong when one part writes a value with one reading and another part reads it with a different one.', 'Fixed width turns every calculation into arithmetic modulo 2ⁿ. So overflow is not a rare accident. It is the ordinary behaviour of the machine whenever a result leaves the range, and it happens silently. Knowing the range, 0 to 2ⁿ − 1 or −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1, tells you which inputs a test must include.'], prompt: 'A 16-bit signed counter holds 32,767 and is increased by 1. What does it hold, and what is its pattern in hexadecimal?', answer: '32,767 is the largest 16-bit signed value, 7fff. Adding 1 gives the pattern 8000. Its leading bit is 1, so it reads as 32,768 − 65,536 = −32,768, the smallest 16-bit signed value.', source: ['Dive into Systems · Binary and data representation', 'https://diveintosystems.org/book/C4-Binary/index.html'] },
    [bitwise]: { heading: 'Test and set bits with masks and shifts', prose: ['Bitwise operators let one number hold many small facts. Each bit can be a flag, and groups of neighbouring bits can be small fields, such as the red, green and blue parts of a colour or the owner, group and others parts of a file’s permissions. Masks and shifts read or change one part without touching the rest.', 'Each operator is a truth table you already know, applied to every column at once. That makes them easy to check by hand: line the bits up, work one column at a time, and read the result. A shift moves the columns instead of combining them, and a fixed width decides which bits fall off the end.'], prompt: 'A file’s permissions are 0o640 in octal, three bits each for owner, group and others. Write the nine bits, then work out (0o640 >> 3) & 0b111, and say whether the group may write.', answer: '0o640 is 110 100 000. Shifting right by 3 drops the others field and leaves 110 100. Masking with 111 keeps the low three bits, 100, which is 4: the group may read but not write or execute.', source: ['Dive into Systems · Bitwise operators', 'https://diveintosystems.org/book/C4-Binary/bitwise.html'] }
  }
}
