import { codingTask } from './math-linear.mjs'

const cayley = ['Arthur Cayley, A Memoir on the Theory of Matrices (1858), pp. 17–19',
  'https://upload.wikimedia.org/wikipedia/commons/1/1a/A_Memoir_on_the_Theory_of_Matrices_%28IA_jstor-108649%29.pdf']
const ila = (section, page) => ['Margalit & Rabinoff, Interactive Linear Algebra · ' + section, 'https://textbooks.math.gatech.edu/ila/' + page + '.html']

export const systemsPractice = { ...codingTask('math-book-linear-candidates', 'math-linear', 'math-matrix-rows', 'independent',
  'Check candidate settings for a mixer',
  'A mixer’s 2 × 2 integer matrix maps two settings to two output readings. Implement check_settings(matrix, target, candidates). Each candidate and the target is a two-entry integer list. For each candidate in input order, compute its residual, predicted output minus target, as a two-entry list. Return [residuals, matching_indices]. matching_indices lists the zero-based positions whose residual has both entries zero, including repeated candidates. For no candidates return [[], []]. A match verifies that candidate only. It does not count all solutions to the system.',
  'def check_settings(matrix, target, candidates):\n    pass',
  [
    'def check_settings(matrix, target, candidates):',
    '    residuals = []',
    '    matches = []',
    '    for i, candidate in enumerate(candidates):',
    '        residual = [sum(a * x for a, x in zip(row, candidate)) - want',
    '                    for row, want in zip(matrix, target)]',
    '        residuals.append(residual)',
    '        if residual == [0, 0]:',
    '            matches.append(i)',
    '    return [residuals, matches]',
  ].join('\n'),
  [
    ['check_settings', [[[1, 3], [2, -1]], [8, 2], [[1, 2], [2, 2], [1, 2]]], [[[-1, -2], [0, 0], [-1, -2]], [1]], 'Only the middle setting matches', 'Check each row separately and subtract the target after evaluating the row.'],
    ['check_settings', [[[1, 2], [3, -1]], [5, 1], [[1, 2], [3, 1]]], [[[0, 0], [0, 7]], [0]], 'One zero is insufficient', 'A candidate must satisfy both output readings.'],
    ['check_settings', [[[1, 2], [2, 4]], [3, 6], [[3, 0], [1, 1], [3, 0]]], [[[0, 0], [0, 0], [0, 0]], [0, 1, 2]], 'Keep repeated matching candidates', 'Keep positions even when the settings repeat.'],
    ['check_settings', [[[0, -2], [3, 0]], [-4, 3], []], [[], []], 'No guesses to check', 'With no candidates both output lists stay empty.'],
  ],
  ['Treat each row as a prediction for one reading.', 'A match requires a zero residual in each position.'],
  'A residual measures how far a candidate’s outputs miss each target. Checking one match does not show whether other settings can also work.'), optional: true }

export const areaPractice = { ...codingTask('math-book-linear-area', 'math-linear', 'math-determinant-area', 'independent',
  'Report how a matrix changes area',
  'Implement area_report(matrix). matrix is a 2 × 2 list of integer rows [[a, b], [c, d]]. Return [det, factor, effect], where det = ad − bc, factor is the area scale factor |det|, and effect is the string "kept" when det is positive, "flipped" when it is negative and "collapsed" when it is zero.',
  'def area_report(matrix):\n    pass',
  [
    'def area_report(matrix):',
    '    (a, b), (c, d) = matrix',
    '    det = a * d - b * c',
    '    if det > 0:',
    '        effect = "kept"',
    '    elif det < 0:',
    '        effect = "flipped"',
    '    else:',
    '        effect = "collapsed"',
    '    return [det, abs(det), effect]',
  ].join('\n'),
  [
    ['area_report', [[[2, 1], [1, 3]]], [5, 5, 'kept'], 'Stretch and slant', '2 × 3 − 1 × 1 = 5. The square keeps its orientation.'],
    ['area_report', [[[1, 2], [3, 4]]], [-2, 2, 'flipped'], 'Negative determinant', '1 × 4 − 2 × 3 = −2. The area factor is the size, 2, and the sign says the square was turned over.'],
    ['area_report', [[[3, -1], [2, 1]]], [5, 5, 'kept'], 'Negative entry', 'Subtract the product b × c = −2, which adds 2: 3 − (−2) = 5.'],
    ['area_report', [[[2, 4], [1, 2]]], [0, 0, 'collapsed'], 'Columns on one line', 'The second column (4, 2) is twice the first (2, 1), so the area is 0.'],
    ['area_report', [[[0, 1], [1, 0]]], [-1, 1, 'flipped'], 'Swap the axes', 'Swapping x and y is a reflection: area 1, orientation reversed.'],
  ],
  ['Unpack the four entries first. Which two are multiplied together, and which product is subtracted?', 'det = a × d − b × c. abs() gives the factor, and the sign picks the word.'],
  'The determinant’s sign and size answer different questions. Reporting abs(det) alone hides a reflection, and adding b × c instead of subtracting it gets the negative-entry case wrong.'), optional: true }

export const undoPractice = { ...codingTask('math-book-linear-undo', 'math-linear', 'math-inverse-undo', 'independent',
  'Recover the input that a matrix produced',
  'Implement undo(matrix, output). matrix is a 2 × 2 list of integer rows and output is a two-entry integer list. Return the input [x, y] that the matrix sends to output, as ints or floats. Use the inverse formula, but divide only once: apply the swapped-and-negated matrix [[d, −b], [−c, a]] to output, then divide each entry by the determinant. That keeps whole-number answers exact. If the determinant is zero, return None, because different inputs share outputs. The checker compares fractional entries with a tolerance of 1e-9.',
  'def undo(matrix, output):\n    pass',
  [
    'def undo(matrix, output):',
    '    (a, b), (c, d) = matrix',
    '    det = a * d - b * c',
    '    if det == 0:',
    '        return None',
    '    p, q = output',
    '    return [(d * p - b * q) / det, (-c * p + a * q) / det]',
  ].join('\n'),
  [
    ['undo', [[[1, 1], [0, 1]], [5, 3]], [2, 3], 'Undo a shear', 'The shear added y to x. Subtract 3 from 5 to get x = 2.'],
    ['undo', [[[2, 1], [1, -1]], [7, 2]], [3, 1], 'The system from the reading', 'det = −3. Divide each entry of [[−1, −1], [−1, 2]] by −3 before applying it to (7, 2).'],
    ['undo', [[[2, 0], [0, 4]], [1, 1]], [0.5, 0.25], 'Fractional input', 'Undo a scale by dividing: 1 ÷ 2 and 1 ÷ 4.'],
    ['undo', [[[0, -1], [1, 0]], [-2, 1]], [1, 2], 'Undo a quarter turn', 'The inverse of a quarter turn anticlockwise is a quarter turn clockwise.'],
    ['undo', [[[1, 2], [2, 4]], [2, 4]], null, 'No inverse', 'det = 4 − 4 = 0. Both (2, 0) and (0, 1) produce (2, 4).'],
    ['undo', [[[3, 1], [1, 1]], [1, 0]], [0.5, -0.5], 'Signs in the inverse', 'det = 2. Swap the diagonal and negate b and c: [[1, −1], [−1, 3]] ÷ 2.'],
  ],
  ['Compute det first and stop if it is zero.', 'A⁻¹ = (1 ÷ det) × [[d, −b], [−c, a]]. Apply it to the output like any matrix.'],
  'Forgetting to negate b and c, or swapping a and d in the wrong place, still works for diagonal matrices. The shear and quarter-turn cases catch both slips.'), optional: true }

export const eigenPractice = { ...codingTask('math-book-linear-eigen', 'math-linear', 'math-eigen-directions', 'independent',
  'Test whether an arrow is an eigenvector',
  'Implement eigen_check(matrix, v). matrix is a 2 × 2 list of integer rows and v is a two-entry integer list. If v is nonzero and matrix × v equals λ × v for some number λ, return λ. Otherwise return None. The zero vector is never an eigenvector, so return None for [0, 0]. λ can be zero or negative. Either coordinate of v can be zero, so do not always divide by v[0].',
  'def eigen_check(matrix, v):\n    pass',
  [
    'def eigen_check(matrix, v):',
    '    (a, b), (c, d) = matrix',
    '    x, y = v',
    '    if x == 0 and y == 0:',
    '        return None',
    '    p, q = a * x + b * y, c * x + d * y',
    '    if p * y - q * x != 0:',
    '        return None',
    '    return p / x if x != 0 else q / y',
  ].join('\n'),
  [
    ['eigen_check', [[[2, 1], [1, 2]], [1, 1]], 3, 'Stretched by 3', 'A sends (1, 1) to (3, 3) = 3 × (1, 1).'],
    ['eigen_check', [[[2, 1], [1, 2]], [1, -1]], 1, 'Left alone', 'A sends (1, −1) to itself, so λ = 1.'],
    ['eigen_check', [[[2, 1], [1, 2]], [1, 0]], null, 'Turned', '(2, 1) is not a multiple of (1, 0): 2 × 0 − 1 × 1 ≠ 0.'],
    ['eigen_check', [[[4, 1], [2, 3]], [1, -2]], 2, 'Negative entry', '(2, −4) = 2 × (1, −2). Both coordinates must give the same factor.'],
    ['eigen_check', [[[1, 2], [2, 4]], [2, -1]], 0, 'Flattened', 'The output is (0, 0) = 0 × (2, −1). An eigenvalue of 0 is still an eigenvalue.'],
    ['eigen_check', [[[2, 0], [1, 3]], [0, 1]], 3, 'Zero first coordinate', 'The output is (0, 3). Divide by the nonzero coordinate, y = 1.'],
    ['eigen_check', [[[0, -1], [1, 0]], [1, 0]], null, 'Quarter turn', 'A quarter turn moves every direction, so no arrow is an eigenvector.'],
    ['eigen_check', [[[2, 1], [1, 2]], [0, 0]], null, 'Zero vector', 'The definition needs a nonzero arrow.'],
  ],
  ['Compute the output first. Two arrows point along one line when x × q − y × p = 0.', 'If they do, λ is an output coordinate divided by the matching input coordinate. Pick a coordinate that is not zero.'],
  'Dividing by v[0] every time crashes on (0, 1). Treating an all-zero output as “not an eigenvector” misses the eigenvalue 0, and returning λ from the first coordinate alone accepts arrows that turned.'), optional: true }

export const fitPractice = { ...codingTask('math-book-linear-fit', 'math-linear', 'math-least-squares', 'independent',
  'Fit a least-squares line to readings',
  'Implement fit_line(points). points is a list of [x, y] pairs with at least two entries. Return [c, m] for the least-squares line y = c + mx, each rounded to nine decimal places, using the normal equations nc + (Σx)m = Σy and (Σx)c + (Σx²)m = Σxy. If every x is the same, the determinant nΣx² − (Σx)² is zero: return None. The checker compares fractional entries with a tolerance of 1e-9.',
  'def fit_line(points):\n    pass',
  [
    'def fit_line(points):',
    '    n = len(points)',
    '    sx = sum(x for x, y in points)',
    '    sy = sum(y for x, y in points)',
    '    sxx = sum(x * x for x, y in points)',
    '    sxy = sum(x * y for x, y in points)',
    '    det = n * sxx - sx * sx',
    '    if det == 0:',
    '        return None',
    '    c = (sxx * sy - sx * sxy) / det',
    '    m = (n * sxy - sx * sy) / det',
    '    return [round(c, 9), round(m, 9)]',
  ].join('\n'),
  [
    ['fit_line', [[[0, 0], [1, 3], [2, 3]]], [0.5, 1.5], 'The lesson’s readings', 'n = 3, Σx = 3, Σx² = 5, Σy = 6, Σxy = 9 and det = 6.'],
    ['fit_line', [[[0, 1], [2, 3], [4, 8]]], [0.5, 1.75], 'Wider spacing', 'det = 3 × 20 − 6 × 6 = 24.'],
    ['fit_line', [[[1, 2], [3, 6]]], [0, 2], 'Two readings', 'Two readings with different x lie exactly on one line, so the fit passes through both.'],
    ['fit_line', [[[-1, 1], [0, 0], [1, 1]]], [0.666666667, 0], 'A symmetric valley', 'Σx = 0 and Σxy = 0, so m = 0 and c is the mean of the readings, 2/3. A line through the first and last readings would get c wrong.'],
    ['fit_line', [[[0, 4], [1, 2], [2, 0], [3, -2]]], [4, -2], 'Readings already on a line', 'Least squares returns that line, with every residual zero.'],
    ['fit_line', [[[2, 5], [2, 7]]], null, 'Same x twice', 'det = 2 × 8 − 4 × 4 = 0. No line y = c + mx passes through both.'],
  ],
  ['Collect the five sums n, Σx, Σy, Σx² and Σxy in one pass or several.', 'Solve the 2 × 2 system with the inverse: det = nΣx² − (Σx)², then c and m each take one cross-multiplied difference divided by det.'],
  'Dropping the factor n from nΣxy − ΣxΣy or nΣx² − (Σx)² gives a wrong slope as soon as there are three readings. The symmetric valley catches a line drawn through the two end readings instead of fitted to all of them.'), optional: true }

export const eliminatePractice = { ...codingTask('math-book-linear-eliminate', 'math-linear', 'math-elimination', 'independent',
  'Solve any square system by elimination',
  'Implement solve(a, b). a is a list of n rows of n numbers and b is a list of n numbers, with n ≥ 1. Return the solution x of ax = b as a list, each entry rounded to nine decimal places. Use elimination with partial pivoting: before clearing column k, swap in the row (from k down) whose entry in column k has the largest absolute value. If that largest entry is below 10⁻¹² in absolute value, the matrix is singular: return None.',
  'def solve(a, b):\n    pass',
  [
    'def solve(a, b):',
    '    n = len(a)',
    '    rows = [list(a[i]) + [b[i]] for i in range(n)]',
    '    for k in range(n):',
    '        best = max(range(k, n), key=lambda i: abs(rows[i][k]))',
    '        if abs(rows[best][k]) < 1e-12:',
    '            return None',
    '        rows[k], rows[best] = rows[best], rows[k]',
    '        for i in range(k + 1, n):',
    '            factor = rows[i][k] / rows[k][k]',
    '            rows[i] = [rows[i][j] - factor * rows[k][j] for j in range(n + 1)]',
    '    x = [0] * n',
    '    for i in reversed(range(n)):',
    '        known = sum(rows[i][j] * x[j] for j in range(i + 1, n))',
    '        x[i] = (rows[i][n] - known) / rows[i][i]',
    '    return [round(v, 9) for v in x]',
  ].join('\n'),
  [
    ['solve', [[[2, 1, 1], [4, 3, 3], [8, 7, 9]], [3, 7, 19]], [1, -1, 2], 'The lesson’s system', 'Multipliers 2, 4 and then 3 leave 2z = 4, so z = 2, y = −1 and x = 1.'],
    ['solve', [[[0, 1], [1, 1]], [2, 3]], [1, 2], 'A zero in the first pivot', 'Without a swap the first step divides by 0. Swapping the rows gives x + y = 3 and y = 2.'],
    ['solve', [[[1e-20, 1], [1, 1]], [1, 2]], [1, 1], 'A pivot of 10⁻²⁰', 'Without pivoting, rounding gives x = 0. With the larger pivot first, both unknowns come out as 1.'],
    ['solve', [[[1, 2], [2, 4]], [3, 6]], null, 'Proportional rows', 'The second row is twice the first, so after one step the largest candidate pivot is 0.'],
    ['solve', [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [1, 2, 3]], null, 'A singular 3 × 3', 'Row 2 − 2 × row 1 + row 0 is all zeros, so the third pivot is zero up to rounding.'],
    ['solve', [[[4]], [8]], [2], 'One equation', '4x = 8. The loops still work when n = 1.'],
    ['solve', [[[1, 2, 0, 1], [2, 5, 1, 0], [0, 1, 3, 2], [1, 0, 2, 4]], [3, 1, 1, 7]], [1, 0, -1, 2], 'Four unknowns', 'The same two passes solve any size. Check by multiplying a by your answer.'],
  ],
  ['Copy each row and append its b entry, so every row operation changes both sides.', 'For each column k: find the row with the largest |entry| from k down, swap it up, then subtract multiples of it from every row below. Finish with back substitution from the last row.'],
  'Without the swap, the zero pivot crashes and the 10⁻²⁰ pivot gives x = 0. Testing for exactly 0 instead of a small tolerance misses the singular 3 × 3, where rounding leaves a pivot near 10⁻¹⁶.'), optional: true }

const systems = {
  id: 'math-linear-systems', title: 'From vector combinations to linear systems', lesson: 'math-matrix-rows',
  intro: 'A matrix tells you what an input produces. A linear system turns the question around. Which input, if any, produces the output you want?',
  before: 'Be able to add and scale vectors and multiply a matrix by a column vector.',
  parts: [
    {
      id: 'column-combination', title: 'Ask for the weights of the columns',
      prose: [
        'Suppose one adjustment adds two ticks to a first dial and one tick to a second dial. Another adjustment adds one to the first dial and subtracts one from the second. Put those effects in columns c₁ = (2, 1) and c₂ = (1, −1). The target is b = (7, 2). What amounts x and y of the two adjustments reach it?',
        'Write A for the matrix with columns c₁ and c₂, and write u = (x, y) as a column. In Au = b, A and b are known and u is unknown. Many books call the unknown column x and write Ax = b. We use u so the individual coordinate x can keep its own name.',
        'The column view asks for a linear combination, meaning a sum of scaled vectors. The row view asks for two equations that hold at the same time. They describe the same multiplication. One common mistake is to scale the rows instead of the columns when combining the effects.',
      ],
      math: ['x(2, 1) + y(1, −1) = (7, 2)', '2x + y = 7', ' x − y = 2'],
      margin: {
        title: 'Cayley’s matrix algebra',
        text: 'In his 1858 memoir, Cayley introduced the array through an abbreviated way of writing several linear equations. He then worked with matrices as quantities that can be added and multiplied. Keeping the array distinct from the input lets us ask a question about the rule itself, such as what rule results when two transformations are composed.',
        source: cayley
      },
      source: ila('Matrix equations', 'matrix-equations')
    },
    {
      id: 'eliminate', title: 'Eliminate an unknown without losing solutions',
      prose: [
        'Keep the second equation. Replace the first by the first minus twice the second. The 2x terms cancel, leaving 3y = 3. Dividing gives y = 1. The retained equation x − y = 2 then gives x = 3. Substitute into the original equations to check both readings.',
        'Why does the replacement preserve the solution set? Any pair that satisfies both old equations also satisfies their difference. Conversely, any pair that satisfies the new first equation and the retained second can recover the old first by adding twice the retained second. This reverse step is what lets us solve the changed system with confidence.',
        'A row is a complete equation. Apply the operation to the right-hand side as well as the coefficients. Scaling an entire equation by a nonzero number is reversible too. Scaling by zero would lose the equation.',
      ],
      table: { caption: 'Solve the same system in smaller steps', columns: ['Step', 'First equation', 'Second equation'],
        rows: [['Start', '2x + y = 7', 'x − y = 2'], ['First minus twice second', '3y = 3', 'x − y = 2'],
          ['Solve and substitute', 'y = 1', 'x = 3'], ['Check originals', '2(3) + 1 = 7', '3 − 1 = 2']] },
      source: ila('Row reduction', 'row-reduction')
    },
    {
      id: 'solution-sets', title: 'See one, none, or infinitely many',
      prose: [
        'Each original equation draws a line in the x–y plane. Our two lines meet at (3, 1). The same pair solves both equations. In the column view, weighting (2, 1) by 3 and (1, −1) by 1 makes the target (7, 2). The point on this graph gives the weights. It lives in the input plane, while b lives in the output plane.',
        'Now compare x + 2y = 3 with 2x + 4y = 6. The second is twice the first, so the lines coincide. Let y be any real number t. Then x = 3 − 2t, giving infinitely many pairs (3 − 2t, t). In the column view the two columns point along the same line and several weight pairs can make the target.',
        'Change only the second right-hand side to 7. Subtract twice the first from the second and you get 0 = 1. The parallel lines share no points. The requested target (3, 7) is outside the line of attainable outputs. A zero coefficient row therefore needs its right-hand side read too.',
      ],
      graph: {
        caption: 'Row picture. The solid and dashed equations share just the point (3, 1).',
        description: 'At x = 3 both lines have y = 1. To the left, the solid line is higher, and to the right the dashed line is higher.',
        xLabel: 'x (first weight)', yLabel: 'y (second weight)', x: [0, 1, 2, 3, 4], y: [-2, 0, 1, 3, 5],
        curves: [{ label: '2x + y = 7', points: [[1, 5], [4, -1]] }, { label: 'x − y = 2', points: [[0, -2], [4, 2]] }],
        dots: [[3, 1]]
      },
      check: { prompt: 'What does the reduced equation 0 = 0 tell you by itself?',
        choices: ['There are no solutions.', 'One equation places no restriction. Check the other equations.', 'Every pair solves the entire system.'],
        correct: 1, explain: 'The zero row contributes no constraint. In the example x + 2y = 3 still restricts the allowed pairs to a line.' }
    },
    {
      id: 'check-a-candidate', title: 'Use Python to test a candidate',
      prose: [
        'A solver proposes values. A checker substitutes them. Compute Au and then subtract b component by component. The resulting vector r = Au − b is the residual. A zero residual confirms this candidate in exact arithmetic. A nonzero entry names the reading that was missed.',
        'Try the hand solution (3, 1), then change only its second coordinate to zero. Predict which readings change and by how much. A program that checks one candidate cannot tell whether there are other solutions. The elimination above explains uniqueness for this system.',
      ],
      example: {
        code: ['A = [[2, 1], [1, -1]]', 'target = [7, 2]', 'for u in [[3, 1], [3, 0]]:',
          '    predicted = [sum(a * x for a, x in zip(row, u)) for row in A]',
          '    residual = [v - b for v, b in zip(predicted, target)]',
          '    print(u, predicted, residual)'].join('\n'),
        observed: '[3, 1] [7, 2] [0, 0]\n[3, 0] [6, 3] [-1, 1]',
        label: 'Check the two candidates',
      },
      questions: [
        ['Interpret residual (0, −2).', 'The first reading is exact. The predicted second reading falls two units below the target. The pair is not a solution because it fails the second equation.'],
        ['Explain how to prove there is more than one solution to the system with right-hand sides 3 and 6.', 'Give two different pairs, such as (3, 0) and (1, 1), that satisfy both rows. For the full set show that every pair (3 − 2t, t) passes, for all real t.'],
      ]
    },
  ],
  practice: systemsPractice.id,
}

const vectors = {
  id: 'math-vector-arithmetic', title: 'What a pair measures', lesson: 'math-vector-arithmetic',
  intro: 'Describe a move, combine it with another, and turn two matching coordinates into a weighted score.',
  before: 'You can start with signed numbers and the horizontal and vertical axes of a grid.',
  parts: [
    {
      id: 'position-and-change', title: 'A position and a move use the same kind of pair',
      prose: [
        'A technician marks a starting position P = (1, 2) on a square floor plan. The move u = (3, −1) means three squares right and one down. Add the first entries to find the new horizontal position and the second entries to find the new vertical position. P + u = (4, 1). Moving from a different starting point changes the destination while leaving u the same.',
        'A vector records components in a fixed order. In this book, the first component is horizontal and the second is vertical. The sign chooses the direction along its own axis. A negative vertical component does not make the whole move negative. The zero vector (0, 0) leaves the position where it is.',
      ],
      table: { caption: 'Separate the starting coordinates from the change', columns: ['Quantity', 'Horizontal (squares)', 'Vertical (squares)'],
        rows: [['Start P', '1', '2'], ['Move u', '+3', '−1'], ['End P + u', '4', '1']] },
      source: ila('Vectors', 'vectors')
    },
    {
      id: 'add-and-scale', title: 'Combine and resize moves',
      prose: [
        'After u, apply v = (−2, 4). The move u + v = (1, 3) takes you directly from the original position to (2, 5). Place the tail of v at the tip of u to see why each coordinate is added. This construction is called tip-to-tail addition. For these unrestricted translations swapping the order changes the intermediate stop, and the final position stays the same.',
        'Scaling changes a move by a scalar, a single number. Doubling u doubles its change along both axes. Multiplying by −2 also reverses its direction, giving (−6, 2). Multiplying by 0 collapses the move to (0, 0). For the original position P, doubling the move means P + 2u, which is different from doubling the endpoint 2(P + u).',
      ],
      math: ['u + v = (3 + (−2), −1 + 4) = (1, 3)', '−2u = (−2 × 3, −2 × (−1)) = (−6, 2)'],
      questions: [['Predict the end after v alone, then after u.', 'P + v = (−1, 6), then adding u gives (2, 5). Compare the intermediate stop (−1, 6) with (4, 1) for the other order.']]
    },
    {
      id: 'dot-product', title: 'Pair the components and add their products',
      prose: [
        'The dot product compresses two matching-component vectors into one number. Try u dotted with weights w = (2, 3). The horizontal contribution is 3 × 2 = 6 and the vertical contribution is −1 × 3 = −3. The sum is 3. Choose different weights to emphasize a different direction. In the next chapter a row of a matrix will supply the weights for one output.',
        'A result of zero can arise from cancellation even when neither vector is zero. Dot (3, −1) with (1, 3) and both directions make a contribution, 3 and −3. Compare this with a zero move, whose contributions are individually zero. Keeping the products visible shows what happened.',
      ],
      math: ['u · w = u₁w₁ + u₂w₂ = 6 − 3 = 3'],
      example: { code: ['u = [3, -1]', 'for w in [[2, 3], [1, 3]]:',
        '    products = [u[0] * w[0], u[1] * w[1]]', '    print(products, sum(products))'].join('\n'),
        observed: '[6, -3] 3\n[3, -3] 0', label: 'Compare the two sets of weights' },
      questions: [['Find a nonzero vector whose dot product with (2, 1) is zero.', 'One choice is (1, −2). Its contributions are 2 and −2. Say which two axes were paired and why the sum is zero.']]
    }
  ],
  practice: 'math-linear-scale-opening',
}

const matrix = {
  id: 'math-matrix-rows', title: 'Count inputs across and outputs down', lesson: 'math-matrix-rows',
  intro: 'Use a matrix as a rule with several inputs and outputs. Read the shape before doing the arithmetic.',
  before: 'Know how to read vector components and calculate a dot product.',
  parts: [
    {
      id: 'shape', title: 'Read the shape as a promise',
      prose: [
        'A soundboard blends three input channels into two monitoring channels. Each output uses three weights, so record one row of three weights per output. The matrix A has two rows and three columns. Say “two by three.” A 2 × 3 matrix acts on a three-entry column vector and delivers a two-entry output. If the input has the wrong length, the operation is undefined under this rule.',
        'Write Aᵢⱼ for the entry in row i and column j. In mathematical examples we may call them rows 1 and 2. In Python, A[1][0] selects the second row and first weight. The first pair of brackets chooses a whole row; the second selects a position within it.',
      ],
      table: { caption: 'Two output rows for three channels', columns: ['Row', 'Channel 1', 'Channel 2', 'Channel 3'],
        rows: [['Monitor 1', '2', '−1', '0'], ['Monitor 2', '0', '1', '1']] },
      source: ila('Matrix transformations', 'matrix-transformations')
    },
    {
      id: 'row-column-views', title: 'Read the same operation by rows or columns',
      prose: [
        'Send the input column u = (3, 1, −2) through A. Reading by rows gives monitor 1 as 2(3) − 1(1) + 0(−2) = 5, then monitor 2 as 0(3) + 1(1) + 1(−2) = −1. Each result is a dot product. Use this view to calculate one reading at a time.',
        'Reading by columns gives the same pair. Channel 1 contributes 3 times (2, 0), channel 2 contributes 1 times (−1, 1), and channel 3 contributes −2 times (0, 1). Add the contributions component by component. That view is helpful when you want to predict which monitors respond to a changed input.',
        'Imagine turning up only channel 3 by one unit. Its column (0, 1) tells you the change at both monitors. You do not have to calculate the whole new output. Turning up channel 3 has no effect on monitor 1.',
      ],
      math: ['Au = (5, −1)', '3(2, 0) + 1(−1, 1) − 2(0, 1) = (5, −1)'],
      example: { code: ['A = [[2, -1, 0], [0, 1, 1]]', 'for u in [[3, 1, -2], [3, 1, -1]]:',
        '    print([sum(row[j] * u[j] for j in range(3)) for row in A])'].join('\n'),
        observed: '[5, -1]\n[5, 0]', label: 'Test the one-channel change' }
    },
    {
      id: 'shape-check', title: 'Check the lengths before joining rules',
      prose: [
        'It is tempting to write a dot product with zip and let it stop at the shorter input. That is only safe here after you know the lengths match. With A above, dropping the third entry would change the second result. A missing value and a zero value are different assumptions.',
        'If the next rule accepts the two monitor values, it needs two columns. The number of rows in the next rule is free to differ. A shape check answers whether the pipeline makes sense before you calculate an entry.',
      ],
      questions: [
        ['Can two 2 × 3 matrices be applied in succession?', 'No. With column vectors the first outputs two entries, and the second needs three. A second rule with two columns could take the output.'],
        ['Propose an input that isolates channel 3.', 'Use (0, 0, 1). The output is just the third column, (0, 1). A zero vector would not distinguish one channel from another.'],
      ]
    }
  ],
  practice: 'math-linear-row-lab',
}

const composition = {
  id: 'math-compose-order', title: 'Why the first rule sits on the right', lesson: 'math-compose-order',
  intro: 'Build one rule from two and use a revealing input to tell which rule acted first.',
  before: 'You should be able to compute a matrix–vector product and explain what a column of a matrix measures.',
  parts: [
    {
      id: 'trace-the-orders', title: 'Follow the intermediate vector',
      prose: [
        'A plotter has two settings. S doubles the horizontal coordinate and keeps the vertical coordinate. H is a horizontal shear, meaning it adds the vertical coordinate to the horizontal coordinate and keeps the vertical coordinate. Try both orders on v = (2, 3). Write the intermediate pair before jumping to the last result.',
        'S then H gives (4, 3) then (7, 3). H then S gives (5, 3) then (10, 3). Only the latter doubles the contribution already added by the shear. With column vectors the first sequence is H(Sv), abbreviated (HS)v. The matrix closest to the input acts first.',
      ],
      table: { caption: 'Both orders act on the same original input (2, 3)', columns: ['Order', 'After first rule', 'After second rule'],
        rows: [['Scale then shear', '(4, 3)', '(7, 3)'], ['Shear then scale', '(5, 3)', '(10, 3)']] },
      source: ila('Matrix multiplication', 'matrix-multiplication')
    },
    {
      id: 'compose-by-columns', title: 'Build the combined rule one column at a time',
      prose: [
        'Feed the unit moves (1, 0) and (0, 1) through S then H. The first gives (2, 0) and the second gives (1, 1). Those are the two columns of HS. A general input (x, y) is x copies of the first unit move plus y copies of the second. Both operations preserve addition and scalar multiplication, so the same columns combine to give the result for every input, not just for the two unit moves.',
        'For one entry of HS, dot the desired row of H with the desired column of S. H’s first row (1, 1) dotted with S’s second column (0, 1) gives the top-right entry 1. Use shapes as a cross-check. The inner counts must match, and the output rows and input columns are the outer counts.',
      ],
      math: ['(HS)(x, y) = x(2, 0) + y(1, 1) = (2x + y, y)', '(SH)(x, y) = (2x + 2y, y)'],
      example: { code: ['def scale(move):', '    x, y = move', '    return [2 * x, y]', 'def shear(move):', '    x, y = move', '    return [x + y, y]',
        'for v in [[2, 3], [2, 0]]:', '    print(v, shear(scale(v)), scale(shear(v)))'].join('\n'),
        observed: '[2, 3] [7, 3] [10, 3]\n[2, 0] [4, 0] [4, 0]', label: 'Run both orders on two moves' },
    },
    {
      id: 'test-order', title: 'Find a move that actually tests the order',
      prose: [
        'The rules agree on every input with y = 0, although the matrices are different. One passing example cannot establish equality on all inputs. To show that two linear rules on this plane agree everywhere, test both unit moves. Agreement there fixes both columns. To show they differ, one input with different outputs suffices.',
        'Unlike the move additions in Chapter 1, each operation now acts on the result of the earlier one. This is why “I used both rules” does not specify the result. Write the intermediate pair when you are debugging the order.',
      ],
      questions: [
        ['Predict both orders for (0, −2) and explain the difference.', 'S then H gives (−2, −2). H then S gives (−4, −2) because scaling doubles the horizontal change added by the shear.'],
        ['Can opposite orders ever agree on every input?', 'Yes. For example, horizontal scaling and vertical scaling act on separate coordinates. Verify both unit moves to explain why the resulting linear rules are equal.'],
      ]
    }
  ],
  practice: 'math-linear-row-lab',
  practiceNote: 'The row-by-row lab rehearses applying one rule before the separate matrix-order readiness check.',
}

const determinant = {
  id: 'math-determinant-area', title: 'Read area and orientation from two columns', lesson: 'math-determinant-area',
  intro: 'Follow the unit square through a matrix and read its new area, and whether it was turned over, from one number.',
  before: 'Know that the columns of a matrix are the images of the unit arrows, and be able to multiply two 2 × 2 matrices.',
  parts: [
    {
      id: 'square-to-parallelogram', title: 'Send the unit square through the rule',
      prose: [
        'The unit square is spanned by e₁ = (1, 0) and e₂ = (0, 1). A matrix A = [[a, b], [c, d]] sends e₁ to its first column (a, c) and e₂ to its second column (b, d). Because the rule preserves addition, the corner e₁ + e₂ goes to (a + b, c + d). The image is the parallelogram with those two columns as edges.',
        'Why is its area ad − bc? Take a, b, c and d positive with the first column below the second, so ad > bc. The parallelogram sits inside a rectangle of size (a + b) × (c + d). Around it are two triangles of area ac ÷ 2, two of area bd ÷ 2 and two small rectangles of area bc. Subtracting them leaves (a + b)(c + d) − ac − bd − 2bc = ad − bc.',
      ],
      math: ['det [[a, b], [c, d]] = ad − bc', '(a + b)(c + d) − ac − bd − 2bc = ad − bc'],
      source: ila('Determinants and volumes', 'determinants-volumes')
    },
    {
      id: 'area-and-sign', title: 'Read the size and the sign separately',
      prose: [
        'The size |det A| is the factor by which every area changes. The sign tells you whether the order of the edges survives. Going anticlockwise from e₁ you meet e₂. If the image of e₂ is still anticlockwise from the image of e₁, the determinant is positive. A reflection swaps that order, so its determinant is negative.',
        'A determinant of zero means the image has no area. The two columns lie on one line through the origin, or are both zero. Then different inputs land on the same output, which matters in the next chapter.',
      ],
      table: { caption: 'Five rules and what they do to the unit square', columns: ['Matrix', 'det', 'Area factor', 'Orientation'],
        rows: [['[[2, 0], [0, 1]]', '2', '2', 'Kept'], ['[[1, 1], [0, 1]]', '1', '1', 'Kept'], ['[[0, −1], [1, 0]]', '1', '1', 'Kept, a quarter turn'], ['[[1, 0], [0, −1]]', '−1', '1', 'Reversed'], ['[[1, 2], [2, 4]]', '0', '0', 'Flattened']] },
      check: { prompt: 'A rule doubles every area and reflects the plane. What is its determinant?', choices: ['2', '−2', '1/2'], correct: 1,
        explain: 'The size gives the area factor 2, and a reflection makes the sign negative.' }
    },
    {
      id: 'determinant-of-product', title: 'Check that determinants multiply',
      prose: [
        'Apply S, then H. S multiplies every area by det S, and H then multiplies the result by det H. So det(HS) = det H × det S, even though HS and SH are different matrices. Both orders have the same determinant.',
      ],
      example: { code: ['def det(m):', '    return m[0][0] * m[1][1] - m[0][1] * m[1][0]', '',
        'def product(p, q):', '    return [[sum(p[r][k] * q[k][c] for k in range(2)) for c in range(2)] for r in range(2)]', '',
        'h = [[1, 1], [0, 1]]', 's = [[2, 0], [0, 1]]', 'flip = [[1, 0], [0, -1]]',
        'for p, q in [(h, s), (s, h), (flip, s)]:', '    print(product(p, q), det(product(p, q)), det(p) * det(q))'].join('\n'),
        observed: '[[2, 1], [0, 1]] 2 2\n[[2, 2], [0, 1]] 2 2\n[[2, 0], [0, -1]] -2 -2', label: 'Multiply two rules and compare determinants' },
      questions: [
        ['Why must an invertible matrix have a nonzero determinant?', 'If A⁻¹A = I then det A⁻¹ × det A = det I = 1, so det A cannot be 0. Geometrically, a flattened square cannot be unflattened.'],
        ['Two rules each have determinant −1. What is the determinant of the combination, and what does that mean?', 'It is (−1) × (−1) = 1. Two reflections in a row restore the orientation. Reflecting in the x-axis and then in the y-axis, for example, gives a half turn.']
      ]
    }
  ],
  practice: areaPractice.id,
}

const inverse = {
  id: 'math-inverse-undo', title: 'Undo a rule and solve for the input', lesson: 'math-inverse-undo',
  intro: 'Find the rule that returns every output to its input, decide when no such rule exists, and use it to solve a system.',
  before: 'Read the determinant chapter first, and the chapter on linear systems if you have not met elimination.',
  parts: [
    {
      id: 'undo-simple-rules', title: 'Undo a few rules by thinking about them',
      prose: [
        'Before any formula, ask what would reverse each rule. Doubling x is undone by halving x. Adding y to x is undone by subtracting y from x. A quarter turn anticlockwise is undone by a quarter turn clockwise. In each case the product of the rule and its reverse, in either order, is the identity I.',
      ],
      table: { caption: 'Each rule beside the rule that undoes it', columns: ['Rule', 'Matrix', 'Inverse', 'Inverse matrix'],
        rows: [['Double x', '[[2, 0], [0, 1]]', 'Halve x', '[[1/2, 0], [0, 1]]'], ['Add y to x', '[[1, 1], [0, 1]]', 'Subtract y from x', '[[1, −1], [0, 1]]'], ['Quarter turn anticlockwise', '[[0, −1], [1, 0]]', 'Quarter turn clockwise', '[[0, 1], [−1, 0]]']] },
      source: ila('Matrix inverses', 'matrix-inverses')
    },
    {
      id: 'inverse-formula', title: 'Use the 2 × 2 formula and check it',
      prose: [
        'For A = [[a, b], [c, d]], multiply A by [[d, −b], [−c, a]]. The top-left entry is ad − bc, the top-right is −ab + ba = 0, the bottom-left is cd − dc = 0 and the bottom-right is −cb + da. The product is (ad − bc) × I. Dividing by det A, when it is not zero, gives the inverse.',
        'When det A = 0 the same product is the zero matrix and nothing can be divided. Some output has two inputs, so no rule can undo A.',
      ],
      math: ['A⁻¹ = (1 ÷ (ad − bc)) × [[d, −b], [−c, a]]'],
      check: { prompt: 'What is the inverse of [[3, 1], [1, 1]]?', choices: ['[[1/2, −1/2], [−1/2, 3/2]]', '[[1, −1], [−1, 3]]', '[[1/3, 1], [1, 1]]'], correct: 0,
        explain: 'det = 3 − 1 = 2. Swap 3 and 1 on the diagonal, negate the off-diagonal 1s and divide everything by 2.' }
    },
    {
      id: 'solve-with-inverse', title: 'Solve a system in one multiplication',
      prose: [
        'The systems chapter solved 2x + y = 7, x − y = 2 by elimination. With A = [[2, 1], [1, −1]] and b = (7, 2), the solution is u = A⁻¹b. The inverse holds thirds, which floating-point numbers store only approximately, so the example rounds the result to six decimal places before printing it.',
        'To undo two rules, undo the later one first: (HS)⁻¹ = S⁻¹H⁻¹. The example checks this on the scale and shear pair.',
      ],
      example: { code: ['def inverse(m):', '    (a, b), (c, d) = m', '    det = a * d - b * c', '    return [[d / det, -b / det], [-c / det, a / det]]', '',
        'def apply(m, v):', '    return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]', '',
        'a = [[2, 1], [1, -1]]', 'print([round(x, 6) for x in apply(inverse(a), [7, 2])])',
        's = [[2, 0], [0, 1]]', 'h = [[1, 1], [0, 1]]', 'moved = apply(h, apply(s, [1, 3]))',
        'print(moved, "->", apply(inverse(s), apply(inverse(h), moved)))'].join('\n'),
        observed: '[3.0, 1.0]\n[5, 3] -> [1.0, 3.0]', label: 'Solve a system and undo two rules' },
      questions: [
        ['Undo S then H on (5, 3) in the wrong order: S⁻¹ first, then H⁻¹. What do you get?', 'Halving x gives (2.5, 3), then subtracting y gives (−0.5, 3), not (1, 3). The added 3 was halved by mistake.'],
        ['Without solving, decide how many solutions x + 2y = 3, 2x + 4y = 6 has, and how the determinant tells you.', 'det [[1, 2], [2, 4]] = 0, so there is no inverse and not exactly one solution. The second equation is twice the first, so there are infinitely many.']
      ]
    }
  ],
  practice: undoPractice.id,
}

const elimChapter = {
  id: 'math-elimination', title: 'Solve n equations by elimination', lesson: 'math-elimination',
  intro: 'Turn any square system into a triangle with one kind of step, solve it from the bottom, and keep the arithmetic honest on a computer by choosing good pivots.',
  before: 'Read the chapter on linear systems for two equations, and the inverse chapter for when det = 0 blocks a solution.',
  parts: [
    {
      id: 'row-operations', title: 'One move that never changes the solutions',
      prose: [
        'Elimination uses one move: replace row i by row i minus k times row j. Every solution of the old system satisfies the new row, because it is a difference of two true equations. The move is undone by adding k times row j back, so no solution is gained either. Swapping two rows is also safe, since it only changes the order the equations are listed in.',
        'Clear column 0 below the first pivot, then column 1 below the second, and so on. The result is upper triangular: the last equation has one unknown, the one above it two, and so on up. Back substitution solves the last equation first and works upwards.',
      ],
      math: ['row i ← row i − (a_ik ÷ a_kk) × row k', '[[2, 1, 1 | 3], [4, 3, 3 | 7], [8, 7, 9 | 19]] → [[2, 1, 1 | 3], [0, 1, 1 | 1], [0, 0, 2 | 4]]'],
      check: { prompt: 'Which step could change the set of solutions?', choices: ['Multiplying a row by 0', 'Swapping two rows', 'Subtracting 5 times row 0 from row 2'], correct: 0,
        explain: 'Multiplying by 0 turns an equation into 0 = 0 and cannot be undone, so solutions that equation ruled out reappear. The other two steps can be reversed.' },
      source: ila('Row reduction', 'row-reduction')
    },
    {
      id: 'choose-the-pivot', title: 'Swap in the largest pivot',
      prose: [
        'The step divides by the pivot. If the pivot is 0, swap in a lower row with a nonzero entry in that column. Computers also need care when it is merely small. A pivot of 10⁻²⁰ makes a multiplier of 10²⁰, and the other entries of the row vanish in rounding next to it.',
        'Partial pivoting swaps in the row with the largest entry in the pivot column, so every multiplier is between −1 and 1. If even the largest entry is zero, or zero up to rounding, the matrix is singular and there is no unique solution.',
      ],
      example: { code: ['rows = [[0, 1, 2], [1, 1, 3]]', 'best = max(range(2), key=lambda i: abs(rows[i][0]))', 'print("pivot row:", best)', 'rows[0], rows[best] = rows[best], rows[0]',
        'factor = rows[1][0] / rows[0][0]', 'rows[1] = [rows[1][j] - factor * rows[0][j] for j in range(3)]', 'print(rows)',
        'y = rows[1][2] / rows[1][1]', 'x = (rows[0][2] - rows[0][1] * y) / rows[0][0]', 'print(x, y)'].join('\n'),
        observed: 'pivot row: 1\n[[1, 1, 3], [0.0, 1.0, 2.0]]\n1.0 2.0', label: 'Swap a zero pivot out of the way' },
      questions: [
        ['What would the code do without the swap?', 'factor = rows[1][0] / rows[0][0] would divide 1 by 0 and raise ZeroDivisionError. The system y = 2, x + y = 3 is perfectly solvable; only the order of the equations was bad.'],
        ['A column has candidate pivots 0.001, −5 and 3. Which row does partial pivoting choose, and what is the largest multiplier?', 'The row with −5, because |−5| is largest. The multipliers are 0.001 ÷ −5 and 3 ÷ −5, both at most 1 in size.']
      ],
      source: ila('Row reduction', 'row-reduction')
    },
    {
      id: 'count-the-work', title: 'Count the work as n grows',
      prose: [
        'Clearing column k touches the n − k − 1 rows below the pivot, and each needs one division and an update of the n − k entries to the right of the pivot column, including b. Adding these over every column gives about n³ ÷ 3 operations.',
        'So doubling the number of unknowns multiplies the work by about 8. A 1000-unknown system needs about 3 × 10⁸ multiplications, and ten times as many unknowns would need a thousand times as many. How long that takes depends on the machine and the code: the pure-Python loops in this chapter are far slower per operation than the compiled routines real solvers call, so time your own solver rather than trusting a rule of thumb. Large circuit and structure models use the fact that most entries are zero to go much faster.',
      ],
      example: { code: ['def forward_ops(n):', '    ops = 0', '    for k in range(n):', '        for i in range(k + 1, n):', '            ops += 1', '            for j in range(k + 1, n + 1):', '                ops += 1', '    return ops', '',
        'previous = None', 'for n in [10, 20, 40, 80]:', '    ops = forward_ops(n)', '    growth = round(ops / previous, 2) if previous else "-"', '    print(n, ops, round(ops / n ** 3, 3), growth)', '    previous = ops'].join('\n'),
        observed: '10 375 0.375 -\n20 2850 0.356 7.6\n40 22100 0.345 7.75\n80 173800 0.339 7.86', label: 'Count the operations for four sizes' },
      questions: [
        ['Why does ops ÷ n³ settle towards 1/3 instead of staying at 0.375?', 'The exact count has smaller n² and n terms as well. They matter at n = 10 and fade as n grows, leaving the n³ ÷ 3 term.'],
        ['Roughly how many operations does n = 160 need, from the table?', 'About 8 times 173800, so about 1.4 million. The exact count is n³ ÷ 3 plus smaller terms.']
      ]
    }
  ],
  practice: eliminatePractice.id,
}

const eigenChapter = {
  id: 'math-eigen-directions', title: 'Find the directions a matrix only stretches', lesson: 'math-eigen-directions',
  intro: 'Find the arrows a matrix sends along their own line, read the stretch factors from one quadratic, and see why repeating a rule lines every input up with its strongest direction.',
  before: 'Be able to apply a 2 × 2 matrix to a vector and compute a determinant.',
  parts: [
    {
      id: 'stretch-not-turn', title: 'Look for arrows that keep their line',
      prose: [
        'Draw an arrow v and its image Av. Usually Av points somewhere new. Sometimes Av lies on the same line through the origin as v: it may be longer, shorter, reversed or squashed to zero. Then Av = λv for a single number λ. Such a nonzero v is an eigenvector of A and λ is its eigenvalue.',
        'Any nonzero multiple of an eigenvector is another eigenvector with the same λ, because A(kv) = kAv = kλv = λ(kv). So it is really a direction, a whole line of arrows, that A keeps. For A = [[2, 1], [1, 2]] the line through (1, 1) is stretched by 3 and the line through (1, −1) is kept with factor 1. Every other line is turned towards (1, 1).',
      ],
      math: ['Av = λv,  v ≠ 0', '[[2, 1], [1, 2]](1, 1) = (3, 3) = 3(1, 1)', '[[2, 1], [1, 2]](1, −1) = (1, −1) = 1(1, −1)'],
      source: ila('Eigenvalues and eigenvectors', 'eigenvectors')
    },
    {
      id: 'characteristic-equation', title: 'Read the eigenvalues from one quadratic',
      prose: [
        'Av = λv is the same as (A − λI)v = 0. A nonzero v is flattened by A − λI only when that matrix has determinant zero. For A = [[a, b], [c, d]] the determinant of A − λI is (a − λ)(d − λ) − bc, which expands to λ² − (a + d)λ + (ad − bc). The sum a + d of the diagonal is called the trace.',
        'A quadratic has two, one or no real roots, so a 2 × 2 matrix has two, one or no real eigenvalues. Once you have λ, an eigenvector comes from either row of A − λI: the row (p, q) is perpendicular to (q, −p), so (q, −p) is flattened unless the row is all zero.',
      ],
      table: { caption: 'Five matrices, their trace and determinant, and the eigenvalues they give', columns: ['Matrix', 'Trace a + d', 'det', 'Equation', 'Eigenvalues'],
        rows: [['[[2, 1], [1, 2]]', '4', '3', 'λ² − 4λ + 3 = 0', '3 and 1'], ['[[4, 1], [2, 3]]', '7', '10', 'λ² − 7λ + 10 = 0', '5 and 2'],
          ['[[1, 2], [2, 4]]', '5', '0', 'λ² − 5λ = 0', '5 and 0'], ['[[1, 1], [0, 1]]', '2', '1', 'λ² − 2λ + 1 = 0', '1 only'], ['[[0, −1], [1, 0]]', '0', '1', 'λ² + 1 = 0', 'No real eigenvalue']] },
      check: { prompt: 'A 2 × 2 matrix has trace 6 and determinant 8. What are its eigenvalues?', choices: ['4 and 2', '6 and 8', '−4 and −2'], correct: 0,
        explain: 'λ² − 6λ + 8 = (λ − 4)(λ − 2), so λ = 4 or 2. Check: the eigenvalues add to the trace and multiply to the determinant.' },
      source: ila('The characteristic polynomial', 'characteristic-polynomial')
    },
    {
      id: 'power-iteration', title: 'Repeat the rule and watch one direction win',
      prose: [
        'A = [[4, 1], [2, 3]] has eigenvalue 5 along (1, 1) and eigenvalue 2 along (1, −2). The input (1, 0) is (2/3)(1, 1) + (1/3)(1, −2). After k applications the first part has grown by 5ᵏ and the second only by 2ᵏ, so the output points closer and closer to (1, 1).',
        'Divide each new first coordinate by the previous one and the ratio approaches the largest eigenvalue, 5. This is power iteration. It needs only matrix–vector products, so it works on matrices far too large for the quadratic, which is how a ranking of web pages can be computed from a huge table of links.',
      ],
      example: { code: ['def apply(m, v):', '    return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]', '',
        'a = [[4, 1], [2, 3]]', 'v = [1, 0]', 'for step in range(1, 6):', '    w = apply(a, v)', '    print(step, w, round(w[0] / v[0], 4))', '    v = w'].join('\n'),
        observed: '1 [4, 2] 4.0\n2 [18, 14] 4.5\n3 [86, 78] 4.7778\n4 [422, 406] 4.907\n5 [2094, 2062] 4.9621', label: 'Apply the rule five times' },
      questions: [
        ['Why does the ratio approach 5 and not 2?', 'The part of the input along (1, 1) is multiplied by 5 each time and the part along (1, −2) only by 2. After a few steps the first part is so much larger that the output is almost exactly a multiple of (1, 1), and A multiplies that by 5.'],
        ['Predict what happens if you start at (1, −2) instead.', 'It is an eigenvector, so the outputs are (2, −4), (4, −8) and so on. The ratio is exactly 2 from the start, because the input has no part along (1, 1). Rounding errors on a computer would eventually let the stronger direction appear.']
      ],
      source: ila('Stochastic matrices', 'stochastic-matrices')
    }
  ],
  practice: eigenPractice.id,
}

const fitChapter = {
  id: 'math-least-squares', title: 'Fit a line by projecting onto the columns', lesson: 'math-least-squares',
  intro: 'When readings do not fit any line exactly, choose the line that misses them least, and see that the best miss is perpendicular to everything the line could have reached.',
  before: 'Know the dot product, matrix shapes, and how to solve a 2 × 2 system with an inverse.',
  parts: [
    {
      id: 'no-exact-solution', title: 'Write down a system with no solution',
      prose: [
        'Asking a line y = c + mx to pass through (0, 0), (1, 3) and (2, 3) gives three equations in two unknowns. Elimination subtracts the first from the second to get m = 3, then the third reads c + 6 = 3 with c = 0, which is false. Each reading pulls the line its own way.',
        'In the column view, Au is c × (1, 1, 1) + m × (0, 1, 2). Every output A can make lies in the plane spanned by those two columns, and b = (0, 3, 3) is not in it. We cannot hit b, so we ask for the reachable point closest to it.',
      ],
      math: ['[[1, 0], [1, 1], [1, 2]](c, m) = (0, 3, 3)', 'c = 0,  c + m = 3,  c + 2m = 3'],
      graph: {
        caption: 'Three readings, the least-squares line y = 0.5 + 1.5x (solid) and the flat line y = 2 (dashed).',
        description: 'The best line passes below the middle reading and above the outer two. The flat line through the mean point misses the outer readings by much more.',
        xLabel: 'x', yLabel: 'y', x: [0, 1, 2], y: [0, 1, 2, 3, 4],
        curves: [{ label: 'y = 0.5 + 1.5x', points: [[0, 0.5], [2, 3.5]] }, { label: 'y = 2', points: [[0, 2], [2, 2]] }],
        dots: [[0, 0], [1, 3], [2, 3]]
      },
      source: ila('The method of least squares', 'least-squares')
    },
    {
      id: 'project-onto-a-line', title: 'Project onto one column first',
      prose: [
        'Start with the simplest model, y = mx through the origin. Now Au = m × x, where x = (0, 1, 2) is a single column. The closest multiple of x to y is the orthogonal projection: m = (x · y) ÷ (x · x) = 9 ÷ 5 = 1.8. The residual y − 1.8x = (0, 1.2, −0.6) is perpendicular to x.',
        'Why is the perpendicular one the closest? Change m by a small amount and the residual moves along x. By Pythagoras its squared length grows by the square of that move, because the old residual and the move are at right angles. The example tries two other slopes and finds larger sums of squares.',
      ],
      example: { code: ['def dot(p, q):', '    return sum(a * b for a, b in zip(p, q))', '',
        'xs = [0, 1, 2]', 'ys = [0, 3, 3]', 'm = dot(xs, ys) / dot(xs, xs)', 'residual = [y - m * x for x, y in zip(xs, ys)]',
        'print(m, [round(r, 6) for r in residual], round(dot(xs, residual), 9) == 0)', 'for other in [1.5, 2, m]:',
        '    miss = [y - other * x for x, y in zip(xs, ys)]', '    print(other, round(dot(miss, miss), 6))'].join('\n'),
        observed: '1.8 [0.0, 1.2, -0.6] True\n1.5 2.25\n2 2\n1.8 1.8', label: 'Project and compare three slopes' },
      questions: [
        ['The slope through the origin is 1.8, but the full fit has slope 1.5. Why do they differ?', 'The full fit also has an intercept column. Its residual must be perpendicular to both columns, and allowing c = 0.5 lets the line drop at x = 0 and so tilt less.'],
        ['What is the projection of y onto x if y is already a multiple of x, say y = 2x?', 'm = (x · 2x) ÷ (x · x) = 2, and the residual is zero. Projection leaves anything already reachable where it is.']
      ],
      source: ila('Orthogonal projection', 'projections')
    },
    {
      id: 'normal-equations', title: 'Turn perpendicularity into a 2 × 2 system',
      prose: [
        'With two columns, ask for a residual perpendicular to both. Against the column of ones that says Σ(y − c − mx) = 0, so nc + (Σx)m = Σy. Against the x column it says Σx(y − c − mx) = 0, so (Σx)c + (Σx²)m = Σxy. Together these are AᵀAu = Aᵀb.',
        'For the readings, n = 3, Σx = 3, Σx² = 5, Σy = 6 and Σxy = 9. The determinant is 3 × 5 − 3 × 3 = 6, and the inverse formula gives c = (5 × 6 − 3 × 9) ÷ 6 = 0.5 and m = (3 × 9 − 3 × 6) ÷ 6 = 1.5.',
      ],
      table: { caption: 'The five sums for the readings (0, 0), (1, 3), (2, 3)', columns: ['x', 'y', 'x²', 'xy'],
        rows: [['0', '0', '0', '0'], ['1', '3', '1', '3'], ['2', '3', '4', '6'], ['Σx = 3', 'Σy = 6', 'Σx² = 5', 'Σxy = 9']] },
      check: { prompt: 'Which pair of equations do the least-squares c and m satisfy for these readings?', choices: ['3c + 3m = 6 and 3c + 5m = 9', 'c = 0 and c + m = 3', '3c + 3m = 9 and 3c + 5m = 6'], correct: 0,
        explain: 'Each normal equation is a dot product with one column: the ones column gives nc + (Σx)m = Σy, and the x column gives (Σx)c + (Σx²)m = Σxy.' },
    }
  ],
  practice: fitPractice.id,
}

export const linearBook = {
  title: 'Linear Algebra',
  introduction: 'Follow vectors from motion and weighted measurements through matrix transformations, area and inverses to solving for unknown inputs, the directions a matrix keeps, and the best-fit line through data.',
  start: 'Start with signed arithmetic and simple equations. All questions can be explored on paper before using the optional Python examples.',
  chapters: [vectors, matrix, composition, systems, determinant, inverse, elimChapter, eigenChapter, fitChapter]
}
