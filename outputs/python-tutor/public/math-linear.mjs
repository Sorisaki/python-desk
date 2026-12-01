import { block, choice, practice, versioned } from './studio-defs.mjs'

export const codingTask = (id, skill, objective, kind, title, prompt, starter, solution, cases, hints, takeaway) =>
  practice(id, skill, kind, title, {
    objective, prompt, starter, solution, hints,
    tests: cases.map(([fn, args, want, label]) => ({ fn, args, want, label, category: 'return' })),
    study: { sample: 0, takeaway, feedback: cases.map(row => row[4]) }
  })

export function mathBlock(id, name, prose, code, observed, checkpoint, teaching) {
  const item = { ...choice(id + '-checkpoint', id, ...checkpoint), mistakes: teaching?.mistakes }
  return { ...block(id, name, prose, { code, observed }, item), teaching }
}

export function mathCheck(id, title, skill, objective, ...question) {
  return versioned(id, { title, chapter: skill, items: [choice(id + '-item', objective, ...question)] })
}

const skill = 'math-linear'
const vectors = 'math-vector-arithmetic', rows = 'math-matrix-rows', order = 'math-compose-order'
const matvec = 'def transform(matrix, vector):\n    return [sum(matrix[r][c] * vector[c] for c in range(2)) for r in range(2)]'
const moves = (bx, by) => [
  'a = [3, -2]',
  'b = [' + bx + ', ' + by + ']',
  '',
  'combined = [a[0] + b[0], a[1] + b[1]]',
  'scaled = [-2 * a[0], -2 * a[1]]',
  'dot = a[0] * b[0] + a[1] * b[1]',
  '',
  'print(combined)',
  'print(scaled)',
  'print(dot)'
].join('\n')
const blocks = [
  mathBlock(vectors, 'Work with coordinate pairs and dot products', [
    'Imagine drawing a route on a square grid. The move (3, −2) says go three squares right and two down. Draw the same arrow from (5, 4) and it ends at (8, 2). The point (5, 4) is a location. The vector (3, −2) tells you what to change from that location.',
    'Try a smaller pair first. Follow (2, 1) with (1, −2). The horizontal parts add to 3, and the vertical parts add to −1. The combined move is (3, −1). Multiplying each part of (1, −2) by −2 gives (−2, 4). Both signs reverse and both magnitudes double.',
    'A dot product combines two vectors into one number. With (2, 1) and (1, −2), the horizontal product is 2 and the vertical product is −2. Their sum is zero. In the runnable example, use the same steps on two new moves.',
    'In the Python example, a[0] reads the first entry of a and a[1] reads the second. Read each assignment from right to left: calculate the expression, then store its answer under the name on the left.'
  ], moves(-1, 4),
  '[2, 2]\n[-6, 4]\n-11',
  ['What is the dot product of (2, 3) and (4, −1)?', ['5', '11', '(8, −3)'], 0, 'The products are 8 and −3. Their sum is 5, a single number.'],
  { predict: 'Predict the three lines on paper. For each one, say whether the result should be a pair or one number. Then run the example and open the trace.',
    columns: ['Operation', 'Horizontal term', 'Vertical term', 'Result'],
    rows: [['Add the moves', '3 + (−1) = 2', '−2 + 4 = 2', '(2, 2)'], ['Scale the first move', '−2 × 3 = −6', '−2 × (−2) = 4', '(−6, 4)'], ['Take the dot product', '3 × (−1) = −3', '−2 × 4 = −8', '−11']],
    mistakes: { 1: 'Keep the minus sign on the second product. It reduces the sum by 3.', 2: 'Those are the two products. A dot product adds them into one number.' },
    experiment: { prompt: 'Only b changes. Before running, predict which lines can change and which line reads only a.', inputs: [
      { id: 'opposite', label: 'b = [−3, 2] · opposite move', code: moves(-3, 2), observed: '[0, 0]\n[-6, 4]\n-13', explanation: 'The moves cancel when added. The dot product adds −9 and −4. The scaled move is unchanged because that line uses only a.' },
      { id: 'zero', label: 'b = [0, 0] · zero move', code: moves(0, 0), observed: '[3, -2]\n[-6, 4]\n0', explanation: 'Adding zero leaves both entries of a intact. Multiplying by zero makes both dot-product terms zero. Scaling still uses only a.' }
    ] },
    reflection: { question: 'Can the dot product be zero without a zero vector?', answer: 'Yes. With (3, −2) and (2, 3), the contributions are 6 and −6. Both vectors describe real moves, and the weighted contributions cancel.' } }),
  mathBlock(rows, 'Read the shape and apply each matrix row', [
    'A matrix is a rectangular array. Shape is rows × columns. [[2, 1], [0, −1]] has two rows and two columns. A column vector is a vertical stack of input coordinates. In Python we store that column as a flat list and the matrix as a list of rows.',
    'One row produces one output coordinate by taking its dot product with the input. A 3 × 2 matrix can read two coordinates and return three. It cannot read three without a different rule.'
  ], matvec + '\nprint(transform([[2, 1], [0, -1]], [4, 3]))', '[11, -3]',
  ['A 2 × 3 matrix multiplies a column vector. How many inputs and outputs?', ['2 in, 3 out', '3 in, 2 out', '3 in, 3 out'], 1, 'Each of the two rows needs three inputs and delivers one output.'],
  { predict: 'For (4, 3), predict the output of each row. Which row can ignore the horizontal coordinate?',
    columns: ['Output slot', 'Weights', 'Products and sum'],
    rows: [['First coordinate', '(2, 1)', '2 × 4 + 1 × 3 = 11'], ['Second coordinate', '(0, −1)', '0 × 4 − 1 × 3 = −3']],
    mistakes: { 0: 'Rows count the outputs. Columns count the inputs each row reads.', 2: 'Three weights in each row do not make three rows. There are only two output slots.' },
    reflection: { question: 'What if just the horizontal input changes to zero?', answer: 'The first output becomes 3. The second stays at −3 because its horizontal weight is already zero. Testing one changed input can reveal which row depends on it.' } }),
  mathBlock(order, 'Compose two transformations in application order', [
    'Let S double x and leave y fixed, and H shear horizontally by adding y to x. On a column vector v, “S then H” means H(Sv), written (HS)v. A product AB is defined when the column count of A equals the row count of B. The output has the row count of A and the column count of B.',
    'For any output position (row i, column j) in HS, dot row i of H with column j of S. That column of S describes where S sends the jth unit arrow. The product column is where H sends that result. Because the rules combine input coordinates by weighted sums, the same columns also describe the combined transformation of every input.'
  ], matvec + '\ns = [[2, 0], [0, 1]]\nh = [[1, 1], [0, 1]]\nv = [1, 3]\nprint(transform(h, transform(s, v)))\nprint(transform(s, transform(h, v)))\nprint(h[0][0] * s[0][1] + h[0][1] * s[1][1])',
  '[5, 3]\n[8, 3]\n1',
  ['For column vectors, apply translation-free rule P first and rule Q second. Which expression shows the combined rule?', ['PQ', 'QP', 'P + Q'], 1, 'The expression is Q(Pv), so the matrix next to the column vector acts first.'],
  { predict: 'Before revealing the trace, predict the two outputs for (1, 3). Also compute the top-right entry of HS from row one of H and column two of S.',
    columns: ['Order', 'Input', 'After first rule', 'Final output'],
    rows: [['Scale → shear', '(1, 3)', '(2, 3)', '(5, 3)'], ['Shear → scale', '(1, 3)', '(4, 3)', '(8, 3)']],
    mistakes: { 0: 'In PQv, Q is next to v and takes the original vector first.', 2: 'Addition combines weights. Here the second rule consumes the first rule’s output.' },
    reflection: { question: 'What single input would let both orders appear correct?', answer: 'Try (1, 0). There is no vertical component to add, so shearing has no effect. To test the order, use a nonzero vertical component and compare the intermediate steps.' } })
]

const pair = (fn, args, want, label, next) => [fn, args, want, label, next]
const openingLab = codingTask('math-linear-scale-opening', skill, vectors, 'lab', 'Scale a grid move',
  'Complete scale_move(move, factor). move is [horizontal, vertical] in grid squares. factor is an integer. Return a two-entry list with both coordinates multiplied by factor, in the original axis order. Before editing, predict what a negative factor does to each of two different coordinates.',
  'def scale_move(move, factor):\n    horizontal = move[0] * factor\n    vertical = move[0] * factor\n    return [horizontal, vertical]',
  'def scale_move(move, factor):\n    return [move[0] * factor, move[1] * factor]',
  [pair('scale_move', [[2, -5], -3], [-6, 15], 'Scale both axes', 'Use the second entry for the vertical result. Its two negative signs multiply to a positive.'),
   pair('scale_move', [[-7, 3], 0], [0, 0], 'Zero scale', 'Both products equal zero, regardless of the original signs.'),
   pair('scale_move', [[0, 4], 2], [0, 8], 'Vertical movement only', 'A zero horizontal input should not erase the vertical component.')],
  ['Trace the starting value of each coordinate on its own.', 'Read move[0] for the horizontal product and move[1] for the vertical product.'],
  'Reading index 0 twice copies the horizontal movement into both axes. A vertical-only input reveals that even when the horizontal product is right.')
const lab = codingTask('math-linear-row-lab', skill, rows, 'lab', 'Apply a grid rule row by row',
  'A fictional plotter stores a 2 × 2 integer rule as two rows and a move as [x, y]. Return a list of two integer coordinates. The first output is the dot product of row 0 with the move, and the second uses row 1. Inputs always have this shape. Predict what happens with a zero move, then complete the second row.',
  'def map_move(rule, move):\n    x, y = move\n    row = rule[0]\n    return [row[0] * x + row[1] * y, 0]',
  'def map_move(rule, move):\n    x, y = move\n    return [row[0] * x + row[1] * y for row in rule]',
  [pair('map_move', [[[2, 3], [-1, 2]], [4, 1]], [11, -2], 'Two different rows', 'Use −1 × 4 + 2 × 1 for the second row.'),
   pair('map_move', [[[2, 3], [-1, 2]], [0, 0]], [0, 0], 'Zero move', 'Each product with a zero input is zero.'),
   pair('map_move', [[[0, 1], [1, 0]], [7, 2]], [2, 7], 'Swap coordinates', 'A single 1 selects one coordinate from each row.')],
  ['Make a separate output slot for the second row.', 'Each slot needs both coordinates. Write the two products before adding.'],
  'A row can pick, mix, or negate coordinates. A zero move alone cannot distinguish a correct second row from a hardcoded zero.')

const application = codingTask('math-linear-compose-display', skill, order, 'application', 'Compose two display-grid transforms',
  'A fictional exhibit first maps coordinates from a drawing grid to a panel grid, then from the panel grid to a projector. Write compose_display(first, second). Both arguments are lists of rows containing small integers. If either shape differs from 2 × 2 (including ragged or empty), return None. Otherwise return one 2 × 2 matrix as a list of two row lists. On a column vector v it must produce second(first(v)). No offsets enter this model.',
  'def compose_display(first, second):\n    pass',
  'def compose_display(first, second):\n    for matrix in [first, second]:\n        if len(matrix) != 2 or any(len(row) != 2 for row in matrix):\n            return None\n    result = []\n    for r in range(2):\n        row = []\n        for c in range(2):\n            row.append(second[r][0] * first[0][c] + second[r][1] * first[1][c])\n        result.append(row)\n    return result',
  [pair('compose_display', [[[0, 1], [1, 0]], [[3, 0], [0, 1]]], [[0, 3], [1, 0]], 'Swap then stretch', 'Send the x unit arrow through both operations, then place it in the first output column.'),
   pair('compose_display', [[[1, -2], [0, 1]], [[2, 0], [1, 1]]], [[2, -4], [1, -1]], 'Signed shear', 'Dot the second row of the later rule with the second column of the earlier rule.'),
   pair('compose_display', [[[1, 0], [0, 1]], [[3, 1], [-2, 2]]], [[3, 1], [-2, 2]], 'Identity first', 'Check that each input column gets exactly one output column.'),
   pair('compose_display', [[[1], [2, 3]], [[1, 0], [0, 1]]], null, 'Ragged first matrix', 'Validate both row lengths before looking up an entry.'),
   pair('compose_display', [[[1, 0], [0, 1]], []], null, 'Empty second matrix', 'Validate both arguments, including their row counts.')],
  ['Which rule acts directly on the original vector?', 'Label each row of the later rule and each column of the earlier one. Those labels tell you where to put their dot product.'],
  'The swap and the stretch expose a reversal. For the first unit arrow, swapping moves it onto the vertical axis before stretching, so the horizontal stretch leaves its length alone.')

const diagnostic = codingTask('math-linear-python-column', skill, order, 'diagnostic', 'Python readiness · total one column',
  'Given a list of rows with at least two integer entries each, return the sum of the second entry across all rows. Empty input gives 0.',
  'def total_second(rows):\n    pass', 'def total_second(rows):\n    return sum(row[1] for row in rows)',
  [pair('total_second', [[[14, 3], [9, -5], [12, 7]]], 5, 'All rows contribute', 'Trace the second entry of each row.'),
   pair('total_second', [[]], 0, 'Empty rows', 'The total starts at zero.'),
   pair('total_second', [[[5, 0, 7]]], 0, 'One wider row', 'The second entry is at index 1 even when the row has more columns.')],
  ['Distinguish a row from an entry within it.', 'Use index 1 for each row and add those values.'], 'Initialize once or sum one selected entry per row.')

const diagnostic2 = codingTask('math-linear-python-diagonal', skill, order, 'diagnostic', 'Python readiness · total a diagonal',
  'Given a square list of integer row lists of any size, return the sum of entries whose row and column index are equal. Empty input gives 0.',
  'def total_diagonal(rows):\n    pass', 'def total_diagonal(rows):\n    return sum(row[i] for i, row in enumerate(rows))',
  [pair('total_diagonal', [[[3, 10], [-9, 4]]], 7, 'Different columns', 'Use row 0 column 0, then row 1 column 1.'),
   pair('total_diagonal', [[[-1, 8, 6], [1, 0, 2], [7, 3, -3]]], -4, 'Three rows', 'Include the last diagonal entry and its sign.'),
   pair('total_diagonal', [[]], 0, 'Empty table', 'Return the zero total without indexing.')],
  ['The column number advances with the row number.', 'Visit each row by index and reuse that index within the row.'], 'This diagonal requires a different column in each row.')

const check = mathCheck('math-linear-order-check', 'Math readiness · choose transform order', skill, order,
  'A drawing tool first doubles the horizontal coordinate (S), then adds y to x (H). With a column-vector input (2, 1), which product and output are correct?',
  ['HS and (5, 1)', 'SH and (6, 1)', 'HS and (6, 1)'], 0,
  'Scaling gives (4, 1), then shearing adds 1. The combined matrix is HS because S acts on the input first.')
const check2 = mathCheck('math-linear-order-columns', 'Math readiness · trace a product column', skill, order,
  'P sends the horizontal unit arrow to (0, 1). Then Q sends (x, y) to (x + 2y, y). What is column one of the combined matrix?',
  ['(1, 0)', '(0, 1)', '(2, 1)'], 2, 'A product column is where the combined rule sends a unit arrow. Pass (0, 1) through Q to get (2, 1).')

export const linear = {
  id: 'linear', title: 'Linear Algebra', skill, summary: 'Use vectors and small matrices to predict and compose coordinate rules.',
  blocks, openingLab, lab, application, diagnostics: [diagnostic, diagnostic2], checks: [check, check2],
  mathObjective: order, pythonObjectives: ['lists-index', 'py-combine-trace'],
  pythonEvidence: [{ key: 'py-combine-order-inflation@1@original', objective: 'py-combine-trace' }],
  mathNeeds: 'Choose the order of two rules on a column vector.',
  pythonNeeds: 'Read values from nested rows and combine them in a running result.',
  pythonBridge: {
    heading: 'Index a row and accumulate a column',
    prose: ['A nested list stores a list in each outer position. rows[0] picks the first row. rows[0][1] asks for the second entry in that row.', 'To add the second column, select index 1 on every visit and add it to a total that begins before the loop. Think of the outer loop moving down, while the index within each row stays fixed.'],
    example: { code: 'rows = [[5, -1], [2, 4], [9, 0]]\ntotal = 0\nfor row in rows:\n    total += row[1]\nprint(total)', observed: '3' },
    prompt: 'Predict the total after the first and second row. What does the loop return as a total if there are no rows?',
    answer: 'The total is −1 after the first row, 3 after the second, and 3 after the third. With no rows the total stays at its initial 0. A good trace shows which indices vary and where earlier contributions survive.'
  },
  reading: {
    [vectors]: { heading: 'What a pair measures', prose: ['The point (3, −2) marks a location from the grid origin. The same pair names a move from any starting point. From (8, 1), that move arrives at (11, −1). Coordinate addition works because each axis keeps its own running displacement.', 'A dot product combines components into one result. With the weights (1, 1), the result is x + y. With (1, −1), it is x − y. These are different linear rules on the same input.'], prompt: 'Build a nonzero vector whose dot product with (2, 1) is zero.', answer: 'Try (1, −2). The two contributions 2 and −2 cancel. Check that the vector itself is nonzero and that its products use matching axes.', source: ['Georgia Tech · Vectors', 'https://textbooks.math.gatech.edu/ila/vectors.html'] },
    [rows]: { heading: 'Count inputs across and outputs down', prose: ['A row with weights (2, −1, 0) requires three entries. If the input is (4, 3, 9), the row gives 8 − 3 + 0 = 5. To get a second output, add another row with three slots. Two rows of three weights have shape 2 × 3.', 'The shape rule is a contract before any arithmetic. It prevents losing a term when a row and its input differ in length. Test one zero vector and one input that changes only the last coordinate.'], prompt: 'Can a 2 × 3 matrix feed into another 2 × 3 matrix, with both applied to column vectors?', answer: 'The first gives two outputs and the second needs three inputs. A valid pipeline would need a second rule with two columns. State both counts in your explanation.', source: ['Georgia Tech · Matrix transformations', 'https://textbooks.math.gatech.edu/ila/matrix-transformations.html'] },
    [order]: { heading: 'Why the first rule sits on the right', prose: ['Under the column-vector convention, B(Av) is written (BA)v. To build BA by columns, ask where A sends each of the two unit arrows and then apply B to both results. To build one entry, take the relevant output row of B and the relevant column of A.', 'In the lesson, the vertical unit arrow stays vertical under S, then H sends it to (1, 1). Reversing the order gives (2, 1). A test with y = 0 would let both orders agree, so choose a nonzero vertical input to see the difference.'], prompt: 'Can you find an input where the two unequal products HS and SH still give the same result?', answer: 'Use (4, 0). The shear leaves x alone when y = 0, so either order gives (8, 0). A sound explanation names the operation that becomes ineffective and gives another input where the distinction returns.', source: ['Georgia Tech · Matrix multiplication', 'https://textbooks.math.gatech.edu/ila/matrix-multiplication.html'] }
  }
}
