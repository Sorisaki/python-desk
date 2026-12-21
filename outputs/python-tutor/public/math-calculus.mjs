import { codingTask, mathBlock, mathCheck } from './math-linear.mjs'
import { inTopicOrder } from './lesson-topics.mjs'

const skill = 'math-calculus'
const rate = 'math-average-rate', secant = 'math-secant-refinement', area = 'math-signed-accumulation'
const tangent = 'math-tangent-line', euler = 'math-euler-steps'
const accumulate = 'math-accumulation-rate', newton = 'math-newton-roots'
const averageExample = (start, end) => [
  'start_s = ' + start,
  'end_s = ' + end,
  '',
  'start_m = start_s * start_s',
  'end_m = end_s * end_s',
  'change_m = end_m - start_m',
  'duration_s = end_s - start_s',
  'average_mps = change_m / duration_s',
  'print(change_m, average_mps)'
].join('\n')
const velocityExample = [
  'def velocity(t):',
  '    return t * t - 1',
  '',
  'reference_m = 2 / 3',
  'for n in [1, 2, 4]:',
  '    width_s = 2 / n',
  '    left_m = 0',
  '    trap_m = 0',
  '    for i in range(n):',
  '        start = velocity(i * width_s)',
  '        end = velocity((i + 1) * width_s)',
  '        left_m += width_s * start',
  '        trap_m += width_s * (start + end) / 2',
  '    print(n, round(left_m, 6), round(trap_m, 6), round(trap_m - reference_m, 6))'
].join('\n')

const blocks = [
  mathBlock(rate, 'Read average rate from position and time', [
    'A fictional test cart follows a rule. Square the time in seconds to find the position in metres. The shorthand s(t) = t² gives one output, position s, for each input, time t. The model’s scale is one metre per second squared.',
    'Put time on the horizontal axis and position on the vertical axis. Mark (0 s, 0 m) and (1 s, 1 m). The straight line between the marks rises 1 metre and runs 1 second. Divide the rise by the run to find an average velocity of 1 m/s over the first second. The program below uses the same idea for a later interval.',
    'The program binds each endpoint time to a name, computes the two positions, then finds both differences in the same order, later minus earlier. It prints the position change first and the rate second. A negative position change gives a negative rate when elapsed time is positive.',
    'A single position describes where the cart is. Average velocity describes change over a time interval. With equal endpoint times the duration is zero, so this calculation has no defined average velocity.'
  ], averageExample(1, 3), '8 4.0',
  ['At time 2 s a cart is at 9 m. At time 5 s it is at 3 m. What is its average velocity?', ['+2 m/s', '−2 m/s', '−6 m/s'], 1, 'The change is −6 metres and the interval lasts 3 seconds. Divide to get −2 m/s, a rate in the negative direction.'],
  { predict: 'Before running, predict the signed change in metres and the average rate in metres per second. What would each sign say about the motion?',
    columns: ['Step', 'Calculation', 'Value'],
    rows: [['Read the start', '1 × 1', '1 m'], ['Read the finish', '3 × 3', '9 m'], ['Find the rise', '9 − 1', '8 m'], ['Find the run', '3 − 1', '2 s'], ['Divide rise by run', '8 m ÷ 2 s', '4 m/s']],
    mistakes: { 0: 'Use later position minus earlier position. Travelling towards smaller positions gives a negative change.', 2: '−6 is the position change in metres. Divide it by the time change in seconds to get a rate.' },
    subgoals: [
      { lines: [1, 2], label: 'Bind start and end timestamps', note: 'Keep both endpoints distinct so duration is nonzero.' },
      { lines: [4, 7], label: 'Compute positions and signed changes (later − earlier)', note: 'Matching subtraction order preserves velocity sign.' },
      { lines: [8, 9], label: 'Divide rise by run and print results', note: 'Outputs displacement change (m) and rate (m/s).' }
    ],
    experiment: { prompt: 'Predict each change and rate. Compare two intervals of the same length, one starting where the other ends.', inputs: [
      { id: 'early', label: '0 to 2 seconds', code: averageExample(0, 2), observed: '4 2.0', explanation: 'The positions are 0 m and 4 m. A change of 4 m over 2 s gives 2 m/s.' },
      { id: 'late', label: '2 to 4 seconds', code: averageExample(2, 4), observed: '12 6.0', explanation: 'The positions are 4 m and 16 m. In another two seconds the cart gains 12 m, so the mean rate is now 6 m/s.' }
    ] },
    reflection: { question: 'Can a moving cart have zero average velocity?', answer: 'Yes. A cart can move away from a marker and come back before the second reading. Over the full interval it has zero net change in position. Its distance traveled can still be positive.' } }),
  mathBlock(secant, 'Compare secant slopes on shorter intervals', [
    'Zoom in on a sharp V-shaped corner s(t) = |t − 2| at t = 2 seconds: every secant to the left has slope −1 m/s, and every secant to the right has slope +1 m/s, no matter how tiny h gets. Why does a smooth graph behave differently and settle on one number?',
    'A secant is the line through two points on a graph. Keep the left endpoint at time 2 seconds on s(t) = t² and move the right endpoint closer by shrinking a positive width h. The forward secant slope (s(2 + h) − s(2)) / h is an average velocity across a real interval.',
    'Expand (2 + h)² to 4 + 4h + h². Subtract 4, divide by h, and the slope simplifies to 4 + h whenever h ≠ 0. Both left and right secants approach 4 m/s as h shrinks toward zero, giving the instantaneous rate at 2 seconds. Remember two boundaries: substituting h = 0 directly produces 0/0, and making h absurdly tiny in floating point (such as 10⁻¹⁶) rounds s(2 + h) − s(2) to zero.'
  ], 'def position(t):\n    return t * t\n\nfor h in [1, 0.5, 0.125]:\n    slope = (position(2 + h) - position(2)) / h\n    print(h, slope, slope - 4)', '1 5.0 1.0\n0.5 4.5 0.5\n0.125 4.125 0.125',
  ['Under this forward secant calculation, what slope do you expect for h = 0.25 s?', ['4 m/s exactly', '4.25 m/s', '0.25 m/s'], 1, 'Use 4 + h with h = 0.25. The difference from the limiting rate is still 0.25 m/s.'],
  { predict: 'Will halving h from 1 s to 0.5 s halve the slope, or halve its error from 4 m/s? Predict before running.',
    columns: ['Width h (s)', 'Average velocity (m/s)', 'Estimate minus reference (m/s)'],
    rows: [['1', '5', '+1'], ['0.5', '4.5', '+0.5'], ['0.125', '4.125', '+0.125']],
    subgoals: [
      { lines: [1, 2], label: 'Define smooth position function s(t) = t²', note: 'Smooth curves permit left and right secants to agree.' },
      { lines: [4, 6], label: 'Shrink h and compare forward secant to limit 4', note: 'Error (4 + h) − 4 = h halves whenever h halves.' }
    ],
    mistakes: { 0: '4 m/s is the limiting rate. The finite interval is still 0.25 s wide.', 2: '0.25 m/s is how far the estimate sits above the reference rate.' },
    experiment: { prompt: 'Test two ways secants break down: a sharp corner where left and right disagree, and extreme floating-point cancellation.', inputs: [
      { id: 'corner-kink', label: 'Sharp corner |t − 2| · left and right never agree', code: 'def corner(t):\n    return abs(t - 2)\n\nfor h in [0.5, 0.125, 0.01]:\n    left = (corner(2) - corner(2 - h)) / h\n    right = (corner(2 + h) - corner(2)) / h\n    print(h, round(left, 6), round(right, 6))', observed: '0.5 -1.0 1.0\n0.125 -1.0 1.0\n0.01 -1.0 1.0', explanation: 'Because |t − 2| has a sharp kink at t = 2, the left secant stays −1 and the right secant stays +1 for every h > 0, so no single instantaneous rate exists.' },
      { id: 'float-cancellation', label: 'Tiny h = 1e-16 · floating-point rounding returns 0.0', code: 'def position(t):\n    return t * t\n\nfor h in [1e-4, 1e-8, 1e-16]:\n    slope = (position(2 + h) - position(2)) / h\n    print(h, slope)', observed: '0.0001 4.0001000000078335\n1e-08 3.999999975690116\n1e-16 0.0', explanation: 'Python floats hold ~16 decimal digits: 2 + 1e-16 rounds to 2.0, making the numerator 0.0 instead of approaching 4.' }
    ] },
    reflection: { question: 'Why can’t you set h to zero in the program?', answer: 'The numerator and denominator both become zero. The limit asks what slopes approach as positive widths get smaller. Each individual calculation still needs a positive width.' } }),
  mathBlock(area, 'Accumulate signed change between velocity samples', [
    'On a velocity graph, time is horizontal and signed velocity is vertical. Positive is right. Height in m/s multiplied by width in seconds gives a contribution in metres. A left rectangle holds the starting velocity constant. A trapezoid connects the two sample heights with a straight segment, so its signed area is the width times the average of those two heights.',
    'For sample times 0, 1, and 4 s and velocities −2, 0, and 2 m/s, the widths are 1 and 3 s. The trapezoids contribute −1 m and +3 m, so the displacement is +2 m. Taking absolute values would no longer measure displacement. With a crossing inside an interval, distance would need the areas on each side of zero separately.',
    'For refinement, use a different, fully specified curve v(t) = t² − 1 in m/s on 0 to 2 s. Its supplied position model is s(t) = t³/3 − t in metres: its derivative is v(t). The benchmark displacement is s(2) − s(0) = 2/3 m. With one interval the left rectangle gives −2 m and the trapezoid gives +2 m. Compare each approximate result to the benchmark.'
  ], velocityExample, '1 -2.0 2.0 1.333333\n2 -1.0 1.0 0.333333\n4 -0.25 0.75 0.083333',
  ['Velocity rises in a straight line from −2 m/s to +4 m/s over 3 s. What signed displacement does that interval contribute?', ['+3 m', '+9 m', '−6 m'], 0,
    'The mean of the endpoint heights is +1 m/s. The width is 3 s, giving +3 m. The negative portion subtracts from the positive portion.'],
  { predict: 'Sketch the one-interval rectangle and trapezoid first. With twice as many intervals, predict which trapezoid estimate is closer to 2/3 m.',
    columns: ['Intervals', 'Left rectangles (m)', 'Trapezoids (m)', 'Trapezoids minus 2/3 m'],
    rows: [['1', '−2', '2', '+1.333333 m'], ['2', '−1', '1', '+0.333333 m'], ['4', '−0.25', '0.75', '+0.083333 m']],
    subgoals: [
      { lines: [1, 4], label: 'Specify v(t) = t² − 1 and exact displacement 2/3 m', note: 'Velocity starts negative (−1 m/s) then turns positive after t = 1.' },
      { lines: [5, 8], label: 'Refine step width 2 / n and reset accumulators', note: 'Initialize left_m and trap_m before each interval loop.' },
      { lines: [9, 13], label: 'Accumulate left-endpoint and trapezoid signed strips', note: 'Preserves sign so negative velocities subtract from total.' },
      { lines: [14, 14], label: 'Compare trapezoid error as n doubles', note: 'Error quarters each time n doubles (second-order O(h²)).' }
    ],
    mistakes: { 1: 'Use the signed mean height. Averaging the magnitudes 2 and 4 loses the negative contribution.', 2: '−6 m holds the starting velocity constant for all three seconds. Here the velocity follows the slanted segment.' },
    experiment: { prompt: 'Test what changes when signs are stripped into distance or when unequal interval widths are ignored.', inputs: [
      { id: 'unsigned-distance-trap', label: 'Absolute value trap · distance vs signed displacement', code: 'def velocity(t):\n    return t * t - 1\n\nw = 0.5\nsigned = sum(w * (velocity(i*w) + velocity((i+1)*w)) / 2 for i in range(4))\nunsigned = sum(w * abs(velocity(i*w) + velocity((i+1)*w)) / 2 for i in range(4))\nprint("signed:", round(signed, 6), "unsigned:", round(unsigned, 6))', observed: 'signed: 0.75 unsigned: 2.0', explanation: 'From 0 to 1 s the cart moves west (negative area); from 1 to 2 s it moves east. Taking abs() turns the westward cancellation into distance.' },
      { id: 'unequal-width-trap', label: 'Unequal times [0, 1, 4] · forgetting width breaks sum', code: 'readings = [(0, -2), (1, 0), (4, 2)]\ntrue_disp = sum((b - a) * (u + v) / 2 for (a, u), (b, v) in zip(readings, readings[1:]))\nequal_width_bug = sum(1 * (u + v) / 2 for (_, u), (_, v) in zip(readings, readings[1:]))\nprint("with widths:", true_disp, "unit width bug:", equal_width_bug)', observed: 'with widths: 2.0 unit width bug: 0.0', explanation: 'The second interval lasts 3 s, not 1 s. Dropping interval widths falsely cancels −1 m and +1 m to 0.0 instead of +2.0 m.' }
    ] },
    reflection: { question: 'Would a trapezoid be exact for constant velocity?', answer: 'Yes. Both heights are the same, so their mean equals that constant velocity. Multiplying it by the width gives the exact signed change under the constant-velocity model.' } }),
  mathBlock(tangent, 'Predict nearby values with the tangent line', [
    'The secant lesson found that the cart following s(t) = t² has velocity 4 m/s at 2 s. The tangent line is the straight line through (2 s, 4 m) with that slope. Near 2 s it is the best straight-line stand-in for the curve, so it gives a quick prediction: s(2 + h) ≈ s(2) + 4h. Read it as “start where you are, then add rate × time”.',
    'How good is the prediction? The model gives s(2 + h) = 4 + 4h + h². The tangent line gives 4 + 4h. The gap is exactly h² metres. With h = 0.5 s the prediction is 6 m and the model gives 6.25 m. Halve the step to 0.25 s and the gap falls from 0.25 m to 0.0625 m, a quarter as large.',
    'The gap is h² on both sides, so for h = −0.5 s it is again +0.25 m. The curve bends upward, so it lies above its tangent line in both directions. A prediction for a curve that bends downward would land above the curve instead.',
    'The same reasoning works at any time t₀. The secant slope from t₀ to t₀ + h is 2t₀ + h, which approaches 2t₀, so the tangent prediction is t₀² + 2t₀h and the gap is still h². The next lesson repeats this prediction step after step.'
  ], 'def position(t):\n    return t * t\n\nfor h in [1, 0.5, 0.25, -0.5]:\n    predicted = position(2) + 4 * h\n    actual = position(2 + h)\n    print(h, predicted, actual, actual - predicted)',
  '1 8 9 1\n0.5 6.0 6.25 0.25\n0.25 5.0 5.0625 0.0625\n-0.5 2.0 2.25 0.25',
  ['A model has s(3) = 9 m and velocity 6 m/s at t = 3 s. What does the tangent line predict for t = 3.1 s?', ['9.6 m', '9.61 m', '6.6 m'], 0,
    'Start at 9 m and add rate × time: 6 m/s × 0.1 s = 0.6 m. If the model is s = t², the actual value is 9.61 m, and the gap is 0.1² = 0.01 m.'],
  { predict: 'Predict the gap between the model and the prediction for each step. When h halves, does the gap halve, or shrink by more?',
    columns: ['Step h (s)', 'Tangent prediction (m)', 'Model s(2 + h) (m)', 'Gap (m)'],
    rows: [['1', '4 + 4 = 8', '9', '1'], ['0.5', '4 + 2 = 6', '6.25', '0.25'], ['0.25', '4 + 1 = 5', '5.0625', '0.0625'], ['−0.5', '4 − 2 = 2', '2.25', '0.25']],
    subgoals: [
      { lines: [1, 2], label: 'Define position s(t) = t²', note: 'At t = 2, s(2) = 4 and rate s′(2) = 4.' },
      { lines: [4, 7], label: 'Compare tangent prediction s(2) + 4h to actual s(2 + h)', note: 'Gap actual − predicted = h² scales quadratically with step h.' }
    ],
    mistakes: { 1: '9.61 m is the model’s own value, 3.1². The tangent line leaves out the 0.01 m that comes from h².', 2: 'Start from the position, 9 m. 6.6 m starts from the velocity instead.' },
    experiment: { prompt: 'Test a downward-bending curve and a 10× larger step to see when tangent approximations overshoot or grow fast.', inputs: [
      { id: 'downward-curve', label: 'Downward curve 8 − t² · tangent sits above curve', code: 'def g(t):\n    return 8 - t * t\n\nfor h in [0.5, -0.5]:\n    predicted = g(2) - 4 * h\n    actual = g(2 + h)\n    print(h, predicted, actual, actual - predicted)', observed: '0.5 2.0 1.75 -0.25\n-0.5 6.0 5.75 -0.25', explanation: 'Because g(t) = 8 − t² bends downward, the tangent line lies above the curve on both sides, making actual − predicted = −h² = −0.25.' },
      { id: 'large-step-10x', label: 'Step grows 10× (0.1 -> 1.0 -> 10.0) · gap grows 100×', code: 'for h in [0.1, 1.0, 10.0]:\n    pred = 4 + 4 * h\n    actual = (2 + h) ** 2\n    print(h, round(actual - pred, 6))', observed: '0.1 0.01\n1.0 1.0\n10.0 100.0', explanation: 'Quadratic error h² looks tiny at h = 0.1 (0.01 m) but explodes 100× per 10× step increase, hitting 100 m at h = 10.' }
    ] },
    reflection: { question: 'Why is the gap the same for h = 0.5 and h = −0.5?', answer: 'The gap is h², and squaring removes the sign. The graph of t² bends upward on both sides of t = 2, so the tangent line lies below the curve in both directions.' } }),
  mathBlock(euler, 'Step a model forward from its rate', [
    'Some models give you a rate rule instead of a formula for the value. Take an amount y that grows at a rate equal to its current size, starting at y = 1 when t = 0. The rate depends on the amount you are trying to find, so you cannot add up the rates in advance.',
    'Euler’s method takes tangent-line steps. From the current value, use the rate there to predict a short step ahead, then repeat from the prediction: y_next = y + h × rate. With h = 0.5 the rate starts at 1, so y becomes 1 + 0.5 × 1 = 1.5. The rate is now 1.5, so the next step gives 1.5 + 0.5 × 1.5 = 2.25.',
    'For this model the exact value at t = 1 is the number e = 2.718281828…, which Python provides as math.e. Use it as the benchmark. Every Euler estimate here falls short, because the amount and its rate keep rising during each step while Euler holds the rate at its starting value. Doubling the number of steps cuts the error roughly in half, and the ratio gets closer to one half as the steps shrink.',
    'If the rate depends only on time, as in a velocity rule v(t), each Euler step adds rate × width with the rate from the start of the interval. That is exactly the left rectangle from the signed accumulation lesson.'
  ], 'import math\n\ndef euler(steps):\n    h = 1 / steps\n    y = 1\n    for _ in range(steps):\n        y = y + h * y\n    return y\n\nfor n in [1, 2, 4, 8]:\n    y = euler(n)\n    print(n, round(y, 6), round(y - math.e, 6))',
  '1 2.0 -0.718282\n2 2.25 -0.468282\n4 2.441406 -0.276876\n8 2.565785 -0.152497',
  ['A tank holds 10 L and drains at a rate equal to half its current volume per hour. What does one Euler step of 0.5 h predict?', ['7.5 L', '5 L', '2.5 L'], 0,
    'The rate at the start is −0.5 × 10 = −5 L/h. Over 0.5 h that changes the volume by −2.5 L, so the prediction is 7.5 L.'],
  { predict: 'Work two steps of h = 0.5 by hand. Will the estimate land above or below e? Predict what doubling the number of steps does to the error.',
    columns: ['Steps n', 'Step h', 'Euler value at t = 1', 'Error (value − e)'],
    rows: [['1', '1', '2', '−0.718282'], ['2', '0.5', '2.25', '−0.468282'], ['4', '0.25', '2.441406', '−0.276876'], ['8', '0.125', '2.565785', '−0.152497']],
    subgoals: [
      { lines: [1, 5], label: 'Compute step size h = 1 / steps and initialize y = 1', note: 'All runs finish at t = 1 over equal intervals.' },
      { lines: [6, 8], label: 'Update y using current rate y on every step', note: 'Rate must be recomputed from updated y, not frozen at 1.' },
      { lines: [10, 12], label: 'Measure error against exact benchmark math.e', note: 'Halving h roughly halves error (first-order O(h)).' }
    ],
    walkthrough: {
      id: 'walk-math-euler-steps',
      title: 'Step through two Euler updates of size h = 0.5 for y′ = y',
      purpose: 'See how recomputing the rate at y = 1.5 separates Euler (2.25) from freezing the initial rate (2.0).',
      code: [
        'h = 0.5',
        'y = 1.0',
        'for step in range(2):',
        '    rate = y',
        '    y = y + h * rate'
      ],
      steps: [
        { title: 'Start at t = 0 with y = 1.0', line: 2,
          memory: [{ label: 'h', value: '0.5' }, { label: 'y', value: '1.0', tag: 'updated' }],
          note: 'Initial state y(0) = 1.0.',
          predict: 'What rate is used on step 0, and what does y become at t = 0.5?' },
        { title: 'Step 0: rate = 1.0, advance to t = 0.5', line: 5,
          memory: [{ label: 'rate', value: '1.0', tag: 'updated' }, { label: 'y', value: '1.5', tag: 'updated' }],
          note: 'y = 1.0 + 0.5 × 1.0 = 1.5 (exact e^0.5 ≈ 1.6487, so Euler already lags slightly).',
          predict: 'Does step 1 reuse rate = 1.0, or read the new y = 1.5?' },
        { title: 'Step 1: recompute rate = 1.5', line: 4,
          memory: [{ label: 'rate', value: '1.5', tag: 'updated' }, { label: 'y', value: '1.5' }],
          note: 'The rate rule dy/dt = y depends on the current state y = 1.5.',
          predict: 'Compute y + 0.5 × 1.5.' },
        { title: 'Reach t = 1 with y = 2.25', line: 5,
          memory: [{ label: 'rate', value: '1.5' }, { label: 'y', value: '2.25', tag: 'updated' }],
          note: '2.25 is below e ≈ 2.7183, and beats freezing rate = 1.0 (which stays at 2.0).' }
      ]
    },
    mistakes: { 1: '5 L removes a whole hour of draining. Multiply the rate by the 0.5 h step.', 2: '2.5 L is the change. Add it, with its sign, to the starting 10 L.' },
    experiment: { prompt: 'Test reusing the starting rate and test how a too-large Euler step destabilizes fast decay y′ = −3y.', inputs: [
      { id: 'frozen-rate-bug', label: 'Freeze starting rate = 1 · always stuck at 2.0', code: 'def buggy_euler(steps):\n    h = 1 / steps\n    y = 1\n    rate = y\n    for _ in range(steps):\n        y = y + h * rate\n    return y\n\nprint([round(buggy_euler(n), 6) for n in [1, 2, 4, 8]])', observed: '[2.0, 2.0, 2.0, 2.0]', explanation: 'Computing rate = y outside the loop turns exponential growth into a straight line of slope 1, giving 2.0 for every step count.' },
      { id: 'decay-overshoot', label: 'Fast decay y′ = −3y · large h overshoots below zero', code: 'import math\n\ndef euler_decay(steps):\n    h, y = 1 / steps, 1.0\n    for _ in range(steps):\n        y = y + h * (-3 * y)\n    return y\n\nfor n in [1, 2, 4, 16]:\n    print(n, round(euler_decay(n), 6), round(math.exp(-3), 6))', observed: '1 -2.0 0.049787\n2 0.25 0.049787\n4 0.003906 0.049787\n16 0.036072 0.049787', explanation: 'When h = 1 (n = 1), one step shoots to y = −2.0 even though exact e⁻³ > 0. At n = 2 it alternates signs (1 → −0.5 → +0.25) before stabilizing at smaller h.' }
    ] },
    reflection: { question: 'Why does every Euler estimate here fall below e?', answer: 'The amount keeps growing, so its rate keeps rising during each step. Euler uses the rate from the start of the step, like a left rectangle under a rising graph, so each step adds a little too little. The shortfalls add up.' } }),
  mathBlock(accumulate, 'Recover the rate from a running total', [
    'Keep a running total of displacement as a velocity is sampled. Call it A(t): the signed area under the velocity graph from 0 to t. For the velocity v(t) = 2t m/s sampled every 0.5 s, the trapezoid strips add 0.25, 0.75, 1.25 and 1.75 m, so the totals are 0, 0.25, 1, 2.25 and 4 m. Those are t². The running total of the velocity 2t is the position s = t² from the secant lesson.',
    'Now ask how fast the total itself grows. Going from t to t + h adds one thin strip, about v(t) × h. Divide by h and the secant slope of A is about v(t). As h shrinks the strip gets thinner and the slope approaches v(t) exactly. This is the fundamental theorem of calculus: the rate at which an accumulated amount grows is the rate being accumulated.',
    'The example accumulates v(t) = t², whose strips are not exact trapezoids. At t = 1 it divides the next strip by its width. With h = 0.5 the slope is 1.625. Halving h twice brings it to 1.133, closing in on v(1) = 1 with a gap that roughly halves each time, just like the forward secants.',
    'So accumulating and taking a rate undo each other. That gives a shortcut. If you know any function whose rate is v, its change between two times is the accumulated total. The cart with velocity 2t moves s(3) − s(1) = 9 − 1 = 8 m between 1 s and 3 s, with no strips at all.'
  ], 'def rate(t):\n    return t * t\n\ndef running_total(h, steps):\n    totals = [0]\n    for i in range(steps):\n        t = i * h\n        totals.append(totals[-1] + h * (rate(t) + rate(t + h)) / 2)\n    return totals\n\nfor h in [0.5, 0.25, 0.125]:\n    totals = running_total(h, round(2 / h))\n    i = round(1 / h)\n    strip = totals[i + 1] - totals[i]\n    print(h, totals[i], strip, strip / h)',
  '0.5 0.375 0.8125 1.625\n0.25 0.34375 0.3203125 1.28125\n0.125 0.3359375 0.1416015625 1.1328125',
  ['A tank’s running total of inflow reads 40 L at 10 min and 43 L at 10.5 min. Estimate the inflow rate near 10 min.', ['6 L/min', '3 L/min', '43 L/min'], 0,
    'The total grew by 3 L in 0.5 min. The rate is the growth of the total per minute: 3 ÷ 0.5 = 6 L/min.'],
  { predict: 'Before running, predict whether each slope is above or below v(1) = 1, and roughly how much the gap shrinks when h halves.',
    columns: ['Strip width h (s)', 'Total A(1) (m)', 'Next strip (m)', 'Strip ÷ h (m/s)'],
    rows: [['0.5', '0.375', '0.8125', '1.625'], ['0.25', '0.34375', '0.3203125', '1.28125'], ['0.125', '0.3359375', '0.1416015625', '1.1328125']],
    subgoals: [
      { lines: [1, 2], label: 'Define the rate function v(t) = t²', note: 'At t = 1, the true rate is 1.' },
      { lines: [4, 9], label: 'Accumulate trapezoid strips into running totals A(t)', note: 'Each entry extends A by one strip width h.' },
      { lines: [11, 15], label: 'Extract the strip after t = 1 and divide by h', note: 'Recovers v(1) = 1 as strip width h shrinks.' }
    ],
    mistakes: { 1: '3 L is how much the total changed. Divide by the 0.5 min it took.', 2: '43 L is the total so far. The rate comes from how fast the total changes, not from its size.' },
    experiment: { prompt: 'Test what happens to A(t) when the rate crosses zero and why adding a constant offset leaves net change unchanged.', inputs: [
      { id: 'sign-change-peak', label: 'v(t) = 3 − t · total peaks where rate crosses zero', code: 'def v(t):\n    return 3 - t\n\ntotal = 0\nfor t in [0, 1, 2, 3, 4]:\n    print(f"t={t} v={v(t)} A={total}")\n    total += 1 * (v(t) + v(t + 1)) / 2', observed: 't=0 v=3 A=0\nt=1 v=2 A=2.5\nt=2 v=1 A=4.0\nt=3 v=0 A=4.5\nt=4 v=-1 A=4.0', explanation: 'While v > 0, A grows to 4.5 at t = 3 where v(3) = 0. Once v < 0, new negative strips pull A back down to 4.0.' },
      { id: 'antiderivative-shift', label: 'Shifted position F(t) = t² + 10 · same rate, same net change', code: 'F1 = lambda t: t * t\nF2 = lambda t: t * t + 10\nprint("change F1:", F1(3) - F1(1), "change F2:", F2(3) - F2(1))', observed: 'change F1: 8 change F2: 8', explanation: 'Adding +10 shifts both endpoints equally, so F(3) − F(1) cancels the constant and matches the accumulated change.' }
    ] },
    reflection: { question: 'A running total stays at 12 m from 4 s to 6 s. What was the velocity then?', answer: 'Zero. The total stops changing only when nothing is being added, so the rate being accumulated is zero there, even though the total itself is large.' } }),
  mathBlock(newton, 'Find a root by halving and by tangent steps', [
    'When does the cart on s(t) = t² reach 2 m? That asks for a root of f(t) = t² − 2, a time where f is zero. The answer is √2 = 1.41421…, but suppose you only have the function. f(1) = −1 is negative and f(2) = 2 is positive, so the graph crosses zero somewhere in between.',
    'Bisection keeps that bracket. Test the midpoint, then keep the half whose ends still have opposite signs. f(1.5) = 0.25 is positive, so the root is in [1, 1.5]. Each step halves the width, like the search window in the Discrete lessons, so after 5 steps the bracket [1.40625, 1.4375] is 1/32 wide. It never fails, but it gains only about one decimal digit every 3.3 steps.',
    'Newton’s method uses the tangent-line lesson instead. At a guess t, the tangent line f(t) + f′(t)(x − t) crosses zero at x = t − f(t) ÷ f′(t). Here the rate is f′(t) = 2t. From t = 2: 2 − 2 ÷ 4 = 1.5, then 1.5 − 0.25 ÷ 3 = 1.41667. The tangent misses the curve by about the square of the step, so the error is roughly squared each time: 0.086, 0.0025, 0.000002, then about 10⁻¹².',
    'The speed has a price. Newton needs the rate, and it can fail where the rate is zero: from t = 0 the tangent is flat and the step divides by zero. Practical solvers often bracket first with bisection and then switch to Newton.'
  ], "import math\n\ndef f(t):\n    return t * t - 2\n\nlo, hi = 1, 2\nfor _ in range(5):\n    mid = (lo + hi) / 2\n    if f(mid) < 0:\n        lo = mid\n    else:\n        hi = mid\nprint('bisection', lo, hi, hi - lo)\n\nt = 2\nfor step in range(1, 5):\n    t = t - f(t) / (2 * t)\n    print(step, round(t, 10), '%.1e' % abs(t - math.sqrt(2)))",
  'bisection 1.40625 1.4375 0.03125\n1 1.5 8.6e-02\n2 1.4166666667 2.5e-03\n3 1.4142156863 2.1e-06\n4 1.4142135624 1.6e-12',
  ['Newton’s method for f(t) = t² − 2 starts at t = 1. What is the next guess?', ['1.5', '0.5', '3'], 0,
    'f(1) = −1 and f′(1) = 2, so the step is 1 − (−1 ÷ 2) = 1.5. The tangent line at (1, −1) rises with slope 2 and reaches zero half a unit later.'],
  { predict: 'Predict the bracket after two bisection steps, then the first two Newton guesses from t = 2. Which method has the smaller error after four steps?',
    columns: ['Newton step', 'Guess t', 'f(t) = t² − 2', 'Error |t − √2|'],
    rows: [['0', '2', '2', '0.59'], ['1', '1.5', '0.25', '0.086'], ['2', '1.4166666667', '0.0069444', '0.0025'], ['3', '1.4142156863', '0.0000060', '0.0000021'], ['4', '1.4142135624', 'about 4.5 × 10⁻¹²', 'about 1.6 × 10⁻¹²']],
    subgoals: [
      { lines: [1, 4], label: 'Define target function f(t) = t² − 2', note: 'Root is √2 ≈ 1.41421356.' },
      { lines: [6, 13], label: 'Shrink opposite-sign bracket by bisection', note: 'Five steps halve width [1, 2] to 1/32 = 0.03125.' },
      { lines: [15, 18], label: 'Run four Newton tangent steps from t = 2', note: 'Error roughly squares each iteration once close to √2.' }
    ],
    walkthrough: {
      id: 'walk-math-newton-roots',
      title: 'Step through Newton’s tangent updates for f(t) = t² − 2',
      purpose: 'Follow how dividing height f(t) by slope f′(t) = 2t squares the error each iteration—and why f′(0) = 0 fails.',
      code: [
        't = 2.0',
        'for step in range(1, 4):',
        '    height = t * t - 2',
        '    slope = 2 * t',
        '    t = t - height / slope'
      ],
      steps: [
        { title: 'Start at t = 2.0', line: 1,
          memory: [{ label: 't', value: '2.0', tag: 'updated' }, { label: '|t − √2|', value: '0.5858' }],
          note: 'Initial guess sits right of √2.',
          predict: 'At t = 2.0, what are height f(2) and slope 2t?' },
        { title: 'Step 1: subtract 2 / 4 to reach 1.5', line: 5,
          memory: [{ label: 'height', value: '2.0' }, { label: 'slope', value: '4.0' }, { label: 't', value: '1.5', tag: 'updated' }, { label: '|t − √2|', value: '0.0858', tag: 'changed' }],
          note: 'The tangent line from (2, 2) with slope 4 hits zero at t = 1.5.',
          predict: 'Next, height is 0.25 and slope is 3.0. Where does step 2 land?' },
        { title: 'Step 2: subtract 0.25 / 3 to reach 1.4167', line: 5,
          memory: [{ label: 'height', value: '0.25' }, { label: 'slope', value: '3.0' }, { label: 't', value: '1.416667', tag: 'updated' }, { label: '|t − √2|', value: '0.00245', tag: 'changed' }],
          note: 'Error dropped from 0.086 to 0.0025 (already accurate to two decimals!).' },
        { title: 'Step 3: reaches 1.414216 (error ~2.1e-6)', line: 5,
          memory: [{ label: 'height', value: '0.006944' }, { label: 'slope', value: '2.833333' }, { label: 't', value: '1.41421569', tag: 'updated' }, { label: '|t − √2|', value: '2.1e-06', tag: 'changed' }],
          note: 'Each step roughly doubles the number of correct digits—provided slope ≠ 0.' }
      ]
    },
    mistakes: { 1: 'f(1) is negative, so subtracting f ÷ f′ = −0.5 adds 0.5. Watch the sign.', 2: 'That divides f′ by f. The step is f ÷ f′: the height to remove divided by the slope.' },
    experiment: { prompt: 'Test both methods against two edge traps: a zero slope where Newton stalls, and a tangent root with no sign change.', inputs: [
      { id: 'zero-slope-trap', label: 't₀ = 0 · flat tangent breaks Newton, bisection succeeds', code: 'def newton_safe(t0):\n    if 2 * t0 == 0:\n        return "Zero slope: Newton divides by zero"\n    return t0 - (t0 * t0 - 2) / (2 * t0)\n\nprint(newton_safe(0))\nlo, hi = 0.0, 2.0\nfor _ in range(4):\n    mid = (lo + hi) / 2\n    if mid * mid - 2 < 0:\n        lo = mid\n    else:\n        hi = mid\nprint("bisection [0, 2]:", lo, hi)', observed: 'Zero slope: Newton divides by zero\nbisection [0, 2]: 1.375 1.5', explanation: 'At t = 0 the tangent has slope 0 and is parallel to the axis. Bisection ignores slopes and cleanly brackets √2 inside [0, 2].' },
      { id: 'even-root-no-bracket', label: 'Tangent root (t − 1)² = 0 · no sign change for bisection', code: 'g = lambda t: (t - 1) ** 2\nprint("signs at [0, 2]:", g(0), g(2), "product > 0?", g(0) * g(2) > 0)\nt = 2.0\nfor step in range(4):\n    t = t - (t - 1) ** 2 / (2 * (t - 1))\n    print(step + 1, t)', observed: 'signs at [0, 2]: 1 1 product > 0? True\n1 1.5\n2 1.25\n3 1.125\n4 1.0625', explanation: 'Because (t − 1)² touches zero without crossing, bisection sees +1 at both ends and misses it; Newton still approaches 1, though only linearly (halving each step).' }
    ] },
    reflection: { question: 'Why does Newton’s method fail if you start at t = 0?', answer: 'The rate there is 2 × 0 = 0, so the tangent line is flat and never reaches zero, and the step divides by zero. Bisection on [0, 2] still works, because it only needs the signs at the two ends.' } })
]

const openingLab = codingTask('math-calc-average-opening', skill, rate, 'lab', 'Find average velocity from two readings',
  'Complete average_velocity(first, last). Both readings are [time in seconds, position in metres] with integer values. Times arrive in nondecreasing order. Return the signed average velocity in m/s. If both timestamps are equal, return None. Keep fractional rates and do the later-minus-earlier subtraction for both axes.',
  'def average_velocity(first, last):\n    duration_s = last[0] - first[0]\n    if duration_s == 0:\n        return None\n    change_m = last[1] - first[1]\n    return change_m',
  'def average_velocity(first, last):\n    duration_s = last[0] - first[0]\n    if duration_s == 0:\n        return None\n    return (last[1] - first[1]) / duration_s',
  [['average_velocity', [[2, 7], [6, 1]], -1.5, 'Negative fractional rate', 'The displacement is −6 m. Divide by four elapsed seconds.'],
   ['average_velocity', [[-1, 8], [1, 8]], 0, 'Same position later', 'Zero displacement over two seconds is a valid average rate.'],
   ['average_velocity', [[3, 4], [3, 9]], null, 'Equal timestamps', 'Return None before dividing if the elapsed time is zero.'],
   ['average_velocity', [[5, -2], [7, 8]], 5, 'Cross the position origin', 'Subtract the signed starting position from the ending position.']],
  ['Name the units of change_m. Which quantity changes them into metres per second?', 'Divide the signed position change by duration_s after the zero-duration guard.'],
  'A returned displacement has units of metres. A longer interval can give the same displacement at a smaller average rate, so the time difference matters.')

const lab = codingTask('math-calc-rectangle-lab', skill, area, 'lab', 'Accumulate signed left rectangles',
  'A fictional test cart reports equally spaced signed velocity samples in m/s, with a positive spacing step_s in seconds. samples includes both endpoints, so the final reading ends the final interval and starts no new interval. Write left_displacement(samples, step_s). Return signed displacement in metres using the starting velocity on each interval, rounded to six decimal places. With fewer than two samples return 0. Predict which samples contribute before editing.',
  'def left_displacement(samples, step_s):\n    total_m = 0\n    for value in samples:\n        total_m += value * step_s\n    return round(total_m, 6)',
  'def left_displacement(samples, step_s):\n    total_m = 0\n    for value in samples[:-1]:\n        total_m += value * step_s\n    return round(total_m, 6)',
  [['left_displacement', [[2, -4, 6], 0.5], -1, 'Two signed intervals', 'Write down the two starting velocities. The last 6 ends the second interval.'],
   ['left_displacement', [[-1.5, 2], 0.25], -0.375, 'Fractional signed contribution', 'Multiply the first velocity by a quarter of a second.'],
   ['left_displacement', [[5], 2], 0, 'One reading', 'One timestamp cannot bound a time interval.'],
   ['left_displacement', [[], 1], 0, 'Empty log', 'Keep the initial total if there are no intervals.']],
  ['Count time intervals in a sketch of three samples.', 'Only the first two readings start an interval. You can select all but the last with samples[:-1].'],
  'Counting the final velocity invents an extra interval. Taking absolute values loses the direction that the velocity sign represents.')

const application = codingTask('math-calc-cart-displacement', skill, area, 'application', 'Estimate a survey cart’s net displacement',
  'A fictional survey cart logs readings [time_s, velocity_mps] at strictly increasing times in seconds, with unequal spacing allowed. Positive velocity points east. Assume velocity changes linearly between consecutive samples. Write survey_displacement(readings). Return signed net displacement in metres, rounded to six decimal places, with 0 for fewer than two readings. Use each interval’s own width and the mean of its endpoint velocities. The benchmark fixtures include fractional results. After rounding, the checker uses exact equality for whole-valued expected results and isclose with relative and absolute tolerances of 1e-9 for fractional expected results.',
  'def survey_displacement(readings):\n    pass',
  'def survey_displacement(readings):\n    total = 0\n    for i in range(1, len(readings)):\n        start_s, start_v = readings[i - 1]\n        end_s, end_v = readings[i]\n        total += (end_s - start_s) * (start_v + end_v) / 2\n    return round(total, 6)',
  [['survey_displacement', [[[0, -2], [1.5, 0], [2, 3], [4, 1]]], 3.25, 'Unequal widths and signed heights', 'Write the three widths 1.5, 0.5, and 2. Then check the first signed contribution, −1.5 m.'],
   ['survey_displacement', [[[2, -4], [3, 1], [3.5, -2]]], -1.75, 'Net motion west', 'Keep the negative sign and subtract timestamps to measure the width.'],
   ['survey_displacement', [[[0, 1], [0.2, 0.3], [0.4, -1.6]]], 0, 'Cancellation at zero', 'Keep signed contributions through the full sum and round the result once.'],
   ['survey_displacement', [[[0, 0], [0.1, 0.00006]]], 0.000003, 'Near zero with a real contribution', 'The height average is 0.00003 m/s. Multiplying by 0.1 s still gives a small nonzero displacement.'],
   ['survey_displacement', [[[2, 4]]], 0, 'Single timestamp', 'Avoid inventing a width for a single measurement.'],
   ['survey_displacement', [[]], 0, 'Empty log', 'No pair of timestamps means no area.']],
  ['Write a small table with a row for every time interval. Label width and endpoint velocities separately.', 'Visit the current and previous reading together. Sum width times signed mean height, then round once.'],
  'A global sample width fails on uneven logs. Unsigned contributions fail when the cart spends part of its trip traveling west. One zero-width-free interval with a negative mean exposes the sign mistake.')

const diagnostic = codingTask('math-calc-python-durations', skill, area, 'diagnostic', 'Python readiness · total session durations',
  'Each row [start, finish] is an integer time pair in minutes, with finish at least start. Rows can describe separate, overlapping sessions. Return total minutes across the rows, counting each session once. Empty input gives 0.',
  'def total_minutes(sessions):\n    pass', 'def total_minutes(sessions):\n    return sum(end - start for start, end in sessions)',
  [['total_minutes', [[[2, 7], [4, 6], [10, 10]]], 7, 'Two lengths and one zero', 'Subtract within each row before summing.'],
   ['total_minutes', [[[50, 55]]], 5, 'Nonzero start', 'Use finish minus start.'],
   ['total_minutes', [[]], 0, 'Empty list', 'Return the initial total.']],
  ['Find the duration of one row before combining rows.', 'Each term is finish − start.'], 'Summing finish times gives a result that changes if the same sessions are moved later.')
const diagnostic2 = codingTask('math-calc-python-offsets', skill, area, 'diagnostic', 'Python readiness · accumulate signed record changes',
  'Each row [before, after] gives two integer inventory readings. Return the net change across all rows, counting decreases with their signs. Empty input gives 0.',
  'def net_changes(counts):\n    pass', 'def net_changes(counts):\n    return sum(after - before for before, after in counts)',
  [['net_changes', [[[6, 9], [12, 4], [3, 9]]], 1, 'Increase, decrease, increase', 'Trace the individual changes +3, −8, and +6.'],
   ['net_changes', [[[6, 6], [10, 7]]], -3, 'Zero followed by decrease', 'A correct running total can be negative.'],
   ['net_changes', [[]], 0, 'No readings', 'Return zero without looking up a row.']],
  ['A change needs two quantities in each row.', 'Keep each difference signed as you update the total.'], 'Adding magnitudes hides cancellation when some bins gained stock and others lost it.')

const check = mathCheck('math-calc-width-check', 'Math readiness · pick interval widths', skill, area,
  'A robot samples at 0, 2, and 3 s with velocities −3, −1, and +5 m/s. Use a straight segment between samples. What signed displacement does the full log give?',
  ['−2 m', '0 m', '+6 m'], 0, 'Width 2 times mean −2 gives −4 m. Width 1 times mean +2 adds +2 m. The total is −2 m.')
const check2 = mathCheck('math-calc-sign-check', 'Math readiness · compare two routes', skill, area,
  'Two carts report the same two successive mean velocities: +3 m/s, then −3 m/s. Cart A’s widths are 1 s and 2 s. Cart B’s widths are 2 s and 1 s. Which has greater signed displacement?',
  ['They tie at 0 m', 'Cart A by 6 m', 'Cart B by 6 m'], 2, 'A has +3 − 6 = −3 m and B has +6 − 3 = +3 m. The wider interval has more influence.')

export const calculus = {
  id: 'calculus', title: 'Numerical Calculus', skill, summary: 'Investigate how rates change and how signed rates accumulate.',
  blocks: inTopicOrder('calculus', blocks), openingLab, lab, application, diagnostics: [diagnostic, diagnostic2], checks: [check, check2],
  mathObjective: area, pythonObjectives: ['loops-total', 'py-test-compose'],
  pythonEvidence: [{ key: 'py-check-reading@1@original', objective: 'py-test-compose' }],
  mathNeeds: 'Combine signed velocities with the correct widths.',
  pythonNeeds: 'Accumulate a summary and return it from a function.',
  pythonBridge: {
    heading: 'Keep a total across neighboring readings',
    prose: ['When you need a pair of neighbors, start the current index at 1. Then i − 1 is the earlier entry and i is the later one. With zero or one entry, range(1, len(values)) has no visits.',
      'Start the running total before processing pairs. The new total uses the old total and this pair’s contribution. Put the return after the loop so every pair gets a turn.'],
    example: { code: 'values = [1, 4, 2, 7]\ntotal = 0\nfor i in range(1, len(values)):\n    step = values[i] - values[i - 1]\n    total += step\n    print(step, total)', observed: '3 3\n-2 1\n5 6' },
    prompt: 'Trace the total after the middle pair. What result would you get if you returned immediately after the first visit?',
    answer: 'The first visit adds 3 and the second adds −2, leaving 1. An early return would give 3 and ignore both later visits. A useful test includes more than one nonzero contribution with opposite signs.'
  },
  reading: {
    [rate]: { heading: 'Read rise and run with units', prose: ['A graph point has both a time and a position. The pair (3 s, 9 m) is a location on the position graph. An average velocity uses two points in order. If the difference in time is positive, the sign of the change in position sets the sign of the rate.', 'A constant position graph lies flat. Its average velocity is zero over every nonzero interval, even if the position itself is far from the origin.'], prompt: 'A device moves from 20 m to 14 m in 3 s. State its average velocity, with units, and explain what a negative value means.', answer: 'The rise is −6 m and the run is 3 s, so the rate is −2 m/s. The mean signed rate points toward decreasing position. This alone cannot say whether the motion ever changed direction.', source: ['Active Calculus · How do we measure velocity?', 'https://activecalculus.org/single/sec-1-1-vel.html'] },
    [secant]: { heading: 'Shrink the interval and compare with a benchmark', prose: ['A smaller positive h asks for an average over a shorter time window at the same starting point. In the lesson’s quadratic model, each forward secant differs from 4 m/s by exactly h in numeric value when h is measured in seconds.', 'The direction matters. A secant just to the left of the point approaches the same rate from below in this model. The algebra establishes this limiting behavior. A few computed points can illustrate it, and a very tiny floating-point step can lose accuracy when close position values are subtracted.'], prompt: 'For the same model at time 2, use the interval from 1.5 s to 2 s. Predict the rate and compare it to the forward estimate over 2 s to 2.5 s.', answer: 'The left interval gives (4 − 2.25)/0.5 = 3.5 m/s. The right interval gives 4.5 m/s. Say which side each estimate uses and identify 4 m/s as the model’s limiting rate.', source: ['Active Calculus · Instantaneous velocity', 'https://activecalculus.org/single/sec-1-1-vel.html'] },
    [area]: { heading: 'Use each width and keep the sign', prose: ['For the three samples (0 s, −2 m/s), (1 s, 0 m/s), and (4 s, 2 m/s), connect consecutive points by straight segments. The left segment has width 1 s and mean height −1 m/s. The right segment has width 3 s and mean height +1 m/s. Add −1 m and +3 m to get +2 m. Pretending both widths are equal makes the contributions cancel.', 'For the refinement benchmark, the entered curve v(t) = t² − 1 is smooth. The trapezoid approximation error is estimate minus the reference displacement, in metres. In the displayed runs, halving the uniform step reduced the positive trapezoid error by a factor of four. That observation describes this model and these steps. With an unknown curve between measured samples, the trapezoid sum is exact for the chosen piecewise-linear model and is an estimate for the actual motion.'], prompt: 'Keep the velocities −2, 0, +2 m/s. Change one timestamp so the signed displacement becomes zero. State the implied widths and the sign of each contribution.', answer: 'Move the middle sample to 2 s and keep the endpoints at 0 s and 4 s. Both widths are 2 s, so the signed contributions −2 m and +2 m cancel. A sound explanation accounts for both widths and for the below-zero part of the velocity graph.', source: ['Driscoll and Braun · Numerical integration', 'https://fncbook.com/integration/'] },
    [tangent]: { heading: 'Use the rate to predict a nearby value', prose: ['A tangent-line prediction needs two facts at one moment: the value and the rate. For a step h, predict value + rate × h. The prediction is exact for a straight-line model, and close for a smooth curve when h is small.', 'For s(t) = t² the gap between model and prediction is exactly h². In general the gap shrinks faster than h itself, so halving a small step cuts the gap to roughly a quarter. Which side the curve falls on depends on which way it bends.'], prompt: 'At t = 1 s the model s(t) = t² has s = 1 m and velocity 2 m/s. Predict s(1.5) and find the gap.', answer: 'The prediction is 1 + 2 × 0.5 = 2 m. The model gives 1.5² = 2.25 m, so the gap is 0.25 m = 0.5². The same gap appeared at t = 2, because the gap is h² wherever you start.', source: ['Matt Boelkins, Active Calculus · The tangent line approximation', 'https://activecalculus.org/single/sec-1-8-tangent-line.html'] },
    [euler]: { heading: 'Build a path from a rate rule', prose: ['Euler’s method needs a starting value, a rate rule and a step h. Each step computes the rate at the current value, multiplies by h and adds the result. The estimate after n steps uses only earlier estimates, so errors made early are carried forward.', 'Smaller steps cost more work and usually give smaller errors. In the growth example the error roughly halves when h halves. A method whose error is proportional to h is called first order. The trapezoid’s error fell by four when h halved, so it is second order.'], prompt: 'Use two Euler steps of 0.5 h for a tank of 10 L that drains at a rate of half its volume per hour.', answer: 'First step: rate −5 L/h, change −2.5 L, volume 7.5 L. Second step: rate −3.75 L/h, change −1.875 L, volume 5.625 L. The second step must use the rate at 7.5 L, not the starting rate.', source: ['Matt Boelkins, Active Calculus · Euler’s method', 'https://activecalculus.org/single/sec-7-2-euler.html'] },
    [accumulate]: { heading: 'Recover the rate from a running total', prose: ['An accumulation function A(t) records the signed area under a rate graph from a fixed start up to t. Each new strip adds about rate × width, so the slope of A at t is the rate at t. Where the rate is positive A rises, where it is negative A falls, and where the rate crosses zero A has a peak or a dip.', 'Run the idea backwards and it becomes a shortcut. Any function F whose rate is v has the same changes as the running total, so the accumulated change from a to b is F(b) − F(a). This is the fundamental theorem of calculus, and the numerical strips are a way to check it.'], prompt: 'A cart’s velocity is v(t) = 2t m/s. Without adding strips, find its displacement from 1 s to 3 s, then check it with one trapezoid.', answer: 's(t) = t² has rate 2t, so the displacement is s(3) − s(1) = 9 − 1 = 8 m. One trapezoid is 2 s wide with mean height (2 + 6) ÷ 2 = 4 m/s, which gives 8 m too. A straight-line rate makes the trapezoid exact.', source: ['Matt Boelkins, Active Calculus · The second fundamental theorem of calculus', 'https://activecalculus.org/single/sec-5-2-FTC2.html'] },
    [newton]: { heading: 'Find a root by halving and by tangent steps', prose: ['A root of f is an input where f is zero. If f is continuous and f(lo), f(hi) have opposite signs, a root lies between them. Bisection tests the midpoint and keeps the half that still changes sign, so after n steps the bracket is 2ⁿ times narrower.', 'Newton’s method replaces the curve by its tangent line and jumps to where that line is zero: t_next = t − f(t) ÷ f′(t). Close to a simple root the error is roughly squared at every step, so the number of correct digits about doubles. Far from the root, or where f′ is near zero, a step can land somewhere useless.'], prompt: 'Take one Newton step for f(t) = t² − 9 from t = 4, then a second, and say which side of the root 3 each guess lands on.', answer: 'f(4) = 7 and f′(4) = 8, so the first step gives 4 − 7 ÷ 8 = 3.125. Then f(3.125) = 0.765625 and f′ = 6.25, giving 3.125 − 0.1225 = 3.0025. Both guesses are above 3: the curve bends upward, so each tangent line reaches zero just right of the root.', source: ['Driscoll & Braun, Fundamentals of Numerical Computation · Newton’s method', 'https://fncbook.com/newton/'] }
  }
}
