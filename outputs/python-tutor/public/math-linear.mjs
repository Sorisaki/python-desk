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
const area = 'math-determinant-area', undo = 'math-inverse-undo', elim = 'math-elimination'
const eigen = 'math-eigen-directions', fit = 'math-least-squares'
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
    subgoals: [
      { lines: [1, 2], label: 'Bind two displacement vectors', note: 'Lists store [horizontal, vertical] order.' },
      { lines: [4, 6], label: 'Add components, scale a, and compute dot product', note: 'Combined and scaled stay vectors; dot collapses to one scalar.' },
      { lines: [8, 10], label: 'Print all three results', note: 'Verify vector vs scalar types against your prediction.' }
    ],
    experiment: { prompt: 'Only b changes. Before running, predict which lines can change and which line reads only a.', inputs: [
      { id: 'opposite', label: 'b = [−3, 2] · opposite move', code: moves(-3, 2), observed: '[0, 0]\n[-6, 4]\n-13', explanation: 'The moves cancel when added. The dot product adds −9 and −4. The scaled move is unchanged because that line uses only a.' },
      { id: 'zero', label: 'b = [0, 0] · zero move', code: moves(0, 0), observed: '[3, -2]\n[-6, 4]\n0', explanation: 'Adding zero leaves both entries of a intact. Multiplying by zero makes both dot-product terms zero. Scaling still uses only a.' }
    ] },
    reflection: { question: 'Can the dot product be zero without a zero vector?', answer: 'Yes. With (3, −2) and (2, 3), the contributions are 6 and −6. Both vectors describe real moves, and the weighted contributions cancel.' } }),
  mathBlock(rows, 'Read the shape and apply each matrix row', [
    'Suppose a plotter script feeds a 3-coordinate vector [4, 3, 1] into a 2 × 2 rule [[2, 1], [0, −1]]—or passes a 2-coordinate vector into a rule with three weights per row. One silently drops the extra coordinate; the other crashes with an IndexError. Why does a matrix’s shape act as a strict input–output contract before any multiplication runs?',
    'A matrix is a rectangular array of rows, and its shape is written rows × columns. The matrix [[2, 1], [0, −1]] has two rows and two columns. Think of a column vector as a vertical stack of input coordinates. In Python we store that column as a flat list and the matrix as a list of rows, so row r holds the weights that build output slot r.',
    'Each row produces one output coordinate by taking its dot product with the input vector. That is why the column count must match the input length: a 3 × 2 matrix has three rows of two weights, so it reads two input coordinates and returns three outputs. It cannot accept three inputs without adding a third column.',
    'Watch the boundary case where a row holds a zero weight. In [[2, 1], [0, −1]], row 1 is (0, −1), so changing the horizontal input leaves the second output completely unchanged at −3. Testing a unit move along one axis exposes which rows ignore that coordinate.'
  ], matvec + '\nprint(transform([[2, 1], [0, -1]], [4, 3]))', '[11, -3]',
  ['A 2 × 3 matrix multiplies a column vector. How many inputs and outputs?', ['2 in, 3 out', '3 in, 2 out', '3 in, 3 out'], 1, 'Each of the two rows needs three inputs and delivers one output.'],
  { predict: 'For (4, 3), predict the output of each row. Which row can ignore the horizontal coordinate?',
    columns: ['Output slot', 'Weights', 'Products and sum'],
    rows: [['First coordinate', '(2, 1)', '2 × 4 + 1 × 3 = 11'], ['Second coordinate', '(0, −1)', '0 × 4 − 1 × 3 = −3']],
    subgoals: [
      { lines: [1, 2], label: 'Compute one dot product per matrix row', note: 'Each row r loops across matching column weights and input slots.' },
      { lines: [3, 3], label: 'Apply the 2 × 2 rule to [4, 3]', note: 'Row 0 produces slot 0 (11); row 1 produces slot 1 (−3).' }
    ],
    mistakes: { 0: 'Rows count the outputs. Columns count the inputs each row reads.', 2: 'Three weights in each row do not make three rows. There are only two output slots.' },
    experiment: { prompt: 'Test rectangular shapes and mismatched input lengths before trusting a matrix shape.', inputs: [
      { id: 'rect-3x2', label: '3 × 2 matrix · 2 inputs in, 3 outputs out', code: 'def apply_any(matrix, vector):\n    return [sum(row[c] * vector[c] for c in range(len(vector))) for row in matrix]\n\nprint(apply_any([[2, 1], [0, -1], [1, 1]], [4, 3]))\nprint(apply_any([[2, 1], [0, -1]], [0, 3]))', observed: '[11, -3, 7]\n[3, -3]', explanation: 'Three rows produce three outputs from two inputs. When x becomes 0, only the first output changes because row 1 has weight 0 on x.' },
      { id: 'shape-mismatch', label: '2 × 3 rule given only 2 inputs · contract fails', code: 'def safe_apply(matrix, vector):\n    if any(len(row) != len(vector) for row in matrix):\n        return "shape mismatch"\n    return [sum(w * x for w, x in zip(row, vector)) for row in matrix]\n\nprint(safe_apply([[2, 1, 5], [0, -1, 2]], [4, 3]))\nprint(safe_apply([[2, 1, 5], [0, -1, 2]], [4, 3, 1]))', observed: 'shape mismatch\n[16, -1]', explanation: 'A 2 × 3 matrix needs three inputs per row. Checking column count against vector length catches mismatched pipelines before indexing.' }
    ] },
    reflection: { question: 'What if just the horizontal input changes to zero?', answer: 'The first output becomes 3. The second stays at −3 because its horizontal weight is already zero. Testing one changed input can reveal which row depends on it.' } }),
  mathBlock(order, 'Compose two transformations in application order', [
    'Test a graphics pipeline on the unit vector (1, 0): double x, then shear horizontally by adding y to x. Both orders give (2, 0), so they look identical! Yet feed in (1, 3) and “scale then shear” lands at (5, 3) while “shear then scale” lands at (8, 3). An axis-aligned test hides the bug because y = 0 disables the shear.',
    'Let S double x and leave y fixed, and H shear horizontally by adding y to x. On a column vector v, “S then H” means H(Sv), written (HS)v: the first rule sits closest to v on the right. A product AB is defined only when the column count of A equals the row count of B, and AB inherits the rows of A and the columns of B.',
    'For any output position (row i, column j) in HS, dot row i of H with column j of S. Column j of S records where S sends the jth unit arrow, and dotting with H computes where H sends that image. Because both rules are linear, tracking just the unit arrows determines the composed matrix for every vector—even though two arbitrary rules rarely commute unless they scale along the same axes or rotate in the plane.'
  ], matvec + '\ns = [[2, 0], [0, 1]]\nh = [[1, 1], [0, 1]]\nv = [1, 3]\nprint(transform(h, transform(s, v)))\nprint(transform(s, transform(h, v)))\nprint(h[0][0] * s[0][1] + h[0][1] * s[1][1])',
  '[5, 3]\n[8, 3]\n1',
  ['For column vectors, apply translation-free rule P first and rule Q second. Which expression shows the combined rule?', ['PQ', 'QP', 'P + Q'], 1, 'The expression is Q(Pv), so the matrix next to the column vector acts first.'],
  { predict: 'Before revealing the trace, predict the two outputs for (1, 3). Also compute the top-right entry of HS from row one of H and column two of S.',
    columns: ['Order', 'Input', 'After first rule', 'Final output'],
    rows: [['Scale → shear', '(1, 3)', '(2, 3)', '(5, 3)'], ['Shear → scale', '(1, 3)', '(4, 3)', '(8, 3)']],
    subgoals: [
      { lines: [1, 2], label: 'Define single-rule matrix application', note: 'Computes Mv for a 2 × 2 row-major matrix.' },
      { lines: [3, 5], label: 'Specify scale s, shear h, and test vector v', note: 'v has nonzero y so shearing changes x.' },
      { lines: [6, 7], label: 'Compare H(Sv) against reversed S(Hv)', note: 'Inner call executes first; results differ on (1, 3).' },
      { lines: [8, 8], label: 'Verify top-right entry of HS', note: 'Dot row 0 of H with column 1 of S.' }
    ],
    mistakes: { 0: 'In PQv, Q is next to v and takes the original vector first.', 2: 'Addition combines weights. Here the second rule consumes the first rule’s output.' },
    experiment: { prompt: 'Test which inputs mask order reversal and whether two rules ever commute.', inputs: [
      { id: 'y-zero-hides', label: 'v = [1, 0] · axis input masks non-commutativity', code: matvec + '\ns = [[2, 0], [0, 1]]\nh = [[1, 1], [0, 1]]\nfor v in [[1, 0], [0, 1]]:\n    print(v, transform(h, transform(s, v)), transform(s, transform(h, v)))', observed: '[1, 0] [2, 0] [2, 0]\n[0, 1] [1, 1] [2, 1]', explanation: 'With y = 0 both orders print [2, 0], hiding the order mistake. Testing e₂ = [0, 1] immediately exposes [1, 1] vs [2, 1].' },
      { id: 'commuting-pair', label: 'Two diagonal scales · special commuting case', code: matvec + '\na = [[2, 0], [0, 3]]\nb = [[5, 0], [0, -1]]\nv = [1, 3]\nprint(transform(b, transform(a, v)), transform(a, transform(b, v)))', observed: '[10, -9] [10, -9]', explanation: 'Pure axis stretches commute because x and y never mix. Adding any off-diagonal shear breaks commutativity.' }
    ] },
    reflection: { question: 'What single input would let both orders appear correct?', answer: 'Try (1, 0). There is no vertical component to add, so shearing has no effect. To test the order, use a nonzero vertical component and compare the intermediate steps.' } }),
  mathBlock(area, 'Measure how a matrix scales area', [
    'Draw the unit square with corners (0, 0), (1, 0), (1, 1) and (0, 1). Its two edges from the origin are the unit arrows e₁ and e₂. A matrix sends those arrows to its two columns, so the square lands on a parallelogram whose edges are the columns. For [[a, b], [c, d]] the edges are (a, c) and (b, d).',
    'The number ad − bc is the determinant, written det A. Its size is the area of that parallelogram, and every region in the plane has its area multiplied by the same factor. Its sign records orientation. A positive determinant keeps the turn from e₁ to e₂ anticlockwise. A negative one turns the square over, like a reflection.',
    'Try four rules. Doubling x gives det 2. The shear that adds y to x gives det 1: it slants the square without changing its area. Reflecting in the x-axis gives det −1. The matrix [[1, 2], [2, 4]] gives 4 − 4 = 0. Its second column is twice its first, so both edges lie on one line and the square is flattened.',
    'Areas scale one rule at a time. Applying S and then H multiplies area by det S and then by det H, so det(HS) = det H × det S. The example checks this on the scale-then-shear pair from the previous lesson.'
  ], 'def det(m):\n    return m[0][0] * m[1][1] - m[0][1] * m[1][0]\n\ns = [[2, 0], [0, 1]]\nh = [[1, 1], [0, 1]]\nflip = [[1, 0], [0, -1]]\nflat = [[1, 2], [2, 4]]\nfor m in [s, h, flip, flat]:\n    print(det(m))\nhs = [[2, 1], [0, 1]]\nprint(det(hs), det(h) * det(s))',
  '2\n1\n-1\n0\n2 2',
  ['What is the determinant of [[3, 1], [2, 4]], and what does it tell you?', ['10, so every area is multiplied by 10', '14, so every area is multiplied by 14', '10, so the rule turns the square over'], 0,
    'ad − bc = 3 × 4 − 1 × 2 = 10. It is positive, so orientation is kept and every area grows by a factor of 10.'],
  { predict: 'Predict each determinant before running. Which matrix keeps area but turns the square over, and which flattens it?',
    columns: ['Matrix', 'ad', 'bc', 'det = ad − bc', 'Unit square becomes'],
    rows: [['s = [[2, 0], [0, 1]]', '2', '0', '2', 'Twice as wide, area 2'], ['h = [[1, 1], [0, 1]]', '1', '0', '1', 'Slanted, area still 1'],
      ['flip = [[1, 0], [0, −1]]', '−1', '0', '−1', 'Turned over, area 1'], ['flat = [[1, 2], [2, 4]]', '4', '4', '0', 'A segment, area 0']],
    subgoals: [
      { lines: [1, 2], label: 'Compute ad − bc for a 2 × 2 matrix', note: 'Main-diagonal product minus off-diagonal product.' },
      { lines: [4, 9], label: 'Evaluate stretch, shear, flip, and collapse', note: 'Compare sign (orientation) and magnitude (area scale).' },
      { lines: [10, 11], label: 'Check multiplicativity det(HS) = det(H) × det(S)', note: 'Area scale factors multiply across composition.' }
    ],
    mistakes: { 1: 'The determinant subtracts the cross product: 12 − 2. Adding gives 14.', 2: 'Only a negative determinant turns the square over. Here det is +10.' },
    experiment: { prompt: 'Break two common guesses: does a matrix with no zeros ever have det = 0, and what happens when two reflections compose?', inputs: [
      { id: 'nonzero-det-zero', label: 'No zero entries yet det = 0 · proportional columns', code: 'def det(m):\n    return m[0][0] * m[1][1] - m[0][1] * m[1][0]\n\nm = [[2, 6], [1, 3]]\nv1, v2 = [3, -1], [0, 0]\nprint(det(m))\nprint([m[0][0]*v1[0] + m[0][1]*v1[1], m[1][0]*v1[0] + m[1][1]*v1[1]])', observed: '0\n[0, 0]', explanation: 'Every entry of [[2, 6], [1, 3]] is nonzero, yet column 2 is 3 times column 1 so ad − bc = 0 and nonzero input [3, −1] collapses to [0, 0].' },
      { id: 'two-flips', label: 'Two reflections (det −1 each) restore orientation', code: 'def det(m):\n    return m[0][0] * m[1][1] - m[0][1] * m[1][0]\n\nfx = [[1, 0], [0, -1]]\nfy = [[-1, 0], [0, 1]]\nboth = [[-1, 0], [0, -1]]\nprint(det(fx), det(fy), det(both))', observed: '-1 -1 1', explanation: 'Each reflection reverses orientation (det = −1). Composing both multiplies (−1) × (−1) = +1, a half-turn rotation.' }
    ] },
    reflection: { question: 'Can a matrix with no zero entries have determinant zero?', answer: 'Yes. In [[1, 2], [2, 4]] both ad and bc equal 4. The second column (2, 4) is twice the first column (1, 2), so the two edges of the square fall on the same line and enclose no area.' } }),
  mathBlock(undo, 'Undo a rule with its inverse matrix', [
    'An inverse undoes a rule. If A sends v to w, then A⁻¹ sends w back to v, so A⁻¹A is the identity I = [[1, 0], [0, 1]], the rule that changes nothing. The shear H adds y to x. To undo it, subtract y from x: H⁻¹ = [[1, −1], [0, 1]]. Multiply the two and you get I.',
    'For A = [[a, b], [c, d]] with det A ≠ 0, swap the diagonal entries, negate the other two and divide every entry by the determinant: A⁻¹ = (1 ÷ det A) × [[d, −b], [−c, a]]. When det A = 0 there is no inverse. The flattening matrix [[1, 2], [2, 4]] sends both (2, 0) and (0, 1) to (2, 4), so no rule could tell which input to give back.',
    'An inverse solves a system. To find u with Au = b, apply A⁻¹ to b. For 2x + y = 7 and x − y = 2, A = [[2, 1], [1, −1]] and det A = −2 − 1 = −3. The inverse has thirds in it, so the example multiplies b by the swapped-and-negated matrix first and divides by −3 only at the end. Every step stays in whole numbers until that division. It returns u = (3, 1), and multiplying by A gives back (7, 2).',
    'To undo two rules, remove the last one first. The combined rule HS applies S first, so its inverse is S⁻¹H⁻¹. You take off shoes before socks for the same reason.'
  ], 'def det(m):\n    return m[0][0] * m[1][1] - m[0][1] * m[1][0]\n\ndef adjust(m):\n    (a, b), (c, d) = m\n    return [[d, -b], [-c, a]]\n\ndef apply(m, v):\n    return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]\n\na = [[2, 1], [1, -1]]\nprint(det(a), adjust(a))\ntop = apply(adjust(a), [7, 2])\nu = [n / det(a) for n in top]\nprint(top, u)\nprint(apply(a, u))\nprint(det([[1, 2], [2, 4]]))',
  '-3 [[-1, -1], [-1, 2]]\n[-9, -3] [3.0, 1.0]\n[7.0, 2.0]\n0',
  ['Which matrix undoes [[1, 0], [3, 1]], the rule that adds 3x to y?', ['[[1, 0], [−3, 1]]', '[[1, 0], [1/3, 1]]', '[[1, 3], [0, 1]]'], 0,
    'Undo the addition by subtracting 3x from y. The formula agrees: det = 1, swap the diagonal and negate the off-diagonal entries.'],
  { predict: 'Predict the determinant of A and the swapped-and-negated matrix. Then predict u and check it against the two equations.',
    columns: ['Step', 'Calculation', 'Result'],
    rows: [['Determinant', '2 × (−1) − 1 × 1', '−3'], ['Swap and negate', '[[−1, −1], [−1, 2]]', 'Not yet divided'], ['Apply it to (7, 2)', '(−7 − 2, −7 + 4)', '(−9, −3)'],
      ['Divide by −3', '(−9 ÷ −3, −3 ÷ −3)', 'u = (3, 1)'], ['Check with A', '(2 × 3 + 1, 3 − 1)', '(7, 2)']],
    subgoals: [
      { lines: [1, 6], label: 'Define det(m) and adjugate matrix adjust(m)', note: 'Swap main diagonal and negate off-diagonal entries.' },
      { lines: [8, 12], label: 'Check det(A) != 0 before inverting', note: 'det(A) = −3 confirms A is invertible.' },
      { lines: [13, 15], label: 'Multiply adjugate by b, then divide by det(A)', note: 'Delays floating-point division until the final step.' },
      { lines: [16, 17], label: 'Verify A(u) == b and test singular det == 0', note: 'Confirms round-trip and contrasts with flat matrix.' }
    ],
    walkthrough: {
      id: 'walk-math-inverse-undo',
      title: 'Step through solving Au = b with the 2 × 2 inverse',
      purpose: 'Follow how the adjugate keeps exact integers until the single final division by det(A), and see where det = 0 blocks inversion.',
      code: [
        'a = [[2, 1], [1, -1]]',
        'd = a[0][0] * a[1][1] - a[0][1] * a[1][0]',
        'adj = [[a[1][1], -a[0][1]], [-a[1][0], a[0][0]]]',
        'top = [adj[0][0] * 7 + adj[0][1] * 2, adj[1][0] * 7 + adj[1][1] * 2]',
        'u = [n / d for n in top]'
      ],
      steps: [
        { title: 'Compute determinant d = ad − bc', line: 2,
          memory: [{ label: 'a', value: '[[2, 1], [1, -1]]' }, { label: 'd', value: '-3', tag: 'updated' }],
          note: '2×(−1) − 1×1 = −3. Because d ≠ 0, A collapses nothing and has a unique inverse.',
          predict: 'Which entries change sign in adj, and which swap places?' },
        { title: 'Build adjugate matrix adj', line: 3,
          memory: [{ label: 'd', value: '-3' }, { label: 'adj', value: '[[-1, -1], [-1, 2]]', tag: 'updated' }],
          note: 'Diagonal 2 and −1 swap; off-diagonals 1 and 1 become −1 and −1.',
          predict: 'What whole-number vector does adj × [7, 2] give before dividing by −3?' },
        { title: 'Apply adj to b = [7, 2]', line: 4,
          memory: [{ label: 'adj', value: '[[-1, -1], [-1, 2]]' }, { label: 'top', value: '[-9, -3]', tag: 'updated' }],
          note: 'Row 0 gives −7 − 2 = −9; row 1 gives −7 + 4 = −3. No rounding error yet.',
          predict: 'After dividing each component by d = −3, what is u?' },
        { title: 'Divide by d = −3 to recover u', line: 5,
          memory: [{ label: 'top', value: '[-9, -3]' }, { label: 'u', value: '[3.0, 1.0]', tag: 'updated' }],
          note: 'Check: 2(3) + 1(1) = 7 and 3 − 1 = 2. Had d been 0, this division would fail.' }
      ]
    },
    mistakes: { 1: 'Dividing by 3 does not undo adding 3x. The inverse must subtract the 3x that was added.', 2: 'That matrix adds 3y to x, a different shear. Multiply it by the original and you do not get I.' },
    experiment: { prompt: 'Test what breaks when det = 0 and what breaks when compound inverses are applied in the wrong order.', inputs: [
      { id: 'singular-collision', label: 'det = 0 · two distinct inputs collapse to [2, 4]', code: 'def apply(m, v):\n    return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]\n\nflat = [[1, 2], [2, 4]]\nprint(apply(flat, [2, 0]), apply(flat, [0, 1]))\ndet = flat[0][0] * flat[1][1] - flat[0][1] * flat[1][0]\nprint("invertible?", det != 0)', observed: '[2, 4] [2, 4]\ninvertible? False', explanation: 'Both [2, 0] and [0, 1] land on [2, 4], so no inverse function can decide which input to return—and det == 0 warns us before dividing.' },
      { id: 'reverse-undo-order', label: 'Undo HS · compare S⁻¹H⁻¹ vs H⁻¹S⁻¹', code: 'def apply(m, v):\n    return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]\n\ns_inv = [[0.5, 0], [0, 1]]\nh_inv = [[1, -1], [0, 1]]\nw = [5, 3]  # from H(S([1, 3]))\nprint("right S⁻¹(H⁻¹(w)):", apply(s_inv, apply(h_inv, w)))\nprint("wrong H⁻¹(S⁻¹(w)):", apply(h_inv, apply(s_inv, w)))', observed: 'right S⁻¹(H⁻¹(w)): [1.0, 3]\nwrong H⁻¹(S⁻¹(w)): [-0.5, 3.0]', explanation: 'H acted last, so H⁻¹ must undo first: H⁻¹([5, 3]) = [2, 3], then S⁻¹([2, 3]) = [1, 3]. Undoing in forward order gives [−0.5, 3].' }
    ] },
    reflection: { question: 'A drawing was scaled by S and then sheared by H. In which order do you undo them?', answer: 'Undo H first, then S, because (HS)⁻¹ = S⁻¹H⁻¹. From (1, 3), S then H gives (2, 3) then (5, 3). Undoing H gives (2, 3) and undoing S returns (1, 3). Undoing S first would give (2.5, 3) and then (−0.5, 3), which is wrong.' } }),
  mathBlock(elim, 'Solve n equations by elimination', [
    'The inverse formula solves two equations in two unknowns. A circuit with four junctions, a bridge with six joints or a fitted curve with five coefficients gives four, six or five unknowns, and no tidy formula. Elimination works for any number. Take 2x + y + z = 3, 4x + 3y + 3z = 7 and 8x + 7y + 9z = 19. Subtract 2 times the first equation from the second and x is gone: y + z = 1. Subtract 4 times the first from the third: 3y + 5z = 7. Then subtract 3 times the new second equation from the new third: 2z = 4.',
    'Each step replaces one equation by itself minus a multiple of another. That never changes the solutions. Any x, y, z that satisfies both old equations satisfies their difference, and adding the multiple back recovers the old equation. The number you divide by, here 2, then 1, is the pivot: the coefficient that knocks out the entries below it. After the forward pass the system is upper triangular, so back substitution solves it from the bottom: z = 2, then y = 1 − z = −1, then x = (3 − y − z) ÷ 2 = 1.',
    'Elimination can stall. If a pivot is 0, the step divides by zero, so swap in a lower row whose entry in that column is not zero. A pivot that is tiny but not zero is just as dangerous on a computer: its huge multiplier swamps the other numbers in rounding. Choosing the row with the largest entry in the pivot column, called partial pivoting, avoids both. If every candidate is 0, the matrix is singular, and the forward pass ends with one or more rows of zero coefficients. Read all of them. If any one says 0 = c with c ≠ 0, the equations contradict each other and there is no solution, even if another zero row says 0 = 0. Only when every zero row says 0 = 0 are there infinitely many solutions, because each column without a pivot leaves an unknown free to take any value.',
    'The forward pass on n equations does about n³ ÷ 3 multiplications, so doubling the number of unknowns multiplies the work by about 8. Every circuit simulator and structural solver runs this algorithm, usually stored as the factorisation A = LU.'
  ], 'a = [[2, 1, 1], [4, 3, 3], [8, 7, 9]]\nb = [3, 7, 19]\nn = len(a)\nrows = [a[i] + [b[i]] for i in range(n)]\nfor k in range(n):\n    for i in range(k + 1, n):\n        factor = rows[i][k] / rows[k][k]\n        rows[i] = [rows[i][j] - factor * rows[k][j] for j in range(n + 1)]\n        print("row", i, "minus", factor, "x row", k, "->", rows[i])\nx = [0] * n\nfor i in reversed(range(n)):\n    known = sum(rows[i][j] * x[j] for j in range(i + 1, n))\n    x[i] = (rows[i][n] - known) / rows[i][i]\nprint("x =", x)\nprint([sum(a[i][j] * x[j] for j in range(n)) for i in range(n)])',
  'row 1 minus 2.0 x row 0 -> [0.0, 1.0, 1.0, 1.0]\nrow 2 minus 4.0 x row 0 -> [0.0, 3.0, 5.0, 7.0]\nrow 2 minus 3.0 x row 1 -> [0.0, 0.0, 2.0, 4.0]\nx = [1.0, -1.0, 2.0]\n[3.0, 7.0, 19.0]',
  ['Elimination on a 3 × 3 system ends with the last row [0, 0, 0 | 5]. What does that tell you?', ['The system has no solution', 'z = 5', 'There are infinitely many solutions'], 0,
    'The row says 0x + 0y + 0z = 5. No numbers make 0 equal 5, so the equations contradict each other.'],
  { predict: 'Before running, predict the multiplier for each of the three row operations and the triangular system they leave. Then predict z, y and x in that order.',
    columns: ['Step', 'Row operation', 'Row afterwards', 'Pivot used'],
    rows: [['1', 'Row 1 − 2 × row 0', '[0, 1, 1 | 1]', '2'], ['2', 'Row 2 − 4 × row 0', '[0, 3, 5 | 7]', '2'], ['3', 'Row 2 − 3 × row 1', '[0, 0, 2 | 4]', '1'],
      ['Back', 'z = 4 ÷ 2, y = 1 − z, x = (3 − y − z) ÷ 2', 'x = 1, y = −1, z = 2', '']],
    subgoals: [
      { lines: [1, 4], label: 'Join A and b into augmented rows', note: 'Each row carries its right-hand side, so row operations change both sides together.' },
      { lines: [5, 9], label: 'Forward pass: clear every entry below each pivot', note: 'factor = entry ÷ pivot; the pivot must not be 0.' },
      { lines: [10, 13], label: 'Back substitution from the last row up', note: 'Each row has one new unknown once the later ones are known.' },
      { lines: [14, 15], label: 'Check that A applied to x gives back b', note: 'A solver should always be checked against the original equations.' }
    ],
    mistakes: { 1: 'z would come from a row [0, 0, c | 5] with c ≠ 0. Here the coefficient of z is 0 as well.', 2: 'Infinitely many solutions need every zero row to read 0 = 0. One row 0 = 5 is a contradiction, and that settles it: no solution.' },
    experiment: { prompt: 'Break the plain algorithm twice: once with a pivot that is almost zero, and once with a matrix that has no inverse.', inputs: [
      { id: 'tiny-pivot', label: 'Pivot 10⁻²⁰ · rounding wrecks x unless you swap rows', code: 'def solve(a, b, pivot):\n    n = len(a)\n    rows = [a[i] + [b[i]] for i in range(n)]\n    for k in range(n):\n        if pivot:\n            best = max(range(k, n), key=lambda i: abs(rows[i][k]))\n            rows[k], rows[best] = rows[best], rows[k]\n        for i in range(k + 1, n):\n            factor = rows[i][k] / rows[k][k]\n            rows[i] = [rows[i][j] - factor * rows[k][j] for j in range(n + 1)]\n    x = [0] * n\n    for i in reversed(range(n)):\n        known = sum(rows[i][j] * x[j] for j in range(i + 1, n))\n        x[i] = (rows[i][n] - known) / rows[i][i]\n    return x\n\na = [[1e-20, 1], [1, 1]]\nb = [1, 2]\nprint("no swap:  ", solve(a, b, False))\nprint("best row: ", solve(a, b, True))', observed: 'no swap:   [0.0, 1.0]\nbest row:  [1.0, 1.0]', explanation: 'The true solution is very close to (1, 1). Without a swap the multiplier is 10²⁰, so 1 − 10²⁰ rounds to −10²⁰ and the first equation then gives x = 0. Taking the row with the largest entry as the pivot keeps every multiplier at most 1 in size.' },
      { id: 'singular-rows', label: 'Proportional rows · 0 = 0 or 0 = 1', code: 'for b in [[3, 6], [3, 7]]:\n    rows = [[1, 2, b[0]], [2, 4, b[1]]]\n    factor = rows[1][0] / rows[0][0]\n    rows[1] = [rows[1][j] - factor * rows[0][j] for j in range(3)]\n    print(b, "->", rows[1])', observed: '[3, 6] -> [0.0, 0.0, 0.0]\n[3, 7] -> [0.0, 0.0, 1.0]', explanation: 'The second row of [[1, 2], [2, 4]] is twice the first, so elimination wipes it out and det = 0. With b = (3, 6) it leaves 0 = 0 and every point on x + 2y = 3 solves the system. With b = (3, 7) it leaves 0 = 1, which nothing solves.' }
    ] },
    reflection: { question: 'Why is it safe to subtract a multiple of one equation from another, but not to multiply an equation by 0?', answer: 'Subtracting k times row j from row i can be undone by adding k times row j back, so no solution is gained or lost. Multiplying a row by 0 cannot be undone. It turns the equation into 0 = 0, which every point satisfies, so solutions that the deleted equation used to rule out would appear.' } }),
  mathBlock(eigen, 'Find the directions a matrix only stretches', [
    'Most arrows change direction when a matrix acts on them. A = [[2, 1], [1, 2]] sends (1, 0) to (2, 1), which points somewhere new. But it sends (1, 1) to (3, 3). That is the same direction, three times as long. A nonzero vector v with Av = λv is an eigenvector of A, and the number λ is its eigenvalue. The arrow (1, −1) goes to (1, −1), so it is an eigenvector with eigenvalue 1.',
    'How do you find λ without guessing arrows? Av = λv says (A − λI)v = 0 for a nonzero v. So A − λI flattens some nonzero arrow, and the determinant lesson says that happens exactly when det(A − λI) = 0. For [[a, b], [c, d]] this is (a − λ)(d − λ) − bc = 0, or λ² − (a + d)λ + (ad − bc) = 0. Here a + d = 4 and ad − bc = 3, so λ² − 4λ + 3 = (λ − 3)(λ − 1) = 0.',
    'Eigenvectors explain what happens when you apply a rule again and again. Write (1, 0) as ½(1, 1) + ½(1, −1). Each application multiplies the first part by 3 and leaves the second alone. After a few rounds the first part is far larger, so the output lines up with (1, 1). The example shows y ÷ x climbing towards 1. Repeating a matrix to find its strongest direction is called power iteration, and search engines have used it to rank pages.',
    'Not every rule has such a direction. A quarter turn moves every arrow, and its equation λ² + 1 = 0 has no real solution. The shear [[1, 1], [0, 1]] has only one: arrows along the x-axis stay put, with λ = 1.'
  ], 'def apply(m, v):\n    return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]\n\na = [[2, 1], [1, 2]]\nfor v in [[1, 1], [1, -1], [1, 0]]:\n    print(v, apply(a, v))\nv = [1, 0]\nfor step in range(4):\n    v = apply(a, v)\n    print(v, round(v[1] / v[0], 4))',
  '[1, 1] [3, 3]\n[1, -1] [1, -1]\n[1, 0] [2, 1]\n[2, 1] 0.5\n[5, 4] 0.8\n[14, 13] 0.9286\n[41, 40] 0.9756',
  ['[[4, 1], [2, 3]] sends (1, −2) to (2, −4). Is (1, −2) an eigenvector?', ['Yes, with eigenvalue 2', 'Yes, with eigenvalue −2', 'No, its direction changes'], 0,
    '(2, −4) is exactly 2 × (1, −2), so the arrow keeps its direction and doubles. The equation λ² − 7λ + 10 = 0 agrees: its roots are 5 and 2.'],
  { predict: 'Predict where A sends each of the first three arrows, and say which keep their direction. Then predict whether y ÷ x grows or shrinks as A is applied again and again.',
    columns: ['Input v', 'Av', 'Same direction?', 'Eigenvalue'],
    rows: [['(1, 1)', '(3, 3)', 'Yes', '3'], ['(1, −1)', '(1, −1)', 'Yes', '1'], ['(1, 0)', '(2, 1)', 'No, it turns', 'None'],
      ['(5, 4)', '(14, 13)', 'Nearly: y ÷ x goes from 0.8 to 0.93', 'None, but close to the λ = 3 direction']],
    subgoals: [
      { lines: [1, 2], label: 'Apply 2 × 2 matrix A to a vector', note: 'Returns Av as a two-element list.' },
      { lines: [4, 6], label: 'Test two eigenvectors and one turning vector', note: 'Only (1, 1) and (1, −1) stay on their own lines.' },
      { lines: [7, 10], label: 'Iterate Av four times from (1, 0)', note: 'Dominant λ = 3 component outgrows λ = 1, pulling y / x toward 1.' }
    ],
    walkthrough: {
      id: 'walk-math-eigen-power',
      title: 'Watch power iteration align a vector with the λ = 3 eigenvector',
      purpose: 'Decompose v = ½(1, 1) + ½(1, −1) implicitly across repeated multiplications by A = [[2, 1], [1, 2]].',
      code: [
        'a = [[2, 1], [1, 2]]',
        'v = [1, 0]',
        'for step in range(3):',
        '    v = [a[0][0] * v[0] + a[0][1] * v[1], a[1][0] * v[0] + a[1][1] * v[1]]'
      ],
      steps: [
        { title: 'Start at (1, 0) = 0.5(1, 1) + 0.5(1, −1)', line: 2,
          memory: [{ label: 'v', value: '[1, 0]' }, { label: 'y / x', value: '0.0' }],
          note: 'Equal parts along the λ = 3 and λ = 1 directions.',
          predict: 'Where does A send [1, 0] on step 0?' },
        { title: 'After step 0: (2, 1)', line: 4,
          memory: [{ label: 'v', value: '[2, 1]', tag: 'updated' }, { label: 'y / x', value: '0.5', tag: 'updated' }],
          note: '1.5(1, 1) + 0.5(1, −1) = (2, 1). The λ = 3 piece tripled while the λ = 1 piece stayed 0.5.',
          predict: 'Next, compute A(2, 1). Does y / x move closer to 1?' },
        { title: 'After step 1: (5, 4)', line: 4,
          memory: [{ label: 'v', value: '[5, 4]', tag: 'updated' }, { label: 'y / x', value: '0.8', tag: 'updated' }],
          note: '4.5(1, 1) + 0.5(1, −1) = (5, 4). Notice the difference x − y stays 1 while x grows!' },
        { title: 'After step 2: (14, 13)', line: 4,
          memory: [{ label: 'v', value: '[14, 13]', tag: 'updated' }, { label: 'y / x', value: '0.9286', tag: 'updated' }],
          note: '13.5(1, 1) + 0.5(1, −1) = (14, 13). Repeating A lines v up with (1, 1).' }
      ]
    },
    mistakes: { 1: 'A negative eigenvalue would reverse the arrow, sending (1, −2) to (−2, 4). The output (2, −4) points the same way as the input.', 2: 'Compare the output with the input entry by entry: 2 ÷ 1 = 2 and −4 ÷ −2 = 2. One factor scales both, so the direction is unchanged.' },
    experiment: { prompt: 'Test when power iteration fails to settle and when λ = 0 appears with no zero entries.', inputs: [
      { id: 'quarter-turn-spins', label: 'Quarter turn · no real eigenvalues, never settles', code: 'def apply(m, v):\n    return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]\n\nrot = [[0, -1], [1, 0]]\nv = [1, 0]\nfor step in range(4):\n    v = apply(rot, v)\n    print(step, v)', observed: '0 [0, 1]\n1 [-1, 0]\n2 [0, -1]\n3 [1, 0]', explanation: 'Because λ² + 1 = 0 has no real solution, every nonzero vector rotates 90° each step and never converges to a line.' },
      { id: 'zero-eigenvalue', label: 'Singular matrix [[1, 2], [2, 4]] · eigenvalue λ = 0', code: 'def apply(m, v):\n    return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]\n\nflat = [[1, 2], [2, 4]]\nfor v in [[2, -1], [1, 2]]:\n    print(v, "->", apply(flat, v))', observed: '[2, -1] -> [0, 0]\n[1, 2] -> [5, 10]', explanation: '[2, −1] is nonzero and scales by λ = 0 onto [0, 0]; [1, 2] scales by λ = 5 (matching trace 1 + 4 = 5).' }
    ] },
    reflection: { question: 'Can a matrix with no zero entries have the eigenvalue 0?', answer: 'Yes. [[1, 2], [2, 4]] sends (2, −1) to (0, 0) = 0 × (2, −1). An eigenvalue 0 means some direction is flattened onto the origin, which is the same as det A = 0.' } }),
  mathBlock(fit, 'Fit a line by projecting onto the columns', [
    'Three readings (0, 0), (1, 3) and (2, 3) do not lie on one line. A line y = c + mx through them would need c = 0, c + m = 3 and c + 2m = 3. The first two give m = 3, and then the third says 6 = 3. In matrix form this is Au = b with A = [[1, 0], [1, 1], [1, 2]], u = (c, m) and b = (0, 3, 3). A is 3 × 2, so Au can only reach a flat plane of outputs inside three dimensions, and b is not on it.',
    'Least squares asks for the u that comes closest. The residual r = b − Au lists how far each reading sits above the line. Make the sum of the squared residuals as small as possible. That happens when r is perpendicular to both columns of A, so both dot products are zero: the residuals add to 0, and x × residual adds to 0. Writing that out gives the normal equations AᵀAu = Aᵀb.',
    'For a line the normal equations only need five sums: n = 3 readings, Σx = 3, Σx² = 5, Σy = 6 and Σxy = 9. They read 3c + 3m = 6 and 3c + 5m = 9. This is a 2 × 2 system, so the inverse lesson solves it: det = 3 × 5 − 3 × 3 = 6, giving c = 0.5 and m = 1.5. The line y = 0.5 + 1.5x misses the readings by −0.5, 1 and −0.5.',
    'Au is the projection of b onto the outputs A can reach: the closest reachable point, with the residual standing straight up from it. Every fitted trend line in a spreadsheet comes from these same sums.'
  ], 'xs = [0, 1, 2]\nys = [0, 3, 3]\nn, sx, sy = len(xs), sum(xs), sum(ys)\nsxx = sum(x * x for x in xs)\nsxy = sum(x * y for x, y in zip(xs, ys))\ndet = n * sxx - sx * sx\nc = (sxx * sy - sx * sxy) / det\nm = (n * sxy - sx * sy) / det\nprint(n, sx, sxx, sy, sxy, det)\nprint(c, m)\nresiduals = [y - (c + m * x) for x, y in zip(xs, ys)]\nprint(residuals, sum(residuals))',
  '3 3 5 6 9 6\n0.5 1.5\n[-0.5, 1.0, -0.5] 0.0',
  ['A least-squares line y = c + mx has been fitted to some readings. What must be true of its residuals?', ['They add to zero', 'They are all zero', 'They are all positive'], 0,
    'The residual is perpendicular to the column of ones, and its dot product with that column is just the sum of the residuals.'],
  { predict: 'Before running, predict the five sums from the readings. Then predict the sign of each residual: which readings lie above the best line?',
    columns: ['x', 'Reading y', 'Line 0.5 + 1.5x', 'Residual', 'x × residual'],
    rows: [['0', '0', '0.5', '−0.5', '0'], ['1', '3', '2', '1', '1'], ['2', '3', '3.5', '−0.5', '−1'], ['Total', '6', '', '0', '0']],
    subgoals: [
      { lines: [1, 5], label: 'Accumulate the five normal-equation sums', note: 'Computes n, Σx, Σy, Σx², and Σxy.' },
      { lines: [6, 8], label: 'Solve the 2 × 2 normal equations for (c, m)', note: 'Requires det = nΣx² − (Σx)² ≠ 0.' },
      { lines: [9, 12], label: 'Inspect fit and confirm sum(residuals) == 0', note: 'Also checks perpendicularity to the column of ones.' }
    ],
    mistakes: { 1: 'All zero would put every reading on the line. These three readings are not on any one line.', 2: 'The best line passes between the readings, so some sit above it and some below.' },
    experiment: { prompt: 'Test what breaks the normal equations when x values coincide, and why zero residual sum alone is not enough.', inputs: [
      { id: 'flat-mean-line', label: 'Flat line y = 2 · sum(r) = 0 yet larger squared error', code: 'xs, ys = [0, 1, 2], [0, 3, 3]\nfor name, c, m in [("flat y=2", 2.0, 0.0), ("least squares", 0.5, 1.5)]:\n    r = [y - (c + m * x) for x, y in zip(xs, ys)]\n    xr = sum(x * ri for x, ri in zip(xs, r))\n    sq = sum(ri * ri for ri in r)\n    print(name, "sum_r:", sum(r), "sum_xr:", xr, "sum_sq:", sq)', observed: 'flat y=2 sum_r: 0.0 sum_xr: 3.0 sum_sq: 6.0\nleast squares sum_r: 0.0 sum_xr: 0.0 sum_sq: 1.5', explanation: 'Any line through the mean (1, 2) has sum(r) = 0, but only the least-squares line also makes sum(x * r) = 0 and shrinks the squared miss to 1.5.' },
      { id: 'coincident-xs', label: 'All x equal · det = 0, no unique slope', code: 'xs, ys = [2, 2, 2], [1, 3, 5]\nn, sx = len(xs), sum(xs)\nsxx = sum(x * x for x in xs)\ndet = n * sxx - sx * sx\nprint("det:", det, "x_values_identical?", det == 0)', observed: 'det: 0 x_values_identical? True', explanation: 'When every reading shares x = 2, column 2 of A is twice column 1, so det = 0 and infinitely many lines pass through (2, 3).' }
    ] },
    reflection: { question: 'Why minimise the squared residuals instead of only making them add to zero?', answer: 'Many lines have residuals that add to zero. Any line through the mean point (1, 2) does, including the flat line y = 2 with residuals −2, 1 and 1. Its squares add to 6, against 1.5 for the best line. Squaring makes every miss count, whatever its sign.' } })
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
    [order]: { heading: 'Why the first rule sits on the right', prose: ['Under the column-vector convention, B(Av) is written (BA)v. To build BA by columns, ask where A sends each of the two unit arrows and then apply B to both results. To build one entry, take the relevant output row of B and the relevant column of A.', 'In the lesson, the vertical unit arrow stays vertical under S, then H sends it to (1, 1). Reversing the order gives (2, 1). A test with y = 0 would let both orders agree, so choose a nonzero vertical input to see the difference.'], prompt: 'Can you find an input where the two unequal products HS and SH still give the same result?', answer: 'Use (4, 0). The shear leaves x alone when y = 0, so either order gives (8, 0). A sound explanation names the operation that becomes ineffective and gives another input where the distinction returns.', source: ['Georgia Tech · Matrix multiplication', 'https://textbooks.math.gatech.edu/ila/matrix-multiplication.html'] },
    [area]: { heading: 'Read area and orientation from two columns', prose: ['The columns of a 2 × 2 matrix are the images of the two unit arrows, so they are the edges of the image of the unit square. The determinant ad − bc is the signed area of that parallelogram. Because the rule treats every small square the same way, every region’s area is multiplied by |ad − bc|.', 'A zero determinant means the columns lie on one line. The whole plane is squashed onto that line or onto the origin, and different inputs share an output. A negative determinant means the order of the edges has been reversed, as in a mirror.'], prompt: 'Find a matrix with determinant −2 and describe what it does to the unit square.', answer: 'One choice is [[2, 0], [0, −1]]. It doubles x and reflects in the x-axis. The square becomes a 2 × 1 rectangle below the axis, area 2, turned over. A sound answer checks ad − bc = −2 − 0 and names both the area and the flip.', source: ['Margalit & Rabinoff, Interactive Linear Algebra · Determinants and volumes', 'https://textbooks.math.gatech.edu/ila/determinants-volumes.html'] },
    [undo]: { heading: 'Undo a rule and solve for the input', prose: ['A⁻¹ is the rule that returns every output of A to its input, so A⁻¹A = AA⁻¹ = I. For a 2 × 2 matrix it exists exactly when det A ≠ 0, and then A⁻¹ = (1 ÷ det A) × [[d, −b], [−c, a]]. Multiply your answer by A as a check. You should get the identity.', 'Solving Au = b then takes one multiplication: u = A⁻¹b. When det A = 0 the elimination in the systems chapter ends with 0 = 0 or 0 = 1, the infinitely-many and no-solution cases. The determinant tells you in advance which kind of system you have.'], prompt: 'Find the inverse of [[2, 1], [1, 1]] and use it to solve 2x + y = 5, x + y = 3.', answer: 'det = 2 − 1 = 1, so the inverse is [[1, −1], [−1, 2]]. Applied to (5, 3) it gives (5 − 3, −5 + 6) = (2, 1). Check: 2 × 2 + 1 = 5 and 2 + 1 = 3.', source: ['Margalit & Rabinoff, Interactive Linear Algebra · Matrix inverses', 'https://textbooks.math.gatech.edu/ila/matrix-inverses.html'] },
    [elim]: { heading: 'Solve n equations by elimination', prose: ['Row reduction uses one move: replace a row by itself minus a multiple of another row. The move can be undone, so the solutions never change. Clear the entries below the first pivot, then below the second, and so on, until the system is upper triangular. Back substitution then solves it from the last row up.', 'Before each step, swap the row with the largest entry in the pivot column into the pivot position. A zero pivot would divide by zero, and a tiny one would make a huge multiplier that rounding turns into nonsense. When every candidate pivot in a column is zero, the matrix is singular and some rows end with all-zero coefficients. Check every such row: one row 0 = c with c ≠ 0 means there is no solution, whatever the others say. Only if all of them read 0 = 0 are there infinitely many solutions.'], prompt: 'Solve x + y + z = 6, x + 2y + 3z = 14, x + 4y + 9z = 36 by elimination, and check the answer.', answer: 'Row 1 − row 0 gives y + 2z = 8, and row 2 − row 0 gives 3y + 8z = 30. Then row 2 − 3 × row 1 gives 2z = 6, so z = 3, y = 8 − 6 = 2 and x = 6 − 2 − 3 = 1. Check: 1 + 2 + 3 = 6, 1 + 4 + 9 = 14 and 1 + 8 + 27 = 36.', source: ['Margalit & Rabinoff, Interactive Linear Algebra · Row reduction', 'https://textbooks.math.gatech.edu/ila/row-reduction.html'] },
    [eigen]: { heading: 'Find the directions a matrix only stretches', prose: ['An eigenvector is a nonzero arrow v that A only stretches, flips or flattens: Av = λv. To test a candidate, compute Av and check that one factor λ turns v into Av in both coordinates. The zero vector never counts, because A sends it to zero whatever A is.', 'To find the eigenvalues of a 2 × 2 matrix, solve λ² − (a + d)λ + (ad − bc) = 0. For each root λ, any nonzero solution of (A − λI)v = 0 is an eigenvector. Applying A many times stretches the direction with the largest |λ| the most, so repeated outputs line up with it.'], prompt: 'Find the eigenvalues of [[3, 1], [0, 2]] and an eigenvector for each.', answer: 'a + d = 5 and ad − bc = 6, so λ² − 5λ + 6 = (λ − 3)(λ − 2) = 0. For λ = 3, A − 3I = [[0, 1], [0, −1]] flattens (1, 0). For λ = 2, A − 2I = [[1, 1], [0, 0]] flattens (1, −1). Check: A(1, −1) = (2, −2) = 2 × (1, −1).', source: ['Margalit & Rabinoff, Interactive Linear Algebra · The characteristic polynomial', 'https://textbooks.math.gatech.edu/ila/characteristic-polynomial.html'] },
    [fit]: { heading: 'Fit a line by projecting onto the columns', prose: ['When there are more readings than unknowns, Au = b usually has no solution. Least squares chooses the u whose residual b − Au has the smallest sum of squares. At that u the residual is perpendicular to every column of A, which gives the normal equations AᵀAu = Aᵀb.', 'For the line y = c + mx the normal equations are nc + (Σx)m = Σy and (Σx)c + (Σx²)m = Σxy. They have one solution unless every x is the same, when the determinant nΣx² − (Σx)² is zero and no single slope fits a vertical column of readings.'], prompt: 'Fit y = c + mx to (0, 1), (2, 3) and (4, 8), and check both perpendicularity conditions.', answer: 'n = 3, Σx = 6, Σx² = 20, Σy = 12, Σxy = 38 and det = 60 − 36 = 24. Then c = (20 × 12 − 6 × 38) ÷ 24 = 0.5 and m = (3 × 38 − 6 × 12) ÷ 24 = 1.75. The residuals are 0.5, −1 and 0.5. They add to 0, and 0 × 0.5 + 2 × (−1) + 4 × 0.5 = 0.', source: ['Margalit & Rabinoff, Interactive Linear Algebra · The method of least squares', 'https://textbooks.math.gatech.edu/ila/least-squares.html'] }
  }
}
