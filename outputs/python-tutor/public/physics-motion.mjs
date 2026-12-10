import { choice, practice } from './studio-defs.mjs'
import { numericProblem } from './physics-study.mjs'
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

export const kinematicsTask = numericProblem('physics-constant-acceleration', id, 'physics-graphs', 'Predict velocity and displacement under steady acceleration', [14, 32], {
  prompt: 'A cart passes x = 0 m moving right at +2 m/s, then accelerates at a steady +3 m/s² for 4 s. Right is positive. Enter [final velocity in m/s, displacement during the 4 s in metres] as whole numbers.',
  category: 'constant-acceleration',
  hints: ['Acceleration is the rate at which velocity changes. Find the change in velocity first, then add it to the starting velocity.', 'For steady acceleration the average velocity is the mean of the start and end velocities, so displacement is that average times the time.'],
  explanation: 'The velocity changes by a t = 3 × 4 = 12 m/s, so the final velocity is 2 + 12 = 14 m/s. The average velocity is (2 + 14)/2 = 8 m/s, and the displacement is 8 × 4 = 32 m. The same answer follows from x = v₀t + ½at² = 8 + 24 = 32 m.'
})

const positionPoints = [[0, 2], [2, 6], [4, 6], [6, 0]]
export const motionUnit = {
  id, title: 'Measurement and motion',
  intro: 'Measure motion, choose a coordinate system, and read displacement, velocity, and acceleration from graphs.',
  before: 'Start with signed arithmetic and reading a pair of graph axes. Each optional bridge explains the skill it supplies.',
  practice: graphTask.id,
  parts: [
    {
      id: 'physics-measure', title: 'Set a scale, origin, and direction',
      foundations: ['physics-lift-trip', 'physics-hike-vectors'],
      lesson: [
        'Every description of motion starts with choices that nature does not make for you: an origin, a set of axes and a unit. Position is then a vector function of time, r(t) = (x(t), y(t), z(t)) in R³, and the rest of this chapter is calculus applied to that function. Before any derivative, settle what changes when two observers disagree about the origin or the axes, and what cannot. An instrument’s digits report its resolution, not a guarantee that the reading is accurate.',
        'Predict before reading on. With right as positive, a ruler shows a bead at 1.25 m and later at 0.80 m. A second observer puts the origin at the 2.00 m mark and calls left positive. Will the two observers agree on the bead’s coordinates, its displacement, and the distance it travelled?',
        'In the first frame the displacement is 0.80 − 1.25 = −0.45 m. In the second frame the coordinates are 2.00 − 1.25 = +0.75 m and 2.00 − 0.80 = +1.20 m, so the displacement is +0.45 m. The coordinates differ, and the displacement changes sign because the positive direction was reversed, but its size is 0.45 m in both frames. The distance for this single leg is 0.45 m for both observers because distance has no direction. Moving the origin without reversing the direction would have left the displacement unchanged. A display that reads 1.250 m shows millimetres, but a bead placed by eye might be uncertain by a centimetre. Report the precision your method supports.',
        'The axes are a basis, and a second observer may simply turn them. Let the new unit vectors be x̂′ = (cos θ, sin θ) and ŷ′ = (−sin θ, cos θ). A fixed displacement d then has new components d′ = Rᵀ(θ)d, the dot products of d with the new unit vectors, where R(θ) has rows (cos θ, −sin θ) and (sin θ, cos θ). Because the new basis is orthonormal, Rᵀ is also R⁻¹, and the length |d′| = |d| does not change. Check it with d = (3, 4) m and θ = 90°: d′ = (4, −3) m, still 5 m long. Turning the axes changes every component and no length.',
        'A different observer may instead ride on a cart that moves at constant velocity u. Their coordinates are r′ = r − ut and their velocities are v′ = v − u. This is not a change of basis: the axes still point the same way and no matrix multiplies r. It is an affine map, a shift whose size grows with time, so it moves the origin. Two simultaneous positions shift together, so the displacement between them is untouched, and a constant u leaves every acceleration unchanged. Keep the two moves apart: a rotation of axes changes components and keeps lengths, while a Galilean boost changes velocities and keeps displacements and accelerations.',
        'Run it rather than trust it. The experiment cells below rotate the same displacement through several angles and boost two moving particles, so you can watch what changes and what does not.'
      ],
      prose: [
        'Imagine a cart moving along a marked rail. A position is a coordinate relative to your chosen zero mark. Set right as positive. A location 0.40 m to the left has coordinate −0.40 m. Put the origin one metre farther left and the coordinate becomes +0.60 m. Moving the origin does not change any displacement because the same offset cancels when you subtract two positions.',
        'Use SI base units of metre (m), second (s) and kilogram (kg). Speed has units m/s and acceleration m/s². Write conversion factors as equalities. Since 100 cm = 1 m, multiplying 240 cm by 1 m/100 cm gives 2.40 m. Before using a calculator estimate the scale. A cart that crosses 2 m in about 1 s moves a few metres per second; an answer of 200 m/s suggests a centimetre–metre mix-up.',
        'Distance adds the lengths of each leg. Displacement is final position minus initial position. In two dimensions use a vector, an ordered pair relative to specified axes. A move (3, −4) m means 3 m right and 4 m down if the y-axis points up. Its magnitude is √(3² + 4²) = 5 m.'
      ],
      math: ['Displacement Δr = r(t₂) − r(t₁)', 'Vector length |Δr| = √(Δx² + Δy²)', 'Rotated axes: d′ = Rᵀ(θ)d, with |d′| = |d|', 'Galilean boost: r′ = r − ut, v′ = v − u, a′ = a'],
      worked: ['Predict the trip distance and displacement from x = −2 m to +3 m and back to +1 m. Then turn the axes 30° and find the components of the displacement (3, 4) m.', 'The leg lengths are 5 m and 2 m, so distance is 7 m. The final coordinate is 3 m to the right of the initial one, giving displacement +3 m. With θ = 30°, d′ = (3 cos 30° + 4 sin 30°, −3 sin 30° + 4 cos 30°) = (4.598, 1.964) m, and √(4.598² + 1.964²) = 5.000 m: the components changed, the length did not.'],
      check: ['A rail marker is 350 cm from the origin. What is that in metres?', ['0.35 m', '3.5 m', '350 m'], 1, 'Divide the numerical value by 100 because each metre contains 100 centimetres.'],
      mistakes: {
        0: 'Dividing by 1000 shifts the decimal three places (millimetres to metres). There are 100 cm in 1 m.',
        2: '350 m leaves the numerical value unconverted; check scale before trusting a unit label.'
      },
      teaching: {
        predict: 'Before revealing the frame table, predict which quantities stay identical and which flip sign when you shift the origin to 2.00 m and reverse the positive axis.',
        columns: ['Observer frame', 'Start x₁ (m)', 'End x₂ (m)', 'Displacement Δx (m)', 'Distance (m)'],
        rows: [
          ['Origin 0 m, right +', '+1.25', '+0.80', '−0.45', '0.45'],
          ['Origin 2.00 m, right +', '−0.75', '−1.20', '−0.45', '0.45'],
          ['Origin 2.00 m, left +', '+0.75', '+1.20', '+0.45', '0.45']
        ],
        experiment: {
          prompt: 'Test how shifting the origin vs flipping the positive axis transforms coordinates, displacement, and distance.',
          inputs: [
            {
              id: 'shift-origin',
              label: 'Shift origin to 2.0 m (keep right +)',
              code: 'origin, sign = 2.0, 1\nx1, x2 = sign * (1.25 - origin), sign * (0.80 - origin)\nprint(round(x1, 2), round(x2, 2), round(x2 - x1, 2), round(abs(x2 - x1), 2))',
              observed: '-0.75 -1.2 -0.45 0.45',
              explanation: 'Shifting the origin offsets both coordinates equally, so Δx = −0.45 m is invariant.'
            },
            {
              id: 'flip-direction',
              label: 'Flip positive axis (left + from 2.0 m)',
              code: 'origin, sign = 2.0, -1\nx1, x2 = sign * (1.25 - origin), sign * (0.80 - origin)\nprint(round(x1, 2), round(x2, 2), round(x2 - x1, 2), round(abs(x2 - x1), 2))',
              observed: '0.75 1.2 0.45 0.45',
              explanation: 'Reversing the axis flips Δx from −0.45 m to +0.45 m while path distance stays 0.45 m.'
            },
            {
              id: 'rotate-axes',
              label: 'Turn the axes: components change, length does not',
              code: 'from math import cos, sin, radians, hypot\nd = (3, 4)\nfor deg in [0, 30, 90]:\n    t = radians(deg)\n    x2 = d[0] * cos(t) + d[1] * sin(t)\n    y2 = -d[0] * sin(t) + d[1] * cos(t)\n    print(deg, round(x2, 3), round(y2, 3), round(hypot(x2, y2), 3))',
              observed: '0 3.0 4.0 5.0\n30 4.598 1.964 5.0\n90 4.0 -3.0 5.0',
              explanation: 'Each new component is a dot product with a new unit vector, so Rᵀ(θ)d changes both numbers; the length stays 5 because the new basis is orthonormal.'
            },
            {
              id: 'galilean-boost',
              label: 'Boost the frame: gaps persist, velocities shift',
              code: 'u = (2.0, 0.5)\nv1, v2 = (3.0, 1.0), (5.0, 2.0)\nfor t in [0, 2, 4]:\n    r1 = (1.0 + v1[0] * t, 2.0 + v1[1] * t)\n    r2 = (4.0 + v2[0] * t, 6.0 + v2[1] * t)\n    p1 = (r1[0] - u[0] * t, r1[1] - u[1] * t)\n    p2 = (r2[0] - u[0] * t, r2[1] - u[1] * t)\n    print(t, (round(r2[0] - r1[0], 1), round(r2[1] - r1[1], 1)), (round(p2[0] - p1[0], 1), round(p2[1] - p1[1], 1)))\nprint((v2[0] - u[0], v2[1] - u[1]), (v2[0] - v1[0], v2[1] - v1[1]))',
              observed: '0 (3.0, 4.0) (3.0, 4.0)\n2 (7.0, 6.0) (7.0, 6.0)\n4 (11.0, 8.0) (11.0, 8.0)\n(3.0, 1.5) (2.0, 1.0)',
              explanation: 'The two particles’ separation is the same in both frames at every instant, because simultaneous positions shift together; but each velocity is reduced by u (the last line), while the difference of velocities is unchanged.'
            }
          ]
        },
        reflection: {
          question: 'When can distance travelled be larger than |Δx|, and does instrument resolution guarantee accuracy?',
          answer: 'Whenever motion reverses direction, total path length exceeds |Δx| (and can be positive even when Δx = 0). Millimetre digits show display resolution, not whether eye alignment or zeroing was accurate.'
        }
      },
      source: ['OpenStax College Physics 2e · 1.2 Physical quantities and units', 'https://openstax.org/books/college-physics-2e/pages/1-2-physical-quantities-and-units']
    },
    {
      id: 'physics-graphs', title: 'Read slope before reading speed',
      foundations: ['physics-segment-slopes'],
      lesson: [
        'A position–time graph is a function x(t), and the slope at a moment is a derivative. Velocity is v = dx/dt, the limit of Δx/Δt as the interval shrinks to nothing. On a straight segment that limit is easy, because the secant and the tangent coincide. On a graph that bends, the limit is the whole point. Height says where the cart is, slope says how it is moving, and later minus earlier over the real elapsed time is how every slope is built.',
        'Predict before reading on. Two carts share one position–time graph. Cart A’s straight line runs from (0 s, 1 m) to (4 s, 9 m). Cart B’s runs from (0 s, 6 m) to (4 s, 8 m). At t = 3 s, which cart is farther from the origin, and which is moving faster?',
        'A’s slope is 8 m ÷ 4 s = +2 m/s, so at 3 s it is at 1 + 2 × 3 = 7 m. B’s slope is 2 m ÷ 4 s = +0.5 m/s, so it is at 6 + 0.5 × 3 = 7.5 m. B is higher on the graph and farther from the origin, yet A moves four times as fast. The lines cross where 1 + 2t = 6 + 0.5t, at t = 10/3 s ≈ 3.3 s. The crossing marks equal positions, not equal velocities. A common slip is to treat the higher curve as the faster one. Height compares positions; steepness compares velocities.',
        'Most motion is not made of straight segments. Take x(t) = t³ metres and ask for the velocity at t = 2 s. The slope between t = 2 and t = 2 + h is [(2 + h)³ − 8]/h = 12 + 6h + h². For h = 1 s that is 19 m/s, for h = 0.1 s it is 12.61 m/s, and as h → 0 it settles on 12 m/s. A secant has become a tangent. The power rule (tⁿ)′ = n tⁿ⁻¹ gives 3t² = 12 m/s at once, and the limit is what the rule means.',
        'The three graphs of one motion are linked by calculus: x(t), then v(t) = x′(t), then a(t) = v′(t) = x″(t). A flat x(t) means v = 0, a corner in x(t) means v jumps (the derivative does not exist there), and two curves that cross share a height, not a slope. The cells below compute the secant slope for shrinking h so you can watch the number converge.'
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
      math: ['v = dx/dt = lim (Δx/Δt) as Δt → 0', 'a = dv/dt = d²x/dt²', '(tⁿ)′ = n tⁿ⁻¹'],
      prediction: 'Plot positions 2, 6, 6 and 0 m at times 0, 2, 4 and 6 s. Sketch the cart’s motion on the rail. During which interval is it far from the origin but stationary?',
      table: { caption: 'Translate coordinates into motion', columns: ['Time interval (s)', 'Change (m)', 'Velocity (m/s)'],
        rows: [['0–2', '+4', '+2'], ['2–4', '0', '0'], ['4–6', '−6', '−3']] },
      worked: ['Which segment is fastest? Which position is farthest from the origin?', 'The last has the steepest magnitude of slope, 3 m/s. The stationary segment is farthest from the origin, at 6 m. The two questions ask about different features.'],
      check: ['Between 2 and 4 s the cart is at 6 m. What is its velocity?', ['+6 m/s', '0 m/s', '−3 m/s'], 1, 'The position change is zero over those two seconds. The slope, rather than the height, gives velocity.'],
      mistakes: {
        0: '6 m is the height (position) on the graph, not the slope. Dividing change in position (6 − 6 = 0) by 2 s gives 0 m/s.',
        2: '−3 m/s is the slope of the final segment (4–6 s), not the plateau from 2–4 s.'
      },
      teaching: {
        predict: 'Before checking the slope table, compare height vs steepness: can a cart sit higher on an x(t) graph while moving slower than another cart?',
        columns: ['Interval / Line', 'Height x (m)', 'Change Δx (m)', 'Slope v = Δx/Δt (m/s)'],
        rows: [
          ['0–2 s (rising)', '2 -> 6', '+4', '+2'],
          ['2–4 s (flat plateau)', '6 -> 6', '0', '0'],
          ['4–6 s (falling)', '6 -> 0', '−6', '−3']
        ],
        experiment: {
          prompt: 'Test height vs slope on flat plateaus and crossing x(t) lines.',
          inputs: [
            {
              id: 'plateau-vs-fall',
              label: 'High flat line (6 m) vs falling cart',
              code: 'def vel(p1, p2):\n    return (p2[1] - p1[1]) / (p2[0] - p1[0])\nprint("flat:", vel((0, 6), (4, 6)), "falling:", vel((0, 5), (4, 1)))',
              observed: 'flat: 0.0 falling: -1.0',
              explanation: 'Being higher (6 m) gives zero slope and zero speed; falling from 5 m to 1 m gives −1.0 m/s.'
            },
            {
              id: 'crossing-lines',
              label: 'Crossing lines share x, not v',
              code: 'def pos_a(t): return 1 + 2 * t\ndef pos_b(t): return 6 + 0.5 * t\nfor t in [2, 3]:\n    print(t, pos_a(t), pos_b(t))',
              observed: '2 5 7.0\n3 7 7.5',
              explanation: 'Cart B stays ahead in position before t = 3.33 s even though Cart A runs four times faster.'
            },
            {
              id: 'secant-to-tangent',
              label: 'Shrink the interval: secant slope of x = t³ at t = 2',
              code: 'def x(t):\n    return t ** 3\nfor h in [1, 0.1, 0.01, 0.001]:\n    print(h, round((x(2 + h) - x(2)) / h, 4))',
              observed: '1 19.0\n0.1 12.61\n0.01 12.0601\n0.001 12.006',
              explanation: 'The secant slope is 12 + 6h + h², so it tends to 12 m/s as h → 0: the derivative 3t² at t = 2.'
            }
          ]
        },
        reflection: {
          question: 'When two carts\' x(t) graphs intersect at one instant, do they have the same velocity there?',
          answer: 'No. An intersection means equal position x at that instant. Equal velocity requires parallel tangent slopes, not crossing lines.'
        }
      },
      source: ['McDermott, Rosenquist & van Zee · Student difficulties in connecting graphs and physics', 'https://doi.org/10.1119/1.15104']
    },
    {
      id: 'physics-acceleration', title: 'Predict motion with constant acceleration',
      foundations: ['physics-braking-car', 'physics-cliff-throw', 'physics-catch-the-truck', 'physics-sprint-model'],
      lesson: [
        'Acceleration is the derivative of velocity, a = dv/dt, so motion with a known acceleration is a differential equation, x″ = a. The constant-acceleration formulas are not facts to memorise. They are what two integrations produce when a is constant, and they hold only on an interval where it is. A projectile near Earth has a steady downward acceleration and none horizontally, and both components share one clock.',
        'Predict before reading on. A ball leaves your hand moving straight up at 15 m/s. Take up as positive and g = 10 m/s². Sketch its velocity–time graph from release until it returns to the height of your hand. Where does the line cross zero, and what is its slope there?',
        'Each second subtracts 10 m/s, so the velocity is +15, +5, −5 and −15 m/s at 0, 1, 2 and 3 s. The line crosses zero at 1.5 s, the top of the flight, and its slope there is −10 m/s², the same as everywhere else on the line. The height gained is the mean velocity times the time: (15 + 0)/2 × 1.5 s = 11.25 m. The ball returns to hand height at 3 s moving at −15 m/s. It has the same speed it started with because the straight graph is symmetric about its zero crossing. A constant slope fixes how fast the velocity changes, not the velocity itself.',
        'Now derive the formulas instead of recalling them. If a is constant, one integration gives v(t) = v₀ + ∫₀ᵗ a dt′ = v₀ + at, and a second gives x(t) = x₀ + ∫₀ᵗ (v₀ + at′) dt′ = x₀ + v₀t + ½at². Eliminating t uses d(½v²)/dx = v dv/dx = dv/dt = a, which integrates to v² = v₀² + 2a(x − x₀). A second-order equation needs two constants of integration, and they are the initial position and velocity. With the 15 m/s throw, x(t) = 15t − 5t² puts the top at t = 1.5 s, where x = 11.25 m, as the graph showed.',
        'A projectile is the same equation in R³: r″ = g, where g = (0, 0, −g) is a constant vector. The three component equations are independent, so the motions share a clock but not an equation. Integrating twice gives one vector equation, r(t) = r₀ + v₀t + ½gt², with v₀ = v₀(cos α, sin α) for a launch at angle α. The vertical equation sets the flight time and the horizontal one then gives the range. Turning the axes to an incline changes the components of g to (−g sin β, −g cos β), but the vector equation is the same: the physics is r″ = g, and the axes are your choice.',
        'The formulas fail exactly when a is not constant. With drag, a depends on v, and the two integrals are still valid but a can no longer be pulled out of them. The cells below step the equation forward numerically and then check the vector formula for a landing point.'
      ],
      prose: [
        'If acceleration is constant, equal time steps add equal changes to velocity. The acceleration is the slope of the velocity graph. Because that graph is a straight line, the average velocity on the interval is the mean of the endpoints. Multiply by time to find displacement, or substitute v = v₀ + at into that mean to get the quadratic position formula.',
        'Choose x to the right and y up. An ideal projectile that starts at the origin with velocity (3, 10) m/s has acceleration (0, −10) m/s² when we deliberately approximate near-Earth gravity as 10 m/s². At 1 s, x = 3 m and y = 5 m. Its velocity is (3, 0) m/s. It momentarily has zero vertical velocity at the top while gravity still accelerates it downward. At 2 s the ideal trajectory has returned to its initial height at x = 6 m. The formulas describe flight before any collision.'
      ],
      math: ['a = dv/dt = d²x/dt²', 'v = v₀ + aΔt', 'x = x₀ + v₀Δt + ½a(Δt)²', 'v² = v₀² + 2a(x − x₀)', 'Vector form: r(t) = r₀ + v₀t + ½gt²'],
      worked: ['A cart moves at −3 m/s and accelerates at +1 m/s². Predict velocity and displacement after 2 s.', 'Its velocity is −1 m/s, still to the left. Its mean velocity is (−3 − 1)/2 = −2 m/s, giving −4 m displacement. Positive acceleration reduced its speed.'],
      check: ['At the top of a projectile’s path without air resistance, what is its vertical acceleration?', ['Zero because vertical velocity is zero', 'Downward throughout', 'Upward until it starts falling'], 1, 'Gravity remains downward through the whole flight. Velocity and acceleration answer different questions.'],
      mistakes: {
        0: 'If vertical acceleration were zero when v_y = 0, the ball would stay suspended at the apex! Constant slope on v_y(t) stays −g.',
        2: 'Upward acceleration after release would speed the ball upward forever; gravity pulls downward on both ascent and descent.'
      },
      teaching: {
        predict: 'At the peak of a vertical throw (v_y = 0), predict whether the slope of v_y(t) becomes zero or stays −10 m/s².',
        columns: ['Time t (s)', 'v_y (m/s)', 'Height y (m)', 'Acceleration a_y (m/s²)'],
        rows: [
          ['0', '+15', '0', '−10'],
          ['1.5 (apex)', '0', '+11.25', '−10'],
          ['3.0 (return)', '−15', '0', '−10']
        ],
        experiment: {
          prompt: 'Check the shared flight clock at launch, apex, and landing, and test doubling initial speed.',
          inputs: [
            {
              id: 'apex-clock',
              label: 'Straight toss at 15 m/s across t = 0..3 s',
              code: 'v0, g = 15, 10\nfor t in [0, 1.5, 3]:\n    print(t, v0 - g * t, v0 * t - 0.5 * g * t * t)',
              observed: '0 15 0.0\n1.5 0.0 11.25\n3 -15 0.0',
              explanation: 'v_y crosses zero smoothly at t = 1.5 s while height reaches 11.25 m; a_y stays −10 m/s² across the crossing.'
            },
            {
              id: 'euler-first-order',
              label: 'Step v′ = −g forward with Euler and compare with the integral',
              code: 'def euler(dt, T=3.0, v0=15.0, g=10.0):\n    v, y = v0, 0.0\n    for _ in range(round(T / dt)):\n        y += v * dt\n        v -= g * dt\n    return y\nfor dt in [0.3, 0.1, 0.03]:\n    print(dt, round(euler(dt), 4))',
              observed: '0.3 4.5\n0.1 1.5\n0.03 0.45',
              explanation: 'The exact height at 3 s is 0, so the printed number is the error. It is 15 dt: halving the step halves the error. A stepping rule is an approximate integral, and its error order says how fast it improves.'
            },
            {
              id: 'vector-landing',
              label: 'Check the vector formula for a flat-ground landing',
              code: 'import math\ng = 10\nv0, alpha = 20, math.radians(30)\nvx, vy = v0 * math.cos(alpha), v0 * math.sin(alpha)\nt_land = 2 * vy / g\nprint(round(t_land, 3), round(vx * t_land, 3), round(v0 ** 2 * math.sin(2 * alpha) / g, 3))',
              observed: '2.0 34.641 34.641',
              explanation: 'The vertical equation fixes the flight time and the horizontal equation then gives the range, which equals v₀² sin 2α/g, the formula you may have memorised.'
            }
          ]
        },
        reflection: {
          question: 'Why do constant-acceleration equations break down at bounce impact or with strong air drag?',
          answer: 'At impact or under speed-dependent air drag, acceleration changes rapidly rather than staying constant, so you must split intervals before/after impact or step numerically.'
        }
      },
      margin: { title: 'Galileo’s equal time intervals', text: 'The Third Day of Two New Sciences distinguishes steady motion from motion that gains equal increments of speed in equal times. That distinction is why a straight velocity graph can correspond to a curved position graph.', source: ['Galileo, Two New Sciences, Third Day, pp. 153–160, University of Virginia transcription', 'https://galileo.phys.virginia.edu/classes/109N/tns_draft/tns_153to160.html'] },
      source: ['OpenStax College Physics 2e · 3.4 Projectile motion', 'https://openstax.org/books/college-physics-2e/pages/3-4-projectile-motion']
    },
    {
      id: 'physics-samples', title: 'Reconstruct displacement from a velocity log',
      foundations: ['physics-train-log'],
      lesson: [
        'Displacement is the integral of velocity, x(t₂) − x(t₁) = ∫ v dt, the signed area under the curve. With a formula for v(t) the fundamental theorem finishes the job, and with only a log of readings a sum approximates the integral. Between samples, choose a model. A straight velocity segment represents constant acceleration over that interval. Its signed area is duration times the mean of the two velocities. Summing that over every interval is the trapezoid rule for the integral of velocity, the same method as the optional sampled_change coding task in this unit.',
        'Predict before reading on. A log reads 2 m/s at 0 s, 6 m/s at 2 s and 6 m/s at 5 s. Will an estimate that uses only the left reading of each interval come out larger or smaller than the straight-segment estimate?',
        'The straight-segment estimate multiplies each width by the mean of its ends: 2 × (2 + 6)/2 = 8 m, then 3 × (6 + 6)/2 = 18 m, for a total of 26 m. The left-reading estimate uses 2 × 2 = 4 m and 3 × 6 = 18 m, for 22 m. It is smaller because the velocity rose during the first interval and the left reading ignores that rise. Where the velocity holds steady, as in the second interval, the two methods agree. Both are models. The log alone cannot show whether the cart sped up smoothly, jumped suddenly, or wobbled between readings.',
        'With a formula the integral is exact. For v(t) = 4 − 2t the antiderivative is 4t − t², so the displacement from 0 to 4 s is (16 − 16) − 0 = 0 m, and from 0 to 2 s it is 4 m. The distance travelled is ∫|v| dt: split at the zero of v and integrate each sign separately, 4 + 4 = 8 m. The trapezoid rule is exact for a straight v and approximate for a curved one, and its error falls like 1/n² when n equal strips double. For v = 3t² on 0–2 s, 1, 2 and 4 strips give 12, 9 and 8.25 m against an exact 8 m.',
        'Going from acceleration to position is the same step twice. If a = 6t, then v = 3t² and x = t³, each an integral of the one before, and these are the inverses of the two derivatives in the last lesson. A log of accelerometer readings is summed once to get velocity and again to get position, so its error compounds. The cells below show the strips converging and the distance trap.'
      ],
      prose: [
        'A cart is modelled by v(t) = 4 − 2t in m/s, with t in seconds. At 0, 1 and 4 s the velocities are +4, +2 and −4 m/s. Look for a change of direction at t = 2 s. Under this linear model, the segments are exact, including the interval containing the reversal. The measured samples by themselves would not establish that model.',
        'The left interval has width 1 s and average speed in the positive direction of 3 m/s, giving +3 m. The second has width 3 s and average signed velocity −1 m/s, giving −3 m. The total is zero. The constant-acceleration benchmark gives 4(4) + ½(−2)(4²) = 0 m. The total distance under the same model is 8 m, from two triangles of area 4 m each. Absolute values of whole-interval trapezoids would miss some distance when an interval crosses zero.'
      ],
      math: ['Δx = ∫ v dt', 'Δxᵢ = (tᵢ₊₁ − tᵢ)(vᵢ + vᵢ₊₁)/2', 'distance = ∫ |v| dt', '∫ tⁿ dt = tⁿ⁺¹/(n + 1)'],
      prediction: 'The sample times are 0, 1 and 4 s, with velocities +4, +2 and −4 m/s. Mark where the line crosses zero before revealing the graph.',
      graph: { caption: 'Velocity under the straight-segment model; the dashed line is zero velocity', referenceY: 0,
        description: 'Velocity decreases linearly from +4 m/s at 0 s to −4 m/s at 4 s, crossing zero at 2 s.',
        xLabel: 'Time (s)', yLabel: 'Velocity (m/s)', x: [0, 1, 2, 3, 4], y: [-4, -2, 0, 2, 4],
        curves: [{ label: 'Linear model of velocity', points: [[0, 4], [1, 2], [4, -4]] }], dots: [[0, 4], [1, 2], [4, -4]] },
      table: { caption: 'Velocity samples and model predictions', columns: ['Time (s)', 'Velocity (m/s)', 'Contribution since previous reading (m)'],
        rows: [['0', '+4', 'start'], ['1', '+2', '+3'], ['4', '−4', '−3']] },
      worked: ['Predict the net displacement and ask if a cart that moves can finish at its starting point.', 'Yes. This cart accumulates +4 m before t = 2 s and −4 m afterward. The net is zero even though the cart travelled 8 m.'],
      check: ['If you keep the three velocities but move the middle timestamp from 1 to 2 s, does your straight-segment estimate stay the same?', ['Yes, only the velocities matter', 'No, it becomes +4 m', 'No, it becomes −4 m'], 1, 'The widths become 2 and 2 s. The two contributions are 2 × 3 = 6 m and 2 × (−1) = −2 m, totaling +4 m. This changes the interpolated model.'],
      mistakes: {
        0: 'Each strip contribution is Δt × (v₀ + v₁)/2: shifting when the reading occurred changes the durations Δt and reweights the intervals.',
        2: 'Check signs carefully: 2 × (+3) = +6 m and 2 × (−1) = −2 m, so the sum is +4 m rather than −4 m.'
      },
      teaching: {
        predict: 'Before running the sampling experiment, predict how taking abs() of whole-interval trapezoids differs from true distance when v crosses zero inside an interval.',
        columns: ['Model on (0,+4), (1,+2), (4,−4)', '0–1 s (m)', '1–4 s (m)', 'Net total (m)'],
        rows: [
          ['Trapezoid linear', '+3', '−3', '0'],
          ['Left-endpoint step', '+4', '+6', '+10'],
          ['Shifted mid t = 2 s (trapezoid)', '+6 (0–2 s)', '−2 (2–4 s)', '+4']
        ],
        experiment: {
          prompt: 'Compare unequal interval widths and the unsigned abs() distance trap.',
          inputs: [
            {
              id: 'shift-middle-sample',
              label: 'Move middle timestamp from 1 s to 2 s',
              code: 'for mid in [1, 2]:\n    pts = [(0, 4), (mid, 2), (4, -4)]\n    trap = sum((b - a) * (u + v) / 2 for (a, u), (b, v) in zip(pts, pts[1:]))\n    print(mid, trap)',
              observed: '1 0.0\n2 4.0',
              explanation: 'Changing the middle timestamp changes both interval widths Δt, shifting net displacement from 0 m to +4 m.'
            },
            {
              id: 'unsigned-distance',
              label: 'Compare signed trapezoid with unsigned abs() sum',
              code: 'pts = [(0, 4), (1, 2), (4, -4)]\nsigned = sum((b - a) * (u + v) / 2 for (a, u), (b, v) in zip(pts, pts[1:]))\nnaive_abs = sum((b - a) * abs(u + v) / 2 for (a, u), (b, v) in zip(pts, pts[1:]))\nprint(signed, naive_abs)',
              observed: '0.0 6.0',
              explanation: 'Even abs() on the whole 1–4 s trapezoid gives 6 m instead of the true 8 m distance because +1 m (1–2 s) and −4 m (2–4 s) partially cancelled inside the strip.'
            },
            {
              id: 'trapezoid-error',
              label: 'Double the strips for v = 3t² on 0–2 s',
              code: 'def v(t):\n    return 3 * t ** 2\nfor n in [1, 2, 4, 8]:\n    h = 2 / n\n    total = sum(h * (v(i * h) + v((i + 1) * h)) / 2 for i in range(n))\n    print(n, total, round(total - 8, 6))',
              observed: '1 12.0 4.0\n2 9.0 1.0\n4 8.25 0.25\n8 8.0625 0.0625',
              explanation: 'The exact integral is 8. The error 4/n² shrinks by a factor of four each time the strips double, which is what makes a second-order rule worth having.'
            }
          ]
        },
        reflection: {
          question: 'Can discrete velocity readings alone tell you the true distance travelled if the cart surged and reversed between timestamps?',
          answer: 'No. Interpolation assumes smooth straight-line (or step) behavior between timestamps; rapid unmeasured oscillations between samples are invisible to the log.'
        }
      },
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
    { ...choice('physics-q-motion-rate', 'physics-graphs', 'A straight position segment goes from −1 m at 2 s to −7 m at 5 s. What is its velocity?', ['−6 m/s', '+2 m/s', '−2 m/s'], 2, 'The position changes by −6 m over 3 s.'),
      mistakes: { 0: '−6 m is the displacement, before dividing by the 3 s elapsed time.', 1: 'Check the sign: later (−7 m) minus earlier (−1 m) is −6 m, so velocity is negative.' } },
    { ...choice('physics-q-motion-components', 'physics-acceleration', 'A projectile is travelling right at 7 m/s at its highest point. Air resistance is negligible. Which acceleration components apply?', ['(0, −g)', '(7, 0)', '(0, 0)'], 0, 'Gravity is the only acceleration under these assumptions.'),
      mistakes: { 1: '(7, 0) is the instantaneous velocity at the peak, not the acceleration.', 2: 'Vertical velocity is zero at the peak, while downward gravity −g keeps changing velocity.' } },
    { ...choice('physics-q-motion-area', 'physics-samples', 'A velocity is −3 m/s throughout 2 s. What is the signed area on the velocity graph?', ['+6 m', '−6 m', '−1.5 m'], 1, 'Multiply the signed velocity by the width.'),
      mistakes: { 0: 'Keep the minus sign: area below the time axis represents backward displacement.', 2: 'Multiply velocity by time (−3 × 2), rather than dividing by 2.' } }
  ]
}
