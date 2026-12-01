import { codingTask, mathBlock, mathCheck } from './math-linear.mjs'

const skill = 'math-calculus'
const rate = 'math-average-rate', secant = 'math-secant-refinement', area = 'math-signed-accumulation'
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
    experiment: { prompt: 'Predict each change and rate. Compare two intervals of the same length, one starting where the other ends.', inputs: [
      { id: 'early', label: '0 to 2 seconds', code: averageExample(0, 2), observed: '4 2.0', explanation: 'The positions are 0 m and 4 m. A change of 4 m over 2 s gives 2 m/s.' },
      { id: 'late', label: '2 to 4 seconds', code: averageExample(2, 4), observed: '12 6.0', explanation: 'The positions are 4 m and 16 m. In another two seconds the cart gains 12 m, so the mean rate is now 6 m/s.' }
    ] },
    reflection: { question: 'Can a moving cart have zero average velocity?', answer: 'Yes. A cart can move away from a marker and come back before the second reading. Over the full interval it has zero net change in position. Its distance traveled can still be positive.' } }),
  mathBlock(secant, 'Compare secant slopes on shorter intervals', [
    'A secant is the line through two points on a graph. Keep the left endpoint at time 2 seconds and move the right endpoint closer by using a smaller positive width h. The slope for the same s(t) = t² model is (s(2 + h) − s(2)) / h. That is an average velocity across a real interval.',
    'Expand (2 + h)² to 4 + 4h + h². Subtract 4, divide by h, and the slope is 4 + h for h greater than zero. The value it approaches as h approaches zero is 4 m/s. This is the instantaneous rate at 2 seconds for this model. Substituting h = 0 in the original quotient gives zero divided by zero.'
  ], 'def position(t):\n    return t * t\n\nfor h in [1, 0.5, 0.125]:\n    slope = (position(2 + h) - position(2)) / h\n    print(h, slope, slope - 4)', '1 5.0 1.0\n0.5 4.5 0.5\n0.125 4.125 0.125',
  ['Under this forward secant calculation, what slope do you expect for h = 0.25 s?', ['4 m/s exactly', '4.25 m/s', '0.25 m/s'], 1, 'Use 4 + h with h = 0.25. The difference from the limiting rate is still 0.25 m/s.'],
  { predict: 'Will halving h from 1 s to 0.5 s halve the slope, or halve its error from 4 m/s? Predict before running.',
    columns: ['Width h (s)', 'Average velocity (m/s)', 'Estimate minus reference (m/s)'],
    rows: [['1', '5', '+1'], ['0.5', '4.5', '+0.5'], ['0.125', '4.125', '+0.125']],
    mistakes: { 0: '4 m/s is the limiting rate. The finite interval is still 0.25 s wide.', 2: '0.25 m/s is how far the estimate sits above the reference rate.' },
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
    mistakes: { 1: 'Use the signed mean height. Averaging the magnitudes 2 and 4 loses the negative contribution.', 2: '−6 m holds the starting velocity constant for all three seconds. Here the velocity follows the slanted segment.' },
    reflection: { question: 'Would a trapezoid be exact for constant velocity?', answer: 'Yes. Both heights are the same, so their mean equals that constant velocity. Multiplying it by the width gives the exact signed change under the constant-velocity model.' } })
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
  blocks, openingLab, lab, application, diagnostics: [diagnostic, diagnostic2], checks: [check, check2],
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
    [area]: { heading: 'Use each width and keep the sign', prose: ['For the three samples (0 s, −2 m/s), (1 s, 0 m/s), and (4 s, 2 m/s), connect consecutive points by straight segments. The left segment has width 1 s and mean height −1 m/s. The right segment has width 3 s and mean height +1 m/s. Add −1 m and +3 m to get +2 m. Pretending both widths are equal makes the contributions cancel.', 'For the refinement benchmark, the entered curve v(t) = t² − 1 is smooth. The trapezoid approximation error is estimate minus the reference displacement, in metres. In the displayed runs, halving the uniform step reduced the positive trapezoid error by a factor of four. That observation describes this model and these steps. With an unknown curve between measured samples, the trapezoid sum is exact for the chosen piecewise-linear model and is an estimate for the actual motion.'], prompt: 'Keep the velocities −2, 0, +2 m/s. Change one timestamp so the signed displacement becomes zero. State the implied widths and the sign of each contribution.', answer: 'Move the middle sample to 2 s and keep the endpoints at 0 s and 4 s. Both widths are 2 s, so the signed contributions −2 m and +2 m cancel. A sound explanation accounts for both widths and for the below-zero part of the velocity graph.', source: ['Driscoll and Braun · Numerical integration', 'https://fncbook.com/integration/'] }
  }
}
