// Each sweep changes a single physical condition. Keep the statements
// visible in the example so that a student can also run it off the site.
const tank = capacity => `import math
capacity = ${capacity}
for h in [1, 4, 9]:
    rate = (4 - 2 * math.sqrt(h)) / capacity
    tangent = -(h - 4) / (2 * capacity)
    print(h, rate, tangent)`
const release = velocity => `import math
v0 = ${velocity}
for t in [0, 0.5, 1, 2]:
    bracket = 3 + (v0 + 6) * t
    x = bracket * math.exp(-2 * t)
    print(t, bracket, round(x, 3))`
const scan = c => `import math
c = ${c}
for w in [0, math.sqrt(7), 4, 5]:
    a = 12 / math.hypot(25 - w*w, c*w)
    power = c * (w*a)**2 / 2
    print(round(w, 2), round(a, 3), round(power, 3))`
const carts = m => `import math
m = ${m}
centre = 4 / (1 + m)
for fraction in [0, 0.25, 0.5]:
    relative = 4 * math.cos(2 * math.pi * fraction)
    left = centre + relative * m / (1 + m)
    right = centre - relative / (1 + m)
    print(fraction, round(left, 2), round(right, 2))`

export const labs = {
  stability: {
    title: 'Compare the level gauge with a tangent model',
    predict: 'At 1, 4 and 9 cm, which rate will the tangent predict exactly? Will it underestimate the magnitude of both other rates?',
    key: 'A zero of the rate locates balance. The neighbouring signs give the direction of motion and the slope gives the local time scale when it is nonzero.',
    terms: [['equilibrium', 'a state that stays fixed under the stated conditions'], ['phase line', 'a state axis marked with directions of change'], ['local model', 'an approximation tested near a specified state']],
    scene: 'The calibration gives an exact rate of (4 − 2√h)/C in cm/min, with h measured in centimetres. At 4 cm the outlet changes by half a litre per minute per extra centimetre. A tangent model therefore assigns a rate of −0.5(h − 4)/C. Above the mark, the curve of outlet flow bends below its tangent. The approximate outlet removes too much water there. Below the mark it also removes too much water. Think about what that does to the magnitude of the rise and the magnitude of the fall.',
    columns: ['Depth (cm)', 'Rate (cm/min)', 'Tangent (cm/min)'],
    code: tank(2), observed: '1 1.0 0.75\n4 0.0 0.0\n9 -1.0 -1.25',
    trace: 'Read the last row with signs intact. A predicted fall at 1.25 cm/min is faster than the actual fall at 1 cm/min. The tangent makes the signed rate too low on both sides.',
    experiments: [
      ['Double the storage', tank(4), '1 0.5 0.375\n4 0.0 0.0\n9 -0.5 -0.625', 'Twice the storage halves both columns of rates. The tap and outlet still balance at 4 cm.'],
      ['Halve the storage', tank(1), '1 2.0 1.5\n4 0.0 0.0\n9 -2.0 -2.5', 'The same net inflow raises the narrower column twice as quickly. The fractional error at 1 cm stays at 25%.']
    ],
    checkpoint: ['A measured level rate has slope −0.2 per minute at balance. How long for a small excess to fall to about 37%?', ['0.2 min', '5 min', 'It never returns toward balance'], 1, 'A negative slope restores the level. The reciprocal magnitude gives 5 min.'],
    mistakes: { 0: 'The slope has inverse time units. Convert it to minutes.', 2: 'A positive excess produces a negative rate. Follow the direction of that arrow.' },
    contrast: { bad: 'height = inflow / k', fixed: 'height = (inflow / k) ** 2', why: 'Balancing the two flows gives the square root of depth. Square only after isolating it.' },
    reflection: ['Why can a time series at exactly 4 cm tell us nothing about tank width?', 'At balance the net inflow vanishes for every width. Add a measured volume and read the immediate change of height.'],
    fn: 'tank', args: 'inflow, k, capacity', name: 'Size the wait after a spill',
    task: 'A straight tank holds capacity litres/cm. Inflow is constant in litres/min and the outlet drains k times the square root of depth in cm, in litres/min. All inputs are positive. Return [balance depth in cm, local time constant in minutes].',
    solution: 'root = inflow / k\n    return [root**2, 2 * capacity * root / k]',
    cases: [
      [[4, 2, 2], [4, 4], 'Reference tank', 'At 4 cm the outlet matches 4 litres/min. The rate slope is −0.25 per minute.'],
      [[4, 2, 4], [4, 8], 'Wider tank', 'Storage affects the time to recover, never the balance of flows.'],
      [[8, 2, 2], [16, 8], 'Faster inlet', 'Double the inlet and the square root of depth doubles.'],
      [[3, 6, 3], [0.25, 0.5], 'Shallow water', 'The square root at balance is 0.5. The rate slope there is −2 per minute.'],
      [[12, 3, 6], [16, 16], 'Large tank', 'Use the reciprocal magnitude of the rate slope.']
    ],
    hints: ['Solve the equality of flows for the square root of depth.', 'Divide the derivative of the outlet by capacity. Its reciprocal gives the time scale.'],
    takeaway: 'Dividing by the net rate before checking for zeros can discard the steady solution.'
  },
  damping: {
    title: 'Launch the same critically damped instrument three ways',
    predict: 'The mass starts 3 mm to the right. Which launch velocities give a crossing when the repeated root is −2 per second?',
    key: 'A repeated root allows a straight line times an exponential. The initial push controls the slope of that line.',
    terms: [['decay rate', 'the positive γ in an envelope proportional to exp(−γt)'], ['critical damping', 'coincident roots for a viscously damped oscillator'], ['ringing', 'repeated oscillations after the disturbance ends']],
    scene: 'For a second calibration set the damping to its critical value on a system with ω₀ = 2 rad/s. The displacement is (a + bt) exp(−2t) in mm. Set a = 3. Differentiate the whole product and the velocity at zero is b − 6. The launch fixes b = v₀ + 6. The exponential is always positive, so watching the bracket is enough to decide whether the displacement changes sign. In the first run v₀ = −9 mm/s. Can an instrument cross its zero mark and still be critically damped?',
    columns: ['Time (s)', 'Bracket (mm)', 'Position (mm)'],
    code: release(-9), observed: '0 3 3.0\n0.5 1.5 0.552\n1 0 0.0\n2 -3 -0.055',
    trace: 'At 1 s the bracket reaches zero. After that it grows in magnitude, yet the exponential eventually wins and the pen approaches zero from the left.',
    experiments: [
      ['Release from rest', release(0), '0 3 3.0\n0.5 6.0 2.207\n1 9 1.218\n2 15 0.275', 'The growing bracket cancels the initial downward slope of the exponential. Position starts with zero slope and remains positive.'],
      ['Try the threshold', release(-6), '0 3 3.0\n0.5 3.0 1.104\n1 3 0.406\n2 3 0.055', 'Here the bracket is constant. Even this inward launch approaches zero from the right.']
    ],
    checkpoint: ['For x = (3 + bt) exp(−2t) mm, what is b for a launch at −4 mm/s?', ['−4 mm/s', '−10 mm/s', '2 mm/s'], 2, 'The exponential contributes −6 mm/s at release, so b must supply +2 mm/s.'],
    mistakes: { 0: 'The bracket is only one factor. Differentiate the exponential too.', 1: 'The shrinkage already supplies −6 mm/s. Compensate by adding 6 to the required launch velocity.' },
    contrast: { bad: 'b = v0', fixed: 'b = v0 + gamma * x0', why: 'The derivative of the exponential contributes −γx₀ at release.' },
    reflection: ['A record shows two distinct zero crossings after a single push. Can this critical model fit it?', 'No. A nonzero straight line can have at most one zero and the exponential has none.'],
    fn: 'decay', args: 'first, second, dt', name: 'Calibrate from a pair of crests',
    task: 'Consecutive positive maxima first and second in mm occur dt seconds apart in underdamped free motion. The first is larger. Return [decay rate per second, undamped angular frequency in rad/s]. Use math.log for the natural logarithm.',
    solution: 'gamma = math.log(first / second) / dt\n    return [gamma, math.hypot(2 * math.pi / dt, gamma)]',
    cases: [
      [[4, 2, 2], 'Two seconds', 'The damped angular frequency is π rad/s. Add the decay rate in quadrature.'],
      [[12, 6, 2], 'New pen gain', 'Multiplying both heights by three cannot change either rate.'],
      [[9, 3, 0.5], 'Faster sensor', 'Take the logarithm of 3 and divide by half a second.'],
      [[8, 1, 3], 'Strong loss', 'A positive decay rate uses the earlier height over the later one.'],
      [[5, 4, 1], 'Slow loss', 'A full cycle advances by 2π radians.']
    ].map(([args, label, why]) => {
      const [a, b, period] = args
      const rate = Math.log(a / b) / period
      return [args, [rate, Math.sqrt(rate ** 2 + (2 * Math.PI / period) ** 2)], label, why]
    }),
    hints: ['Divide heights one full cycle apart to cancel the oscillating factor.', 'Use ω₀² = ω_d² + γ².'],
    takeaway: 'A measured period gives the damped frequency. Recover the undamped frequency before inferring stiffness.'
  },
  resonance: {
    title: 'Take two readings at each drive setting',
    predict: 'Which of the four settings gives the largest displacement? Which requires the largest mean power?',
    key: 'With a fixed sinusoidal force, speed amplitude and mean power peak where spring and inertia cancel. Displacement favours slower motion.',
    terms: [['settled motion', 'what remains after the initial disturbance decays'], ['lag', 'the angle by which the displacement crest follows the drive crest'], ['bandwidth', 'here, the difference between half-power angular frequencies']],
    scene: 'Take m = 1 kg, k = 25 N/m, c = 6 kg/s and a drive of amplitude 12 N. Each metre of displacement amplitude requires two force components, 25 − ω² along displacement and 6ω along velocity in SI units. Peaks a quarter cycle apart combine like perpendicular legs. Divide 12 by their hypotenuse to get the displacement amplitude A. The velocity amplitude is ωA, so mean power lost in the damper is 6(ωA)²/2. The factor of one half is the average of the squared sine. At 5 rad/s the first leg vanishes. At slightly lower frequencies the second leg shrinks. Which effect wins on the ruler?',
    columns: ['Drive (rad/s)', 'Amplitude (m)', 'Power (W)'],
    code: scan(6), observed: '0 0.48 0.0\n2.65 0.5 5.25\n4 0.468 10.521\n5 0.4 12.0',
    trace: 'math.hypot combines the two legs before rounding. Compare the second and last rows. The smaller stroke at 5 rad/s repeats often enough to give the larger velocity amplitude.',
    experiments: [
      ['Increase resistance', scan(8), '0 0.48 0.0\n2.65 0.432 5.223\n4 0.361 8.34\n5 0.3 9.0', 'Static deflection wins on the ruler. The power maximum is still at 5 rad/s.'],
      ['Reduce resistance', scan(2), '0 0.48 0.0\n2.65 0.64 2.864\n4 0.997 15.89\n5 1.2 36.0', 'Both columns now peak at the last sampled frequency. A finer scan would resolve the displacement maximum at √23 rad/s.']
    ],
    checkpoint: ['Which measurement peaks at √(k/m) for every positive viscous damping coefficient under a fixed force amplitude?', ['Displacement amplitude', 'Mean mechanical power', 'Displacement lag'], 1, 'Velocity amplitude is largest when the spring and inertia terms cancel. Mean power is proportional to its square.'],
    mistakes: { 0: 'Preserving displacement at higher frequency also means moving faster against the damper.', 2: 'The lag passes through a quarter cycle there and continues to increase.' },
    contrast: { bad: 'power = c * amplitude**2 / 2', fixed: 'power = c * (omega * amplitude)**2 / 2', why: 'The damper feels velocity. Check that the result has units of joules per second.' },
    reflection: ['How could a scan report different peaks when swept up and down?', 'With weak damping the previous transient can survive until the next reading. Increase the wait at each frequency before inferring a change of spring law.'],
    fn: 'meter', args: 'mass, k, c, force, omega', name: 'Predict a wattmeter reading',
    task: 'A spring supports a mass with viscous damping c under a sinusoidal force of peak amplitude force and angular frequency omega. Use SI units. All inputs are positive except that omega can also be zero. Return the settled mean power in watts.',
    solution: 'a = force / math.hypot(k - mass * omega**2, c * omega)\n    return c * (omega * a)**2 / 2',
    cases: [
      [[1, 25, 6, 12, 5], 12, 'At balance', 'All the applied force balances the damper. Velocity amplitude is 2 m/s.'],
      [[1, 25, 6, 12, 0], 0, 'Static load', 'The spring stretches but a stationary mass dissipates no power.'],
      [[2, 18, 4, 8, 3], 8, 'Another mass', 'Check that mω² and k have the same units and cancel here.'],
      [[1, 4, 4, 10, 1], 8, 'Below the peak', 'The force per metre has components 3 and 4. Their hypotenuse is 5.'],
      [[1, 4, 1, 9, 4], 4.05, 'Above the peak', 'Square the signed imbalance −12 and add 4² before taking the root.']
    ],
    hints: ['Balance force components to find displacement amplitude. math.hypot(a, b) gives the length of the pair.', 'Use the mean of velocity squared, half the squared velocity amplitude.'],
    takeaway: 'An instrument that records mean power can peak at a different drive setting from a displacement sensor.'
  },
  modes: {
    title: 'Look for recoil half a cycle later',
    predict: 'With a 1 kg cart initially moving at 4 cm/s and a 3 kg cart at rest, which cart travels left after half a relative cycle?',
    key: 'An internal spring changes relative velocity while the centre of mass moves uniformly. Recover both contributions to get the lab velocities.',
    terms: [['normal mode', 'a motion with one fixed spatial pattern'], ['reduced mass', 'the inertia m₁m₂/(m₁ + m₂) associated with relative motion'], ['zero mode', 'a pattern with no restoring force']],
    scene: 'Use a left mass of 1 kg and call the right mass m in kilograms. The tap gives the pair 4 kg cm/s of momentum. A camera moving at 4/(1 + m) cm/s sees no net momentum. In that frame the two velocities have opposite signs when the carts are moving. Their difference starts at 4 cm/s and varies as a cosine because the spring starts relaxed. Give m/(1 + m) of that difference to the left cart, and subtract the remainder from the right cart. Finally add the camera velocity to each. Repeat using fractions of the relative period so that changing a mass also adjusts the sampling times.',
    columns: ['Cycle fraction', 'Left (cm/s)', 'Right (cm/s)'],
    code: carts(3), observed: '0 4.0 0.0\n0.25 1.0 1.0\n0.5 -2.0 2.0',
    trace: 'At a quarter cycle the spring stops compressing. Both readings give the camera velocity. At half a cycle the relative velocity has reversed while the weighted sum stays 4.',
    experiments: [
      ['Equal masses', carts(1), '0 4.0 0.0\n0.25 2.0 2.0\n0.5 0.0 4.0', 'Only for equal masses do the velocities simply exchange at half a cycle.'],
      ['Lighter neighbour', carts(0.5), '0 4.0 0.0\n0.25 2.67 2.67\n0.5 1.33 5.33', 'The centre now moves fast enough that even the slower cart continues right after half a cycle.']
    ],
    checkpoint: ['Both carts receive an additional 3 cm/s to the right at launch. What changes?', ['Only the centre velocity changes', 'Only the compression amplitude changes', 'The oscillation frequency increases'], 0, 'The relative launch is unchanged. The common boost moves the centre 3 cm/s faster.'],
    mistakes: { 1: 'Subtract the two new velocities. Both extra terms cancel.', 2: 'The spring and both masses are unchanged. Those determine the frequency.' },
    contrast: { bad: 'centre = (v1 + v2) / 2', fixed: 'centre = (m1*v1 + m2*v2) / (m1 + m2)', why: 'Only the mass-weighted mean gives total momentum divided by total mass.' },
    reflection: ['What would a sensor measuring only compression miss?', 'It cannot detect a common displacement or a common velocity. Both leave the spring length unchanged.'],
    fn: 'after_half', args: 'm1, m2, v1, v2', name: 'Reconstruct two laboratory velocities',
    task: 'Two positive masses in kg move freely along a line, joined by an ideal light spring. Initially the spring is relaxed and the signed velocities are v1 and v2 in m/s. Return [first velocity, second velocity] in the lab after half a relative period.',
    solution: 'centre = (m1*v1 + m2*v2) / (m1 + m2)\n    return [2*centre - v1, 2*centre - v2]',
    cases: [
      [[1, 3, 4, 0], [-2, 2], 'Recoil', 'The centre keeps moving at 1 m/s. Reverse both velocities relative to it.'],
      [[2, 2, -2, 3], [3, -2], 'Equal masses', 'The equal masses exchange velocities.'],
      [[3, 1, 4, 0], [2, 6], 'Heavier first cart', 'Check for 12 kg m/s of total momentum.'],
      [[2, 1, -3, -3], [-3, -3], 'Pure translation', 'The spring stays relaxed throughout.'],
      [[2, 3, 3, -2], [-3, 2], 'Stationary centre', 'Both velocities reverse in the lab only when the total momentum vanishes.']
    ],
    hints: ['Use total momentum to find the centre velocity.', 'Reverse the velocity seen from the centre, then add the centre velocity back.'],
    takeaway: 'Deleting a zero-frequency motion can erase the entire momentum of a system.'
  }
}
