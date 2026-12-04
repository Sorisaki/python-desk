import { codingTask } from './math-linear.mjs'

const skill = 'math-discrete'
const levin = (section, page) => ['Oscar Levin, Discrete Mathematics: An Open Introduction · ' + section, 'https://discrete.openmathbooks.org/dmoi3/' + page + '.html']
const computation = ['MIT OpenCourseWare · 6.004 Computation Structures', 'https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/']
const items = [3, 8, 12, 15, 21, 30, 42]

export const windowPractice = { ...codingTask('math-book-discrete-window', skill, 'math-loop-invariant', 'independent',
  'Check a search window against its invariant',
  'items is a sorted list of integers. A halving search keeps a window from lo to hi with this invariant: 0 ≤ lo ≤ hi ≤ len(items), every item before position lo is smaller than target, and every item at position hi or later is at least target. Implement check_window(items, target, lo, hi). Return True when all three conditions hold and False otherwise. A region with no items satisfies its condition.',
  'def check_window(items, target, lo, hi):\n    pass',
  [
    'def check_window(items, target, lo, hi):',
    '    if not 0 <= lo <= hi <= len(items):',
    '        return False',
    '    before = all(item < target for item in items[:lo])',
    '    after = all(item >= target for item in items[hi:])',
    '    return before and after',
  ].join('\n'),
  [
    ['check_window', [items, 21, 4, 5], true, 'Window during a search', 'Positions 0–3 hold smaller items and positions 5–6 hold items at least 21.'],
    ['check_window', [items, 21, 5, 7], false, 'An equal item before lo', 'items[4] is 21, which is not smaller than 21.'],
    ['check_window', [items, 21, 0, 3], false, 'A smaller item at or after hi', 'items[3] is 15, which is smaller than 21.'],
    ['check_window', [items, 21, 0, 7], true, 'Starting window', 'Both outer regions are empty, so the invariant holds vacuously.'],
    ['check_window', [[], 5, 0, 0], true, 'Empty list', 'With no items there is no counterexample.'],
    ['check_window', [[3, 8], 5, 1, 3], false, 'hi past the end', 'hi may not exceed the length of the list, even though items[3:] is empty.'],
    ['check_window', [[2, 2, 2], 2, 0, 0], true, 'Every item equals the target', 'Every item is at least 2, so the answer region can start at position 0.'],
  ],
  ['Split the list into items[:lo], the undecided middle, and items[hi:].', 'Check the bounds first, then use all() on each outer slice. all() of an empty slice is True.'],
  'An invariant is a universal statement, so one counterexample breaks it. Empty regions never break it, which is why the starting window is always valid.'), optional: true }

export const probesPractice = { ...codingTask('math-book-discrete-probes', skill, 'math-loop-invariant', 'independent',
  'Report worst-case probes for several sizes',
  'For an exact-match halving search, the worst-case number of probes satisfies P(0) = 0 and P(n) = 1 + P(n // 2) for n ≥ 1. Implement probe_table(sizes). sizes is a list of whole numbers. Return one row [n, scan, halving] per size, in input order, where scan = n is the worst case for a scan and halving = P(n). Keep repeated sizes.',
  'def probe_table(sizes):\n    pass',
  [
    'def probe_table(sizes):',
    '    rows = []',
    '    for n in sizes:',
    '        probes = 0',
    '        remaining = n',
    '        while remaining > 0:',
    '            remaining //= 2',
    '            probes += 1',
    '        rows.append([n, n, probes])',
    '    return rows',
  ].join('\n'),
  [
    ['probe_table', [[1, 7, 8]], [[1, 1, 1], [7, 7, 3], [8, 8, 4]], 'Around a power of two', 'Seven items need three probes. One more item needs a fourth.'],
    ['probe_table', [[0]], [[0, 0, 0]], 'No items', 'An empty window needs no probe.'],
    ['probe_table', [[1000, 1000000]], [[1000, 1000, 10], [1000000, 1000000, 20]], 'Large sizes', 'Count halvings until nothing remains.'],
    ['probe_table', [[2, 3, 2]], [[2, 2, 2], [3, 3, 2], [2, 2, 2]], 'Repeated size', 'Keep every row in input order.'],
    ['probe_table', [[]], [], 'No sizes', 'Return an empty table.'],
  ],
  ['Trace P(8): 8, 4, 2, 1, then 0. Count the halvings.', 'Halve with // until nothing remains, counting each step. n.bit_length() gives the same count.'],
  'A size just past a power of two needs one more probe. Off-by-one stopping conditions show up at n = 1 and at powers of two.'), optional: true }

const logic = {
  id: 'math-logic-truth-tables', title: 'Read a condition as a truth table', lesson: 'math-logic-truth-tables',
  intro: 'Turn a condition into a table of every case. Then use the table to compare conditions and find counterexamples.',
  before: 'You need only the idea that a statement can be true or false. No Python experience is required.',
  parts: [
    {
      id: 'propositions', title: 'Name the statements before combining them',
      prose: [
        'A lab door controller checks two facts. p: the badge is valid. q: the alarm is off. Each is a proposition, a statement that is either true or false at a given moment. Naming them lets us write the rule “open when the badge is valid and the alarm is off” as p and q.',
        'not flips one truth value. and is true only when both parts are true. or is true when at least one part is true, including when both are. Everyday English sometimes uses “or” to mean exactly one. Logic and Python both use the inclusive meaning.',
      ],
      table: { caption: 'The three basic connectives on every pair of inputs', columns: ['p', 'q', 'not p', 'p and q', 'p or q'],
        rows: [['False', 'False', 'True', 'False', 'False'], ['False', 'True', 'True', 'False', 'True'],
          ['True', 'False', 'False', 'False', 'True'], ['True', 'True', 'False', 'True', 'True']] },
      margin: {
        title: 'Boole’s calculus of reasoning',
        text: 'In 1854 George Boole set out to express the laws of reasoning in the symbolic language of a calculus. He wrote classes of things as letters such as x and y and combined them with algebraic operations. Combining a class with itself adds nothing, so x times x equals x. That rule has no counterpart for ordinary numbers other than 0 and 1, which is one reason two truth values fit his algebra so well.',
        source: ['George Boole, An Investigation of the Laws of Thought (1854)', 'https://archive.org/details/investigationofl00boolrich']
      },
      source: levin('Propositional logic', 'sec_propositional')
    },
    {
      id: 'count-the-rows', title: 'Count the rows before you fill them',
      prose: [
        'Each proposition can be false or true independently of the others. One proposition gives 2 rows. Adding a second doubles that to 4, because each earlier row appears once with the new proposition false and once with it true. With n propositions there are 2ⁿ rows.',
        'Fill the rows in a fixed order so no case is missed. A common convention, used here and by nested loops in Python, lets the last proposition change fastest. The program lists the 8 rows for three propositions, evaluates (p and q) or r on each, and counts them.',
      ],
      math: ['1 proposition: 2 rows', '2 propositions: 2 × 2 = 4 rows', 'n propositions: 2ⁿ rows'],
      example: {
        code: ['count = 0', 'for p in [False, True]:', '    for q in [False, True]:', '        for r in [False, True]:',
          '            count += 1', '            print(p, q, r, (p and q) or r)', 'print(count, "rows")'].join('\n'),
        observed: 'False False False False\nFalse False True True\nFalse True False False\nFalse True True True\nTrue False False False\nTrue False True True\nTrue True False True\nTrue True True True\n8 rows',
        label: 'List the rows for three propositions',
      },
      questions: [['How many rows does a table for five propositions need?', '2⁵ = 32 rows. Each of the five propositions doubles the count, starting from a single row with no propositions.']]
    },
    {
      id: 'implication', title: 'Read if–then as a promise',
      prose: [
        'The rule “if the alarm is on, then the door log shows a check” makes a promise about one kind of situation. Write p for “the alarm is on” and q for “the log shows a check”. The implication p → q is broken only in the row where p is true and q is false.',
        'In the two rows where p is false the promise is never tested, so the implication is true there. This is called vacuous truth. It is why p → q has the same table as (not p) or q.',
        'The converse q → p is a different promise. A log check without an alarm keeps p → q but breaks q → p. Confusing a statement with its converse is a common reasoning error.',
      ],
      table: { caption: 'An implication and its converse', columns: ['p', 'q', 'p → q', 'q → p'],
        rows: [['False', 'False', 'True', 'True'], ['False', 'True', 'True', 'False'], ['True', 'False', 'False', 'True'], ['True', 'True', 'True', 'True']] },
      check: { prompt: 'Which situation shows that “if the alarm is on, then the log shows a check” is false?',
        choices: ['Alarm off, no check', 'Alarm on, no check', 'Alarm off, check logged'], correct: 1,
        explain: 'Only a row with the alarm on and no check tests the promise and breaks it. Rows with the alarm off cannot break it.' }
    },
    {
      id: 'equivalence', title: 'Compare columns to test equivalence',
      prose: [
        'Two conditions are equivalent when they produce the same value in every row. Then either one can replace the other in a program without changing its behavior on any input.',
        'De Morgan’s laws say that not (p and q) is equivalent to (not p) or (not q), and that not (p or q) is equivalent to (not p) and (not q). To negate an and or an or, negate each part and swap the connective. The program checks both laws, and one tempting wrong version, on all four rows.',
      ],
      math: ['not (p and q) ≡ (not p) or (not q)', 'not (p or q) ≡ (not p) and (not q)'],
      example: {
        code: ['rows = [(p, q) for p in [False, True] for q in [False, True]]',
          'law1 = all((not (p and q)) == ((not p) or (not q)) for p, q in rows)',
          'law2 = all((not (p or q)) == ((not p) and (not q)) for p, q in rows)',
          'wrong = [(p, q) for p, q in rows if (not (p and q)) != ((not p) and (not q))]',
          'print(law1, law2)', 'print(wrong)'].join('\n'),
        observed: 'True True\n[(False, True), (True, False)]',
        label: 'Check both laws and a wrong one',
      },
      questions: [
        ['Negate “the badge is valid and the alarm is off” without putting not in front of the whole sentence.', 'The badge is not valid, or the alarm is not off. By De Morgan’s first law the and becomes an or and each part is negated.'],
        ['The program found two counterexample rows for the wrong version. Why is one enough?', 'Equivalence claims agreement on every row. A single row where the two sides differ is an input on which they behave differently, so the claim is false.'],
      ]
    },
  ],
  practice: 'math-discrete-implies-opening',
}

const invariant = {
  id: 'math-loop-invariant', title: 'Explain why a loop is correct', lesson: 'math-loop-invariant',
  intro: 'State what stays true on every pass of a loop, prove it with three checks, and use it to explain a halving search.',
  before: 'Be able to read a truth table and trace a while loop. The halving search in the Python Algorithms unit is helpful background.',
  parts: [
    {
      id: 'for-every', title: 'Say “for every” precisely',
      prose: [
        'An invariant usually talks about many items at once, such as “every item before lo is smaller than the target”. A statement of the form “for every x in a collection, P(x)” is a universal statement, written ∀x P(x). “There is an x with P(x)” is an existential statement, written ∃x P(x).',
        'One counterexample is enough to show that a universal statement is false. Negation swaps the quantifier: not (for every x, P(x)) means there is an x for which P(x) is false. This is De Morgan’s law extended from two propositions to a whole collection.',
        'A universal statement about an empty collection is true, because no item can be a counterexample. Python agrees: all() of nothing is True and any() of nothing is False.',
      ],
      example: {
        code: ['items = [3, 8, 12, 15]', 'print(all(x < 21 for x in items))', 'print(any(x > 10 for x in items))',
          'print(all(x < 21 for x in []), any(x < 21 for x in []))'].join('\n'),
        observed: 'True\nTrue\nTrue False',
        label: 'Evaluate for every and there is',
      },
      questions: [['Write the negation of “every reading is positive” in a form that says what you would look for.', 'There is a reading that is zero or negative. Finding one such reading is the counterexample.']],
      source: levin('Mathematical statements', 'sec_intro-statements')
    },
    {
      id: 'three-checks', title: 'Initialize, maintain, conclude',
      prose: [
        'A loop that adds a list starts with total = 0 and i = 0. While i < len(items), it adds items[i] to total and then increases i. Its invariant is total = sum(items[:i]): the total so far is the sum of the first i items.',
        'Initialization: before the first pass, i is 0 and the sum of no items is 0. Maintenance: if total = sum(items[:i]) before a pass, adding items[i] gives sum(items[:i + 1]), and increasing i restores the statement. Conclusion: the loop stops when i = len(items), so total is the sum of every item.',
        'This has the structure of a proof by induction. Initialization is the base case. Maintenance is the inductive step, proved for an arbitrary pass. The conclusion also uses the exit condition, which tells us which pass was the last.',
      ],
      table: { caption: 'The invariant on items [4, −1, 6]', columns: ['After pass', 'i', 'total', 'sum(items[:i])'],
        rows: [['Start', '0', '0', '0'], ['1', '1', '4', '4'], ['2', '2', '3', '3'], ['3', '3', '9', '9']] },
      source: levin('Induction', 'sec_seq-induction')
    },
    {
      id: 'search-window', title: 'Keep a window that must contain the answer',
      prose: [
        'A halving search for the first position whose item is at least a target keeps two positions, lo and hi. Its invariant has two parts: every item before lo is smaller than the target, and every item from hi onward is at least the target. The undecided positions are lo up to hi.',
        'Both parts are universal statements, so a program can check them with all(). Putting those checks inside the loop turns the invariant into a test that runs on every pass. If an edit ever breaks it, the program stops on the first pass that did.',
      ],
      example: {
        code: ['items = [3, 8, 12, 15, 21, 30, 42]', 'target = 20', 'lo, hi = 0, len(items)', 'while lo < hi:',
          '    assert all(x < target for x in items[:lo])', '    assert all(x >= target for x in items[hi:])',
          '    mid = (lo + hi) // 2', '    if items[mid] < target:', '        lo = mid + 1', '    else:', '        hi = mid',
          '    print(lo, hi)', 'print("first position", lo, "holds", items[lo])'].join('\n'),
        observed: '4 7\n4 5\n4 4\nfirst position 4 holds 21',
        label: 'Search for a missing target with the invariant checked',
      },
      questions: [['20 is not in the list, yet the search ended at position 4. What does the invariant say about that answer?', 'Every item before position 4 is smaller than 20 and every item from position 4 onward is at least 20. So 4 is where 20 would be inserted to keep the list sorted. A caller checks items[4] == 20 to learn whether the target is present.']]
    },
    {
      id: 'progress', title: 'Show that the loop stops',
      prose: [
        'An invariant says nothing about whether a loop ends. For that, find a whole number that decreases on every pass and cannot go below zero. For the halving search the window size hi − lo works. Because mid is at least lo and less than hi, both lo = mid + 1 and hi = mid make the window strictly smaller.',
        'Change lo = mid + 1 to lo = mid and the invariant still holds, since items[mid] is smaller than the target. Yet with lo = 2 and hi = 3, mid is 2 and lo stays 2. If items[2] is smaller than the target, the window never shrinks and the loop runs forever. A correctness argument needs both the invariant and the decreasing measure.',
      ],
      check: { prompt: 'lo = 5 and hi = 6. With mid = (lo + hi) // 2, what is mid?', choices: ['5', '6', '5.5'], correct: 0,
        explain: 'Integer division rounds 11 / 2 down to 5. So mid equals lo, and lo = mid would leave the window unchanged.' },
      questions: [['Give a decreasing measure for a loop that runs while i < len(items) and increases i by 1 each pass.', 'len(items) − i. It starts at the length, drops by 1 each pass, and the loop stops when it reaches 0.']]
    },
  ],
  practice: windowPractice.id,
  practiceNote: 'Write the invariant as a function. You can then call it inside your own search as a test on every pass.',
}

const machine = {
  id: 'math-state-machine', title: 'Model a process by its states', lesson: 'math-state-machine',
  intro: 'Describe a process by the few things it must remember, then run it on an input to accept or reject it.',
  before: 'Be able to read a table by row and column. The Python examples use dictionaries.',
  parts: [
    {
      id: 'states-and-transitions', title: 'List the states and the rule',
      prose: [
        'A coin-operated turnstile is locked or unlocked. A coin unlocks a locked turnstile. A push through an unlocked turnstile locks it again behind you. A push on a locked turnstile does nothing, and an extra coin in an unlocked one is kept without changing anything.',
        'Those sentences define a finite-state machine: two states, two input symbols, and a next state for every pair. A table with one row per state and one column per symbol holds the whole rule. A state diagram draws the same information as circles for states and labelled arrows for transitions.',
      ],
      table: { caption: 'The turnstile’s transition table', columns: ['State', 'On coin', 'On push'],
        rows: [['locked (start)', 'unlocked', 'locked'], ['unlocked', 'unlocked', 'locked']] },
      margin: {
        title: 'Kleene and finite automata',
        text: 'In a 1951 RAND memorandum, Stephen Kleene studied which patterns of input events can be represented by nerve nets and by finite automata, machines with finitely many internal states. His answer described those patterns with a small set of operations that later became the basis of regular expressions. The memorandum is one origin of the model in this chapter.',
        source: ['S. C. Kleene, Representation of Events in Nerve Nets and Finite Automata (RAND RM-704, 1951)', 'https://www.rand.org/pubs/research_memoranda/RM704.html']
      },
      source: computation
    },
    {
      id: 'run-the-machine', title: 'Run the machine on an input',
      prose: [
        'To run the machine, start in the start state and read the symbols from left to right. For each symbol, look up the entry for the current state and that symbol, and move there. The current state is the only thing carried from one step to the next.',
        'In Python the table becomes a dictionary of dictionaries, and running the machine is a loop with one variable. The program records every state it visits so you can compare its path with your own trace.',
      ],
      example: {
        code: ['step = {', '    "locked": {"coin": "unlocked", "push": "locked"},', '    "unlocked": {"coin": "unlocked", "push": "locked"},', '}',
          'state = "locked"', 'path = [state]', 'for symbol in ["push", "coin", "coin", "push"]:', '    state = step[state][symbol]',
          '    path.append(state)', 'print(path)'].join('\n'),
        observed: "['locked', 'locked', 'unlocked', 'unlocked', 'locked']",
        label: 'Trace the turnstile',
      },
      questions: [['Find a two-symbol input that leaves the turnstile unlocked.', 'coin, coin or push, coin. The last symbol must be a coin, because a push always locks the turnstile.']]
    },
    {
      id: 'accept-or-reject', title: 'Accept, reject, or get stuck',
      prose: [
        'Mark some states as accepting. An input is accepted when the run ends in an accepting state. If unlocked is the turnstile’s accepting state, an input is accepted exactly when it leaves the turnstile open for the next person.',
        'A table can leave entries out. A vending machine with states ready and paid may define coin only in ready and item only in paid. Reading item in ready then has no next state. In this course a missing entry means the machine is stuck, and the input is rejected at once, whatever symbols follow.',
      ],
      table: { caption: 'A vending machine with missing entries', columns: ['State', 'On coin', 'On item'],
        rows: [['ready (start, accepting)', 'paid', 'no entry'], ['paid', 'no entry', 'ready']] },
      check: { prompt: 'For the vending machine, which input is accepted?', choices: ['coin, coin, item', 'coin, item, coin, item', 'item'], correct: 1,
        explain: 'coin, item, coin, item alternates between ready and paid and ends in ready. coin, coin gets stuck in paid, and item alone gets stuck in ready.' }
    },
    {
      id: 'what-a-state-remembers', title: 'Decide what a state must remember',
      prose: [
        'A state summarizes the past. The turnstile does not remember how many coins it has taken, only whether it is open. A parity checker remembers whether it has seen an even or odd number of 1s, not the number itself. Fewer states make a machine easier to check, as long as they keep everything the answer depends on.',
        'Some questions need unbounded memory. To accept exactly the strings with as many 0s as 1s, a machine would have to track the difference between the counts, which can grow without limit. A finite-state machine cannot do that. A program with a counter can, which is one way programs are more powerful than finite-state machines.',
      ],
      example: {
        code: ['step = {"even": {"0": "even", "1": "odd"}, "odd": {"0": "odd", "1": "even"}}', '', 'def accepts(bits):',
          '    state = "even"', '    for bit in bits:', '        state = step[state][bit]', '    return state == "even"', '',
          'for bits in ["", "1", "101", "111"]:', '    print(repr(bits), accepts(bits))'].join('\n'),
        observed: "'' True\n'1' False\n'101' True\n'111' False",
        label: 'Classify bit strings by parity',
      },
      questions: [
        ['Design a machine that accepts the bit strings containing at least one 1. How many states does it need?', 'Two: “no 1 yet”, the start state, and “seen a 1”, which is accepting. A 1 moves to “seen a 1”, and nothing moves back.'],
        ['Why can the parity checker ignore how many 0s it has read?', 'A 0 never changes whether the number of 1s is even. Information that cannot affect the answer does not need its own state.'],
      ]
    },
  ],
  practice: 'math-discrete-keypad-lab',
}

export const countingPractice = { ...codingTask('math-book-discrete-codes', skill, 'math-product-rule', 'independent',
  'Count codes with and without repeats',
  'A code is a row of k symbols chosen from n different symbols. Implement count_codes(n, k, repeats). n and k are whole numbers. If repeats is True a symbol may be used more than once. If it is False every symbol in the code must differ, and the count is 0 when k is larger than n. A code of length 0 can be made in exactly one way. Return the number of different codes. Use the product rule rather than listing the codes.',
  'def count_codes(n, k, repeats):\n    pass',
  [
    'def count_codes(n, k, repeats):',
    '    total = 1',
    '    for position in range(k):',
    '        total *= n if repeats else n - position',
    '    return max(total, 0)',
  ].join('\n'),
  [
    ['count_codes', [4, 3, true], 64, 'Repeats allowed', 'Each of the 3 positions has 4 choices: 4 × 4 × 4.'],
    ['count_codes', [4, 3, false], 24, 'No repeats', 'Each position has one fewer choice than the last: 4 × 3 × 2.'],
    ['count_codes', [10, 4, true], 10000, 'A four-digit PIN', '10 choices for each of 4 digits.'],
    ['count_codes', [3, 5, false], 0, 'Too few symbols', 'Five different symbols cannot come from three.'],
    ['count_codes', [5, 0, false], 1, 'Empty code', 'There is one code of length 0, the empty one.'],
    ['count_codes', [26, 6, false], 165765600, 'Large count', '26 × 25 × 24 × 23 × 22 × 21. Multiply, do not list.'],
  ],
  ['Write the number of choices for each position, then multiply.', 'Without repeats position i (from 0) has n − i choices. Stop at 0 if you run out of symbols.'],
  'Adding the choices instead of multiplying gives 12 for the first case. Listing every code works for small cases but is far too slow for the last one.'), optional: true }

export const inductionPractice = { ...codingTask('math-book-discrete-partial-sums', skill, 'math-induction', 'independent',
  'Find where a claimed sum formula first fails',
  'Someone claims a formula for the running sums of a sequence. terms lists the first terms a₁, a₂, …, and claimed lists the claimed sums a₁ + … + aₖ for k = 1, 2, … . Both lists have the same length. Implement first_mismatch(terms, claimed). Return the first k (counting from 1) where the actual running sum differs from claimed[k − 1], or None if every claimed sum is right. Return None for two empty lists.',
  'def first_mismatch(terms, claimed):\n    pass',
  [
    'def first_mismatch(terms, claimed):',
    '    total = 0',
    '    for k, (term, claim) in enumerate(zip(terms, claimed), start=1):',
    '        total += term',
    '        if total != claim:',
    '            return k',
    '    return None',
  ].join('\n'),
  [
    ['first_mismatch', [[1, 3, 5, 7, 9], [1, 4, 9, 16, 25]], null, 'Odd numbers and squares', 'Every running sum matches k².'],
    ['first_mismatch', [[1, 2, 3, 4], [1, 3, 6, 9]], 4, 'Late failure', 'The running sums are 1, 3, 6, 10. Only the fourth claim is wrong.'],
    ['first_mismatch', [[2, 2, 2], [1, 4, 6]], 1, 'Wrong at the base case', 'The first sum is 2, so the claim fails at k = 1.'],
    ['first_mismatch', [[1, 2, 4, 8], [1, 3, 7, 15]], null, 'Powers of two', 'The sums are 2ᵏ − 1, as in the induction reading.'],
    ['first_mismatch', [[], []], null, 'Nothing to check', 'No claims means no mismatch.'],
  ],
  ['Keep a running total, and compare it with the claim after adding each term.', 'Count k from 1 with enumerate(..., start=1). Return as soon as one claim fails.'],
  'A program like this can only find a counterexample or check finitely many cases. When it finds none, an induction proof is still needed to cover every k.'), optional: true }

export const choosePractice = { ...codingTask('math-book-discrete-choose', skill, 'math-combinations', 'independent',
  'Count the groups of k from n',
  'Implement choose(n, k), the number of ways to choose k items from n different items when order does not matter. n is a whole number 0 or more. Return 0 when k is negative or larger than n. Choosing nothing can be done in exactly one way. Use whole-number arithmetic so that large answers stay exact, and do not list the groups.',
  'def choose(n, k):\n    pass',
  [
    'def choose(n, k):',
    '    if k < 0 or k > n:',
    '        return 0',
    '    result = 1',
    '    for i in range(1, k + 1):',
    '        result = result * (n - k + i) // i',
    '    return result',
  ].join('\n'),
  [
    ['choose', [5, 3], 10, 'Relay teams', 'The 60 ordered podiums group into teams of 3! = 6 orders each.'],
    ['choose', [6, 2], 15, 'Two toppings', '6 × 5 ordered pairs, each counted twice.'],
    ['choose', [6, 0], 1, 'Choose nothing', 'There is one empty group.'],
    ['choose', [6, 6], 1, 'Choose everything', 'Only one group contains all six.'],
    ['choose', [4, 5], 0, 'Too many', 'Five different items cannot come from four.'],
    ['choose', [5, -1], 0, 'Negative k', 'No group has a negative size.'],
    ['choose', [52, 5], 2598960, 'Five-card hands', '52 × 51 × 50 × 49 × 48 ÷ 120.'],
    ['choose', [40, 20], 137846528820, 'A large count', 'Keep whole numbers: dividing with / would lose exactness.'],
  ],
  ['Count the ordered choices, then divide by k!.', 'Multiply and divide one step at a time with //. After step i the running value is C(n − k + i, i), a whole number.'],
  'Forgetting to divide counts ordered choices: 60 instead of 10 relay teams. A recursive Pascal’s rule without a table is correct but far too slow for C(40, 20).'), optional: true }

export const checkDigitPractice = { ...codingTask('math-book-discrete-check-digit', skill, 'math-modular', 'independent',
  'Compute an ISBN-10 check digit',
  'An ISBN-10 has ten characters. Weight the characters 10, 9, …, 1 from left to right and add the products. The tenth character, the check digit, is chosen so that the total is divisible by 11. A check value of 10 is written X. Implement check_digit(first9), where first9 is a string of the first nine digits. Return the check character as a one-character string: "0" to "9" or "X".',
  'def check_digit(first9):\n    pass',
  [
    'def check_digit(first9):',
    '    total = 0',
    '    for position, digit in enumerate(first9):',
    '        total += (10 - position) * int(digit)',
    '    value = (-total) % 11',
    '    return "X" if value == 10 else str(value)',
  ].join('\n'),
  [
    ['check_digit', ['030640615'], '2', 'A published ISBN', 'The weighted total of all ten is 132 = 12 × 11.'],
    ['check_digit', ['043942089'], 'X', 'Check value 10', 'The check value is 10, written X.'],
    ['check_digit', ['000000000'], '0', 'All zeros', 'The total is already 0.'],
    ['check_digit', ['100000000'], '1', 'Total of 10', 'The first nine give 10, so the check digit must add 1 to reach 11.'],
    ['check_digit', ['999999999'], '9', 'All nines', '9 × (10 + 9 + … + 2) = 486. 486 + 9 = 495 = 45 × 11.'],
  ],
  ['Find the total of the first nine weighted digits. Which value from 0 to 10 makes the total with the check digit (weight 1) divisible by 11?', 'That value is (−total) mod 11. Python’s % already gives a result between 0 and 10.'],
  'total % 11 gives the remainder already present, not what must be added to cancel it. Weighting 1 to 9 instead of 10 to 2 changes every answer.'), optional: true }

export const unrollPractice = { ...codingTask('math-book-discrete-unroll', skill, 'math-recurrence', 'independent',
  'Unroll a first-order recurrence',
  'The recurrence aₖ = r × aₖ₋₁ + d starts from a₀. Implement unroll(a0, r, d, n), which returns the list [a₀, a₁, …, aₙ], so n + 1 terms. n is 0 or more, and every input is a whole number.',
  'def unroll(a0, r, d, n):\n    pass',
  [
    'def unroll(a0, r, d, n):',
    '    terms = [a0]',
    '    for _ in range(n):',
    '        terms.append(r * terms[-1] + d)',
    '    return terms',
  ].join('\n'),
  [
    ['unroll', [0, 2, 1, 5], [0, 1, 3, 7, 15, 31], 'Tower moves', 'Double and add 1: the terms are 2ᵏ − 1.'],
    ['unroll', [2, 3, 0, 3], [2, 6, 18, 54], 'Multiply only', 'With d = 0 the terms are 2 × 3ᵏ.'],
    ['unroll', [5, 1, 4, 3], [5, 9, 13, 17], 'Add only', 'With r = 1 the terms are 5 + 4k.'],
    ['unroll', [7, 5, 3, 0], [7], 'No steps', 'n = 0 returns only a₀.'],
    ['unroll', [1, -1, 0, 4], [1, -1, 1, -1, 1], 'Alternating signs', 'Multiplying by −1 flips the sign each step.'],
  ],
  ['Start the list with a₀. How many times must the rule be applied to reach aₙ?', 'Apply it n times, each time to the last term in the list.'],
  'Applying the rule n − 1 times stops one term short, and applying it to a₀ every time repeats a₁.'), optional: true }

export const layersPractice = { ...codingTask('math-book-discrete-layers', skill, 'math-graphs', 'independent',
  'Group a graph’s vertices by distance',
  'adj is an adjacency list: a dictionary from each vertex name to the list of its neighbours. Implement layers(adj, start). Return a list of layers: layer d is the sorted list of vertices whose fewest-edge distance from start is d. Layer 0 is [start]. Leave out vertices that cannot be reached. A vertex may have no entry in adj, which means it has no neighbours.',
  'def layers(adj, start):\n    pass',
  [
    'def layers(adj, start):',
    '    dist = {start: 0}',
    '    queue = [start]',
    '    while queue:',
    '        v = queue.pop(0)',
    '        for w in adj.get(v, []):',
    '            if w not in dist:',
    '                dist[w] = dist[v] + 1',
    '                queue.append(w)',
    '    result = [[] for _ in range(max(dist.values()) + 1)]',
    '    for v, d in dist.items():',
    '        result[d].append(v)',
    '    return [sorted(layer) for layer in result]',
  ].join('\n'),
  [
    ['layers', [{ A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'D'], D: ['B', 'C', 'E'], E: ['D'], F: ['G'], G: ['F'] }, 'A'], [['A'], ['B', 'C'], ['D'], ['E']], 'The lesson graph', 'F and G are not reachable from A, so they appear in no layer.'],
    ['layers', [{ A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'E'], D: ['B', 'E'], E: ['C', 'D'] }, 'A'], [['A'], ['B', 'C'], ['D', 'E']], 'A five-cycle', 'Taking the newest vertex first reaches D through C and E at distance 3. Take the oldest.'],
    ['layers', [{ A: ['B'], B: ['A', 'C'], C: ['B', 'D'], D: ['C'] }, 'C'], [['C'], ['B', 'D'], ['A']], 'Start in the middle', 'Distances run both ways along a path.'],
    ['layers', [{ A: ['B'], B: ['A'] }, 'Z'], [['Z']], 'A vertex with no entry', 'Z has no neighbours, so only layer 0 exists.'],
    ['layers', [{ s: ['a', 'b', 'c'], a: ['s'], b: ['s'], c: ['s', 'd'], d: ['c'] }, 's'], [['s'], ['a', 'b', 'c'], ['d']], 'Sorted layers', 'Sort each layer so the order does not depend on the adjacency lists.'],
  ],
  ['Keep a distance for every vertex you have seen, and a queue of vertices still to take.', 'Take from the front with pop(0), mark a neighbour seen when it joins the queue, then group by distance.'],
  'A stack, pop() instead of pop(0), can reach a vertex first along a longer path and record the wrong distance.'), optional: true }

export const topoPractice = { ...codingTask('math-book-discrete-topo-order', skill, 'math-topological-order', 'independent',
  'Order tasks with an alphabetical tie-break',
  'Implement topo_order(adj). The dictionary adj maps each vertex name to a list of vertices that must come after it. A vertex that appears only in a list has no outgoing edges. Return a list containing every vertex once. At each step, take the alphabetically smallest vertex whose prerequisites are all in the order. Return None if a cycle prevents a complete order.',
  'def topo_order(adj):\n    pass',
  [
    'def topo_order(adj):',
    '    indeg = {v: 0 for v in adj}',
    '    for successors in adj.values():',
    '        for w in successors:',
    '            indeg[w] = indeg.get(w, 0) + 1',
    '    ready = {v for v in indeg if indeg[v] == 0}',
    '    order = []',
    '    while ready:',
    '        v = min(ready)',
    '        ready.remove(v)',
    '        order.append(v)',
    '        for w in adj.get(v, []):',
    '            indeg[w] -= 1',
    '            if indeg[w] == 0:',
    '                ready.add(w)',
    '    return order if len(order) == len(indeg) else None',
  ].join('\n'),
  [
    ['topo_order', [{ fetch: ['compile', 'docs'], compile: ['test', 'package'], docs: ['release'], test: ['release'], package: ['release'], release: [] }], ['fetch', 'compile', 'docs', 'package', 'test', 'release'], 'The lesson build tasks', 'After docs, package and test are both ready. Choose package first.'],
    ['topo_order', [{ start: ['a'], a: ['b'], b: ['a'] }], null, 'A cycle after a ready task', 'After start, a and b still wait for each other. Return None.'],
    ['topo_order', [{ compile: ['ship'] }], ['compile', 'ship'], 'A vertex listed only as a successor', 'Count ship as a vertex with no outgoing edges.'],
    ['topo_order', [{}], [], 'An empty graph', 'An empty list already includes every vertex.'],
    ['topo_order', [{ z: [], b: ['a'], a: [] }], ['b', 'a', 'z'], 'A newly ready vertex takes priority', 'After b, compare the newly ready a with the already ready z.'],
    ['topo_order', [{ a: ['a'] }], null, 'A task depends on itself', 'The self-loop keeps the only vertex from becoming ready.'],
  ],
  ['Count incoming edges for every vertex, including names that only occur in successor lists.', 'Keep a collection of zero in-degree vertices and take its smallest name at each step. Compare the final order length with the number of vertices.'],
  'The lesson queue takes the oldest ready task. This exercise asks you to compare all currently ready names before each choice.'), optional: true }

export const fixedWidthPractice = { ...codingTask('math-book-discrete-fixed-width', skill, 'math-binary-representation', 'independent',
  'Store a number in a fixed number of bits',
  'A machine stores whole numbers in width bits and drops any higher bits. Implement store(x, width) for a whole number x, possibly negative, and width ≥ 1. Return a list [u, s]: u is the unsigned reading of the stored pattern, and s is the same pattern read in two’s complement.',
  'def store(x, width):\n    pass',
  [
    'def store(x, width):',
    '    u = x % 2 ** width',
    '    s = u - 2 ** width if u >= 2 ** (width - 1) else u',
    '    return [u, s]',
  ].join('\n'),
  [
    ['store', [5, 8], [5, 5], 'A small number in a byte', 'The leading bit is 0, so both readings agree.'],
    ['store', [-1, 8], [255, -1], 'Minus one in a byte', 'All eight bits are 1. Unsigned that is 255; signed it is 255 − 256.'],
    ['store', [128, 8], [128, -128], 'One past the signed maximum', '128 fits unsigned, but its leading bit is 1, so the signed reading is 128 − 256.'],
    ['store', [260, 8], [4, 4], 'Unsigned wrap-around', 'Only 260 mod 256 = 4 is kept.'],
    ['store', [-129, 8], [127, 127], 'Below the signed minimum', '−129 mod 256 is 127, whose leading bit is 0.'],
    ['store', [7, 3], [7, -1], 'Three bits, all ones', '7 is 111. Signed, it is 7 − 8.'],
    ['store', [1, 1], [1, -1], 'A single bit', 'With one bit the leading bit is the only bit, so 1 reads as 1 − 2.'],
    ['store', [65535, 16], [65535, -1], 'Sixteen ones', 'The same rule works at any width.'],
  ],
  ['Keep only the low bits first: x % 2 ** width is the unsigned reading, already between 0 and 2ʷ − 1.', 'The leading bit is 1 exactly when u ≥ 2ʷ⁻¹. Then subtract 2ʷ for the signed reading.'],
  'Testing x < 0 instead of the stored pattern gives 128 a signed reading of 128 in 8 bits. The sign comes from the leading bit of the stored pattern, not from x.'), optional: true }

export const bitFieldPractice = { ...codingTask('math-book-discrete-bit-field', skill, 'math-bitwise', 'independent',
  'Read a field of bits out of a number',
  'A number packs several small fields side by side. Implement field(word, low, width): return the whole number held in the width bits of word that start at bit low, where bit 0 is worth 1. word, low and width are whole numbers with word ≥ 0, low ≥ 0 and width ≥ 1.',
  'def field(word, low, width):\n    pass',
  'def field(word, low, width):\n    return (word >> low) & ((1 << width) - 1)',
  [
    ['field', [0b110110, 1, 3], 3, 'Three bits from the middle', '110110 shifted right by 1 is 11011, and its low three bits are 011.'],
    ['field', [0x3366cc, 16, 8], 51, 'The red byte of a colour', 'Shift away the green and blue bytes, then keep eight bits: 0x33.'],
    ['field', [0x3366cc, 8, 8], 102, 'The green byte', 'After shifting by 8 the red byte is still there, so the mask matters: 0x66.'],
    ['field', [0x3366cc, 0, 8], 204, 'The blue byte', 'No shift is needed for the lowest field: 0xcc.'],
    ['field', [0o754, 6, 3], 7, 'Owner permissions', 'The top octal digit, 7, is 111.'],
    ['field', [0o754, 3, 3], 5, 'Group permissions', 'The middle octal digit, 5, is 101.'],
    ['field', [0b1011, 2, 1], 0, 'One bit that is off', 'A field one bit wide is a single flag.'],
    ['field', [0b1011, 3, 1], 1, 'One bit that is on', 'Bit 3 is worth 8, and 1011 includes 8.'],
    ['field', [255, 4, 8], 15, 'A field that runs past the top', 'Only four 1s remain above bit 4. The higher bits of a number are 0.'],
    ['field', [5, 10, 4], 0, 'A field above every set bit', 'Shifting 5 right by 10 leaves 0.'],
  ],
  ['Move the field down to bit 0 first with >> low.', 'A mask of width 1s is (1 << width) − 1, for example 0b111 for width 3. And it with the shifted number.'],
  'Masking with 1 << width keeps a single bit, the one just above the field. The mask needs width 1s, which is one less than that power of 2.'), optional: true }


// ---------- Summarise repeated measurements ------------------------------------------------------
const ims = (title, anchor) => ['Çetinkaya-Rundel and Hardin, Introduction to Modern Statistics 2e · ' + title, 'https://openintro-ims.netlify.app/explore-numerical#' + anchor]
export const outlierPractice = { ...codingTask('math-book-discrete-flag-runs', skill, 'math-measurement-spread', 'independent',
  'Flag the runs that do not fit',
  'Implement flagged(times): times is a list of at least two whole-number timings. Find Q1 and Q3 with the median-of-halves rule from the lesson (for odd n, leave out the middle value), let IQR = Q3 − Q1, and return, in increasing order, every timing below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR. Return [] when none is flagged.',
  'def flagged(times):\n    pass',
  "def flagged(times):\n    def median(values):\n        n = len(values)\n        mid = n // 2\n        if n % 2 == 1:\n            return values[mid]\n        return (values[mid - 1] + values[mid]) / 2\n    s = sorted(times)\n    half = len(s) // 2\n    q1, q3 = median(s[:half]), median(s[len(s) - half:])\n    iqr = q3 - q1\n    return [x for x in s if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]",
  [
    ['flagged', [[40, 42, 41, 39, 95, 41, 40]], [95], 'One slow query', 'Q1 = 40 and Q3 = 42, so the upper fence is 45.'],
    ['flagged', [[12, 11, 13, 12, 30, 12, 11, 13, 12]], [30], 'The lesson’s old version', 'Q1 = 11.5 and Q3 = 13, so the upper fence is 15.25.'],
    ['flagged', [[11, 13, 9, 12, 10, 11, 12, 10, 11]], [], 'Nothing flagged', 'Q1 = 10 and Q3 = 12, so the fences are 7 and 15.'],
    ['flagged', [[50, 3, 49, 51, 50, 52, 48, 50]], [3], 'A run that is too fast', 'The rule has a lower fence too. A run far below the rest also needs a reason.'],
    ['flagged', [[20, 21, 20, 80, 22, 21, 90, 20]], [], 'Two slow runs hide each other', 'Sorted, the upper half is 21 22 80 90, so Q3 = 51 and the IQR is 31. Two slow runs in eight reach the upper half and widen the fences past themselves. The rule is a guide, not a guarantee.'],
    ['flagged', [[23, 20, 39, 22, 23, 20, 23, 22, 23]], [39], 'Ties around the middle', 'Sorted, the middle 23 belongs to neither half: 20 20 22 22 gives Q1 = 21 and 23 23 23 39 gives Q3 = 23, so the fences are 18 and 26.'],
    ['flagged', [[5, 6, 7, 8, 9, 10, 11]], [], 'Evenly spread', 'Q1 = 6 and Q3 = 10. Every run is inside the fences 0 and 16.'],
    ['flagged', [[10, 10, 10, 10, 10, 10, 13]], [13], 'An IQR of zero', 'Both halves are 10 10 10 and 10 10 13, so Q1 = Q3 = 10, both fences are 10, and any other value is flagged.'],
    ['flagged', [[12, 30]], [], 'Two runs', 'Each half is one run, so Q1 = 12, Q3 = 30, and the fences are far apart. Two runs are too few to flag anything.'],
  ],
  ['Sort first, then take the lower and upper halves with len(s) // 2; for odd n neither half includes the middle value.', 'The median of a half is its middle value, or the average of its two middle values.'],
  'The quartiles come from the sorted runs, and the fences are 1.5 × IQR outside them on both sides.'), optional: true }

const spreadChapter = {
  id: 'math-measurement-spread', title: 'Summarise repeated measurements', lesson: 'math-measurement-spread',
  intro: 'Describe a set of noisy timings with a median and an interquartile range, flag the runs that do not fit, and decide whether two versions really differ.',
  before: 'Be able to sort a list and read its middle item. Python’s sorted() and slices such as s[:half] are all the code you need; the bridge “Sort a list and read its middle” shows both.',
  parts: [
    {
      id: 'middle-of-sorted', title: 'Find the middle with the median',
      prose: [
        'Put the runs in order. The median is the value in the middle: with n runs it is at index n // 2 of the sorted list when n is odd, and the average of the two middle values when n is even. Half the runs are at or below it and half at or above it.',
        'The mean adds every run and divides by n, so each run pulls on it in proportion to its size. The program replaces the fifth of five runs with 12, 30 and 300 ms. The median stays 12 throughout; the mean climbs with the slow run. Statistics that one extreme value barely moves are called robust.',
      ],
      example: { code: "def median(values):\n    s = sorted(values)\n    n = len(s)\n    mid = n // 2\n    if n % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\nruns = [12, 11, 13, 12, 12]\nfor slow in [12, 30, 300]:\n    trial = runs[:4] + [slow]\n    print(slow, sorted(trial), median(trial), sum(trial) / len(trial))\nprint(median([12, 11, 13, 12]))", observed: '12 [11, 12, 12, 12, 13] 12 12.0\n30 [11, 12, 12, 13, 30] 12 15.6\n300 [11, 12, 12, 13, 300] 12 69.6\n12.0', label: 'Change one run and watch the median and the mean' },
      check: { prompt: 'What is the median of 8, 3, 6 and 10?', choices: ['7', '6', '6.75'], correct: 0,
        explain: 'Sorted, the runs are 3, 6, 8, 10. There are two middle values, 6 and 8, and the median is their average, 7. 6.75 is the mean.' },
      questions: [['When is the mean a better summary than the median?', 'When every run counts in proportion to its size, as for total cost: ten requests of which one takes 300 ms really do cost 300 ms of that time. The median describes a typical run; the mean, times n, gives the total. Report the one that answers your question, or both.']],
      source: ims('Box plots, quartiles, and the median', 'sec-boxplots')
    },
    {
      id: 'quartiles-iqr', title: 'Measure spread with the quartiles',
      prose: [
        'The quartiles cut the sorted runs into four groups of about equal size. This lesson uses one fixed rule: Q1 is the median of the lower half and Q3 the median of the upper half, and when n is odd the middle value belongs to neither half. The interquartile range IQR = Q3 − Q1 is the width of the middle half of the runs.',
        'Like the median, the IQR ignores how far away the extreme runs are, so it describes ordinary run-to-run variation. The range, largest minus smallest, does the opposite: it is set entirely by the two most extreme runs. The program finds the quartiles of the lesson’s two versions and of four runs.',
      ],
      example: { code: "def median(values):\n    s = sorted(values)\n    n = len(s)\n    mid = n // 2\n    if n % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\ndef quartiles(values):\n    s = sorted(values)\n    half = len(s) // 2\n    return median(s[:half]), median(s[len(s) - half:])\n\nfor runs in [[9, 10, 10, 11, 11, 11, 12, 12, 13], [11, 11, 12, 12, 12, 12, 13, 13, 30], [7, 9, 10, 12]]:\n    q1, q3 = quartiles(runs)\n    print(runs, median(runs), q1, q3, q3 - q1)", observed: '[9, 10, 10, 11, 11, 11, 12, 12, 13] 11 10.0 12.0 2.0\n[11, 11, 12, 12, 12, 12, 13, 13, 30] 12 11.5 13.0 1.5\n[7, 9, 10, 12] 9.5 8.0 11.0 3.0', label: 'Find the median, quartiles and IQR of three sets of runs' },
      margin: {
        title: 'Software disagrees about quartiles',
        text: 'Statistics packages use several slightly different rules for quartiles and percentiles, so a spreadsheet may report a different Q1 for the same data. The differences shrink as the number of runs grows. Say which rule you used, and use the same one for both versions you compare.',
        source: ims('Box plots, quartiles, and the median', 'sec-boxplots')
      },
      check: { prompt: 'Seven runs, sorted, are 20, 21, 21, 22, 24, 25, 40. What is the IQR with the median-of-halves rule?', choices: ['4', '19', '3'], correct: 0,
        explain: 'The middle value, 22, belongs to neither half. The lower half 20, 21, 21 has median 21 and the upper half 24, 25, 40 has median 25, so IQR = 25 − 21 = 4. 19 is Q3 − Q1 if 40 were Q3, and 3 comes from putting 22 in both halves.' },
      questions: [['Why does the slow 30 ms run change the range of the old version from 2 to 19, but its IQR not at all?', 'The range is largest minus smallest, so it moves with the slowest run. The IQR depends only on Q1 and Q3, the medians of each half. The 30 is one value at the end of the upper half; changing it to 14 or 300 leaves the middle of that half where it was.']],
      source: ims('Robust statistics', 'robust-statistics')
    },
    {
      id: 'flag-outliers', title: 'Flag the runs that do not fit',
      prose: [
        'A commonly used rule flags any run more than 1.5 × IQR below Q1 or above Q3. Those two limits are called fences. A box plot draws the box from Q1 to Q3 with a line at the median, and marks flagged runs as separate dots.',
        'A flag is a question, not a verdict. A slow run might be the machine doing something else, or it might be a real cost that users will meet, such as a cache that has to be filled the first time. Look for the cause, report how many runs were flagged, and never drop runs only because they make a result look better.',
      ],
      example: { code: "def median(values):\n    s = sorted(values)\n    n = len(s)\n    mid = n // 2\n    if n % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\ndef quartiles(values):\n    s = sorted(values)\n    half = len(s) // 2\n    return median(s[:half]), median(s[len(s) - half:])\n\ndef flagged(values):\n    q1, q3 = quartiles(values)\n    iqr = q3 - q1\n    return [x for x in sorted(values) if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]\n\nprint(flagged([40, 42, 41, 39, 95, 41, 40]))\nprint(flagged([12, 11, 13, 12, 30, 12, 11, 13, 12]))\nprint(flagged([5, 6, 7, 8, 9, 10, 11]))\nprint(flagged([12, 30]))", observed: '[95]\n[30]\n[]\n[]', label: 'Apply the 1.5 × IQR rule to four sets of runs' },
      check: { prompt: 'Runs have Q1 = 40 and Q3 = 44. Which of 33, 49 and 51 does the rule flag?', choices: ['33 and 51', '33, 49 and 51', 'Only 51'], correct: 0,
        explain: 'IQR = 4, so the fences are 40 − 6 = 34 and 44 + 6 = 50. 33 is below 34 and 51 is above 50. 49 is inside.' },
      questions: [['Why can two runs never produce a flag with this rule?', 'With two runs each half holds one run, so Q1 is the smaller and Q3 the larger. Every run is a quartile, and nothing can lie outside the fences. A rule about the shape of the data needs enough data to have a shape.']],
      source: ims('Box plots, quartiles, and the median', 'sec-boxplots')
    },
    {
      id: 'compare-versions', title: 'Compare the runs of two versions',
      prose: [
        'Comparing two versions means comparing two spreads. Put the difference between the medians next to the IQR of each version. When the difference is smaller than the IQRs, a typical run of one version is not reliably faster than a typical run of the other: single runs overlap so much that one comparison could go either way. When it is larger, a typical run of one beats a typical run of the other by more than runs usually vary. That comparison describes how large the difference is, measured against run-to-run variation.',
        'It does not say whether the difference is real or chance, because it ignores how many runs there are. The IQR describes single runs, and stays about the same however many you collect, while a median computed from more runs moves less from one batch of measurements to the next. With enough runs, a difference much smaller than the IQR can be real; with three runs each, even a larger one can be luck. Deciding that takes a method that uses the number of runs, such as the randomization test or bootstrap of chapter 20 of the statistics book, “Inference for comparing two independent means”. Until then, report the number of runs, both medians and both IQRs, and do not call a difference proven.',
        'Collect the runs fairly. Run many of each, and alternate the versions, old, new, old, new, so that a change in the machine during the measurement affects both alike. The program first pairs the runs one by one: a single pair could have shown the new version anywhere from 2 ms slower to 20 ms faster. Then it compares medians with IQRs, for the lesson’s two versions and for a version whose runs are lower.',
      ],
      example: { code: "def median(values):\n    s = sorted(values)\n    n = len(s)\n    mid = n // 2\n    if n % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\ndef iqr(values):\n    s = sorted(values)\n    half = len(s) // 2\n    return median(s[len(s) - half:]) - median(s[:half])\n\nold = [12, 11, 13, 12, 30, 12, 11, 13, 12]\nnew = [11, 13, 9, 12, 10, 11, 12, 10, 11]\ndiffs = [old[i] - new[i] for i in range(len(old))]\nprint(min(diffs), max(diffs), sum(1 for d in diffs if d < 0))\nprint(median(old) - median(new), iqr(old), iqr(new))\nfaster = [11, 10, 10, 9, 10, 11, 10, 9, 10]\nprint(median(old) - median(faster), iqr(faster))", observed: '-2 20 2\n1 1.5 2.0\n2 1.0', label: 'Compare single runs, then medians and IQRs' },
      check: { prompt: 'Version A has median 52 ms and IQR 6 ms; version B has median 50 ms and IQR 5 ms, both from 25 runs. What do these summaries tell you?', choices: ['B’s typical run is 2 ms faster, which is small next to how much single runs vary; whether the gap is more than chance needs a test that uses the 25 runs', 'B is not faster, because 2 ms is smaller than either IQR', 'B is proven 2 ms faster, because its median is lower'], correct: 0,
        explain: 'Comparing the gap with the IQRs measures its size against run-to-run variation, so a 2 ms gap is small here. It cannot rule a real difference in or out: that depends on how many runs there are, and needs a method such as a randomization test.' },
      questions: [['The faster version’s median is 2 ms lower than the old one’s, and its IQR is 1. Is the difference now larger than the spread?', 'Its runs 9, 9, 10, 10, 10, 10, 10, 11, 11 give Q1 = 9.5 and Q3 = 10.5, so its IQR is 1, and the old version’s is 1.5. A 2 ms difference is larger than both, so a typical run of the faster version beats a typical old run by more than runs of either version usually vary. That makes the difference large in practical terms; whether nine runs each rule out chance is a question for a test such as a randomization test.']],
      source: ims('Robust statistics', 'robust-statistics')
    },
  ],
  practice: outlierPractice.id,
}

// ---------- Prove a statement by contradiction ---------------------------------------------------
const bop = chapter => ['Richard Hammack, Book of Proof, 3rd ed. · ' + chapter, 'https://richardhammack.github.io/BookOfProof/']
const mcsProof = section => ['Lehman, Leighton and Meyer, Mathematics for Computer Science (MIT 6.042J) · ' + section, 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/']
export const primeDivisorPractice = { ...codingTask('math-book-discrete-prime-divisor', skill, 'math-proof-contradiction', 'independent',
  'Find the smallest prime divisor',
  'The smallest-counterexample proof shows that every whole number n ≥ 2 has a prime divisor. Implement smallest_prime_divisor(n) for n ≥ 2: return the smallest d ≥ 2 that divides n. Try d only up to math.isqrt(n); if none divides n, n itself is prime.',
  'def smallest_prime_divisor(n):\n    pass',
  [
    'import math',
    '',
    'def smallest_prime_divisor(n):',
    '    for d in range(2, math.isqrt(n) + 1):',
    '        if n % d == 0:',
    '            return d',
    '    return n',
  ].join('\n'),
  [
    ['smallest_prime_divisor', [2], 2, 'The smallest prime', 'The loop is empty, so 2 is its own prime divisor.'],
    ['smallest_prime_divisor', [9], 3, 'A square of a prime', 'math.isqrt(9) is 3, so d = 3 must be tried.'],
    ['smallest_prime_divisor', [97], 97, 'A prime', 'Nothing from 2 to 9 divides 97.'],
    ['smallest_prime_divisor', [91], 7, 'A product that looks prime', '91 = 7 × 13.'],
    ['smallest_prime_divisor', [1001], 7, 'One thousand and one', '1001 = 7 × 11 × 13.'],
    ['smallest_prime_divisor', [289], 17, 'Seventeen squared', 'The only candidate is 17 itself, the square root.'],
    ['smallest_prime_divisor', [1024], 2, 'A power of two', '2 divides it, so stop at once.'],
  ],
  ['Loop d from 2 to math.isqrt(n) and return the first d that divides n.', 'The first divisor found is prime: a smaller prime divisor of it would also divide n and would have been found first.'],
  'Stopping the range at math.isqrt(n) instead of math.isqrt(n) + 1 calls 9 and 289 prime. The first divisor found is always prime, which is the smallest-counterexample argument run as a loop.'), optional: true }

const contradictionChapter = {
  id: 'math-proof-contradiction', title: 'Prove a statement by contradiction', lesson: 'math-proof-contradiction',
  intro: 'Negate a statement correctly, reach a contradiction from the negation, prove that √2 is irrational, and argue from the smallest counterexample.',
  before: 'Read Prove a statement for every n first, and know that a ∣ b means b is a whole-number multiple of a, from Decide when one number divides another.',
  parts: [
    {
      id: 'negate-the-claim', title: 'Write the negation first',
      prose: [
        'A proof by contradiction starts from the negation, so a wrong negation wastes the whole proof. “For every” becomes “for some … not”, “there is” becomes “for every … not”, and “P and Q” becomes “not P or not Q”, as De Morgan’s laws say.',
        'A program can test a “for every” statement only on the cases it tries. Finding one failure disproves it. Finding none proves nothing about the cases left out.',
      ],
      table: { caption: 'Statements and their negations', columns: ['Statement', 'Negation'],
        rows: [['Every n ≥ 2 has a prime divisor', 'Some n ≥ 2 has no prime divisor'], ['No fraction p/q equals √2', 'Some fraction p/q equals √2'], ['There is a largest prime', 'Every prime has a larger prime'], ['n is even and n > 4', 'n is odd or n ≤ 4']] },
      check: { prompt: 'What is the negation of “every list of primes leaves some prime out”?', choices: ['Some list of primes contains every prime', 'No list of primes leaves a prime out', 'Every list of primes contains every prime'], correct: 0,
        explain: '“Every … leaves some out” fails exactly when one list leaves nothing out, that is, contains every prime. Part B of Number Theory assumes exactly this to prove there are infinitely many primes.' },
      questions: [['Negate “for every ε > 0 there is an N with |aₙ − L| < ε for all n ≥ N”.', 'There is some ε > 0 such that for every N there is an n ≥ N with |aₙ − L| ≥ ε. Each quantifier flips and the final inequality is negated.']],
      source: bop('Chapter 2, Logic: negating statements')
    },
    {
      id: 'root-two', title: 'Prove that √2 is irrational',
      prose: [
        'The proof needs one fact about parity: if p² is even then p is even. Its contrapositive is easier to see. If p is odd, p = 2m + 1, then p² = 4m² + 4m + 1 is odd. The same fact holds for 3: the square of a number leaving remainder 1 or 2 on division by 3 leaves remainder 1.',
        'Assume √2 = p/q in lowest terms. Then p² = 2q², so p is even, p = 2r, so q² = 2r² and q is even. A fraction in lowest terms cannot have both parts even, so the assumption fails. The step “in lowest terms” is what makes the contradiction possible, and it is always allowed, because any fraction can be reduced by its gcd.',
      ],
      example: {
        code: ['for n in range(8):', '    print(n, n % 2, n * n % 2, n % 3, n * n % 3)'].join('\n'),
        observed: '0 0 0 0 0\n1 1 1 1 1\n2 0 0 2 1\n3 1 1 0 0\n4 0 0 1 1\n5 1 1 2 1\n6 0 0 0 0\n7 1 1 1 1',
        label: 'Compare the remainder of n with the remainder of n²',
      },
      questions: [['Where does the same proof break if you try it on √4?', 'p² = 4q² makes p even, p = 2r, and then q² = r². That says nothing about q being even, so there is no contradiction, and indeed √4 = 2/1.']],
      source: bop('Chapter 6, Proof by Contradiction')
    },
    {
      id: 'smallest-counterexample', title: 'Argue from the smallest counterexample',
      prose: [
        'The well-ordering principle says every non-empty set of positive whole numbers has a smallest member. So if a claim about whole numbers fails anywhere, there is a first place where it fails. A proof assumes such a place, n, exists, uses that the claim holds for every smaller number, and shows it holds at n too.',
        'This is induction seen from the other side. For the prime-divisor claim, the smallest failure n cannot be prime, so n = a × b with 1 < a < n, and a has a prime divisor p because a is smaller than n. Divisibility chains, so p ∣ n. The loop in the program finds that p: the first d ≥ 2 that divides n is always prime, because any smaller prime divisor of d would also divide n and would have been found first.',
      ],
      example: {
        code: ['import math', '', 'def smallest_divisor(n):', '    for d in range(2, math.isqrt(n) + 1):', '        if n % d == 0:', '            return d', '    return n', '', 'for n in [2, 15, 49, 91, 97, 1001]:', '    print(n, smallest_divisor(n))'].join('\n'),
        observed: '2 2\n15 3\n49 7\n91 7\n97 97\n1001 7',
        label: 'Find the smallest divisor above 1, which is always prime',
      },
      margin: {
        title: 'Well-ordering and induction',
        text: 'Mathematics for Computer Science treats the well-ordering principle as an equivalent form of induction: a well-ordering proof that a claim has no smallest counterexample can be rewritten as an induction proof, and the other way round. Use whichever makes the argument shorter.',
        source: mcsProof('Chapter 2, The Well Ordering Principle')
      },
      check: { prompt: 'In the prime-divisor proof, why does a have a prime divisor?', choices: ['Because a is smaller than n, the smallest number without one', 'Because a divides n', 'Because every number has a prime divisor'], correct: 0,
        explain: 'n was chosen as the smallest number with no prime divisor, so every number from 2 up to n − 1, including a, has one. The third choice is the statement being proved, so using it would be circular.' },
      questions: [['Prove by smallest counterexample that every n ≥ 1 can be written as a sum of distinct powers of 2.', 'Take the smallest n that cannot. Let 2ᵏ be the largest power of 2 with 2ᵏ ≤ n. If n = 2ᵏ, done. Otherwise m = n − 2ᵏ is smaller than n and smaller than 2ᵏ, so m is a sum of distinct powers of 2, all below 2ᵏ. Adding 2ᵏ gives n, a contradiction.']]
    },
  ],
  practice: primeDivisorPractice.id,
}

const growth = {
  id: 'math-halving-probes', title: 'Count the work a halving search does', lesson: 'math-loop-invariant',
  intro: 'Use induction to prove how many probes a halving search can need, and compare that growth with a scan.',
  before: 'Read Explain why a loop is correct and Prove a statement for every n first. You need powers of 2 and the halving search window.',
  parts: [
    {
      id: 'count-probes', title: 'Count probes in the worst case',
      prose: [
        'A probe is one inspection of a middle item. For an exact-match halving search on n sorted items, the worst case is a target that is never found, because every probe then removes as little as possible. After probing the middle of n items, the larger remaining side holds n // 2 items.',
        'Write P(n) for the worst-case number of probes. P(0) = 0, because an empty window needs no probe. For n ≥ 1, P(n) = 1 + P(n // 2): one probe, then the worst case on the larger side. The table compares this with a scan, which may inspect all n items.',
      ],
      math: ['P(0) = 0', 'P(n) = 1 + P(n // 2) for n ≥ 1'],
      table: { caption: 'Worst-case probes for a scan and a halving search', columns: ['Items n', 'Scan', 'Halving search P(n)'],
        rows: [['1', '1', '1'], ['3', '3', '2'], ['7', '7', '3'], ['8', '8', '4'], ['1,000', '1,000', '10'], ['1,000,000', '1,000,000', '20']] },
    },
    {
      id: 'prove-the-bound', title: 'Prove the bound by induction',
      prose: [
        'Claim: for every k ≥ 0, if n ≤ 2ᵏ − 1 then P(n) ≤ k. Base case, k = 0: then n ≤ 0, so n = 0 and P(0) = 0.',
        'Inductive step: assume the claim holds for k, and let n ≤ 2ᵏ⁺¹ − 1. If n = 0 there is nothing to show. Otherwise the larger side has n // 2 items, and n // 2 ≤ (2ᵏ⁺¹ − 1) // 2 = 2ᵏ − 1. By the assumption P(n // 2) ≤ k, so P(n) = 1 + P(n // 2) ≤ k + 1. By induction the claim holds for every k.',
        'So 7 items need at most 3 probes and 1,000,000 items need at most 20, since 2²⁰ − 1 = 1,048,575. The proof has the shape of an invariant argument: the base case plays the part of initialization, and the inductive step plays maintenance, proved for an arbitrary k.',
      ],
      check: { prompt: 'Using the proved bound, what is the most probes a halving search can need for 100 items?', choices: ['7', '50', '100'], correct: 0,
        explain: '100 ≤ 127 = 2⁷ − 1, so P(100) ≤ 7. Following the halvings 100, 50, 25, 12, 6, 3, 1 confirms seven probes.' },
      source: levin('Induction', 'sec_seq-induction')
    },
    {
      id: 'compare-growth', title: 'Compare how the two costs grow',
      prose: [
        'Doubling the number of items doubles a scan’s worst case but adds only one probe to the halving search. A cost that grows in proportion to n is called linear. A cost that grows by a constant amount each time n doubles is called logarithmic, because it follows log₂ n.',
        'This comparison counts probes, not seconds. A halving search also needs sorted input, and sorting has its own cost. For one lookup in unsorted data a scan can be the better choice. Measuring actual running time is a separate question, taken up by the planned Performance engineering area.',
      ],
      example: {
        code: ['def probes(n):', '    count = 0', '    while n > 0:', '        n = n // 2', '        count += 1', '    return count', '',
          'for n in [1, 7, 8, 100, 1000]:', '    print(n, probes(n), n.bit_length())'].join('\n'),
        observed: '1 1 1\n7 3 3\n8 4 4\n100 7 7\n1000 10 10',
        label: 'Count halvings and compare with bit length',
      },
      questions: [['Why does n.bit_length() agree with the halving count?', 'Integer division by 2 removes the last binary digit. The loop counts how many digits it removes before n reaches 0, which is the number of binary digits of n.']],
      margin: {
        title: 'The same search in Python’s library',
        text: 'Python’s bisect module provides this search for sorted lists. bisect_left returns the position that the window in this chapter closes on: the first position whose item is at least the target. The documentation describes the result as an insertion point that partitions the list into two slices. Like the search here, it relies on the list already being sorted.',
        source: ['Python documentation · bisect — Array bisection algorithm', 'https://docs.python.org/3/library/bisect.html']
      }
    },
  ],
  practice: probesPractice.id,
}

const productRule = {
  id: 'math-product-rule', title: 'Count outcomes without listing them', lesson: 'math-product-rule',
  intro: 'Count truth-table rows, codes and orderings by multiplying the choices at each stage, and notice when multiplying is not allowed.',
  before: 'Be able to write a truth table. The Python examples list small cases, but every question can be done on paper.',
  parts: [
    {
      id: 'stages-and-choices', title: 'Break an outcome into stages',
      prose: [
        'Choose a meal: one of 3 starters, then one of 4 mains. For each starter all 4 mains are available, so a tree with 3 branches, each splitting into 4, has 3 × 4 = 12 leaves. Each leaf is one meal. The multiplicative principle says that if one stage has a choices and the next always has b, together they have a × b outcomes.',
        'If instead you choose a starter or a main, but not both, the additive principle gives 3 + 4 = 7 options. Multiply for “this and then that”. Add for “this or that” when the two groups do not overlap.',
      ],
      table: { caption: 'Counts that follow from the two principles', columns: ['Question', 'Principle', 'Count'],
        rows: [['Starter and main', 'Multiply', '3 × 4 = 12'], ['Starter or main', 'Add', '3 + 4 = 7'], ['Truth-table rows for p, q, r', 'Multiply', '2 × 2 × 2 = 8'], ['Orders of 5 different books', 'Multiply', '5! = 120']] },
      source: levin('Additive and multiplicative principles', 'sec_counting-addmult')
    },
    {
      id: 'when-choices-shrink', title: 'Count when choices shrink or depend on earlier ones',
      prose: [
        'Without repeats, a 3-letter code from A–D has 4 choices, then 3, then 2. The remaining letters change, but there are always 3 at the second stage, so the product 24 is correct. That is different from a rule like “the second digit must be larger than the first”, where the number of choices itself depends on the first digit. Then split into cases and add.',
        'A quick listing in Python is a good check on a small case before trusting a formula on a big one.',
      ],
      example: { code: ['letters = "ABCD"', 'codes = [a + b + c for a in letters for b in letters for c in letters if len({a, b, c}) == 3]',
        'print(len(codes))', 'increasing = [(a, b) for a in range(10) for b in range(10) if b > a]',
        'print(len(increasing), sum(9 - a for a in range(10)))'].join('\n'),
        observed: '24\n45 45', label: 'Check two counts by listing' },
      check: { prompt: 'How many ways can a gold, a silver and a bronze medal go to 8 runners?', choices: ['336', '512', '24'], correct: 0,
        explain: '8 choices for gold, then 7 for silver, then 6 for bronze: 8 × 7 × 6 = 336. One runner cannot win two medals.' },
      questions: [
        ['How many subsets does a set of 5 items have?', 'Decide in or out for each item: 2 × 2 × 2 × 2 × 2 = 32, including the empty set and the whole set. This is the same count as the rows of a truth table with 5 propositions.'],
        ['A password has 2 letters from A–Z then 1 digit. Why is the count 26 × 26 × 10 and not 26 + 26 + 10?', 'Every choice of letters combines with every digit to make a different password, so the stages multiply. Adding would count single characters.']
      ]
    }
  ],
  practice: countingPractice.id,
}

const inductionChapter = {
  id: 'math-induction', title: 'Prove a statement for every n', lesson: 'math-induction',
  intro: 'Prove a formula for every whole number with a base case and an inductive step, and see why checking cases is not enough.',
  before: 'Read Explain why a loop is correct first. Induction is the same three-part argument, aimed at every n instead of every pass.',
  parts: [
    {
      id: 'examples-are-not-proof', title: 'See a pattern fail after forty examples',
      prose: [
        'The formula n² + n + 41 gives 41, 43, 47, 53, 61, … , all prime, for every n from 0 to 39. At n = 40 it gives 1681 = 41 × 41. A long list of successes is evidence that a pattern is worth proving, nothing more.',
      ],
      example: { code: ['def is_prime(m):', '    return m > 1 and all(m % d for d in range(2, int(m ** 0.5) + 1))', '',
        'values = [n * n + n + 41 for n in range(41)]', 'print(all(is_prime(v) for v in values[:40]))', 'print(values[40], is_prime(values[40]))'].join('\n'),
        observed: 'True\n1681 False', label: 'Check forty primes and one failure' },
      source: levin('Induction', 'sec_seq-induction')
    },
    {
      id: 'odd-squares', title: 'Prove the odd-number sum',
      prose: [
        'Claim P(n): 1 + 3 + … + (2n − 1) = n². Base case: P(1) says 1 = 1², which is true. Inductive step: let k ≥ 1 be any whole number and assume P(k). Then 1 + 3 + … + (2k − 1) + (2k + 1) = k² + 2k + 1 = (k + 1)², which is P(k + 1). Since P(1) holds and each P(k) gives P(k + 1), P(n) holds for every n ≥ 1.',
        'The proof never uses a particular k. That is the difference from the program, which checks k = 1 to 5.',
      ],
      math: ['k² + (2k + 1) = (k + 1)²'],
      check: { prompt: 'Which sentence starts a correct inductive step?', choices: ['Assume P(k + 1) and show it is true.', 'Assume P(k) for an arbitrary k ≥ 1 and show P(k + 1).', 'Check P(2), P(3) and P(4).'], correct: 1,
        explain: 'The step assumes the statement for one arbitrary k and derives it for the next. Assuming P(k + 1) assumes the conclusion.' },
      questions: [
        ['Prove by induction that 2 + 4 + … + 2n = n(n + 1).', 'Base: 2 = 1 × 2. Step: assume 2 + … + 2k = k(k + 1). Adding 2(k + 1) gives k(k + 1) + 2(k + 1) = (k + 1)(k + 2).'],
        ['How is a loop invariant proof like induction on the number of passes?', 'Initialization is the base case, after zero passes. Maintenance is the inductive step from k passes to k + 1. Induction then says the invariant holds after any number of passes.']
      ]
    }
  ],
  practice: inductionPractice.id,
}

const combinations = {
  id: 'math-combinations', title: 'Count groups by dividing out order', lesson: 'math-combinations',
  intro: 'Count teams, hands and subsets, where order does not matter, by dividing out orderings or by adding with Pascal’s rule.',
  before: 'Read Count outcomes without listing them first. You need the product rule and n!.',
  parts: [
    {
      id: 'divide-out-order', title: 'Divide out the orderings',
      prose: [
        'Choosing 2 of 5 runners in order, first then second, gives 5 × 4 = 20 outcomes. Each pair of runners appears twice, once in each order, so there are 20 ÷ 2 = 10 pairs. In general, count the ordered choices and divide by the k! orders every group of k has.',
        'The result is the binomial coefficient C(n, k). Choosing which k to take is the same as choosing which n − k to leave, so the table reads the same from both ends.',
      ],
      math: ['C(n, k) = n × (n − 1) × … × (n − k + 1) ÷ k!', 'C(n, k) = C(n, n − k)'],
      table: { caption: 'Choices of k from 5 runners, with and without order', columns: ['k', 'Ordered choices', 'Orders of one group (k!)', 'Groups C(5, k)'],
        rows: [['0', '1', '1', '1'], ['1', '5', '1', '5'], ['2', '20', '2', '10'], ['3', '60', '6', '10'], ['4', '120', '24', '5'], ['5', '120', '120', '1']] },
      source: levin('Binomial coefficients', 'sec_counting-binom')
    },
    {
      id: 'pascals-rule', title: 'Build Pascal’s triangle from one choice',
      prose: [
        'Fix one runner, Ana. Every team of k either contains Ana, and the other k − 1 members come from the other n − 1 runners, or it does not, and all k come from those n − 1. No team is in both groups, so C(n, k) = C(n − 1, k − 1) + C(n − 1, k).',
        'A recursive function can follow the rule directly. It stops when k is 0 or n, where there is exactly one group.',
      ],
      example: {
        code: ['def choose(n, k):', '    if k == 0 or k == n:', '        return 1', '    return choose(n - 1, k - 1) + choose(n - 1, k)', '',
          'print(choose(5, 2), choose(6, 3), choose(7, 4))', 'print([choose(6, k) for k in range(7)])'].join('\n'),
        observed: '10 20 35\n[1, 6, 15, 20, 15, 6, 1]',
        label: 'Compute counts with Pascal’s rule',
      },
      check: { prompt: 'Row 6 of Pascal’s triangle is 1, 6, 15, 20, 15, 6, 1. What is C(7, 3)?', choices: ['35', '21', '20'], correct: 0,
        explain: 'C(7, 3) = C(6, 2) + C(6, 3) = 15 + 20 = 35. Check with the formula: 7 × 6 × 5 ÷ 6 = 35.' },
      questions: [
        ['Why is the recursive choose very slow for C(30, 15)?', 'Every call eventually ends in calls that return 1, and those ones add up to the answer. So it makes at least C(30, 15) = 155,117,520 final calls, recomputing the same smaller counts again and again. Building the triangle row by row computes each entry once.'],
        ['How many routes of 6 steps, each one step right or one step up, lead from (0, 0) to (4, 2)?', 'A route is fixed by which 2 of its 6 steps go up, so there are C(6, 2) = 15 routes.'],
      ]
    },
    {
      id: 'subsets-by-size', title: 'Add a row to count every subset',
      prose: [
        'Sort the subsets of {a, b, c, d} by size. The counts are row 4 of Pascal’s triangle, and together they are all 2⁴ = 16 subsets, the number the product rule gives by deciding in or out for each item.',
      ],
      table: { caption: 'The subsets of {a, b, c, d} by size', columns: ['Size', 'Subsets', 'Count'],
        rows: [['0', 'the empty set', '1'], ['1', 'a, b, c, d', '4'], ['2', 'ab, ac, ad, bc, bd, cd', '6'], ['3', 'abc, abd, acd, bcd', '4'], ['4', 'abcd', '1']] },
      questions: [['How many subsets of a 4-item set have an even number of items?', 'C(4, 0) + C(4, 2) + C(4, 4) = 1 + 6 + 1 = 8, exactly half of the 16.']]
    },
  ],
  practice: choosePractice.id,
}

const modularChapter = {
  id: 'math-modular', title: 'Calculate with remainders', lesson: 'math-modular',
  intro: 'Split numbers into quotient and remainder, reduce early to keep arithmetic small, build a check digit, and prove a collision must happen.',
  before: 'Be able to divide whole numbers with a remainder. The Python examples use // and %.',
  parts: [
    {
      id: 'quotient-and-remainder', title: 'Split a number into quotient and remainder',
      prose: [
        'For a modulus m ≥ 1, every whole number a, negative or not, can be written in exactly one way as a = q × m + r with 0 ≤ r < m. Python’s divmod(a, m) returns the pair (q, r). For a negative a, q rounds down, below zero, so that r stays between 0 and m − 1.',
      ],
      example: {
        code: ['for a in [17, 5, 0, -1, -12, -13]:', '    q, r = divmod(a, 5)', '    print(a, q, r, q * 5 + r == a)'].join('\n'),
        observed: '17 3 2 True\n5 1 0 True\n0 0 0 True\n-1 -1 4 True\n-12 -3 3 True\n-13 -3 2 True',
        label: 'Divide by 5 with remainders',
      },
      margin: {
        title: 'Python and C++ disagree on negative remainders',
        text: 'The Python language reference says the % operator always gives a result with the same sign as its second operand, or zero, and that x == (x // y) * y + (x % y). C++ divides integers by rounding toward zero, so its % takes the sign of the first operand: −1 % 5 is 4 in Python and −1 in C++.',
        source: ['Python documentation · Binary arithmetic operations', 'https://docs.python.org/3/reference/expressions.html#binary-arithmetic-operations']
      },
      questions: [['Write −13 = q × 5 + r with 0 ≤ r < 5. Why is q not −2?', 'q = −3 and r = 2. With q = −2 the remainder would be −3, which is outside 0 to 4.']],
      source: levin('Introduction to number theory', 'sec_addtops-numbth')
    },
    {
      id: 'reduce-early', title: 'Reduce early to keep numbers small',
      prose: [
        'The last digit of a product depends only on the last digits of the factors, because remainders modulo 10 survive multiplication. So the last digits of 7, 7², 7³, … can be found by multiplying last digits only. They repeat with period 4, and 100 is a multiple of 4, so 7¹⁰⁰ ends in 1.',
        'pow(a, n, m) does this reduction inside a fast loop. It returns the same answer as a ** n % m without building the full power, which matters when a ** n has thousands of digits.',
      ],
      example: {
        code: ['last = []', 'value = 1', 'for k in range(12):', '    value = value * 7 % 10', '    last.append(value)', 'print(last)', 'print(7 ** 100 % 10, pow(7, 100, 10))'].join('\n'),
        observed: '[7, 9, 3, 1, 7, 9, 3, 1, 7, 9, 3, 1]\n1 1',
        label: 'Follow last digits of powers of 7',
      },
      check: { prompt: 'What is the last digit of 3²⁰?', choices: ['1', '9', '3'], correct: 0,
        explain: 'The last digits of 3, 3², 3³, 3⁴ are 3, 9, 7, 1, and then they repeat. 20 is a multiple of 4, so 3²⁰ ends in 1.' },
      questions: [['2 × 3 ≡ 2 × 9 (mod 12). Why can’t you cancel the 2 to conclude 3 ≡ 9 (mod 12)?', '2 shares a factor with 12, so multiplying by 2 can send different remainders to the same one: 6 and 18 both leave 6. A factor can be cancelled only when it shares no factor with the modulus.']]
    },
    {
      id: 'check-digits', title: 'Catch typing mistakes with a check digit',
      prose: [
        'An ISBN-10 weights its ten digits 10, 9, …, 1 and requires the total to be divisible by 11. The last digit is chosen to make that happen, and X stands for 10. Because 11 is prime, changing any single digit, or swapping two neighbouring digits that differ, always changes the remainder, so the mistake is caught.',
      ],
      table: { caption: 'The weighted total for ISBN 0-306-40615-2', columns: ['Digit', 'Weight', 'Product'],
        rows: [['0', '10', '0'], ['3', '9', '27'], ['0', '8', '0'], ['6', '7', '42'], ['4', '6', '24'], ['0', '5', '0'], ['6', '4', '24'], ['1', '3', '3'], ['5', '2', '10'], ['2', '1', '2'], ['Total', '', '132 = 12 × 11']] },
      questions: [['Someone types 0-306-40615-2 as 0-036-40615-2, swapping the 3 and the 0 after it. How does the check find it?', 'The 3 moves from weight 9 to weight 8 and the 0 moves the other way, so the total drops by 3 to 129. 129 = 11 × 11 + 8 leaves remainder 8, not 0.']]
    },
    {
      id: 'pigeonhole', title: 'Force a collision with the pigeonhole principle',
      prose: [
        'If more than m objects go into m boxes, some box gets at least two. Remainders modulo m are m boxes, so among any m + 1 whole numbers two leave the same remainder, and their difference is a multiple of m.',
        'The principle says a collision exists. It does not say which objects collide, and it says nothing about how evenly the rest spread out.',
      ],
      check: { prompt: 'How many people must be in a room to be sure that two were born in the same month?', choices: ['13', '12', '24'], correct: 0,
        explain: 'With 12 months as boxes, 12 people could all differ, but 13 cannot.' },
      questions: [['Among any 6 whole numbers, why do two have a difference divisible by 5?', 'There are only 5 remainders modulo 5, so two of the 6 numbers share one. Their difference leaves remainder 0, so 5 divides it.']]
    },
  ],
  practice: checkDigitPractice.id,
}

const recurrenceChapter = {
  id: 'math-recurrence', title: 'Solve a recurrence by unrolling and induction', lesson: 'math-recurrence',
  intro: 'Write out the first terms of a recurrence, guess a closed form, prove it by induction, and compare how fast different recurrences grow.',
  before: 'Read Prove a statement for every n first. The comparison uses the probe count from Count the work a halving search does.',
  parts: [
    {
      id: 'unroll-the-rule', title: 'Unroll the rule and guess a closed form',
      prose: [
        'A recurrence gives a starting value and a rule for each new term. Applying the rule a few times by hand, or in a loop, is called unrolling. The first few terms usually suggest a closed form.',
        'The function below takes the rule as a small function of the previous term and the step number, so one loop unrolls any of them. The third rule adds n at step n, which counts the pairs among 1, 2, 3, 4 and 5 items.',
      ],
      table: { caption: 'Four recurrences, their first five terms and closed forms', columns: ['Rule', 'First terms', 'Closed form'],
        rows: [['a₀ = 5, aₙ = aₙ₋₁ + 4', '5, 9, 13, 17, 21', '5 + 4n'], ['a₀ = 2, aₙ = 3aₙ₋₁', '2, 6, 18, 54, 162', '2 × 3ⁿ'],
          ['M(1) = 1, M(n) = 2M(n − 1) + 1', '1, 3, 7, 15, 31', '2ⁿ − 1'], ['W(1) = 0, W(n) = W(n − 1) + (n − 1)', '0, 1, 3, 6, 10', 'n(n − 1)/2']] },
      example: {
        code: ['def unroll(start, rule, count):', '    terms = [start]', '    for n in range(1, count):', '        terms.append(rule(terms[-1], n))', '    return terms', '',
          'print(unroll(5, lambda a, n: a + 4, 5))', 'print(unroll(2, lambda a, n: 3 * a, 5))', 'print(unroll(0, lambda a, n: a + n, 5))'].join('\n'),
        observed: '[5, 9, 13, 17, 21]\n[2, 6, 18, 54, 162]\n[0, 1, 3, 6, 10]',
        label: 'Unroll three recurrences',
      },
      source: levin('Solving recurrence relations', 'sec_recurrence')
    },
    {
      id: 'prove-the-guess', title: 'Prove the guess by induction',
      prose: [
        'To prove M(n) = 2ⁿ − 1, check M(1) = 1 = 2¹ − 1, then assume M(k) = 2ᵏ − 1 and apply the rule once. To prove W(n) = n(n − 1)/2, check W(1) = 0, then assume it for k and add the k new comparisons.',
        'In both proofs the rule supplies the inductive step. You substitute the guess for the earlier term and simplify until the guess for the next term appears.',
      ],
      math: ['M(k + 1) = 2(2ᵏ − 1) + 1 = 2ᵏ⁺¹ − 1', 'W(k + 1) = k(k − 1)/2 + k = (k + 1)k/2'],
      check: { prompt: 'Which closed form fits a₀ = 1 and aₙ = 2aₙ₋₁ + 1?', choices: ['2ⁿ⁺¹ − 1', '2ⁿ − 1', '2n + 1'], correct: 0,
        explain: 'The terms are 1, 3, 7, 15. 2ⁿ⁺¹ − 1 gives 1, 3, 7, 15. 2ⁿ − 1 starts at 0, and 2n + 1 gives 5 at n = 2 instead of 7.' },
      questions: [['Prove that aₙ = a₀ + nd solves aₙ = aₙ₋₁ + d.', 'Base: n = 0 gives a₀. Step: if aₖ = a₀ + kd, then aₖ₊₁ = a₀ + kd + d = a₀ + (k + 1)d.']]
    },
    {
      id: 'compare-recurrences', title: 'Compare how fast three recurrences grow',
      prose: [
        'Halving adds one probe each time n doubles. Comparing all pairs roughly quadruples when n doubles. The tower doubles with every single disk added. These three shapes, logarithmic, quadratic and exponential, separate programs that scale from programs that do not.',
      ],
      table: { caption: 'Three recurrences at doubling sizes', columns: ['n', 'Halving probes P(n)', 'Pairs W(n)', 'Tower moves M(n)'],
        rows: [['1', '1', '0', '1'], ['2', '2', '1', '3'], ['4', '3', '6', '15'], ['8', '4', '28', '255'], ['16', '5', '120', '65,535'], ['32', '6', '496', '4,294,967,295']] },
      questions: [['A program’s work doubles every time the input grows by one item. How does that compare with work that doubles when the input doubles?', 'Doubling per item is exponential, like the tower: 30 more items multiply the work by about a billion. Doubling when the input doubles is linear: twice the items, twice the work.']]
    },
  ],
  practice: unrollPractice.id,
}

const graphChapter = {
  id: 'math-graphs', title: 'Find what a graph connects', lesson: 'math-graphs',
  intro: 'Store a graph as an adjacency list, count its edges from its degrees, and find every reachable vertex with breadth-first search.',
  before: 'Be able to read a dictionary of lists. A state diagram from Model a process by its states is a graph with directions.',
  parts: [
    {
      id: 'adjacency-list', title: 'Store a graph as an adjacency list',
      prose: [
        'Take seven vertices A to G and six edges A–B, A–C, B–D, C–D, D–E and F–G. An adjacency list records, for each vertex, the vertices it shares an edge with. The length of each list is that vertex’s degree.',
        'F and G are joined to each other but to nothing else. A graph can come in separate pieces, and no path leads from one piece to another.',
      ],
      table: { caption: 'Adjacency list and degrees of the lesson graph', columns: ['Vertex', 'Neighbours', 'Degree'],
        rows: [['A', 'B, C', '2'], ['B', 'A, D', '2'], ['C', 'A, D', '2'], ['D', 'B, C, E', '3'], ['E', 'D', '1'], ['F', 'G', '1'], ['G', 'F', '1']] },
      source: levin('Graph theory definitions', 'sec_gt-intro')
    },
    {
      id: 'handshake', title: 'Add the degrees: the handshake lemma',
      prose: [
        'Each edge has two ends and adds 1 to the degree of each. So the degrees of any graph add up to twice the number of edges. The lesson graph’s degrees add up to 12, and it has 6 edges.',
        'Because the degree total is even, the vertices of odd degree come in pairs. The lesson graph has four: D, E, F and G.',
      ],
      math: ['sum of all degrees = 2 × number of edges'],
      check: { prompt: 'Can a graph have exactly three vertices of odd degree?', choices: ['No, odd-degree vertices always come in pairs', 'Yes, with degrees 1, 1 and 1', 'Yes, if the graph comes in separate pieces'], correct: 0,
        explain: 'The degree total is twice the edge count, so it is even. A total with an odd number of odd terms is odd, which is impossible.' },
      questions: [['Nine people each shake hands with exactly three of the others. Is that possible?', 'No. The degree total would be 9 × 3 = 27, which is odd, but it must be twice the number of handshakes.']]
    },
    {
      id: 'breadth-first-layers', title: 'Find distances layer by layer',
      prose: [
        'Breadth-first search can also be written one layer at a time. The frontier holds every vertex at the current distance. The next frontier is every neighbour of the frontier not yet seen. Each layer is exactly one edge further from the start than the one before.',
        'The order matters. On the five-cycle below, a search that always takes the newest vertex, a stack, goes A, C, E and then reaches D from E, recording distance 3. The true distance is 2, through B.',
      ],
      example: {
        code: ['adj = {"A": ["B", "C"], "B": ["A", "D"], "C": ["A", "E"], "D": ["B", "E"], "E": ["C", "D"]}', 'frontier, seen, layer = ["A"], {"A"}, 0',
          'while frontier:', '    print(layer, frontier)', '    nxt = []', '    for v in frontier:', '        for w in adj[v]:', '            if w not in seen:',
          '                seen.add(w)', '                nxt.append(w)', '    frontier, layer = nxt, layer + 1'].join('\n'),
        observed: "0 ['A']\n1 ['B', 'C']\n2 ['D', 'E']",
        label: 'Search a five-cycle layer by layer',
      },
      questions: [
        ['How could breadth-first search list the states a finite-state machine can ever reach?', 'Treat states as vertices and transitions as directed edges, and search from the start state. Every state the search finds is reached by some input. A state it never finds can be deleted without changing which inputs are accepted.'],
        ['In the five-cycle, which vertices are at distance 2 from B?', 'B’s neighbours A and D are at distance 1. Their unseen neighbours C and E are at distance 2.'],
      ]
    },
  ],
  practice: layersPractice.id,
}

const mitMath = section => ['MIT OpenCourseWare · 6.042J Mathematics for Computer Science · ' + section, 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/']
const kahn = ['Arthur B. Kahn · Topological sorting of large networks · Communications of the ACM 5(11), 1962', 'https://doi.org/10.1145/368996.369025']

const topoChapter = {
  id: 'math-topological-order', title: 'Order tasks that depend on each other', lesson: 'math-topological-order',
  intro: 'Read “must come before” as a partial order, build an order that keeps every rule, detect a cycle, and see which tasks can run at the same time.',
  before: 'Read Find what a graph connects first. You need directed edges, adjacency lists and the breadth-first queue.',
  parts: [
    {
      id: 'before-relation', title: 'Read “must come before” as a partial order',
      prose: [
        'Six build tasks have seven rules: fetch → compile, fetch → docs, compile → test, compile → package, docs → release, test → release and package → release. An arrow u → v means u must finish before v starts.',
        'The rules chain together. fetch comes before compile and compile before test, so fetch comes before test even though no single rule says so. Following every chain gives the full relation “must come before”. No task comes before itself, and every chain of rules carries forward. A relation with those two properties is a strict partial order.',
        'Some pairs are not ordered either way. compile and docs, docs and test, docs and package, and test and package can happen in either order. Of the 15 pairs of tasks, 11 are ordered and these 4 are not. That is what partial means.',
      ],
      table: { caption: 'What each build task must wait for', columns: ['Task', 'Direct prerequisites', 'Everything that must come first'],
        rows: [['fetch', 'none', 'none'], ['compile', 'fetch', 'fetch'], ['docs', 'fetch', 'fetch'], ['test', 'compile', 'fetch, compile'], ['package', 'compile', 'fetch, compile'], ['release', 'docs, test, package', 'fetch, compile, docs, test, package']] },
      check: { prompt: 'In a strict partial order, a comes before b. Can b also come before a?', choices: ['No, chaining the two would put a before itself', 'Yes, if there is no direct rule from b to a', 'Only when a and b are the same task'], correct: 0,
        explain: 'Chaining a before b with b before a gives a before a, and nothing comes before itself. So the two can never both hold.' },
      source: mitMath('Directed graphs and partial orders')
    },
    {
      id: 'kahn', title: 'Peel off the tasks that wait for nothing',
      prose: [
        'Kahn’s algorithm counts each vertex’s in-degree, the number of rules still pointing into it. Vertices with in-degree 0 are ready. Taking a ready vertex satisfies the rules leaving it, which may make other vertices ready.',
        'Every graph with no directed cycle has a ready vertex: walk backwards along incoming edges and the walk must stop, because it cannot revisit a vertex. Removing that vertex leaves a smaller graph with no cycle, so the algorithm can always continue. When a cycle is present, its vertices never become ready, so the order comes out short. The function below returns None in that case.',
      ],
      math: ['a topological order exists ⇔ the directed graph has no directed cycle'],
      example: {
        code: ["def topo(adj):", "    indeg = {v: 0 for v in adj}", "    for v in adj:", "        for w in adj[v]:", "            indeg[w] += 1", "    queue = [v for v in adj if indeg[v] == 0]", "    order = []", "    while queue:", "        v = queue.pop(0)", "        order.append(v)", "        for w in adj[v]:", "            indeg[w] -= 1", "            if indeg[w] == 0:", "                queue.append(w)", "    return order if len(order) == len(adj) else None", "", "print(topo({\"a\": [\"b\", \"c\"], \"b\": [\"d\"], \"c\": [\"d\"], \"d\": []}))", "print(topo({\"a\": [\"b\"], \"b\": [\"c\"], \"c\": [\"a\", \"d\"], \"d\": []}))"].join('\n'),
        observed: "['a', 'b', 'c', 'd']\nNone",
        label: 'Order a graph or report a cycle',
      },
      check: { prompt: 'Rules a → b, b → c, c → a and c → d. What does Kahn’s algorithm return?', choices: ['No order: every task waits for something, including d', 'a, b, c, d', 'd alone'], correct: 0,
        explain: 'Each of a, b, c and d has in-degree 1, so no task is ready and the queue starts empty. d is not in the cycle, but it waits for c, which never becomes ready.' },
      questions: [['Why does a shorter order prove that a cycle exists?', 'Every vertex left over still has a rule pointing into it from another leftover vertex. Walking backwards along those rules stays among the leftovers forever, and with finitely many vertices the walk must revisit one. The part of the walk between the two visits is a cycle.']],
      source: kahn
    },
    {
      id: 'parallel-rounds', title: 'Run independent tasks at the same time',
      prose: [
        'Instead of taking one ready task at a time, take every ready task at once in a round. With enough workers, each round is one unit of time. The build finishes in four rounds, although it has six tasks.',
        'The number of rounds equals the number of tasks in the longest chain of rules, here fetch → compile → test → release. No number of workers can beat it, because each task in a chain must wait for the one before. To make the build faster, shorten the longest chain.',
      ],
      table: { caption: 'The build in rounds, with any number of workers', columns: ['Round', 'Tasks run together', 'Tasks still waiting'],
        rows: [['1', 'fetch', '5'], ['2', 'compile, docs', '3'], ['3', 'test, package', '1'], ['4', 'release', '0']] },
      questions: [
        ['How many rounds does the build take with one worker, and with two?', 'One worker runs one task per round, so 6 rounds. Two workers are enough for the plan above, which never runs more than two tasks at once, so 4 rounds.'],
        ['A new rule says docs must come before compile. How many rounds does the build take now?', 'The longest chain becomes fetch → docs → compile → test → release, five tasks, so 5 rounds.'],
      ]
    },
  ],
  practice: 'math-book-discrete-topo-order',
}

const dis = (title, page) => ['Dive into Systems · ' + title, 'https://diveintosystems.org/book/C4-Binary/' + page + '.html']

const binaryChapter = {
  id: 'math-binary-representation', title: 'Write numbers in binary and in a fixed number of bits', lesson: 'math-binary-representation',
  intro: 'Read and write numbers in binary and hexadecimal, see why a fixed number of bits makes arithmetic wrap around, and store negative numbers in two’s complement.',
  before: 'Read Calculate with remainders first. Fixed-width arithmetic is arithmetic modulo 2ⁿ, and Python’s % gives the remainders used here.',
  parts: [
    {
      id: 'place-value', title: 'Read and write place value in base 2 and 16',
      prose: [
        'In base 2 the places are worth 1, 2, 4, 8, 16, …, and each digit is 0 or 1. To write a number in binary, divide by 2 and keep the remainder: that is the last bit. Divide the quotient by 2 again for the next bit, and stop at 0. The remainders come out from the right-hand end, so the function below puts each new one in front.',
        'Hexadecimal, base 16, is shorthand for bits. Since 16 = 2⁴, each hex digit stands for exactly four bits: 0 is 0000, 9 is 1001, a is 1010 and f is 1111. So 0x2a is 0010 1010, which is 2 × 16 + 10 = 42. Programmers write bytes as two hex digits because it is shorter than eight bits and converts digit by digit.',
      ],
      example: {
        code: ['def to_binary(n):', "    digits = ''", '    while n > 0:', '        n, r = divmod(n, 2)', '        digits = str(r) + digits', "    return digits or '0'", '', 'for n in [13, 42, 255, 0]:', '    print(n, to_binary(n), to_binary(n) == bin(n)[2:])'].join('\n'),
        observed: '13 1101 True\n42 101010 True\n255 11111111 True\n0 0 True',
        label: 'Write numbers in binary by repeated division',
      },
      check: { prompt: 'What is 0x2a in decimal?', choices: ['42', '24', '210'], correct: 0,
        explain: 'The 2 is in the sixteens place and a means 10, so 2 × 16 + 10 = 42.' },
      questions: [['Why does the loop stop when n reaches 0, and why does it return "0" for an input of 0?', 'Once the quotient is 0 every further bit would be a leading 0, which changes nothing. An input of 0 never enters the loop, so the empty string needs a special case: 0 is written with one digit.']],
      source: dis('Converting between bases', 'conversion')
    },
    {
      id: 'fixed-width', title: 'Count what a fixed number of bits can hold',
      prose: [
        'n bits have 2ⁿ patterns, so an unsigned n-bit value runs from 0 to 2ⁿ − 1. Hardware and languages such as C use a few standard widths. When a result is too large, only the low n bits are kept, so the stored value is the result mod 2ⁿ.',
        'The wrap is silent. A 32-bit counter of milliseconds since a machine started holds at most 2³² − 1, about 4.29 billion, so it returns to 0 after about 49.7 days. Systems with that bug have stopped after running for seven weeks.',
      ],
      table: { caption: 'Common widths and their ranges', columns: ['Bits', 'Patterns', 'Unsigned range', 'Two’s complement range'],
        rows: [['8', '256', '0 to 255', '−128 to 127'], ['16', '65,536', '0 to 65,535', '−32,768 to 32,767'], ['32', '4,294,967,296', '0 to 4,294,967,295', '−2,147,483,648 to 2,147,483,647'], ['64', 'about 1.8 × 10¹⁹', '0 to 2⁶⁴ − 1', '−2⁶³ to 2⁶³ − 1']] },
      check: { prompt: 'A 16-bit unsigned value holds 65,535 and 1 is added. What does it hold?', choices: ['0', '65,536', '−1'], correct: 0,
        explain: '65,536 = 2¹⁶ needs a seventeenth bit. Only the low 16 bits are kept, and they are all 0.' },
      questions: [['Why does every extra bit double the range rather than add to it?', 'Each existing pattern can be extended with a 0 or a 1 in the new place, so the number of patterns doubles. This is the product rule: n independent two-way choices give 2ⁿ patterns.']],
      source: dis('Number bases and unsigned integers', 'bases')
    },
    {
      id: 'twos-complement', title: 'Store negative numbers in two’s complement',
      prose: [
        'Two’s complement keeps the patterns of 0 and the small positive numbers, and gives the patterns with a leading 1 to the negatives. A pattern with leading bit 1 means its unsigned value minus 2ⁿ. In 3 bits that gives the table below: 011 is 3, the largest, and 100 is −4, the smallest.',
        'The pattern for −x is the pattern for 2ⁿ − x. A quick way to find it by hand is to flip every bit of x and add 1, because flipping gives 2ⁿ − 1 − x. The program checks the shortcut against Python’s −x % 256 for four values. For 128 the shortcut returns 128’s own pattern: −128 has no positive partner in 8 bits.',
      ],
      table: { caption: 'Every 3-bit pattern read both ways', columns: ['Pattern', 'Unsigned', 'Two’s complement'],
        rows: [['000', '0', '0'], ['001', '1', '1'], ['010', '2', '2'], ['011', '3', '3'], ['100', '4', '−4'], ['101', '5', '−3'], ['110', '6', '−2'], ['111', '7', '−1']] },
      example: {
        code: ['def flip_add_one(bits):', "    flipped = ''.join('1' if b == '0' else '0' for b in bits)", "    return format((int(flipped, 2) + 1) % 2 ** len(bits), '0' + str(len(bits)) + 'b')", '', 'for x in [1, 5, 100, 128]:', "    bits = format(x, '08b')", "    print(x, bits, flip_add_one(bits), format(-x % 256, '08b'))"].join('\n'),
        observed: '1 00000001 11111111 11111111\n5 00000101 11111011 11111011\n100 01100100 10011100 10011100\n128 10000000 10000000 10000000',
        label: 'Negate by flipping the bits and adding one',
      },
      check: { prompt: 'In 8-bit two’s complement, what number does 1000 0001 stand for?', choices: ['−127', '−1', '129'], correct: 0,
        explain: 'Its unsigned value is 129 and its leading bit is 1, so it means 129 − 256 = −127. −1 is 1111 1111.' },
      questions: [['Why is there one more negative number than positive in two’s complement?', 'Half the 2ⁿ patterns have a leading 1, and all of them are negative. The other half have a leading 0 and include 0 itself, which leaves only 2ⁿ⁻¹ − 1 positive values.']],
      source: dis('Signed binary integers', 'signed')
    },
    {
      id: 'overflow', title: 'See where each reading wraps',
      prose: [
        'Picture the 2ⁿ patterns around a clock, as remainders modulo 2ⁿ. Adding moves clockwise, and the adder does not care which reading you use. Unsigned values have their break between 2ⁿ − 1 and 0. Signed values have it on the opposite side, between the largest positive and the most negative value. An answer is wrong only when the move crosses the break of the reading you are using.',
        'Languages handle the break differently. Python integers never overflow. C defines unsigned arithmetic as wrapping modulo 2ⁿ, but overflow of a signed integer is undefined behaviour: the compiler may assume it never happens, so a check written after the overflow can be removed. Test the values on each side of a break before trusting fixed-width code.',
      ],
      margin: {
        title: 'Unsigned wraps, signed overflow is undefined in C',
        text: 'The C standard says unsigned arithmetic is reduced modulo 2ⁿ and cannot overflow, while a signed result outside the type’s range is undefined behaviour. Dive into Systems describes both readings as positions on one circle, with the signed break at the other end of the number space from the unsigned one.',
        source: dis('Overflow', 'overflow')
      },
      check: { prompt: 'In 8 bits, 100 + 100 is computed. Which reading gives a wrong answer?', choices: ['Only the signed reading', 'Only the unsigned reading', 'Both readings'], correct: 0,
        explain: '200 fits the unsigned range 0 to 255, so unsigned is right. Its pattern 1100 1000 has leading bit 1, so the signed reading is 200 − 256 = −56, which crosses the break between 127 and −128.' },
      questions: [['A program computes the midpoint of two 8-bit unsigned indexes, lo = 200 and hi = 250, as (lo + hi) // 2. What does it get, and how can it be rewritten?', 'lo + hi = 450 wraps to 194, so the midpoint comes out as 97, outside the range. lo + (hi − lo) // 2 = 200 + 25 = 225 never exceeds hi, so it cannot wrap.']]
    },
  ],
  practice: fixedWidthPractice.id,
}

const bitwiseChapter = {
  id: 'math-bitwise', title: 'Test and set bits with masks and shifts', lesson: 'math-bitwise',
  intro: 'Combine numbers bit by bit with and, or and xor, slide bits with shifts, and use masks to test, set, clear and flip single bits and whole fields.',
  before: 'Read Write numbers in binary and in a fixed number of bits first, and be able to fill in a truth table. Every operator here is a truth table applied to each bit.',
  parts: [
    {
      id: 'bit-truth-tables', title: 'Apply a truth table to every bit',
      prose: [
        'Write two numbers in binary, one above the other, with their places lined up. A bitwise operator works on each column separately, using the truth table of and, or or exclusive or with 1 for true and 0 for false. No column carries into the next, unlike addition.',
        'Exclusive or, written ^, is 1 when exactly one of the two bits is 1. It is the “not equal” of bits. So a ^ b marks the places where a and b differ, a ^ a is always 0, and applying ^ b twice gives back a. The program prints the three truth tables, then applies them to 1100 and 1010.',
      ],
      example: { code: 'for a in [0, 1]:\n    for b in [0, 1]:\n        print(a, b, a & b, a | b, a ^ b)\nx, y = 0b1100, 0b1010\nfor name, value in [(\'and\', x & y), (\'or\', x | y), (\'xor\', x ^ y)]:\n    print(name, format(value, \'04b\'), value)', observed: '0 0 0 0 0\n0 1 0 1 1\n1 0 0 1 1\n1 1 1 1 0\nand 1000 8\nor 1110 14\nxor 0110 6', label: 'Apply and, or and xor to single bits and to four bits at once' },
      check: { prompt: 'What is 0b0110 ^ 0b0011?', choices: ['0101, which is 5', '0111, which is 7', '0010, which is 2'], correct: 0,
        explain: 'The columns differ in the places worth 4 and 1, so the result is 0101 = 5. 0111 is the or, and 0010 is the and.' },
      questions: [['Why is a ^ a equal to 0 for every a, and a ^ 0 equal to a?', 'Xor is 1 only where two bits differ. Every column of a and a agrees, so every result bit is 0. Against 0, a bit of a differs exactly when it is 1, so the result is a itself.']],
      source: dis('Bitwise operators', 'bitwise')
    },
    {
      id: 'shifts', title: 'Shift bits to multiply, divide and build masks',
      prose: [
        'x << k moves every bit k places to the left and puts 0s in the empty places on the right. Each place is worth twice the one before, so the value is multiplied by 2ᵏ. x >> k moves the bits right and throws away the lowest k bits, which is the whole-number division x // 2ᵏ for x ≥ 0.',
        'In a fixed width the bits pushed past the top are lost, so a left shift multiplies modulo 2ⁿ. Python never drops them, so a program that imitates a byte masks with & 0xff. Python’s ~x is −x − 1, because it flips all the infinitely many leading 0s of x as well; ~x & 0xff, or x ^ 0xff, gives the flipped byte.',
      ],
      example: { code: 'x = 13\nfor k in range(4):\n    print(k, x << k, x * 2 ** k, x >> k, x // 2 ** k)\nbyte = 0b11000001\nprint(format(byte << 1, \'b\'), format((byte << 1) & 0xff, \'08b\'))\nprint(~5, ~5 & 0xff, 5 ^ 0xff)', observed: '0 13 13 13 13\n1 26 26 6 6\n2 52 52 3 3\n3 104 104 1 1\n110000010 10000010\n-6 250 250', label: 'Compare shifts with multiplying and dividing by powers of 2' },
      check: { prompt: 'In 8 bits, what does 1100 0001 << 1 store?', choices: ['1000 0010, which is 130', '1 1000 0010, which is 386', '0110 0000, which is 96'], correct: 0,
        explain: 'Every bit moves one place left and a 0 enters on the right. The leading 1 leaves the byte, so 386 mod 256 = 130 is kept. 0110 0000 is the right shift.' },
      questions: [['Why does 13 >> 1 give 6 rather than 7?', 'Shifting right drops the lowest bit, worth 1 here. Dropping part of a number can only make it smaller, so the result is the floor of 13 / 2, exactly Python’s 13 // 2.']],
      source: dis('Bitwise operators', 'bitwise')
    },
    {
      id: 'masks', title: 'Test, set, clear and flip with a mask',
      prose: [
        'A mask is a number whose 1s mark the places you care about. 1 << k marks bit k alone, and (1 << w) − 1 is a run of w ones at the bottom. Setting, clearing and flipping change only the marked places, which is why one number can hold many independent flags. Testing with & keeps only the marked places in its result, so it reads a flag without changing flags, as long as the result is not assigned back.',
        'Unix file permissions are nine flags in three groups of three: read, write and execute for the owner, the group and everyone else. Written in octal, one digit per group, 0o754 is 111 101 100. The program shifts each group down to the bottom and masks it with 0b111, then tests each flag with & 4, & 2 and & 1.',
      ],
      table: { caption: 'Four uses of the mask 0110 on flags = 1010', columns: ['Goal', 'Expression', 'Result'],
        rows: [['Test the marked bits', 'flags & mask', '0010: not zero, so at least one is set'], ['Set them', 'flags | mask', '1110'], ['Clear them', 'flags & ~mask', '1000'], ['Flip them', 'flags ^ mask', '1100']] },
      example: { code: 'mode = 0o754\nfor who, low in [(\'owner\', 6), (\'group\', 3), (\'others\', 0)]:\n    bits = (mode >> low) & 0b111\n    print(who, format(bits, \'03b\'), \'r\' if bits & 4 else \'-\', \'w\' if bits & 2 else \'-\', \'x\' if bits & 1 else \'-\')', observed: 'owner 111 r w x\ngroup 101 r - x\nothers 100 r - -', label: 'Read three permission groups out of one number' },
      check: { prompt: 'flags is 1011. Which expression shows whether the bit worth 4 is set?', choices: ['flags & 4', 'flags | 4', 'flags ^ 4'], correct: 0,
        explain: 'flags & 4 keeps only that bit: 1011 & 0100 = 0000, so it is not set. | and ^ change the bit instead of reading it.' },
      questions: [['A program checks whether the owner may write with mode & 0o200. Why 0o200?', 'Owner bits are the top group, places 8, 7 and 6, and write is the middle bit of each group, place 7. 1 << 7 is 128, which is 0o200: the octal digit 2 in the owner position.']],
      source: dis('Bitwise operators', 'bitwise')
    },
    {
      id: 'fields', title: 'Pack and unpack fields in one number',
      prose: [
        'A field is a run of neighbouring bits that holds a small number. A colour such as 0x3366cc packs three 8-bit fields: red in bits 16 to 23, green in bits 8 to 15 and blue in bits 0 to 7. To pack, shift each part to its place and combine with |. To unpack, shift the field down to bit 0 and mask away everything above it.',
        'The same two moves read the fields of a network packet header, an instruction in machine code or a date squeezed into 16 bits. The order matters: shift first, then mask with width ones. Masking first would need the mask moved up to the field’s place.',
      ],
      example: { code: 'def pack(r, g, b):\n    return (r << 16) | (g << 8) | b\n\ndef unpack(colour):\n    return [(colour >> 16) & 0xff, (colour >> 8) & 0xff, colour & 0xff]\n\ncolour = pack(51, 102, 204)\nprint(hex(colour), unpack(colour))\nprint(hex(colour & ~0xff00), unpack(colour & ~0xff00))', observed: '0x3366cc [51, 102, 204]\n0x3300cc [51, 0, 204]', label: 'Pack three bytes into a colour and read them back' },
      margin: {
        title: 'Shift widths have limits in C',
        text: 'In C, shifting by a negative amount, or by at least the number of bits in the type, is undefined behaviour, and so is a left shift of a signed value whose result does not fit. Keep bit patterns in unsigned types and shift by less than their width.',
        source: ['cppreference · C arithmetic operators, shift operators', 'https://en.cppreference.com/w/c/language/operator_arithmetic']
      },
      check: { prompt: 'What is (0x3366cc >> 8) & 0xff?', choices: ['102', '51', '204'], correct: 0,
        explain: 'Shifting right by 8 drops the blue byte, cc, and leaves 0x3366. The mask keeps the low byte, 0x66 = 6 × 16 + 6 = 102. 51 is the red byte and 204 the blue one.' },
      questions: [['pack(0, 300, 0) gives the same number as pack(1, 44, 0). Why, and how could pack prevent it?', '300 needs nine bits. Shifted left by 8, its ninth bit lands on bit 16, the lowest bit of the red field. Masking each part with & 0xff before shifting, or refusing values over 255, keeps every field inside its own eight bits.']]
    },
  ],
  practice: bitFieldPractice.id,
}

export const discreteBook = {
  title: 'Discrete Mathematics',
  introduction: 'Reason about conditions, loops, machines, counts and connections with truth tables, invariants, states, counting, induction, remainders, recurrences, graphs, orderings, binary numbers, bitwise operations, noisy measurements and proof by contradiction.',
  start: 'Start with statements that are true or false. Every question can be worked on paper, and the Python examples are optional.',
  chapters: [logic, invariant, machine, productRule, inductionChapter, combinations, modularChapter, recurrenceChapter, graphChapter, topoChapter, binaryChapter, bitwiseChapter, spreadChapter, contradictionChapter, growth]
}
