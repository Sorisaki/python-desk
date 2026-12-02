import { choice, practice } from './studio-defs.mjs'
import { codingTask } from './math-linear.mjs'

const id = 'physics-motion'
export const graphTask = practice('physics-read-cart-graph', id, 'independent', 'Read a trolley’s direction from its graph', {
  objective: 'physics-graphs', physicsWritten: true,
  prompt: 'A position–time graph consists of straight segments through (0 s, 7 m), (2 s, 7 m), and (5 s, 1 m). Take right as positive. Find the velocity on each segment in chronological order. Enter [first, second] as signed whole numbers in m/s.',
  format: 'integer-list', accepted: ['[0,-2]'], solution: '[0, -2]', category: 'graph-slope',
  practiceGraph: {
    caption: 'Position readings for the trolley', description: 'The straight segments connect the three points listed in the brief.',
    xLabel: 'Time (s)', yLabel: 'Position (m)', x: [0, 2, 5], y: [0, 1, 4, 7],
    curves: [{ label: 'Trolley position', points: [[0, 7], [2, 7], [5, 1]] }], dots: [[0, 7], [2, 7], [5, 1]]
  },
  hints: ['Hold the vertical coordinate type fixed. Both readings are positions, in metres.', 'Find later minus earlier position and divide by the elapsed time for each segment.'],
  explanation: 'The first segment is flat even though its height is 7 m, so the velocity is zero. The second drops 6 m in 3 s, giving −2 m/s.'
})

export const displacementTask = { ...codingTask('physics-sampled-displacement', id, 'physics-samples', 'lab',
  'Reconstruct signed displacement from a sensor log',
  'Implement sampled_change(readings). Each row is [time_s, velocity_mps]. Times increase strictly and need not be equally spaced. Assume a straight velocity segment between each pair. Return signed displacement in metres. Return 0 for no intervals. Round the final total to six decimal places. Negative velocity means motion in the negative direction. The grader compares whole-valued targets exactly and allows 10⁻⁹ absolute or relative tolerance for fractional targets.',
  'def sampled_change(readings):\n    total = 0\n    for i in range(1, len(readings)):\n        t0, v0 = readings[i - 1]\n        t1, v1 = readings[i]\n        # Add the signed change during this interval.\n    return round(total, 6)',
  'def sampled_change(readings):\n    total = 0\n    for i in range(1, len(readings)):\n        t0, v0 = readings[i - 1]\n        t1, v1 = readings[i]\n        total += (t1 - t0) * (v0 + v1) / 2\n    return round(total, 6)',
  [['sampled_change', [[[1, 3], [2, 1], [5, -5]]], -4, 'Unequal widths and reversal', 'The first interval contributes +2 m and the second contributes −6 m.'],
   ['sampled_change', [[[0, -1], [1.5, 0], [2, 2]]], -0.25, 'Fractional signed total', 'The two widths differ and the negative contribution is larger.'],
   ['sampled_change', [[[4, 2]]], 0, 'One reading', 'There is no next timestamp.'],
   ['sampled_change', [[]], 0, 'Empty log', 'Keep the initial total.']],
  ['For each loop visit identify both timestamps and both velocities.', 'Multiply the interval’s width by the signed mean of the endpoint velocities.'],
  'An interval may contain motion in both directions. Under the straight-line model the endpoint mean gives the signed change, even across a reversal.'), optional: true }

const positionPoints = [[0, 2], [2, 6], [4, 6], [6, 0]]
export const motionUnit = {
  id, title: 'Measurement and motion',
  intro: 'Measure motion, choose a coordinate system, and read displacement, velocity, and acceleration from graphs.',
  before: 'Start with signed arithmetic and reading a pair of graph axes. Each optional bridge explains the skill it supplies.',
  practice: graphTask.id,
  parts: [
    {
      id: 'physics-measure', title: 'Set a scale, origin, and direction',
      lesson: [
        'Before comparing readings, choose an origin, a positive direction, and units. An instrument’s digits report its resolution, not a guarantee that the reading is accurate.',
        'Predict before reading on. With right as positive, a ruler shows a bead at 1.25 m and later at 0.80 m. A second observer puts the origin at the 2.00 m mark and calls left positive. Will the two observers agree on the bead’s coordinates, its displacement, and the distance it travelled?',
        'In the first frame the displacement is 0.80 − 1.25 = −0.45 m. In the second frame the coordinates are 2.00 − 1.25 = +0.75 m and 2.00 − 0.80 = +1.20 m, so the displacement is +0.45 m. The coordinates differ, and the displacement changes sign because the positive direction was reversed, but its size is 0.45 m in both frames. The distance for this single leg is 0.45 m for both observers because distance has no direction. Moving the origin without reversing the direction would have left the displacement unchanged. A display that reads 1.250 m shows millimetres, but a bead placed by eye might be uncertain by a centimetre. Report the precision your method supports.'
      ],
      prose: [
        'Imagine a cart moving along a marked rail. A position is a coordinate relative to your chosen zero mark. Set right as positive. A location 0.40 m to the left has coordinate −0.40 m. Put the origin one metre farther left and the coordinate becomes +0.60 m. Moving the origin does not change any displacement because the same offset cancels when you subtract two positions.',
        'Use SI base units of metre (m), second (s) and kilogram (kg). Speed has units m/s and acceleration m/s². Write conversion factors as equalities. Since 100 cm = 1 m, multiplying 240 cm by 1 m/100 cm gives 2.40 m. Before using a calculator estimate the scale. A cart that crosses 2 m in about 1 s moves a few metres per second; an answer of 200 m/s suggests a centimetre–metre mix-up.',
        'Distance adds the lengths of each leg. Displacement is final position minus initial position. In two dimensions use a vector, an ordered pair relative to specified axes. A move (3, −4) m means 3 m right and 4 m down if the y-axis points up. Its magnitude is √(3² + 4²) = 5 m.'
      ],
      math: ['Displacement Δx = x_final − x_initial', 'Vector length = √(Δx² + Δy²)'],
      worked: ['Predict the trip distance and displacement from x = −2 m to +3 m and back to +1 m.', 'The leg lengths are 5 m and 2 m, so distance is 7 m. The final coordinate is 3 m to the right of the initial one, giving displacement +3 m.'],
      check: ['A rail marker is 350 cm from the origin. What is that in metres?', ['0.35 m', '3.5 m', '350 m'], 1, 'Divide the numerical value by 100 because each metre contains 100 centimetres.'],
      source: ['OpenStax College Physics 2e · 1.2 Physical quantities and units', 'https://openstax.org/books/college-physics-2e/pages/1-2-physical-quantities-and-units']
    },
    {
      id: 'physics-graphs', title: 'Read slope before reading speed',
      lesson: [
        'On a position–time graph the height says where the cart is. The slope says how it is moving. Use later minus earlier for the numerator and the actual elapsed time for the denominator.',
        'Predict before reading on. Two carts share one position–time graph. Cart A’s straight line runs from (0 s, 1 m) to (4 s, 9 m). Cart B’s runs from (0 s, 6 m) to (4 s, 8 m). At t = 3 s, which cart is farther from the origin, and which is moving faster?',
        'A’s slope is 8 m ÷ 4 s = +2 m/s, so at 3 s it is at 1 + 2 × 3 = 7 m. B’s slope is 2 m ÷ 4 s = +0.5 m/s, so it is at 6 + 0.5 × 3 = 7.5 m. B is higher on the graph and farther from the origin, yet A moves four times as fast. The lines cross where 1 + 2t = 6 + 0.5t, at t = 10/3 s ≈ 3.3 s. The crossing marks equal positions, not equal velocities. A common slip is to treat the higher curve as the faster one. Height compares positions; steepness compares velocities.'
      ],
      prose: [
        'A position graph is a timeline, not a drawing of the rail. On a straight section its slope is the signed velocity. When the graph bends, the slope through two points gives average velocity over that interval. The slope approached as the points come together gives instantaneous velocity where that slope exists.',
        'A cart can sit far to the right, high on this graph, and have zero velocity. A downward slope means motion in the negative direction even when the position remains positive. To find average acceleration, apply the same change-over-time idea to a velocity graph. A negative velocity and a positive acceleration can mean that the cart is slowing down.'
      ],
      graph: {
        caption: 'Position of a rail cart through three constant-velocity segments.',
        description: 'Position rises from 2 to 6 m in the first 2 s, remains at 6 m until 4 s, and falls to 0 m at 6 s.',
        xLabel: 'Time (s)', yLabel: 'Position (m)', x: [0, 2, 4, 6], y: [0, 2, 4, 6],
        curves: [{ label: 'Cart position', points: positionPoints }], dots: positionPoints
      },
      prediction: 'Plot positions 2, 6, 6 and 0 m at times 0, 2, 4 and 6 s. Sketch the cart’s motion on the rail. During which interval is it far from the origin but stationary?',
      table: { caption: 'Translate coordinates into motion', columns: ['Time interval (s)', 'Change (m)', 'Velocity (m/s)'],
        rows: [['0–2', '+4', '+2'], ['2–4', '0', '0'], ['4–6', '−6', '−3']] },
      worked: ['Which segment is fastest? Which position is farthest from the origin?', 'The last has the steepest magnitude of slope, 3 m/s. The stationary segment is farthest from the origin, at 6 m. The two questions ask about different features.'],
      check: ['Between 2 and 4 s the cart is at 6 m. What is its velocity?', ['+6 m/s', '0 m/s', '−3 m/s'], 1, 'The position change is zero over those two seconds. The slope, rather than the height, gives velocity.'],
      source: ['McDermott, Rosenquist & van Zee · Student difficulties in connecting graphs and physics', 'https://doi.org/10.1119/1.15104']
    },
    {
      id: 'physics-acceleration', title: 'Predict motion with constant acceleration',
      lesson: [
        'Use the constant-acceleration equations only where the acceleration is constant on the chosen time interval. When air resistance is negligible, a projectile near Earth has steady downward acceleration and no horizontal acceleration. Both components use the same clock.',
        'Predict before reading on. A ball leaves your hand moving straight up at 15 m/s. Take up as positive and g = 10 m/s². Sketch its velocity–time graph from release until it returns to the height of your hand. Where does the line cross zero, and what is its slope there?',
        'Each second subtracts 10 m/s, so the velocity is +15, +5, −5 and −15 m/s at 0, 1, 2 and 3 s. The line crosses zero at 1.5 s, the top of the flight, and its slope there is −10 m/s², the same as everywhere else on the line. The height gained is the mean velocity times the time: (15 + 0)/2 × 1.5 s = 11.25 m. The ball returns to hand height at 3 s moving at −15 m/s. It has the same speed it started with because the straight graph is symmetric about its zero crossing. A constant slope fixes how fast the velocity changes, not the velocity itself.'
      ],
      prose: [
        'If acceleration is constant, equal time steps add equal changes to velocity. The acceleration is the slope of the velocity graph. Because that graph is a straight line, the average velocity on the interval is the mean of the endpoints. Multiply by time to find displacement, or substitute v = v₀ + at into that mean to get the quadratic position formula.',
        'Choose x to the right and y up. An ideal projectile that starts at the origin with velocity (3, 10) m/s has acceleration (0, −10) m/s² when we deliberately approximate near-Earth gravity as 10 m/s². At 1 s, x = 3 m and y = 5 m. Its velocity is (3, 0) m/s. It momentarily has zero vertical velocity at the top while gravity still accelerates it downward. At 2 s the ideal trajectory has returned to its initial height at x = 6 m. The formulas describe flight before any collision.'
      ],
      math: ['v = v₀ + aΔt', 'x = x₀ + v₀Δt + ½a(Δt)²', 'Apply each equation once per component if a is constant.'],
      worked: ['A cart moves at −3 m/s and accelerates at +1 m/s². Predict velocity and displacement after 2 s.', 'Its velocity is −1 m/s, still to the left. Its mean velocity is (−3 − 1)/2 = −2 m/s, giving −4 m displacement. Positive acceleration reduced its speed.'],
      check: ['At the top of a projectile’s path without air resistance, what is its vertical acceleration?', ['Zero because vertical velocity is zero', 'Downward throughout', 'Upward until it starts falling'], 1, 'Gravity remains downward through the whole flight. Velocity and acceleration answer different questions.'],
      margin: { title: 'Galileo’s equal time intervals', text: 'The Third Day of Two New Sciences distinguishes steady motion from motion that gains equal increments of speed in equal times. That distinction is why a straight velocity graph can correspond to a curved position graph.', source: ['Galileo, Two New Sciences, Third Day, pp. 153–160, University of Virginia transcription', 'https://galileo.phys.virginia.edu/classes/109N/tns_draft/tns_153to160.html'] },
      source: ['OpenStax College Physics 2e · 3.4 Projectile motion', 'https://openstax.org/books/college-physics-2e/pages/3-4-projectile-motion']
    },
    {
      id: 'physics-samples', title: 'Reconstruct displacement from a velocity log',
      lesson: [
        'Between samples, choose a model. A straight velocity segment represents constant acceleration over that interval. Its signed area is duration times the mean of the two velocities.',
        'Predict before reading on. A log reads 2 m/s at 0 s, 6 m/s at 2 s and 6 m/s at 5 s. Will an estimate that uses only the left reading of each interval come out larger or smaller than the straight-segment estimate?',
        'The straight-segment estimate multiplies each width by the mean of its ends: 2 × (2 + 6)/2 = 8 m, then 3 × (6 + 6)/2 = 18 m, for a total of 26 m. The left-reading estimate uses 2 × 2 = 4 m and 3 × 6 = 18 m, for 22 m. It is smaller because the velocity rose during the first interval and the left reading ignores that rise. Where the velocity holds steady, as in the second interval, the two methods agree. Both are models. The log alone cannot show whether the cart sped up smoothly, jumped suddenly, or wobbled between readings.'
      ],
      prose: [
        'A cart is modelled by v(t) = 4 − 2t in m/s, with t in seconds. At 0, 1 and 4 s the velocities are +4, +2 and −4 m/s. Look for a change of direction at t = 2 s. Under this linear model, the segments are exact, including the interval containing the reversal. The measured samples by themselves would not establish that model.',
        'The left interval has width 1 s and average speed in the positive direction of 3 m/s, giving +3 m. The second has width 3 s and average signed velocity −1 m/s, giving −3 m. The total is zero. The constant-acceleration benchmark gives 4(4) + ½(−2)(4²) = 0 m. The total distance under the same model is 8 m, from two triangles of area 4 m each. Absolute values of whole-interval trapezoids would miss some distance when an interval crosses zero.'
      ],
      math: ['Δxᵢ = (tᵢ₊₁ − tᵢ)(vᵢ + vᵢ₊₁)/2'],
      prediction: 'The sample times are 0, 1 and 4 s, with velocities +4, +2 and −4 m/s. Mark where the line crosses zero before revealing the graph.',
      graph: { caption: 'Velocity under the straight-segment model; the dashed line is zero velocity', referenceY: 0,
        description: 'Velocity decreases linearly from +4 m/s at 0 s to −4 m/s at 4 s, crossing zero at 2 s.',
        xLabel: 'Time (s)', yLabel: 'Velocity (m/s)', x: [0, 1, 2, 3, 4], y: [-4, -2, 0, 2, 4],
        curves: [{ label: 'Linear model of velocity', points: [[0, 4], [1, 2], [4, -4]] }], dots: [[0, 4], [1, 2], [4, -4]] },
      table: { caption: 'Velocity samples and model predictions', columns: ['Time (s)', 'Velocity (m/s)', 'Contribution since previous reading (m)'],
        rows: [['0', '+4', 'start'], ['1', '+2', '+3'], ['4', '−4', '−3']] },
      worked: ['Predict the net displacement and ask if a cart that moves can finish at its starting point.', 'Yes. This cart accumulates +4 m before t = 2 s and −4 m afterward. The net is zero even though the cart travelled 8 m.'],
      check: ['If you keep the three velocities but move the middle timestamp from 1 to 2 s, does your straight-segment estimate stay the same?', ['Yes, only the velocities matter', 'No, it becomes +4 m', 'No, it becomes −4 m'], 1, 'The widths become 2 and 2 s. The two contributions are 2 × 3 = 6 m and 2 × (−1) = −2 m, totaling +4 m. This changes the interpolated model.'],
      example: { label: 'Compare the two models with the benchmark',
        code: ['times = [0, 1, 4]', 'speeds = [4, 2, -4]', 'left = linear = 0',
          'for i in range(1, len(times)):', '    dt = times[i] - times[i - 1]',
          '    left += dt * speeds[i - 1]', '    linear += dt * (speeds[i - 1] + speeds[i]) / 2',
          'print(left, linear, 4 * 4 - 4 ** 2)'].join('\n'), observed: '10 0.0 0' },
      bridge: 'motion-samples',
      source: ['Driscoll & Braun, Fundamentals of Numerical Computation · Numerical integration', 'https://fncbook.com/integration/']
    }
  ],
  quiz: [
    choice('physics-q-motion-rate', 'physics-graphs', 'A straight position segment goes from −1 m at 2 s to −7 m at 5 s. What is its velocity?', ['−6 m/s', '+2 m/s', '−2 m/s'], 2, 'The position changes by −6 m over 3 s.'),
    choice('physics-q-motion-components', 'physics-acceleration', 'A projectile is travelling right at 7 m/s at its highest point. Air resistance is negligible. Which acceleration components apply?', ['(0, −g)', '(7, 0)', '(0, 0)'], 0, 'Gravity is the only acceleration under these assumptions.'),
    choice('physics-q-motion-area', 'physics-samples', 'A velocity is −3 m/s throughout 2 s. What is the signed area on the velocity graph?', ['+6 m', '−6 m', '−1.5 m'], 1, 'Multiply the signed velocity by the width.'),
  ]
}
