import { codingTask } from './math-linear.mjs'

const velocitySource = ['Matt Boelkins, Active Calculus · How do we measure velocity?', 'https://activecalculus.org/single/sec-1-1-vel.html']
const areaSource = ['Matt Boelkins, Active Calculus · Determining distance traveled from velocity', 'https://activecalculus.org/single/sec-4-1-velocity-distance.html']
const differencesSource = ['Driscoll & Braun, Fundamentals of Numerical Computation · Finite differences', 'https://fncbook.com/finitediffs/']
const integrationSource = ['Driscoll & Braun, Fundamentals of Numerical Computation · Numerical integration', 'https://fncbook.com/integration/']

export const approximationPractice = { ...codingTask('math-book-calc-rate-errors', 'math-calculus', 'math-secant-refinement', 'independent',
  'Report two rate estimates and their errors',
  'Implement rate_report(left, middle, right, h, reference). The first three arguments are positions in metres at times t − h, t, and t + h. h is positive and measured in seconds. reference is the benchmark velocity in m/s at t. Return [forward estimate, centered estimate, forward error, centered error] in m/s. Each signed error is estimate minus reference. Round each result to nine decimal places after computing it. Use the original, unrounded estimates to compute the errors. The checker compares fractional expected entries with relative and absolute tolerances of 1e-9 and compares whole-valued entries exactly.',
  'def rate_report(left, middle, right, h, reference):\n    pass',
  [
    'def rate_report(left, middle, right, h, reference):',
    '    forward = (right - middle) / h',
    '    centered = (right - left) / (2 * h)',
    '    return [round(x, 9) for x in [forward, centered, forward - reference, centered - reference]]',
  ].join('\n'),
  [
    ['rate_report', [1, 2, 4, 0.5, 3.5], [4, 3, 0.5, -0.5], 'Errors on opposite sides of the reference', 'The centered reading spans two steps, and its error is signed.'],
    ['rate_report', [2, 1.5, -1, 0.25, -4], [-10, -6, -6, -2], 'Rates at decreasing positions', 'Subtract the earlier position in each estimate, even when the right position is negative.'],
    ['rate_report', [0, 0, 0.000004, 0.5, 0.000006], [0.000008, 0.000004, 0.000002, -0.000002], 'Small nonzero rates and errors', 'Keep the meaningful digits and round only the returned results.'],
    ['rate_report', [1, 2, 3, 1, 1], [1, 1, 0, 0], 'Constant benchmark velocity', 'Both differences agree for these equally spaced positions on a straight line.'],
    ['rate_report', [0, 0.2, 0.7, 0.75, 0.55], [0.666666667, 0.466666667, 0.116666667, -0.083333333], 'Fractional estimates and errors', 'Use each formula’s own duration and compute the signed errors before rounding.'],
  ],
  ['Draw the times t − h, t, and t + h and mark which pair each estimate uses.', 'The centered estimate spans 2h. Subtract the reference from each raw estimate.'],
  'An estimate and its signed error have the same units. An error below zero says that estimate is smaller than the benchmark.'), optional: true }

const average = {
  id: 'math-average-rate', title: 'Read rise and run with units', lesson: 'math-average-rate',
  intro: 'Measure average velocity from two positions and see what that number can tell you about the whole trip.',
  before: 'You need subtraction, division, and the idea that a graph assigns one position to each time.',
  parts: [
    {
      id: 'position-graph', title: 'A graph of where you are',
      prose: [
        'A cart rolls beside a marked rail. Let t be elapsed time in seconds and s(t) its position in metres measured from a fixed mark. Larger positions are to the right. The point (1, 6) on the graph means that at 1 second the cart is 6 metres to the right of the chosen origin. Position is a location. Displacement measures how much that location changes.',
        'Look first at the interval from 1 s to 3 s. The cart goes from 6 m to 0 m. Before calculating, decide whether the average velocity should be positive, negative, or zero. On the graph a negative slope points downward as time increases.',
      ],
      graph: { caption: 'Cart positions at the measured times. Straight segments show one possible path between readings.',
        description: 'Position rises from 2 at time 0 to 6 at time 1, then falls to 0 at time 3 and returns to 2 at time 4.',
        xLabel: 'Time t (s)', yLabel: 'Position s(t) (m)', x: [0, 1, 2, 3, 4], y: [0, 2, 4, 6],
        curves: [{ label: 'Possible cart position between readings', points: [[0, 2], [1, 6], [3, 0], [4, 2]] }],
        dots: [[0, 2], [1, 6], [3, 0], [4, 2]] },
      source: velocitySource
    },
    {
      id: 'average-velocity', title: 'Compute a signed change per second',
      prose: [
        'Use later minus earlier for both differences. Between t₀ = 1 s and t₁ = 3 s, Δs (“change in position”) is 0 − 6 = −6 m and Δt is 3 − 1 = 2 s. The average is −3 m/s. This is the slope of the line through those two graph points. It is the constant velocity that would produce the same signed change in the same duration.',
        'On the whole interval from 0 to 4 s the signed change is zero because the cart returns to 2 m. Under the straight-segment model shown, it travels 4 + 6 + 2 = 12 metres. Its average speed is 3 m/s while its average velocity is zero. From the endpoint readings alone you can compute average velocity. You would need more information about the path to infer distance.',
      ],
      math: ['Average velocity = (s(t₁) − s(t₀)) ÷ (t₁ − t₀)', 'For the middle leg: −6 m ÷ 2 s = −3 m/s'],
      table: { caption: 'Read each graph interval in the same direction', columns: ['Interval (s)', 'Change (m)', 'Duration (s)', 'Average velocity (m/s)'],
        rows: [['0 → 1', '+4', '1', '+4'], ['1 → 3', '−6', '2', '−3'], ['3 → 4', '+2', '1', '+2'], ['0 → 4', '0', '4', '0']] },
    },
    {
      id: 'check-the-denominator', title: 'Distinguish zero change from zero time',
      prose: [
        'Two positions can agree across a positive duration and give an average velocity of zero. Two readings with identical timestamps give no elapsed interval. Treating both cases as zero would erase the distinction. Below, each reading is a pair of time and position and the duration check happens before division.',
      ],
      example: { code: ['def average(a, b):', '    dt = b[0] - a[0]', '    if not dt:', '        return None',
        '    return (b[1] - a[1]) / dt', 'print(average([1, 6], [3, 0]))',
        'print(average([0, 2], [4, 2]))', 'print(average([1, 6], [1, 6]))'].join('\n'),
        observed: '-3.0\n0.0\nNone', label: 'Run three kinds of interval' },
      questions: [
        ['Predict the average velocity of a cart at 15 m both at 2 s and 5 s.', 'The duration is 3 s and the displacement is 0 m, so the average is 0 m/s. Those readings alone do not say whether it moved in between.'],
        ['Explain why averaging the three leg velocities gives the wrong trip velocity.', 'The legs differ in duration. Multiply each leg’s average velocity by its duration to recover its displacement. Add the displacements and divide by the sum of the durations.'],
      ],
    },
  ],
  practice: 'math-calc-average-opening',
}

const secants = {
  id: 'math-secant-refinement', title: 'Shrink the interval and compare with a benchmark', lesson: 'math-secant-refinement',
  intro: 'Keep one point fixed while the other approaches it. Watch interval averages approach an instantaneous rate.',
  before: 'You should be able to read a position graph and calculate an average velocity.',
  parts: [
    {
      id: 'secant-and-tangent', title: 'Use a second point to estimate a slope',
      prose: [
        'For an ideal cart, take the numerical position in metres to be s(t) = t² + t when t is measured in seconds. At t = 1 the position is 2 m. With positions a second apart, the average velocity from t = 1 to t = 2 is (6 − 2) ÷ 1 = 4 m/s. This is the slope of a secant, a line through two distinct points on the graph.',
        'Now draw a second secant using t = 1.5. Will its slope still be 4? The graph bends upward, so the later part of a longer interval includes faster motion. A narrower secant is a way of asking what the slope is around the original point. If the slopes from both sides approach the same value, that is the tangent slope and, here, the instantaneous velocity.',
      ],
      graph: { caption: 'Position curve and the secant from t = 1 to t = 2.',
        description: 'The dashed line joins (1, 2) to (2, 6). Between those points the rising position curve lies below it.',
        xLabel: 'Time t (s)', yLabel: 'Position s(t) (m)', x: [0, 0.5, 1, 1.5, 2], y: [0, 2, 4, 6],
        curves: [{ label: 's(t) = t² + t', points: Array.from({ length: 21 }, (_, i) => [i / 10, (i / 10) ** 2 + i / 10]) },
          { label: 'Secant on [1, 2]', points: [[1, 2], [2, 6]] }], dots: [[1, 2], [2, 6]] },
      source: velocitySource
    },
    {
      id: 'shrink-from-both-sides', title: 'Explain the trend with algebra',
      prose: [
        'Let h be a positive step in seconds. Expanding s(1 + h) gives 2 + 3h + h². Subtract the starting position 2 and divide by h. That leaves 3 + h in m/s. For the interval from 1 − h to 1, expand s(1 − h) = 2 − 3h + h². The slope is then 3 − h. The two slopes squeeze toward 3 m/s. The algebra explains the trend beyond the three examples shown.',
        'You may cancel h because h is nonzero. Plugging zero into the original difference quotient would divide zero by zero. The limit describes what slopes approach as the step shrinks. It does not ask a program to divide by zero.',
      ],
      math: ['Right secant: (s(1 + h) − s(1)) ÷ h = 3 + h', 'Left secant: (s(1) − s(1 − h)) ÷ h = 3 − h'],
      table: { caption: 'Average velocities approach the same benchmark from opposite sides', columns: ['h (s)', 'Left (m/s)', 'Right (m/s)'],
        rows: [['1', '2', '4'], ['0.5', '2.5', '3.5'], ['0.25', '2.75', '3.25']] },
      example: { code: ['def s(t):', '    return t * t + t', 'for h in [1, 0.5, 0.25]:',
        '    print(h, (s(1) - s(1 - h)) / h, (s(1 + h) - s(1)) / h)'].join('\n'),
        observed: '1 2.0 4.0\n0.5 2.5 3.5\n0.25 2.75 3.25', label: 'Print the left and right slopes' },
    },
    {
      id: 'when-a-slope-fails', title: 'Test what happens at a corner',
      prose: [
        'Consider a different rule s(t) = |t − 1|, with numerical positions in metres. On the left of 1 the position decreases at 1 m/s. On the right it increases at 1 m/s. The two slopes stay at −1 and +1 no matter how narrow the intervals. At the corner there is no common tangent slope. Small steps only reveal whatever behavior the model has there.',
      ],
      questions: [
        ['Predict both secants for the quadratic model with h = 0.1 s.', 'They are 2.9 and 3.1 m/s. Each is 0.1 m/s away from 3, on a different side.'],
        ['Explain why the corner has no instantaneous velocity in this model.', 'Give the separate limiting slopes and show they disagree. A slope computed across both sides could average to zero without being a tangent slope.'],
      ],
    },
  ],
  practice: 'math-calc-average-opening',
  practiceNote: 'The two-reading lab checks the secant calculation used before shrinking an interval.',
}

const area = {
  id: 'math-signed-accumulation', title: 'Use each width and keep the sign', lesson: 'math-signed-accumulation',
  intro: 'Turn a log of velocities into accumulated displacement. Choose what the velocity does between readings.',
  before: 'Read signed velocities in metres per second and find the width between neighboring timestamps.',
  parts: [
    {
      id: 'signed-area', title: 'Build displacement from short intervals',
      prose: [
        'Velocity is signed. Positive means motion to the right of the chosen axis, and negative means motion to the left. On an interval of constant velocity, multiplying velocity by elapsed time gives the signed position change. The units cancel as (m/s) × s = m. A negative interval decreases the running displacement.',
        'Consider readings at 0, 2, and 5 seconds with velocities −2, 0, and 4 m/s. The widths are 2 and 3 seconds. A left rectangle holds the earlier velocity constant until the next sample, giving contributions −4 m and 0 m. The last reading gives an endpoint. It does not create a third interval.',
      ],
      math: ['Width Δt = later time − earlier time', 'Left rectangle = Δt × earlier velocity'],
      source: areaSource
    },
    {
      id: 'choose-an-interpolation', title: 'Join successive readings with a straight segment',
      prose: [
        'Suppose instead that velocity changes linearly between readings. Its average over one interval is then the mean of its endpoint heights. Multiply that by the interval width for the trapezoid rule. On the first interval the mean is −1 m/s and the contribution is −2 m. On the second the mean is 2 m/s and the contribution is +6 m. Their signed sum is +4 m.',
        'The same three readings gave −4 m under the left-constant model. The readings alone do not tell you which shape the path takes between them. Naming the interpolation, the rule for filling in the gaps, makes your estimate interpretable. If a segment crosses zero, one side contributes negatively. For distance, split at the crossing and add the two magnitudes instead.',
      ],
      math: ['Trapezoid contribution = Δt × (earlier velocity + later velocity) ÷ 2'],
      graph: { caption: 'Read the two unequal widths and the signs from the velocity graph.',
        description: 'The first segment rises from −2 to zero in 2 seconds. The second rises from zero to 4 over 3 seconds. A dashed line marks zero velocity.',
        xLabel: 'Time t (s)', yLabel: 'Velocity v(t) (m/s)', x: [0, 1, 2, 3, 4, 5], y: [-2, 0, 2, 4],
        curves: [{ label: 'Straight segments between readings', points: [[0, -2], [2, 0], [5, 4]] },
          { label: 'Zero velocity', points: [[0, 0], [5, 0]] }], dots: [[0, -2], [2, 0], [5, 4]] },
      table: { caption: 'Compare interval contributions using the two models', columns: ['Interval (s)', 'Width (s)', 'Left model (m)', 'Linear model (m)'],
        rows: [['0 → 2', '2', '−4', '−2'], ['2 → 5', '3', '0', '+6'], ['Total', '5', '−4', '+4']] },
      source: integrationSource
    },
    {
      id: 'accumulate', title: 'Make Python add one interval at a time',
      prose: [
        'Keep the two running totals outside the loop. Pair each reading with its successor and use that pair’s own width. Predict what the second contribution will do to each previous total before running. In a log with fewer than two readings there are no intervals, so both accumulated totals stay at zero.',
      ],
      example: { code: ['readings = [(0, -2), (2, 0), (5, 4)]', 'left = trap = 0',
        'for (a, va), (b, vb) in zip(readings, readings[1:]):', '    width = b - a',
        '    left += width * va', '    trap += width * (va + vb) / 2', '    print(width, left, trap)'].join('\n'),
        observed: '2 -4 -2.0\n3 -4 4.0', label: 'Print the two running totals' },
      questions: [
        ['On a single linear interval from −2 to +2 m/s over 4 s, find displacement and distance.', 'Displacement is zero. The straight line crosses zero halfway. Each half gives a triangle of width 2 s and height 2 m/s, so distance is 2 + 2 = 4 m.'],
        ['Could your estimate be exact for an actual cart?', 'Yes, if the between-sample rule equals the actual velocity throughout each interval. Even when an estimate happens to equal the true total, the readings alone cannot prove that agreement.'],
      ],
    },
  ],
  practice: 'math-calc-rectangle-lab',
}

export const tangentPractice = { ...codingTask('math-book-calc-tangent', 'math-calculus', 'math-tangent-line', 'independent',
  'Compare tangent-line predictions with readings',
  'A position model gives position s0 in metres and velocity v0 in m/s at time t0 in seconds. Implement tangent_gaps(t0, s0, v0, readings). readings is a list of [time, position] pairs measured later or earlier. For each reading in order, return [prediction, gap], where prediction = s0 + v0 × (time − t0) and gap = position − prediction. Round both to nine decimal places. Return an empty list for no readings. The checker compares fractional entries with a tolerance of 1e-9.',
  'def tangent_gaps(t0, s0, v0, readings):\n    pass',
  [
    'def tangent_gaps(t0, s0, v0, readings):',
    '    rows = []',
    '    for time, position in readings:',
    '        prediction = s0 + v0 * (time - t0)',
    '        rows.append([round(prediction, 9), round(position - prediction, 9)])',
    '    return rows',
  ].join('\n'),
  [
    ['tangent_gaps', [2, 4, 4, [[2.5, 6.25], [2.25, 5.0625]]], [[6, 0.25], [5, 0.0625]], 'The lesson’s cart', 'Predict 4 + 4 × 0.5 = 6 m. The reading 6.25 m is 0.25 m higher.'],
    ['tangent_gaps', [3, 9, 6, [[2.9, 8.41]]], [[8.4, 0.01]], 'A step backwards', 'time − t0 = −0.1 s, so the prediction is 9 − 0.6 = 8.4 m.'],
    ['tangent_gaps', [1, 10, -2, [[2, 7], [4, 4]]], [[8, -1], [4, 0]], 'Falling position', 'A negative velocity lowers the prediction as time increases.'],
    ['tangent_gaps', [0, 0, 3, []], [], 'No readings', 'Return an empty list.'],
  ],
  ['Write the time step for each reading before multiplying.', 'Use the step time − t0, which can be negative. Then subtract the prediction from the reading.'],
  'Measuring the step from 0 instead of t0 works only when t0 = 0. The backward step checks that a negative step lowers the prediction.'), optional: true }

export const eulerPractice = { ...codingTask('math-book-calc-euler', 'math-calculus', 'math-euler-steps', 'independent',
  'Step a cooling model with Euler’s method',
  'A cup of tea at temperature start (°C) sits in a room at room °C. Its temperature changes at the rate −k × (T − room) degrees per minute, where T is the current temperature. Implement cool(start, room, k, h, steps). Take steps Euler steps of h minutes and return the list of temperatures, starting with start, so it has steps + 1 entries. Round each entry to nine decimal places when you store it, and keep stepping from the unrounded value. The checker compares fractional entries with a tolerance of 1e-9.',
  'def cool(start, room, k, h, steps):\n    pass',
  [
    'def cool(start, room, k, h, steps):',
    '    temperature = start',
    '    temperatures = [start]',
    '    for _ in range(steps):',
    '        rate = -k * (temperature - room)',
    '        temperature = temperature + h * rate',
    '        temperatures.append(round(temperature, 9))',
    '    return temperatures',
  ].join('\n'),
  [
    ['cool', [90, 20, 0.5, 1, 3], [90, 55, 37.5, 28.75], 'Three one-minute steps', 'The first rate is −0.5 × 70 = −35 °C per minute, so the temperature falls to 55. Recompute the rate from 55.'],
    ['cool', [90, 20, 0.5, 0.5, 2], [90, 72.5, 59.375], 'Half-minute steps', 'Each step changes the temperature by 0.5 × rate.'],
    ['cool', [20, 20, 0.3, 2, 2], [20, 20, 20], 'Already at room temperature', 'The rate is zero, so nothing changes.'],
    ['cool', [5, 20, 0.1, 1, 2], [5, 6.5, 7.85], 'Warming up', 'Below room temperature the rate is positive.'],
    ['cool', [60, 20, 0.2, 1, 0], [60], 'No steps', 'Return just the starting temperature.'],
  ],
  ['Work one step on paper: rate from the current temperature, then change = h × rate.', 'Update the temperature, then compute the next rate from the updated value.'],
  'Using the starting rate for every step treats the cooling as a straight line. Recomputing the rate after each step is what makes this Euler’s method.'), optional: true }

const approximations = {
  id: 'math-calc-approximation', title: 'Compare approximations and measure error', lesson: 'math-signed-accumulation',
  intro: 'Use known answers to compare two rate estimates and two ways to accumulate motion.',
  before: 'Be able to calculate a secant slope and a signed rectangle or trapezoid contribution.',
  parts: [
    {
      id: 'measure-error', title: 'Decide what the estimate should approximate',
      prose: [
        'An approximation needs a target quantity. Here we can compute that quantity from a model, so use it as a reference. Define signed error as estimate minus reference. Positive error means the estimate is high. Absolute error is the magnitude of that difference. Compare magnitudes when asking which result is closer, and keep the sign when asking which direction the method misses.',
        'Imagine a smooth position model whose numerical rule is s(t) = t³ with t in seconds and s in metres. The coefficient is 1 m/s³. We want the velocity exactly at 2 s. Expanding the forward difference and shrinking h gives 12 m/s as the reference for this model. Your estimate is an interval slope, so its error also has units of m/s.',
      ],
      math: ['Error = estimate − reference', 'Forward difference = (s(2 + h) − s(2)) ÷ h = 12 + 6h + h²']
    },
    {
      id: 'forward-and-centered', title: 'Compare looking forward with looking both ways',
      prose: [
        'The forward difference uses t and t + h. The centered difference uses t − h and t + h, a span of 2h. You need both neighboring readings for the centered formula, so it cannot be used as written at the edge of a data log. Start with h = 0.5 s, predict which estimate is closer to 12 m/s, and then predict what halving h will do.',
        'Expanding the cubic on both sides gives s(2 ± h) = 8 ± 12h + 6h² ± h³. Subtracting the earlier value from the later one cancels the even powers. Dividing by 2h leaves 12 + h². Thus the centered error for this exact cubic is h², and halving h divides that error by four. In the forward error 6h + h², the 6h term starts to dominate as h shrinks.',
        'The pattern depends on the model, on available readings, and on usable arithmetic. A noisy position log can make tiny differences unreliable. An exactly linear position function has zero error for both formulas in exact arithmetic. The example shows a trend under stated conditions, not a promise that a smaller step always helps.',
      ],
      math: ['Centered difference = (s(2 + h) − s(2 − h)) ÷ (2h) = 12 + h²'],
      table: { caption: 'Position model s(t) = t³, reference velocity 12 m/s', columns: ['h (s)', 'Forward (m/s)', 'Forward error (m/s)', 'Centered (m/s)', 'Centered error (m/s)'],
        rows: [['0.5', '15.25', '+3.25', '12.25', '+0.25'], ['0.25', '13.5625', '+1.5625', '12.0625', '+0.0625']] },
      example: { code: ['def s(t):', '    return t ** 3', 'reference = 12',
        'for h in [0.5, 0.25]:', '    f = (s(2 + h) - s(2)) / h',
        '    c = (s(2 + h) - s(2 - h)) / (2 * h)', '    print(h, f, f - reference, c, c - reference)'].join('\n'),
        observed: '0.5 15.25 3.25 12.25 0.25\n0.25 13.5625 1.5625 12.0625 0.0625', label: 'Compare errors at two step widths' },
      source: differencesSource,
      questions: [['For h = 0.125 s, predict the centered error without running.', 'It is 0.125² = 0.015625 m/s. The reference is still 12 m/s and the centered estimate is still above it.']]
    },
    {
      id: 'area-with-a-reference', title: 'Compare left rectangles with trapezoids',
      prose: [
        'Use a different model for accumulation. Let velocity in m/s have the numerical rule v(t) = t² with t measured in seconds. On [0, 2] s the position change is 8/3 m. A benchmark comes from the position model s(t) = t³/3, whose derivative is v(t). Subtract s(0) from s(2). The error now has units of metres.',
        'Take two intervals with h = 1 s. Left rectangles use heights 0 and 1, giving 1 m. The trapezoids use mean heights 0.5 and 2.5, giving 3 m. Halve h to 0.5 s. Before running, predict whether the estimates move toward the reference from above or below. On this convex increasing curve the left steps lie below the curve, while the straight chords lie above it.',
        'For straight-line velocity on an interval the trapezoid is exact in ideal arithmetic. The line’s signed area is an initial rectangle plus a triangle for the change in height. Algebraically that is h × v₀ + h × (v₁ − v₀)/2, or h × (v₀ + v₁)/2. That identity works even if the line crosses zero. A smooth curve can still depart from a chord, so the identity does not give exactness for the quadratic model.',
      ],
      table: { caption: 'On [0, 2] s, compare each estimate with 8/3 m', columns: ['h (s)', 'Left (m)', 'Left error (m)', 'Trapezoid (m)', 'Trapezoid error (m)'],
        rows: [['1', '1', '−5/3', '3', '+1/3'], ['0.5', '1.75', '−11/12', '2.75', '+1/12']] },
      example: { code: ['def v(t):', '    return t * t', 'reference = 8 / 3', 'for n in [2, 4]:', '    h = 2 / n',
        '    left = trap = 0', '    for i in range(n):', '        a, b = v(i * h), v((i + 1) * h)',
        '        left += h * a', '        trap += h * (a + b) / 2',
        '    print(f"{h:g} {left:g} {left-reference:.6f} {trap:g} {trap-reference:.6f}")'].join('\n'),
        observed: '1 1 -1.666667 3 0.333333\n0.5 1.75 -0.916667 2.75 0.083333', label: 'Halve the accumulation step' },
      source: integrationSource,
      margin: {
        title: 'Archimedes and a curved region',
        text: 'In Quadrature of the Parabola, Archimedes asked how to find the area between a parabola and a chord. His geometric argument adds successive layers of inscribed triangles and bounds the leftover area. The result is four-thirds of the first triangle with the same base and height as the segment. It is an example of using simpler shapes and controlling what is left over, long before modern integral notation.',
        source: ['Archimedes, Quadrature of the Parabola, propositions 20–24, translated by T. L. Heath',
          'https://www.aproged.pt/biblioteca/worksofarchimede.pdf'],
      }
    },
    {
      id: 'interpret-the-comparison', title: 'Name the assumption behind your conclusion',
      prose: [
        'In the two runs the quadratic trapezoid error changed from 1/3 m to 1/12 m, a factor of four. That is an observed refinement result with a known benchmark. The straight-line result above is an exactness argument. It follows from the geometry on each interval and holds for any choice of endpoints under the linear model.',
      ],
      check: { prompt: 'Velocity goes in a straight line from 2 to 5 m/s over 3 s. What signed displacement follows from that model?',
        choices: ['6 m', '10.5 m', '15 m'], correct: 1,
        explain: 'The starting rectangle is 3 × 2 = 6 m and the added triangle is 3 × (5 − 2) ÷ 2 = 4.5 m. Together they give 10.5 m.' },
      questions: [
        ['A centered estimate has error −0.02 m/s and the forward estimate has error +0.05 m/s. Explain which is closer.', 'Compare 0.02 with 0.05. The centered estimate is closer and below the benchmark. The forward estimate is farther away and above it.'],
        ['What could you check if the same measured data have no known reference?', 'Compare estimates at multiple available step widths for sensitivity. State that the agreement does not establish actual error. A comparison with a trusted benchmark is a different test.'],
      ]
    },
  ],
  practice: approximationPractice.id,
}

const tangent = {
  id: 'math-tangent-line', title: 'Use the rate to predict a nearby value', lesson: 'math-tangent-line',
  intro: 'Turn a rate at one moment into a prediction a short time later, and measure how the prediction drifts from the model.',
  before: 'Know how a secant slope approaches the velocity at a moment, from Shrink the interval and compare with a benchmark.',
  parts: [
    {
      id: 'tangent-prediction', title: 'Start where you are, then add rate × time',
      prose: [
        'At t = 2 s the cart following s(t) = t² is at 4 m and moving at 4 m/s. If it kept that velocity, after h more seconds it would be 4h metres further on. The straight line s = 4 + 4(t − 2) is the tangent line at t = 2. It touches the curve there and has the same slope.',
        'The prediction is in metres because a velocity in m/s times a time step in s gives metres. With h = 0.25 s the prediction is 5 m. The model gives 2.25² = 5.0625 m.',
      ],
      math: ['s(2 + h) ≈ s(2) + 4h', 's(2 + h) − (s(2) + 4h) = h²'],
      source: ['Matt Boelkins, Active Calculus · The tangent line approximation', 'https://activecalculus.org/single/sec-1-8-tangent-line.html']
    },
    {
      id: 'tangent-gap', title: 'Watch the gap shrink faster than the step',
      prose: [
        'Expanding (2 + h)² = 4 + 4h + h² shows the gap is exactly h². So the gap divided by the step is h, which shrinks to zero. This is what makes the tangent line the best straight line near t = 2: any other slope m leaves a gap of (4 − m)h + h², and dividing by h does not go to zero.',
        'For a model that bends the other way the tangent line lies above the curve. For a straight-line model the gap is zero for every h.',
      ],
      example: { code: ['def s(t):', '    return t * t', '',
        'for m in [4, 5]:', '    for h in [0.5, 0.25, 0.125]:', '        gap = s(2 + h) - (s(2) + m * h)', '        print(m, h, gap, gap / h)'].join('\n'),
        observed: '4 0.5 0.25 0.5\n4 0.25 0.0625 0.25\n4 0.125 0.015625 0.125\n5 0.5 -0.25 -0.5\n5 0.25 -0.1875 -0.75\n5 0.125 -0.109375 -0.875', label: 'Compare the tangent slope with a wrong slope' },
      questions: [
        ['In the run with slope 5, what does gap ÷ h approach as h shrinks?', 'It approaches −1, which is 4 − 5. A wrong slope leaves a gap proportional to h, so the prediction never gets better than a fixed fraction of the step.'],
        ['Predict the gap for h = −0.1 with the tangent slope 4.', 'It is (−0.1)² = 0.01 m. The curve lies above the tangent on both sides.']
      ]
    }
  ],
  practice: tangentPractice.id,
}

const eulerChapter = {
  id: 'math-euler-steps', title: 'Build a path from a rate rule', lesson: 'math-euler-steps',
  intro: 'Use a rule for the rate to build a whole path, one tangent-line step at a time, and measure the error against a known value.',
  before: 'Be able to make a tangent-line prediction and to add a left-rectangle contribution.',
  parts: [
    {
      id: 'euler-by-hand', title: 'Take the steps by hand',
      prose: [
        'A rate rule says how fast a quantity changes given its current value. For the growth model the rate equals the current amount y. Starting from y = 1 with h = 0.25, the steps are 1 → 1.25 → 1.5625 → 1.953125 → 2.44140625. Each step multiplies by 1 + h, so n steps of size 1 ÷ n give (1 + 1/n)ⁿ.',
        'Write a table with one row per step: time, value, rate, change. Every row is computed from the row above it, exactly like a loop that updates one variable.',
      ],
      table: { caption: 'Four Euler steps of h = 0.25 for growth at a rate equal to the amount', columns: ['Time', 'Value y', 'Rate', 'Change h × rate'],
        rows: [['0', '1', '1', '0.25'], ['0.25', '1.25', '1.25', '0.3125'], ['0.5', '1.5625', '1.5625', '0.390625'], ['0.75', '1.953125', '1.953125', '0.48828125'], ['1', '2.44140625', '', '']] },
      source: ['Matt Boelkins, Active Calculus · Euler’s method', 'https://activecalculus.org/single/sec-7-2-euler.html']
    },
    {
      id: 'euler-error', title: 'Measure the error as the step shrinks',
      prose: [
        'The exact value at t = 1 is e. Doubling the number of steps reduces the error by a factor that approaches 2. That is first-order behaviour: the error is roughly proportional to h. The trapezoid in the accumulation chapters was second order, its error falling by four when h halved.',
        'A smaller step costs more steps. A thousand steps here still leave an error near 0.00136, which is why practical solvers use cleverer, higher-order steps.',
      ],
      example: { code: ['import math', '',
        'def euler(steps):', '    y = 1', '    for _ in range(steps):', '        y += y / steps', '    return y', '',
        'previous = None', 'for n in [10, 20, 40, 1000]:', '    error = math.e - euler(n)',
        '    ratio = "-" if previous is None else round(previous / error, 3)', '    print(n, round(error, 6), ratio)', '    previous = error'].join('\n'),
        observed: '10 0.124539 -\n20 0.064984 1.916\n40 0.033218 1.956\n1000 0.001358 24.463', label: 'Watch the error halve' },
      questions: [
        ['The last ratio, 24.463, is far from 2. Why?', 'The step went from 40 to 1000, a factor of 25, not 2. A first-order error shrinks in proportion to h, so a ratio near 25 is what the pattern predicts.'],
        ['If the rate depended only on time, which method from the accumulation chapter would Euler’s method become?', 'Left rectangles. Each step adds the rate at the start of the interval times its width.']
      ]
    }
  ],
  practice: eulerPractice.id,
}

export const calculusBook = {
  title: 'Numerical Calculus',
  introduction: 'Investigate rates, signed accumulation, the error in computed estimates, and models built step by step from a rate.',
  start: 'Start with signed arithmetic, graph coordinates, and simple powers.',
  chapters: [average, secants, area, approximations, tangent, eulerChapter]
}
