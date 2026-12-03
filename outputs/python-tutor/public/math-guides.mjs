export const mathGuides = {
  linear: {
    'python-coordinates': {
      heading: 'Read a coordinate pair in Python',
      label: 'Learn to read move[0] and move[1]',
      lesson: 'lists-index',
      objective: 'math-vector-arithmetic',
      goal: 'Connect a move on the grid with the values Python reads from a list.',
      prose: [
        'A move is written as [horizontal, vertical]. Python counts list positions from zero, so move[0] reads the horizontal value and move[1] reads the vertical value.',
        'In def vertical_component(move), move receives the list passed in. The return line sends just its vertical component to print. In Scale a grid move, the same two lookups supply the coordinates before each is multiplied.'
      ],
      example: { code: 'def vertical_component(move):\n    return move[1]\n\nprint(vertical_component([5, -3]))', observed: '-3' },
      prompt: 'Predict the number printed. Which list position does the function read?',
      answer: 'The input is [5, −3]. Position 1 holds −3, so the function returns −3. Changing only the horizontal component leaves this result alone.',
      trace: { columns: ['Position', 'Expression', 'Entry in [5, −3]'],
        rows: [['Horizontal, index 0', 'move[0]', '5'], ['Vertical, index 1', 'move[1]', '−3']] },
      practice: 'math-linear-scale-opening'
    },
    'python-matrix': {
      heading: 'Read a matrix one row and column at a time',
      label: 'Learn to read a row and column in Python',
      lesson: 'py-combine-trace',
      objective: 'math-matrix-rows',
      goal: 'Read matrix[r][c] as two separate lookups and see how each row produces an output.',
      prose: [
        'The lesson stores [[2, 1], [0, −1]] as a list of two rows. With r = 1, matrix[r] selects [0, −1]. With c = 1, the second lookup selects −1 inside that row.',
        'The compact example uses sum to accumulate the products for one row. In this version, the inner loop updates total explicitly, and the outer loop appends that total once per row. The numbers and function match the matrix lesson.'
      ],
      example: { code: 'def transform(matrix, vector):\n    result = []\n    for r in range(2):\n        total = 0\n        for c in range(2):\n            total += matrix[r][c] * vector[c]\n        result.append(total)\n    return result\n\nprint(transform([[2, 1], [0, -1]], [4, 3]))', observed: '[11, -3]' },
      prompt: 'Find matrix[1][1]. Predict its contribution when vector[1] is 3.',
      answer: 'The selected value is −1, so the product is −3. The other term in that row is 0 × 4. That makes the second output −3.',
      trace: { columns: ['Matrix row', 'Column 0', 'Column 1'],
        rows: [['Row 0', '2', '1'], ['Row 1, selected', '0', '−1, selected entry']], selected: [1, 2] },
      practice: 'math-linear-row-lab'
    }
  },
  calculus: {
    'python-readings': {
      heading: 'Read the time and position in a pair',
      label: 'Learn to read time and position in Python',
      lesson: 'lists-index',
      objective: 'math-average-rate',
      goal: 'Keep the two list positions and their units straight before calculating a rate.',
      prose: [
        'One reading stores [time, position]. Index 0 is time in seconds. Index 1 is position in metres. In last[1] − first[1], both entries use index 1 so the program subtracts metres from metres.',
        'The tiny function below returns only the change in position. In the guided exercise you will also subtract the two times, then use that duration to turn a change in metres into a rate.'
      ],
      example: { code: 'def position_change(first, last):\n    return last[1] - first[1]\n\nprint(position_change([2, 8], [5, 2]))', observed: '-6' },
      prompt: 'Predict the value, sign, and units returned by position_change.',
      answer: 'The two positions are 8 m and 2 m. The change is −6 m. This function returns that signed change before any division.',
      trace: { columns: ['Reading', 'Time at index 0', 'Position at index 1'],
        rows: [['first', '2 s', '8 m'], ['last', '5 s', '2 m']] },
      practice: 'math-calc-average-opening'
    },
    'python-intervals': {
      heading: 'Pair neighboring readings and keep a running total',
      label: 'Learn how Python pairs readings and adds changes',
      lesson: 'loops-total',
      objective: 'math-signed-accumulation',
      goal: 'Find one interval’s width from its two timestamps and see what a running total stores.',
      prose: [
        'Each reading is [time in seconds, velocity in metres per second]. For i = 1, readings[i − 1] is the first reading and readings[i] is the second. The next visit shares that second reading and pairs it with the third.',
        'Index 0 gives each timestamp. Subtract the earlier time from the later one to get the width in seconds. This example holds the earlier velocity constant for its interval. Its running total measures signed displacement in metres.'
      ],
      example: { code: 'readings = [[1, 4], [3, -1], [6, 2]]\ntotal_m = 0\nfor i in range(1, len(readings)):\n    earlier = readings[i - 1]\n    later = readings[i]\n    width_s = later[0] - earlier[0]\n    total_m += width_s * earlier[1]\n    print(width_s, total_m)', observed: '2 8\n3 5' },
      prompt: 'Predict the width and running total on the second visit. What happens to the total when the earlier velocity is negative?',
      answer: 'The second width is 6 − 3 = 3 s, and the starting velocity is −1 m/s. This visit adds −3 m to the previous 8 m, leaving 5 m.',
      trace: { columns: ['Neighboring readings', 'Width', 'Signed change', 'Total'],
        rows: [['[1, 4] and [3, −1]', '2 s', '+8 m', '8 m'], ['[3, −1] and [6, 2]', '3 s', '−3 m', '5 m']] },
      practice: 'math-calc-rectangle-lab'
    }
  },
  discrete: {
    'python-conditions': {
      heading: 'Evaluate a condition in Python',
      label: 'See how Python evaluates and, or, and not',
      lesson: 'conditionals-logic',
      objective: 'math-logic-truth-tables',
      goal: 'Connect one row of a truth table with the value Python computes for a condition.',
      prose: [
        'Python’s True and False are the two truth values. The words and, or, and not combine them as a truth table does, and parentheses group a condition the way they group arithmetic.',
        'The function below returns the value of one compound condition. Each call with a pair of arguments evaluates one row of its table. The exercise Evaluate an if–then promise asks for a different condition built from the same three words.'
      ],
      example: { code: 'def neither(p, q):\n    return not (p or q)\n\nprint(neither(False, False), neither(True, False))', observed: 'True False' },
      prompt: 'Predict both printed values. Which rows of the truth table do the two calls evaluate?',
      answer: 'With both false, p or q is false, and not makes it True. With p true, p or q is true, and not makes it False. Each call evaluates one row of the table for not (p or q).',
      trace: { columns: ['Call', 'p or q', 'not (p or q)'],
        rows: [['neither(False, False)', 'False', 'True'], ['neither(True, False)', 'True', 'False']] },
      practice: 'math-discrete-implies-opening'
    },
    'python-search-window': {
      heading: 'Check every item in a slice',
      label: 'See how Python checks an invariant with all()',
      lesson: 'py-search-half',
      objective: 'math-loop-invariant',
      goal: 'Use slices and all() to test a statement about every item before lo or from hi onward.',
      prose: [
        'items[:lo] is the slice of positions before lo, and items[hi:] is the slice from hi to the end. Either slice can be empty.',
        'all() returns True when every value it receives is true. Given nothing, it returns True, matching the vacuous truth of a statement about an empty region. That lets a program check a search invariant at any moment, including before the first pass.'
      ],
      example: { code: 'items = [3, 8, 12, 15, 21, 30, 42]\nlo, hi = 4, 5\nprint(items[:lo], all(x < 21 for x in items[:lo]))\nprint(items[hi:], all(x >= 21 for x in items[hi:]))\nprint(all(x < 21 for x in items[:0]))', observed: '[3, 8, 12, 15] True\n[30, 42] True\nTrue' },
      prompt: 'Predict the three lines. Which slice is empty in the last line, and why is the result still True?',
      answer: 'Positions 0–3 hold 3, 8, 12 and 15, all smaller than 21. Positions 5 and 6 hold 30 and 42, both at least 21. items[:0] is empty, so no item can break the condition and all() returns True.',
      trace: { columns: ['Expression', 'Slice', 'Result'],
        rows: [['items[:lo]', '[3, 8, 12, 15]', 'all < 21: True'], ['items[hi:]', '[30, 42]', 'all ≥ 21: True'], ['items[:0]', '[]', 'True, vacuously']] },
      practice: 'math-book-discrete-window'
    },
    'python-sorted-middle': {
      heading: 'Sort a list and read its middle',
      label: 'Learn to sort a list and take its halves in Python',
      lesson: 'lists-index',
      objective: 'math-measurement-spread',
      goal: 'Sort a copy of the runs, find the middle position with //, and cut the sorted list into a lower and an upper half.',
      prose: [
        'sorted(runs) returns a new list holding the same values in increasing order and leaves runs as it was. len(s) // 2 is the position of the middle item when the length is odd, and of the second of the two middle items when it is even, because positions start at 0.',
        'A slice copies part of a list: s[:k] holds the first k items and s[len(s) - k:] the last k. With k = len(s) // 2, the two slices are the lower and upper halves, and for an odd length the middle item is in neither of them.'
      ],
      example: { code: 'runs = [12, 30, 11, 13, 12]\ns = sorted(runs)\nhalf = len(s) // 2\nprint(runs, s)\nprint(half, s[half])\nprint(s[:half], s[len(s) - half:])', observed: '[12, 30, 11, 13, 12] [11, 12, 12, 13, 30]\n2 12\n[11, 12] [13, 30]' },
      prompt: 'Predict all three lines. Which position holds the middle value, and which halves leave it out?',
      answer: 'sorted puts the runs in order without changing runs. There are 5 runs, so half = 5 // 2 = 2 and s[2] = 12 is the middle. The halves are the first two and the last two runs; the middle 12 is in neither.',
      trace: { columns: ['Expression', 'Value'],
        rows: [['sorted(runs)', '[11, 12, 12, 13, 30]'], ['len(s) // 2', '2'], ['s[2]', '12'], ['s[:2]', '[11, 12]'], ['s[5 - 2:]', '[13, 30]']] },
      practice: 'math-book-discrete-flag-runs'
    },
    'python-transitions': {
      heading: 'Follow a table of next states in Python',
      label: 'Learn to look up a next state in Python',
      lesson: 'text-dict',
      objective: 'math-state-machine',
      goal: 'Read step[state][symbol] as two lookups and carry the state through a loop.',
      prose: [
        'step["even"] selects the inner dictionary for the even state. step["even"]["1"] then selects the next state for the symbol 1. The first pair of brackets picks a row of the table and the second picks a column.',
        'The loop replaces state on every symbol, so each lookup uses the state the previous lookup produced. Printing state inside the loop shows the whole path.'
      ],
      example: { code: 'step = {"even": {"0": "even", "1": "odd"}, "odd": {"0": "odd", "1": "even"}}\nstate = "even"\nfor symbol in "110":\n    state = step[state][symbol]\n    print(symbol, state)', observed: '1 odd\n1 even\n0 even' },
      prompt: 'Predict the state after each symbol. Which row of the table does the second 1 use?',
      answer: 'The first 1 moves even to odd. The second 1 is looked up in the odd row, the current state, and moves back to even. The 0 leaves even alone.',
      trace: { columns: ['Symbol', 'Lookup', 'New state'],
        rows: [['1', 'step["even"]["1"]', 'odd'], ['1', 'step["odd"]["1"]', 'even'], ['0', 'step["even"]["0"]', 'even']], selected: [1, 1] },
      practice: 'math-discrete-keypad-lab'
    }
  }
}

export const mathNavigation = {
  linear: {
    applicationName: 'the display-grid application',
    applicationGoal: 'Combine two coordinate transforms into one rule that applies them in the correct order.',
    explanationLabel: 'See why matrix order matters',
    checkLabel: 'Check matrix order',
    diagnosticLabel: 'Check row and column indexing',
    readinessGuide: 'python-matrix',
    starts: [
      ['Start with signed numbers and simple arithmetic. The lesson introduces vectors and list positions. No Python experience required.', 'python-coordinates'],
      ['Know how to multiply matching coordinates and add the products. This lesson uses that dot product once per row.', 'python-matrix'],
      ['Know how a matrix turns one input vector into an output. Here the output of the first rule becomes the input of the second.', 'python-matrix'],
      ['Know that the columns of a matrix are where the unit arrows land. This lesson reads area and orientation from those two columns.', 'python-matrix'],
      ['Be able to compute a determinant and a matrix–vector product. Here you reverse a rule and use it to solve a system.', 'python-matrix'],
      ['Be able to set a determinant to zero and apply a matrix to a vector. Here you find the arrows a matrix only stretches and repeat the rule in a loop.', 'python-matrix'],
      ['Be able to take a dot product and solve a 2 × 2 system with an inverse. Here a few sums over the readings give the best-fit line.', 'python-matrix']
    ]
  },
  calculus: {
    applicationName: 'the survey cart application',
    applicationGoal: 'Estimate signed displacement from a survey cart’s unevenly spaced velocity readings.',
    explanationLabel: 'See how interval widths give displacement',
    checkLabel: 'Check interval width and sign',
    diagnosticLabel: 'Check running totals in Python',
    readinessGuide: 'python-intervals',
    starts: [
      ['Start with subtraction and division. The lesson introduces units, the position graph, and average velocity. No Python experience required.', 'python-readings'],
      ['Be able to divide a position change by elapsed time. Here you will shrink the interval and compare the resulting rates.', 'python-readings'],
      ['Read time in seconds and signed velocity in metres per second. This lesson gets a displacement in metres from each neighboring pair.', 'python-intervals'],
      ['Know the velocity of the s = t² cart at 2 s from the secant lesson. Here that rate predicts nearby positions.', 'python-readings'],
      ['Be able to make a tangent-line prediction and keep a running total. Here a loop repeats the prediction step after step.', 'python-intervals'],
      ['Be able to add trapezoid strips into a running total. Here you divide the next strip by its width and get the rate back.', 'python-intervals'],
      ['Know the tangent-line prediction and the halving search window. Here both find the time when a model reaches a target.', 'python-readings']
    ]
  },
  discrete: {
    applicationName: 'the door-controller application',
    applicationGoal: 'Decide whether a door controller’s event log is accepted, including logs that reach a missing transition.',
    explanationLabel: 'See how a machine accepts or rejects input',
    checkLabel: 'Check a state-machine trace',
    diagnosticLabel: 'Check nested dictionary lookups',
    readinessGuide: 'python-transitions',
    starts: [
      ['Start with statements that are true or false. The lesson introduces truth tables and Python’s and, or, and not. No Python experience required.', 'python-conditions'],
      ['Be able to evaluate a compound condition. An invariant is a condition on a loop’s variables that stays true after every pass.', 'python-search-window'],
      ['Know how a loop updates a variable from its previous value. Here each update looks up the next state in a table.', 'python-transitions'],
      ['Be able to list the rows of a truth table. Here you count rows, codes and orderings without listing them.', 'python-conditions'],
      ['Know how an invariant is kept by every pass of a loop. Induction uses the same argument to prove a statement for every n.', 'python-search-window'],
      ['Be able to count with the product rule. Here you count groups where order does not matter.', 'python-conditions'],
      ['Be able to divide whole numbers. Here you keep only the remainder and see Python’s // and % agree with it.', 'python-transitions'],
      ['Be able to write an induction proof. Here a rule defines each term and induction proves a formula for it.', 'python-search-window'],
      ['Know how a loop carries state through a dictionary. Here a queue and a dictionary of distances explore a graph.', 'python-transitions'],
      ['Be able to run breadth-first search with a queue. Here a queue of tasks with nothing left to wait for builds an order.', 'python-transitions'],
      ['Be able to find a remainder with % and count patterns with the product rule. Here a fixed number of bits makes every sum a remainder modulo 2ⁿ.', 'python-transitions'],
      ['Be able to write numbers in binary and fill in a truth table. Here the truth table runs on every bit of a number at once.', 'python-conditions'],
      ['Be able to sort a list and read the item in its middle. Here the middle of sorted timings, and of each half, summarises noisy measurements.', 'python-sorted-middle']
    ]
  }
}

const indexing = ['lists-index', 'Read how Python counts list positions']
const dictionaries = ['text-dict', 'Read how Python looks up a dictionary entry']
const accumulation = ['loops-total', 'Read how a loop keeps a running total']

const intervalUpdate = [
  'start_s, start_v = readings[i - 1]',
  'end_s, end_v = readings[i]',
  'width_s = end_s - start_s',
  'change_m = width_s * (start_v + end_v) / 2',
  'total_m += change_m',
]

const sampledVelocity = {
  code: [
    'readings = [[0, -2], [1, 0], [4, 2]]',
    'total_m = 0',
    'for i in range(1, len(readings)):',
    ...intervalUpdate.map(line => '    ' + line),
    '    print(width_s, change_m, total_m)',
  ].join('\n'),
  observed: '1 -1.0 -1.0\n3 3.0 2.0',
  caption: 'Each output line shows width (s), signed contribution (m), then running total (m).'
}

export const mathCodeNotes = {
  'math-vector-arithmetic': {
    cue: ['a[0] and a[1]', 'Read the horizontal and vertical parts of a, in that order.'],
    label: 'See how Python reads the second coordinate',
    explanation: 'For a = [3, −2], a[0] reads 3 and a[1] reads −2. Python starts counting positions at zero. The scaling line multiplies each component separately and puts the results back in the same order.',
    python: indexing
  },
  'math-linear-scale-opening': {
    cue: ['[horizontal, vertical]', 'move[0] reads the first component. move[1] reads the second.'],
    label: 'See how Python reads the second coordinate',
    prompt: 'Predict both results for move = [0, 3] and factor = 2. What should the new vertical component be? What will it be if both lines read move[0]?',
    run: {
      label: 'Run coordinate comparison',
      code: [
        'move = [0, 3]',
        'factor = 2',
        'print("Read index 0 twice:", [move[0] * factor, move[0] * factor])',
        'print("Read both positions:", [move[0] * factor, move[1] * factor])',
      ].join('\n'),
      observed: 'Read index 0 twice: [0, 0]\nRead both positions: [0, 6]',
      caption: 'This example runs separately from your editor.',
      explanation: 'Both horizontal products are zero. The first version reads that same zero for the vertical product. Index 1 holds 3, so reading it gives 3 × 2 = 6 in the vertical slot.'
    },
    python: indexing
  },
  'math-matrix-rows': {
    cue: ['matrix[r][c] * vector[c]', 'Read weight c from row r, then multiply it by coordinate c of the input.'],
    highlight: 'matrix[r][c] * vector[c]',
    label: 'Trace an entry into the output',
    prompt: 'Find matrix[1][1] in the table. Which input does it multiply, and which output slot receives the product?',
    trace: mathGuides.linear['python-matrix'].trace,
    explanation: 'matrix[1] selects the second row [0, −1]. matrix[1][1] picks −1 in that row, and vector[1] supplies 3. Its product is −3. The same row also contributes 0 × 4, so the returned list has −3 at index 1. Row 0 produces the entry at index 0 separately.',
    loop: {
      ...mathGuides.linear['python-matrix'].example,
      label: 'Run the plain loop',
      caption: 'The inner loop adds the same products that sum reads for each row. The outer loop appends each row’s total in the order that the outer list expression builds its entries.'
    },
    python: indexing,
    reading: ['math-compose-order', 'See why transformation order matters']
  },
  'math-linear-row-lab': {
    cue: ['row = rule[0]', 'This picks one row. row[0] and row[1] then read its two weights.'],
    label: 'See how one row produces one coordinate',
    explanation: 'In the sample, rule[0] is [2, 3] and the move is [4, 1]. The first coordinate combines this row’s two products, 2 × 4 and 3 × 1. That gives 11. To trace the other coordinate, start with the other row and keep the same move.',
    python: indexing
  },
  'math-compose-order': {
    cue: ['transform(h, transform(s, v))', 'The inner call scales v. Its result becomes the move passed to the outer shear.'],
    label: 'Compare the two orders',
    prompt: 'Start at (1, 3). Predict the intermediate move and the final move for each order. When does doubling x also double the contribution from y?',
    explanation: 'Scale first to get (2, 3), then add 3 to x to get (5, 3). Shear first to get (4, 3), then double that x to get (8, 3). Only the second order doubles the already-added 3.',
    reading: ['math-compose-order', 'See why transformation order matters']
  },
  'math-signed-accumulation': {
    cue: ['trap_m += width_s * (start + end) / 2', 'In the refinement example, this multiplies the average of two signed velocities by the interval width and adds the result to the running displacement.'],
    highlight: 'trap_m += width_s * (start + end) / 2',
    label: 'Step through unequal intervals',
    prompt: 'Use the three samples from the lesson, at 0 s, 1 s, and 4 s. Predict the sign of each interval’s contribution and the final displacement. Which interval has more influence?',
    run: { ...sampledVelocity, label: 'Run the sampled-velocity example' },
    excerpt: intervalUpdate.join('\n'),
    steps: [
      {
        pair: 'readings[0] and readings[1]',
        rows: [['Timestamps', '0 s → 1 s'], ['Width', '1 − 0 = 1 s'], ['Endpoint velocities', '−2 m/s and 0 m/s'], ['Signed contribution', '1 × (−2 + 0) / 2 = −1 m'], ['Running total', '0 + (−1) = −1 m']]
      },
      {
        pair: 'readings[1] and readings[2]',
        rows: [['Timestamps', '1 s → 4 s'], ['Width', '4 − 1 = 3 s'], ['Endpoint velocities', '0 m/s and +2 m/s'], ['Signed contribution', '3 × (0 + 2) / 2 = +3 m'], ['Running total', '−1 + 3 = +2 m']]
      },
    ],
    explanation: 'Here the timestamps are stored in the rows, so width_s is computed again for every pair. In the refinement example above, the intervals within one run have the same width. Both examples use the same trapezoid update.',
    python: accumulation,
    reading: ['math-signed-accumulation', 'See why a trapezoid fits straight-line velocity']
  },
  'math-calc-rectangle-lab': {
    cue: ['total_m += value * step_s', 'Add this interval’s signed displacement to the total in metres.'],
    label: 'Trace a signed contribution into the total',
    prompt: 'For the sample [2, −4, 6], with 0.5 seconds between readings, mark the two intervals and predict when the total first becomes negative.',
    trace: {
      columns: ['Interval from the first reading', 'Left velocity', 'Change', 'Total'],
      rows: [['0 s → 0.5 s', '+2 m/s', '+1 m', '1 m'], ['0.5 s → 1 s', '−4 m/s', '−2 m', '−1 m']]
    },
    explanation: 'This lab holds the left velocity constant for each interval. The final reading of 6 m/s ends the second interval. There is no later endpoint to pair with it. A trapezoid instead uses both endpoint velocities to approximate the motion between readings.',
    python: accumulation,
    reading: ['math-signed-accumulation', 'See why a trapezoid fits straight-line velocity']
  },
  'math-state-machine': {
    cue: ['state = step[state][symbol]', 'Pick the row for the current state, then the entry for this symbol, and replace state with it.'],
    highlight: 'state = step[state][symbol]',
    label: 'Trace one lookup into the next',
    prompt: 'For the input 1011, write the state before each symbol. Which row of step does the third symbol use?',
    trace: {
      columns: ['Symbol', 'Row used', 'Entry', 'New state'],
      rows: [['1', 'step["even"]', '"1"', 'odd'], ['0', 'step["odd"]', '"0"', 'odd'], ['1', 'step["odd"]', '"1"', 'even'], ['1', 'step["even"]', '"1"', 'odd']]
    },
    explanation: 'The right-hand side is evaluated first, using the old state. The assignment then replaces state, so the next symbol is looked up in the new row. The third symbol reads the odd row because the 0 before it left the machine in odd.',
    python: dictionaries,
    reading: ['math-state-machine', 'See what a state must remember']
  },
  'math-discrete-keypad-lab': {
    cue: ['visited.append(step[start][key])', 'This looks up every key in the start row. The lock’s next row depends on the state the last key produced.'],
    label: 'See why each key needs the current state',
    prompt: 'Predict both lists for keys A, B from idle: one that looks up every key in the idle row, and one that carries the state forward.',
    run: {
      label: 'Run the two lookups',
      code: [
        'step = {"idle": {"A": "armed", "B": "idle"}, "armed": {"A": "armed", "B": "open"}, "open": {"A": "open", "B": "open"}}',
        'print("Start row every time:", [step["idle"][key] for key in ["A", "B"]])',
        'state = "idle"',
        'path = []',
        'for key in ["A", "B"]:',
        '    state = step[state][key]',
        '    path.append(state)',
        'print("Carry the state:", path)',
      ].join('\n'),
      observed: "Start row every time: ['armed', 'idle']\nCarry the state: ['armed', 'open']",
      caption: 'This example runs separately from your editor.',
      explanation: 'Both versions agree on the first key. For B, the idle row says idle, but the lock is already armed, and the armed row says open. Only the carried state reaches open.'
    },
    python: dictionaries,
    reading: ['math-state-machine', 'See what a state must remember']
  }
}
