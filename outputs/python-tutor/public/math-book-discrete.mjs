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

export const discreteBook = {
  title: 'Discrete Mathematics',
  introduction: 'Reason about conditions, loops, machines and counts with truth tables, invariants, states, counting and induction.',
  start: 'Start with statements that are true or false. Every question can be worked on paper, and the Python examples are optional.',
  chapters: [logic, invariant, machine, productRule, inductionChapter, growth]
}
