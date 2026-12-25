import { studyText } from './math-typeset.mjs'

// Short, ungraded retrieval practice. Each problem has an integer result.
// Numeric matches suggest a check rather than claiming to know the learner's work.
export function problem(prompt, answer, hint, solution, slips) {
  return { prompt, answer, hint, solution: solution.replace(/(^|[ (=])-(?=\d)/g, '$1−'), slips }
}

export const methods = {
  'mp-calc-derivative-rules': n => problem(
    `The displacement of a slider is x(t) = ${n} sin(3t) metres, with time in seconds. Find its signed velocity at t = 0 in m/s.`,
    3*n, 'Which factor comes from differentiating the phase?',
    `The derivative is ${n} × 3 cos(3t). At zero the cosine equals one, giving ${3*n} m/s.`,
    [[n, 'That is the amplitude. Check the rate of the angle inside the sine.'], [0, 'Displacement vanishes at the centre. Look at the slope there.']]),
  'mp-calc-ftc-substitution': n => problem(
    `A force grows linearly from 0 to ${2*n} N over 4 s. Find the impulse in N·s.`,
    4*n, 'Draw force against time. What shape is under the graph?',
    `The area is half the bounding rectangle, ½ × 4 × ${2*n} = ${4*n} N·s.`,
    [[8*n, 'That would require the maximum force for all four seconds.'], [n, 'You may have the mean force. Include the duration.']]),
  'mp-calc-taylor': n => problem(
    `A detector reads f(x) = ${n}x². Use only the tangent at x = 2 to estimate f(3).`,
    8*n, 'Start with the value at 2 and add slope times step.',
    `At 2 the value and slope are both ${4*n}. A unit step gives ${8*n}. The omitted quadratic term is ${n}.`,
    [[9*n, 'That is the exact reading. Drop the term quadratic in the step.'], [4*n, 'The change and starting value happen to agree. Include both.']]),
  'mp-calc-exp-trig': n => problem(
    `A spring moves as x = A cos(4t) + B sin(4t) in metres. Its initial velocity is ${4*n} m/s. Find B in metres.`,
    n, 'Differentiate first, then set time to zero.',
    `Only the sine term contributes to v(0) = 4B. Divide ${4*n} by 4 to get ${n} m.`,
    [[4*n, 'Check units. A velocity needs dividing by an angular frequency to become a length.'], [0, 'The sine vanishes at zero, but its slope does not.']]),
  'mp-calc-first-order-ode': n => problem(
    `A capacitor charges from zero toward ${4*n} V. The remaining gap halves every second. Find the voltage after 2 s.`,
    3*n, 'Track the distance from the final voltage.',
    `The gap falls from ${4*n} to ${2*n} to ${n} V. Subtract the final gap to get ${3*n} V.`,
    [[n, 'That is the gap still to go. The meter reads the accumulated voltage.'], [2*n, 'That is the first second. Halve the remaining gap again.']]),
  'mp-calc-gradient': n => problem(
    `In SI units a potential energy is U = ${n}x² + xy. Find the x component of force at (1, 3) in newtons.`,
    -2*n-3, 'Hold y fixed and use the direction of decreasing energy.',
    `The x derivative is ${2*n}x + y. Negating at (1, 3) gives ${-2*n-3} N.`,
    [[2*n+3, 'The gradient points uphill. Which way does the force point?'], [-2*n, 'The mixed term changes too. Treat y as a constant multiplier.']]),
  'mp-calc-line-integral': n => problem(
    `In SI units F = (${n}y, 0). Walk straight from (0, 0) to (0, 3), then to (2, 3). Find the work in joules.`,
    6*n, 'Dot the force with the displacement separately on each leg.',
    `The vertical leg has dx = 0. On the horizontal leg Fₓ = ${3*n} N over 2 m, giving ${6*n} J.`,
    [[0, 'That matches the opposite route, going right first. Check y during the horizontal leg.'], [3*n, 'That is the horizontal force. Include the length of the final leg.']]),
  'mp-lin-dot-cross': n => problem(
    `A force (0, ${n}, 0) N acts at (−2, 0, 0) m. Find the z component of torque about the origin in N·m.`,
    -2*n, 'Use position crossed with force. Sketch which way the lever turns.',
    `The z component is xFᵧ − yFₓ = −2 × ${n} = ${-2*n} N·m.`,
    [[2*n, 'Check the order of the cross product. The lever extends to the left.'], [0, 'A perpendicular pair has zero dot product. Torque uses the cross product.']]),
  'mp-lin-orthonormal': n => problem(
    `A sensor axis is the unit vector (3/5, 4/5). What signed velocity component does it read for velocity (${5*n}, −5) m/s?`,
    3*n-4, 'Multiply matching components and keep the signs.',
    `The projection is ${3*n} − 4 = ${3*n-4} m/s.`,
    [[3*n+4, 'Check the downward velocity component. It opposes the sensor axis.'], [3*n, 'The sensor also responds to vertical motion.']]),
  'mp-lin-rotation': n => problem(
    `Keep the vector (${n}, 1) fixed. Rotate the coordinate axes 90° counterclockwise. What is its new y coordinate?`,
    -n, 'Draw the new y axis in the original frame.',
    `The new y axis points along (−1, 0), so its dot product with the vector is −${n}.`,
    [[n, 'That would turn the arrow itself counterclockwise in a fixed frame.'], [1, 'That is the original y coordinate. The new y axis points left.']]),
  'mp-lin-gram-schmidt': n => problem(
    `Remove the component of (${3*n}, ${4*n}, ${n+1}) along the unit direction (3/5, 4/5, 0). Find the length left before normalising.`,
    n+1, 'Which coordinates are parallel to the direction you remove?',
    `The projection has length ${5*n} and exactly removes the first two components. The residual (0, 0, ${n+1}) has length ${n+1}.`,
    [[5*n, 'That is the length removed. Subtract its vector from the input.'], [1, 'Normalising would give a unit vector. Stop one step earlier.']]),
  'mp-lin-elimination': n => problem(
    `Two supports carry forces L and R in newtons. L + R = ${2*n+2} and L − R = 2. Find R in newtons.`,
    n, 'Subtract the second equation from the first to remove L.',
    `Subtraction leaves 2R = ${2*n}, so R = ${n} N.`,
    [[n+2, 'That is L. The second equation says R is smaller.'], [2*n, 'Check the coefficient of R after subtraction.']]),
  'mp-lin-symmetric': n => problem(
    `Two coupled coordinates have stiffness matrix [[${n}, 1], [1, ${n}]]. Which eigenvalue belongs to (1, −1)?`,
    n-1, 'Apply the matrix to that particular direction.',
    `The first row gives ${n} − 1. The second gives its negative. The multiplier is ${n-1}.`,
    [[n+1, 'That is the in-phase direction (1, 1). Here the coordinates have opposite signs.'], [n, 'The off-diagonal coupling contributes to each row.']]),
  'mp-lin-principal-axes': n => problem(
    `A rotor has principal moments (2, ${n}, ${n+1}) kg·m². It turns at 3 rad/s about the second principal axis. Find angular momentum along that axis in kg·m²/s.`,
    3*n, 'In a principal frame the inertia tensor acts diagonally.',
    `Use only the second moment. L₂ = I₂ω₂ = ${n} × 3 = ${3*n} kg·m²/s.`,
    [[3*(n+1), 'The largest moment belongs to a different axis.'], [n, 'The moment is a multiplier. Include angular speed.']]),
  'mp-field-rings': n => problem(
    `A sheet of density 2 kg/m² covers radii 1 to ${n} m. Find its mass divided by π in kilograms.`,
    2*(n*n-1), 'Subtract areas before applying density.',
    `Mass divided by π is 2 × (${n}² − 1²) = ${2*(n*n-1)} kg.`,
    [[2*n*n, 'The hole contains no material. Remove the inner disk.'], [n*n-1, 'That is area divided by π. Include surface density.']]),
  'mp-field-gate': n => problem(
    `A uniform field of 2 T makes 120° with a chosen normal. Find signed magnetic flux through ${n} m² in webers.`,
    -n, 'Resolve the field along the normal.',
    `Cosine of 120° is −1/2. The normal field is −1 T, giving −${n} Wb.`,
    [[n, 'An obtuse angle gives a negative projection.'], [2*n, 'That would put the field along the normal.']]),
  'mp-field-source': n => problem(
    `A velocity field is F = (2x, −y, z) in SI units. Find the total outward flux in m³/s through a closed surface enclosing ${n} m³.`,
    2*n, 'Sum the diagonal derivatives, then integrate over volume.',
    `Divergence is 2 − 1 + 1 = 2 per second. Multiplying by volume gives ${2*n} m³/s.`,
    [[2, 'That is outward flux per unit volume.'], [4*n, 'The y derivative is negative. Compression offsets expansion.']]),
  'mp-field-spin': n => problem(
    `F = (−y, x, 0). Find circulation around a clockwise rectangle of area ${n} in the xy plane as seen from +z.`,
    -2*n, 'Use the normal paired with clockwise travel.',
    `The z curl is 1 − (−1) = 2. Clockwise travel selects −z, giving −${2*n}.`,
    [[2*n, 'Your magnitude fits. Reverse the normal to match the path.'], [0, 'Divergence vanishes here. Circulation measures curl.']]),
  'mp-field-hole': n => problem(
    `A vortex has counterclockwise speed ${n}/r. Walk just the inner rim of an upward-oriented annulus of radii 2 and 5 in its induced direction. Find circulation divided by π.`,
    -2*n, 'Keep the material on your left. Which way do you travel?',
    `The inner rim runs clockwise. Multiply −${n}/2 by 4π to get −${2*n}π.`,
    [[2*n, 'The inner edge is traversed opposite to the flow.'], [0, 'The two rims cancel only when both are included.']]),
  'mp-dyn-stability': n => problem(
    `A bath stores ${6*n} J/K. Near balance an extra 1 K costs 3 W more heat loss. Find the local time constant in seconds.`,
    2*n, 'Divide the change in heat loss per kelvin by the heat capacity to get a rate. Take its reciprocal to get a time.',
    `Each kelvin of excess stores ${6*n} J and costs 3 W. Their ratio is ${2*n} s.`,
    [[6*n, 'Divide the capacity by the loss per kelvin.'], [-2*n, 'A restoring rate is negative. The time scale is positive.']]),
  'mp-dyn-damping': n => problem(
    `In a freely decaying Hookean oscillator, the next positive displacement crest above equilibrium is 1/${n} as high as the first. By what factor should you divide the first crest energy to obtain the second?`,
    n*n, 'At a turn, where is all the energy?',
    `Spring energy is quadratic in displacement, so divide by ${n*n}.`,
    [[n, 'That is the amplitude factor. Square it for energy.'], [0, 'The velocity vanishes here but the spring is stretched.']]),
  'mp-dyn-resonance': n => problem(
    `A mass on a linear spring is driven sinusoidally at its undamped natural frequency with force amplitude ${2*n} N. The viscous damping coefficient is 2 kg/s. Find the settled mean power in watts.`,
    n*n, 'At this setting force and velocity peak together. Balance the damper against the force.',
    `Velocity amplitude is ${n} m/s. Half the product of the two amplitudes gives ${n*n} W.`,
    [[2*n*n, 'That is peak instantaneous power. Average over the cycle.'], [0, 'The mean force vanishes but the product of force and velocity has the same sign on both strokes.']]),
  'mp-dyn-modes': n => problem(
    `A 1 kg cart moves right at ${2*n} cm/s. A relaxed spring joins it to a stationary 3 kg cart on a free track. Find the first cart’s signed velocity in cm/s half a relative cycle later, positive right.`,
    -n, 'Reverse the motion seen by a camera moving with the centre of mass.',
    `The centre travels at ${n/2} cm/s. Twice that velocity minus the starting velocity gives −${n} cm/s.`,
    [[0, 'Exchanging velocities assumes equal masses.'], [-2*n, 'The centre keeps moving to the right. Reverse only the relative part.']]),
  'de-slope-field': n => problem(
    `A falling object obeys dv/dt = ${2*n} − 4v in SI units. Start at v = 1 m/s and take one Euler step of 0.5 s. Find the speed after the step in m/s.`,
    n-1, 'Read the slope at the starting speed, then move along it for half a second.',
    `The slope at v = 1 is ${2*n} − 4 = ${2*n-4} m/s². Half a second adds ${n-2}, giving ${n-1} m/s.`,
    [[2*n-3, 'That uses a one-second step. The step is half a second.'], [n-2, 'That is only the change. Add the starting speed.']]),
  'de-equilibria': n => problem(
    `A quantity obeys dx/dt = (x − 1)(${n} − x). It has two equilibria. Find the stable one.`,
    n, 'Evaluate the slope of the rate at each equilibrium. A negative slope pulls deviations back.',
    `The rate is zero at 1 and ${n}. Its slope is ${n+1} − 2x: it is ${n-1} at x = 1, which repels, and −${n-1} at x = ${n}, which attracts.`,
    [[1, 'The slope there is positive, so a small push grows.'], [n-1, 'That is the size of the slope at the stable point, not its location.']]),
  'de-integrating-factor': n => problem(
    `A sensor with time constant ${n} s follows a quantity that rises steadily at 2 units per second. After a long time, how many units below the true value does it read?`,
    2*n, 'After the start-up transient the sensor reads the input from one time constant ago.',
    `The reading is the input delayed by ${n} s. The input rises 2 per second, so the gap is 2 × ${n} = ${2*n}.`,
    [[n, 'That is the delay in seconds. Convert it with the rate.'], [2, 'That is the rate. Multiply by the delay.']]),
  'de-uniqueness': n => problem(
    `A runaway process obeys dv/dt = v² in SI units with v(0) = 1/${n} m/s. After how many seconds does the model give an infinite speed?`,
    n, 'The solution is 1/(1/v₀ − t). When does the bracket reach zero?',
    `The solution is 1/(${n} − t), which is infinite at t = ${n} s.`,
    [[1, 'That is the blow-up time for a start at 1 m/s. Use the actual start.'], [n*n, 'Use 1/v₀, not its square.']]),
  'de-euler-rk4': n => problem(
    `Euler’s method with a step of 0.5 s is applied to y′ = −${4*n}y, starting from y(0) = 1. Find y after one step.`,
    1-2*n, 'Euler adds the step times the slope to the current value.',
    `The slope is −${4*n}. A half-second step adds −${2*n}, so y = 1 − ${2*n} = ${1-2*n}, which has the wrong sign for a decay: the step is beyond the stability limit.`,
    [[2*n-1, 'The slope is negative, so the step subtracts.'], [-2*n, 'Add the starting value 1.']]),
  'de-char-eq': n => problem(
    `The equation x″ + ${n+2}x′ + ${n+1}x = 0 has two real roots. Find the larger decay rate, the root of larger size, in s⁻¹.`,
    n+1, 'Factor r² + br + k. The roots multiply to k and add to −b.',
    `r² + ${n+2}r + ${n+1} = (r + 1)(r + ${n+1}), so the roots are −1 and −${n+1}. The faster decay rate is ${n+1} s⁻¹.`,
    [[n+2, 'That is the sum of the two rates, the coefficient of x′.'], [1, 'That is the slower decay.']]),
  'de-damping': n => problem(
    `A damped oscillator has γ = ${3*n} s⁻¹ and ω₀ = ${5*n} s⁻¹ in x″ + 2γx′ + ω₀²x = 0. Find the ringing frequency in rad/s.`,
    4*n, 'The ringing frequency is √(ω₀² − γ²).',
    `ω_d = √(${25*n*n} − ${9*n*n}) = √${16*n*n} = ${4*n} rad/s.`,
    [[5*n, 'That is the undamped frequency ω₀.'], [2*n, 'That subtracts the frequencies. Subtract their squares under the root.']]),
  'de-complex-exp': n => problem(
    `A sinusoid is ${3*n} cos ωt + ${4*n} sin ωt. Find its amplitude.`,
    5*n, 'Write the complex amplitude a − ib and take its length.',
    `The length of ${3*n} − ${4*n}i is √(${9*n*n} + ${16*n*n}) = ${5*n}.`,
    [[7*n, 'The cosine and the sine do not peak together, so the amplitudes do not add.'], [12*n, 'That multiplies the coefficients. The amplitude is the length of the arrow.']]),
  'de-forced': n => problem(
    `A driven oscillator has ω₀² − ω² = ${3*n} s⁻² and 2γω = ${4*n} s⁻² at the drive frequency, and the force per unit mass is ${420*n*n} m/s². Find the steady amplitude in metres.`,
    84*n, 'The amplitude is the force divided by the length of ω₀² − ω² + 2iγω.',
    `The length is √(${9*n*n} + ${16*n*n}) = ${5*n}, so the amplitude is ${420*n*n}/${5*n} = ${84*n} m.`,
    [[140*n, 'That leaves out the damping term, which is the imaginary part.'], [60*n, 'The two parts are perpendicular, so they do not add: take the length √(a² + b²).']]),
  'de-resonance': n => problem(
    `A resonance has ω₀ = ${120*n} rad/s and a half-power bandwidth of 6 rad/s. Find its quality factor Q.`,
    20*n, 'The bandwidth is about 2γ, and Q = ω₀/(2γ).',
    `Q = ω₀/bandwidth = ${120*n}/6 = ${20*n}.`,
    [[40*n, 'That divides by γ = 3 rather than by the bandwidth 2γ = 6.'], [720*n, 'That multiplies by the bandwidth. Q is ω₀ divided by it.']]),
  'de-impulse': n => problem(
    `A force of ${8*n} m/s² is switched on and held on an undamped oscillator with ω₀ = 2 rad/s, starting at rest. Find its largest displacement in metres.`,
    4*n, 'The step response is (F/ω₀²)(1 − cos ω₀t). How large does 1 − cos get?',
    `The response is ${2*n}(1 − cos 2t), which reaches ${2*n} × 2 = ${4*n} m when cos 2t = −1.`,
    [[2*n, 'That is the final average F/ω₀². An undamped system overshoots to twice it.'], [8*n, 'That is the force. Divide by ω₀² and allow for the overshoot.']]),
  'de-system-eig': n => problem(
    `A system x′ = Ax has eigenvalue −1 with eigenvector (1, 1) and eigenvalue −4 with eigenvector (1, −2). It starts at x(0) = (${3*n}, 0). Write x(0) = c₁(1, 1) + c₂(1, −2) and find c₂.`,
    n, 'Solve the two equations c₁ + c₂ = first component and c₁ − 2c₂ = second component.',
    `Subtract the equations: 3c₂ = ${3*n}, so c₂ = ${n}, and then c₁ = ${2*n}.`,
    [[2*n, 'That is c₁, the coefficient of the slow mode. Look for the coefficient of (1, −2).'], [3*n, 'That is the first component of the start. Solve for the coefficients, not the components.']]),
  'de-complex-eig': n => problem(
    `The oscillator x″ + 4x′ + ${n*n + 4}x = 0 is written as a first-order system. Its eigenvalues are −2 ± iω. Find ω in rad/s.`,
    n, 'The trace is −4. Find the determinant, then the imaginary part from det − (trace/2)².',
    `The determinant is ${n*n + 4}, so ω² = ${n*n + 4} − 4 = ${n*n} and ω = ${n} rad/s.`,
    [[n*n + 4, 'That is the squared natural frequency ω₀², which ignores the damping. Subtract the square of the real part.'], [2, 'That is the decay rate, the real part of the eigenvalue.']]),
  'de-matrix-exp': n => problem(
    `For A = [[0, ${n}], [0, 0]] the series for e^(At) stops after two terms. Find its upper-right entry at t = 2.`,
    2*n, 'Square A. What happens to the terms after the linear one?',
    `A² = 0, so e^(At) = I + tA, whose upper-right entry is t × ${n} = ${2*n}.`,
    [[n, 'That is the entry of A. Multiply by the time.'], [4*n, 'The quadratic term is zero because A² = 0, so there is no t² contribution.']]),
  'de-phase-plane': n => problem(
    `A system x′ = Ax has A = [[−${n}, 1], [−5, 0]]. Find T² − 4D, where T is the trace and D the determinant. Its sign separates nodes from spirals.`,
    n*n - 20, 'The trace is the sum of the diagonal entries. The determinant is ad − bc.',
    `T = −${n} and D = 0 × (−${n}) − (1)(−5) = 5. So T² − 4D = ${n*n} − 20 = ${n*n - 20}.`,
    [[n*n + 20, 'Check the sign of the determinant: the off-diagonal product −bc is +5.'], [n*n - 5, 'The determinant is multiplied by 4 in the discriminant.']]),
  'de-linearise': n => problem(
    `A pendulum obeys θ″ = −${n} sin θ. Let u = θ − π be a small departure from the upright position. Near u = 0 the equation is u″ = k u. Find k.`,
    n, 'Expand sin(π + u) for small u.',
    `sin(π + u) = −sin u ≈ −u, so θ″ = −${n}(−u) = ${n}u and k = ${n}. A positive k means u grows: a saddle.`,
    [[-n, 'That is the hanging pendulum. At the top the sine changes sign.'], [0, 'The sine of π is zero, but its slope there is not.']]),
  'de-generalised-eig': n => problem(
    `Two carts with masses 2 and 1 have stiffness matrix K = ${2*n}[[3, −1], [−1, 1]]. For the shape φ = (1, 2) the equation Kφ = ω²Mφ holds with M = diag(2, 1). Find ω² in s⁻².`,
    n, 'Compute Kφ and Mφ and compare them entry by entry.',
    `Kφ = ${2*n}(1, 1) and Mφ = (2, 2), so ω² = ${2*n}/2 = ${n}.`,
    [[2*n, 'Divide by the mass: Mφ = (2, 2), not φ.'], [4*n, 'Check the arithmetic of Kφ: 3 − 2 = 1 and −1 + 2 = 1.']]),
  'de-function-inner-product': n => problem(
    `On [0, 1] a shape is f(x) = ${4*n} sin(πx) + 3 sin(2πx). Find the inner product of f with sin(πx).`,
    2*n, 'Which term of f overlaps with sin(πx)? What is the squared length of that mode?',
    `The sin(2πx) term is orthogonal to sin(πx). The other term gives ${4*n} × ½ = ${2*n}.`,
    [[4*n, 'That is the coefficient. The overlap also carries the squared length of the mode, which is ½.'], [2*n + 3, 'The second term is orthogonal to sin(πx) and adds nothing.']]),
  'de-fourier-series': n => problem(
    `A signal has only two harmonics, of amplitude ${2*n} V and ${4*n} V. Find its mean square in V².`,
    10*n*n, 'What is the average of cos² over a cycle? Do the harmonics interfere in the average?',
    `Each harmonic contributes half its amplitude squared, and the cross term averages to zero. The sum is ½(${4*n*n} + ${16*n*n}) = ${10*n*n} V².`,
    [[20*n*n, 'That is the sum of the squared amplitudes. Each cos² averages to one half.'], [6*n, 'Adding amplitudes is not the same as adding mean squares. Square first.']]),
  'de-fourier-complex': n => problem(
    `A sensor samples at ${5*n} Hz and a pure tone at ${6*n} Hz is applied. At what frequency in Hz does the spectrum show it, between 0 and the Nyquist frequency?`,
    n, 'Subtract whole multiples of the sampling rate until the tone is inside the usable range.',
    `The tone lies ${n} Hz above the sampling rate, so its samples match those of a ${n} Hz tone. That is below the Nyquist frequency of ${2.5*n} Hz.`,
    [[6*n, 'That is the true frequency, which is above the usable range of this recording.'], [5*n, 'That is the sampling rate. The tone shows up at the difference.']]),
  'de-wave-separation': n => problem(
    `A string of length 2 m with fixed ends carries waves at ${8*n} m/s. Find the frequency in Hz of its third mode.`,
    6*n, 'The mode frequencies are multiples of one lowest frequency. What is it for fixed ends?',
    `The lowest frequency is c/(2L) = ${8*n}/4 = ${2*n} Hz. The third mode is three times that.`,
    [[2*n, 'That is the fundamental. The third mode is three times it.'], [12*n, 'The speed over the length is twice the fundamental, not the fundamental.']]),
  'de-heat': n => problem(
    `The slowest mode of a rod with cold fixed ends has time constant ${9*n} s. Find the time constant of the third mode in seconds.`,
    n, 'How does the decay rate of mode k depend on k?',
    `The rate grows like k², so the time constant shrinks like 1/k². For k = 3 divide ${9*n} by 9.`,
    [[3*n, 'The rate grows like the square of the mode number, not like the number itself.'], [81*n, 'Higher modes decay faster, so their time constants are shorter.']]),
  'de-laplace': n => problem(
    `A relaxed grid gives each interior cell the average of its four neighbours. The neighbours of one cell read ${2*n}, ${4*n}, ${6*n} and ${8*n} °C. Find the value of that cell in °C.`,
    5*n, 'The relaxation rule is an average. How many values are averaged?',
    `The sum is ${20*n}, and dividing by four gives ${5*n} °C.`,
    [[20*n, 'That is the sum of the four neighbours. Divide by four.'], [8*n, 'A harmonic value lies strictly between its neighbours’ extremes unless all four agree.']])
}

// Same underlying operations in unfamiliar systems. Keys name the exact
// derivation to revisit after the final attempt, without cueing a method first.
export const transfers = {
  'probe-lag': n => problem(
    `A camera tracks a marker moving right at 3 m/s. The camera moves right at the signed gap (marker position minus camera position) divided by ${n} seconds. After a long time, how far behind is the camera in metres?`,
    3*n, 'If the gap has settled, what must the two velocities be?',
    `At a fixed gap the camera must travel at 3 m/s too. It needs a gap of 3 × ${n} = ${3*n} m. A larger gap would make it catch up.`,
    [[0, 'At zero gap the camera would stop while the marker keeps moving.'], [3, 'That is the required speed. Convert it to a distance using the response time.']]),
  'meter-bias': n => problem(
    `A horizontal beam is in static equilibrium. Two vertical supports are 1/${n} m apart. An engineer infers the right reaction from the clockwise load moment about the left support. The moment reading is 5 N·m too high. How many newtons too high is the inferred reaction?`,
    5*n, 'What force error times the support spacing gives 5 N·m?',
    `The extra moment is 5 N·m. Dividing by the arm of 1/${n} m amplifies the force error to ${5*n} N.`,
    [[5, 'A moment is a force times a length. Check the length here.'], [0, 'Force balance can preserve the total while the two inferred reactions shift oppositely.']]),
  'cloud-field': n => problem(
    `Inside a spherical planet the mass density is proportional to radius squared. Surface gravity is ${8*n} m/s². Only the mass inside your radius contributes and its pull scales as that mass divided by radius squared. Find the gravitational acceleration magnitude halfway to the centre in m/s².`,
    n, 'How does the mass of a thin layer depend on radius? Include its area.',
    `Layer mass scales as r⁴ dr, so enclosed mass scales as r⁵. Dividing by r² gives a cubic field. At half radius it is ${8*n}/8 = ${n} m/s².`,
    [[4*n, 'A linear field would fit a uniform density. Here density also depends on radius.'], [32*n, 'The inverse-square factor grows by four, but how much mass is still enclosed?']]),
  'wheel-pair': n => problem(
    `A 2 kg cart moving right at ${6*n} cm/s is linked to a stationary 1 kg cart by a viscous damper with no spring. The track is frictionless. When their velocity difference first halves, find the lighter cart’s velocity in cm/s, positive right.`,
    2*n, 'The damper dissipates energy. Which weighted sum of the velocities stays fixed?',
    `Call the light cart’s velocity v. The heavy cart now moves at v + ${3*n} in cm/s. Conserving momentum gives 2(v + ${3*n}) + v = ${12*n}, so v = ${2*n} cm/s.`,
    [[3*n, 'That is the remaining velocity difference. The heavier cart is still moving.'], [4*n, 'That is the common limiting velocity. A finite difference remains.']])
}

// Interleave calculus, linear algebra, fields and dynamics. A problem solved with
// help returns once after two others. A second miss goes into the summary.
export function reviewSession(ids, start = 0) {
  const queue = ids.map((id, i) => ({ id, variant: (start + i) % 4, retry: false }))
  const revisit = new Set()
  let independent = 0
  return {
    get current() {
      const next = queue[0]
      return next && { ...next, ...(methods[next.id] ?? transfers[next.id])(next.variant + 3) }
    },
    get summary() { return { independent, revisit: [...revisit], remaining: queue.length } },
    advance(needsHelp) {
      const entry = queue.shift()
      if (!entry) return
      if (needsHelp) {
        revisit.add(entry.id)
        if (!entry.retry) queue.splice(2, 0, { id: entry.id, variant: (entry.variant + 1) % 4, retry: true })
      } else {
        independent++
        revisit.delete(entry.id)
      }
    }
  }
}

function button(parent, text, action) {
  const el = document.createElement('button')
  el.type = 'button'
  el.textContent = text
  el.addEventListener('click', action)
  parent.append(el)
  return el
}

// One problem with a typed number, a hint, a response to known slips and a worked solution. `finish` receives
// whether the learner solved it without help and returns { note, label, next }: what to add to the result, and
// the button that follows.
export function problemCard(card, item, { label, finish, check = 'Check answer' }) {
  let assisted = false
  let finished = false
  card.innerHTML = '<form class="math-book-check"><p class="small muted"></p><label><strong></strong><input type="number" step="any" required></label>' +
    '<div class="actions spaced"><button type="submit"></button></div>' +
    '<p role="status"></p><div class="actions spaced" data-review-next></div></form>'
  const form = card.querySelector('form')
  form.querySelector('.muted').textContent = label
  form.querySelector('[type=submit]').textContent = check
  form.querySelector('strong').innerHTML = studyText(item.prompt)
  const input = form.querySelector('input')
  const result = form.querySelector('[role=status]')
  const actions = form.querySelector('.actions')
  const next = form.querySelector('[data-review-next]')
  button(actions, 'Hint', () => {
    assisted = true
    result.innerHTML = studyText(item.hint)
    input.focus()
  })
  function end(correct) {
    if (finished) return
    finished = true
    input.readOnly = true
    const after = finish(correct && !assisted)
    result.innerHTML = studyText((correct ? 'Correct. ' : 'Worked solution. ') + item.solution + (after.note ?? ''))
    actions.replaceChildren()
    button(next, after.label, after.next).focus()
  }
  button(actions, 'Show solution', () => end(false))
  form.onsubmit = event => {
    event.preventDefault()
    if (finished || !form.reportValidity()) return
    const value = input.valueAsNumber
    if (value === item.answer) return end(true)
    assisted = true
    const slip = item.slips.find(([expected]) => value === expected)
    result.innerHTML = studyText('Try again. ' + (slip?.[1] ?? item.hint))
    input.select()
  }
  return { input, next }
}

export function reviewPanel() {
  return '<details class="study-disclosure methods-review"><summary>Mixed practice · Mathematics for physics</summary>' +
    '<p>Try a short set without a grade. Choose New situations to apply familiar ideas in a different setting. If you need a hint or miss a question, it returns once with new numbers. This set lasts until you leave the page.</p>' +
    '<div class="actions spaced" data-review-start></div><div data-review-card></div></details>'
}

export function bindReview(main, groups, chapterLink) {
  const panel = main.querySelector('.methods-review')
  const choices = panel.querySelector('[data-review-start]')
  const card = panel.querySelector('[data-review-card]')
  const topics = groups.map(group => group.chapters.filter(id => Object.hasOwn(methods, id)))
  const mixed = []
  for (let i = 0; i < Math.max(...topics.map(group => group.length)); i++) {
    for (const group of topics) if (group[i]) mixed.push(group[i])
  }
  let start = 0
  function choose(title, ids) {
    button(choices, title + ' · ' + ids.length, () => {
      choices.hidden = true
      show(reviewSession(ids, start++))
    })
  }
  choose('All topics', mixed)
  choose('New situations', Object.keys(transfers))
  topics.forEach((ids, i) => { if (ids.length) choose(groups[i].title, ids) })
  function reset() {
    card.replaceChildren()
    choices.hidden = false
    choices.querySelector('button').focus()
  }
  function show(session) {
    const item = session.current
    const { independent, revisit, remaining } = session.summary
    if (!item) {
      card.innerHTML = '<h3 tabindex="-1">Set complete</h3><p>Topics solved without help on the latest try · ' + independent + '</p>' +
        (revisit.length ? '<p>Revisit these ideas before your next set.</p><ul>' +
          revisit.map(id => '<li>' + chapterLink(id) + '</li>').join('') + '</ul>' : '<p>You solved every topic in this set.</p>')
      button(card, 'Choose another set', reset)
      card.querySelector('h3').focus()
      return
    }
    const { input, next } = problemCard(card, item, {
      label: (item.retry ? 'Retry with new numbers' : 'Quick check') + ' · ' + remaining + ' left',
      finish(alone) {
        session.advance(!alone)
        return {
          note: alone ? '' : item.retry ? ' This idea is on your review list.' : ' Try this idea again later in the set.',
          label: session.summary.remaining ? 'Next question' : 'See results',
          next: () => show(session)
        }
      }
    })
    button(next, 'End set', reset).className = 'quiet'
    input.focus()
  }
}
