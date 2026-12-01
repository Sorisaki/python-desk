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

export const linearBook = {
  title: 'Linear Algebra',
  introduction: 'Follow vectors from motion and weighted measurements through matrix transformations to solving for unknown inputs.',
  start: 'Start with signed arithmetic and simple equations. All questions can be explored on paper before using the optional Python examples.',
  chapters: [vectors, matrix, composition, systems]
}
