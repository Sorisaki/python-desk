import { numericProblem } from './physics-study.mjs'

// Written problems for lesson parts that had no Practice of their own (added 2026-12-02).
// Each one is a transfer problem: physics-ui lists it under its part in the lesson and textbook,
// and the Practice index lists it under its chapter. Every answer is a list of whole numbers so
// the shared integer-list grader can mark it. tests/physics.test.mjs recomputes each answer from
// the numbers in the prompt and checks that one plausible mistake fails.
const problem = (id, skill, objective, title, answer, fields) =>
  numericProblem('physics-' + id, 'physics-' + skill, 'physics-' + objective, title, answer, { kind: 'transfer', ...fields })

export const physicsProblems = [
  problem('rail-round-trip', 'motion', 'measure', 'Separate distance from displacement on a rail', [13, -5, 2], {
    prompt: 'A cart starts at x = +4 m on a straight rail, moves to x = −5 m, and then returns to x = −1 m. Right is positive. Afterwards you move the origin 3 m farther left and keep right as positive. Enter [total distance travelled in m, displacement in m, final coordinate measured from the new origin in m] as whole numbers.',
    category: 'distance-and-displacement',
    hints: ['Distance adds the length of each leg. Displacement only compares the final and initial positions.', 'Moving the origin left increases every coordinate by the same amount but leaves the displacement unchanged.'],
    explanation: 'The legs are 9 m and 4 m, so the distance is 13 m. Displacement is −1 − 4 = −5 m. The new origin is 3 m farther left, so the final coordinate becomes −1 + 3 = +2 m.'
  }),
  problem('ramp-turnaround', 'motion', 'acceleration', 'Follow a cart that turns around on a ramp', [-6, 18, 4], {
    prompt: 'A cart is launched up a straight low-friction ramp at 12 m/s. Take up the ramp as positive. Its acceleration is a constant −3 m/s² along the ramp, both on the way up and on the way down. Enter [velocity at t = 6 s in m/s, displacement from the launch point at t = 6 s in m, time at which the cart momentarily stops in s] as signed whole numbers.',
    category: 'constant-acceleration-sign',
    hints: ['The acceleration does not change sign when the cart turns around. Apply v = v₀ + at across the whole interval.', 'For constant acceleration the average velocity is the mean of the two endpoint velocities. Multiply it by the elapsed time.'],
    explanation: 'v = 12 − 3 × 6 = −6 m/s, so the cart is coming back down. The mean velocity is (12 − 6)/2 = 3 m/s, giving +18 m over 6 s. It stops when 12 − 3t = 0, at t = 4 s. The distance travelled is 24 + 6 = 30 m, which differs from the displacement.'
  }),
  problem('push-two-carts', 'forces', 'system', 'Choose the system before using Newton’s second law', [3, 12, -12], {
    prompt: 'On a level frictionless track a hand pushes cart A (2 kg) to the right with a constant 18 N. Cart A pushes on cart B (4 kg), which is in front of it. Right is positive. Ignore air resistance. Enter [acceleration of the carts in m/s², horizontal force of A on B in N, horizontal force of B on A in N] as signed whole numbers.',
    category: 'system-choice',
    hints: ['For the acceleration, choose both carts as one system. The forces between A and B are internal to that system.', 'Then choose cart B alone. Only A pushes it horizontally. Newton’s third law gives the force on A.'],
    explanation: 'Both carts share a = 18/6 = 3 m/s². Cart B alone needs 4 × 3 = 12 N, so A pushes B with +12 N and B pushes back on A with −12 N. The hand’s 18 N acts only on A; it is not transmitted unchanged to B.'
  }),
  problem('crate-push-test', 'forces', 'contact', 'Test whether a pushed crate slips', [-20, -15, 3], {
    prompt: 'A 5 kg crate rests on a level floor. Use g = 10 m/s², μ_s = 0.50 and μ_k = 0.30. Right is positive and every push is horizontal and to the right. Enter [friction on the crate with a 20 N push in N, friction once the crate slides under a 30 N push in N, acceleration under the 30 N push in m/s²] as signed whole numbers.',
    category: 'static-or-kinetic',
    hints: ['Find the normal force and the largest static friction. Compare each push with that limit before choosing a friction model.', 'Static friction only matches the push it is resisting. Kinetic friction uses μ_kN once the crate slides.'],
    explanation: 'N = 50 N, so static friction can reach 25 N. A 20 N push is matched by 20 N of static friction to the left. A 30 N push exceeds 25 N, so the crate slides with 0.30 × 50 = 15 N of kinetic friction. The net force is 15 N right, giving 3 m/s².'
  }),
  problem('puck-string-radius', 'forces', 'circular', 'Find the tension that keeps a puck circling', [16, 8, 16], {
    prompt: 'A 0.5 kg puck moves in a horizontal circle of radius 0.25 m at a steady 2 m/s on a frictionless table. A string to the centre supplies the whole horizontal net force. Enter [inward acceleration in m/s², string tension in N, tension in N if the radius is halved at the same speed] as whole numbers.',
    category: 'inward-net-force',
    hints: ['At steady speed the acceleration still points inward with magnitude v²/r.', 'Halving r at the same speed changes v²/r by what factor?'],
    explanation: 'a = 2²/0.25 = 16 m/s² inward, so T = 0.5 × 16 = 8 N. Halving the radius doubles v²/r, so the tension becomes 16 N.'
  }),
  problem('box-work-ledger', 'conservation', 'work', 'Add the work done by each force on a box', [60, -36, 0, 4], {
    prompt: 'A 3 kg box starts from rest and moves 4 m to the right across a level floor. A horizontal 15 N push acts to the right and kinetic friction of 9 N acts to the left. Enter [work by the push in J, work by friction in J, work by gravity in J, final speed in m/s] as signed whole numbers.',
    category: 'work-energy-signs',
    hints: ['Work is the force component along the displacement times the distance. A force opposite the motion does negative work.', 'Add all the work to get the change in ½mv², then solve for the speed.'],
    explanation: 'The push does 15 × 4 = +60 J and friction does −9 × 4 = −36 J. Gravity is perpendicular to the horizontal displacement, so it does no work. The net +24 J equals ½ × 3 × v², so v² = 16 and v = 4 m/s.'
  }),
  problem('drop-with-drag', 'conservation', 'energy', 'Compare an ideal drop with a measured landing speed', [100, 10, 36], {
    prompt: 'A 2 kg ball is released from rest 5 m above the ground. Use g = 10 m/s². Enter [decrease in gravitational potential energy in J, speed just before landing with negligible air resistance in m/s, mechanical energy transferred to internal energy if the measured landing speed is 8 m/s, in J] as whole numbers.',
    category: 'mechanical-energy-accounting',
    hints: ['The decrease in U_g is mgΔh. In the ideal model all of it becomes kinetic energy.', 'With drag, compare the actual kinetic energy at landing with the potential energy released.'],
    explanation: 'U_g falls by 2 × 10 × 5 = 100 J. With no drag ½ × 2 × v² = 100 J gives v = 10 m/s. At 8 m/s the kinetic energy is 64 J, so 36 J went to internal energy of the ball and air.'
  }),
  problem('couple-check', 'equilibrium', 'couple', 'Check net force and net torque separately', [0, 30, 30, 1], {
    prompt: 'A light rigid bar lies along the x-axis with its centre at x = 0. It drifts in space, so no other forces act. A 10 N force acts straight up at x = +2 m and a 10 N force acts straight down at x = −1 m. Up is positive and counterclockwise torque is positive. Enter [net vertical force in N, net torque about the centre in N·m, net torque about the point x = +2 m in N·m, turn code] as signed whole numbers. Use +1 for counterclockwise, −1 for clockwise and 0 for no turning.',
    category: 'couple-balance',
    hints: ['Add the forces first. Then find each torque separately with τ = rₓFᵧ, using offsets from your chosen point.', 'A downward force to the left of the point turns the bar the same way as an upward force to the right.'],
    explanation: 'The forces sum to zero. About the centre, the up force gives (2)(10) = +20 N·m and the down force gives (−1)(−10) = +10 N·m, so the net torque is +30 N·m. About x = +2 m the up force has no arm and the down force gives (−3)(−10) = +30 N·m. Zero net force leaves the torque the same about any point, and the bar starts turning counterclockwise.'
  }),
  problem('sensor-cycle', 'wave-motion', 'repeat-motion', 'Measure a cycle from a sensor trace', [6, 200, 5, 12], {
    prompt: 'A motion sensor over a spring-mounted cart shows a symmetric sinusoidal trace. Displacement peaks at +6 cm occur at t = 100, 300, 500 and 700 ms, and the lowest readings are −6 cm. Enter [amplitude in cm, period in ms, frequency in Hz, peak-to-peak height in cm] as whole numbers.',
    category: 'period-from-intervals',
    hints: ['Count the intervals between equivalent peaks, not the number of peaks.', 'Amplitude is measured from equilibrium. Frequency is 1/T with T in seconds.'],
    explanation: 'Four peaks span three intervals in 600 ms, so T = 200 ms = 0.2 s and f = 5 Hz. The amplitude is 6 cm and the peak-to-peak height is 12 cm.'
  }),
  problem('spring-release', 'wave-motion', 'spring-motion', 'Predict a spring cart from its release point', [-20, -5, 1, 2], {
    prompt: 'A 4 kg cart on a level frictionless track is attached to an ideal 100 N/m spring. Right is positive and x = 0 is equilibrium. The cart is released from rest at x = +0.20 m. Enter [spring force at release in N, acceleration at release in m/s², speed at equilibrium in m/s, factor by which the period grows if the mass becomes 16 kg] as signed whole numbers.',
    category: 'restoring-force',
    hints: ['Hooke’s law F = −kx gives the sign as well as the size.', 'At release all the energy is ½kx². At equilibrium it is all ½mv². The period grows with √m.'],
    explanation: 'F = −100 × 0.20 = −20 N and a = −20/4 = −5 m/s². ½ × 100 × 0.20² = 2 J = ½ × 4 × v², so v = 1 m/s. Quadrupling the mass doubles T = 2π√(m/k).'
  }),
  problem('pulse-overlap', 'wave-interference', 'wave-superpose', 'Add two overlapping pulses point by point', [-2, 0, 5, 4], {
    prompt: 'Two pulses overlap on an ideal string. At one instant pulse A alone would give displacements of +1, +3 and +4 mm at x = 2, 3 and 4 m. Pulse B alone would give −3, −3 and +1 mm at the same points. Before they met, pulse A’s crest was +4 mm high. Enter [string displacement at x = 2 m, at x = 3 m, at x = 4 m, height of pulse A’s crest in mm after the pulses have passed through each other] as signed whole numbers.',
    category: 'signed-superposition',
    hints: ['At each position add the two signed displacements. Do not add magnitudes.', 'In a linear medium each pulse continues as if the other had not been there.'],
    explanation: 'The sums are 1 − 3 = −2, 3 − 3 = 0 and 4 + 1 = +5 mm. Zero displacement at x = 3 m does not destroy either pulse; afterwards pulse A still has its +4 mm crest.'
  }),
  problem('tuning-beats', 'wave-interference', 'wave-sound', 'Use beats to tune a string', [508, 510, 3], {
    prompt: 'A 512 Hz tuning fork and a guitar string sound together and give 4 beats per second. The player raises the string’s frequency slightly and the beats slow to 2 per second. Enter [string frequency before the change in Hz, string frequency after the change in Hz, beat frequency in Hz if the string were then raised to 515 Hz] as whole numbers.',
    category: 'beat-frequency',
    hints: ['Four beats per second allows two possible string frequencies. Which one moves closer to 512 Hz when it rises?', 'The beat frequency is the size of the difference between the two tones.'],
    explanation: 'The string was 508 Hz or 516 Hz. Raising 516 Hz would increase the beat rate, so it was 508 Hz and became 510 Hz. At 515 Hz the beats would be |515 − 512| = 3 per second.'
  }),
  problem('coulomb-pair', 'electric-fields', 'charge-interactions', 'Find both forces between two charges', [1000, -1000, 250], {
    prompt: 'A +2 μC point charge is fixed at x = 0 and a +5 μC point charge is at x = 0.30 m. Use k = 9 × 10⁹ N·m²/C². Positive x points right. Enter [x component of the force on the +5 μC charge in mN, x component of the force on the +2 μC charge in mN, force magnitude in mN if the separation becomes 0.60 m] as signed whole numbers without thousands separators. 1 mN = 10⁻³ N.',
    category: 'coulomb-direction-and-distance',
    hints: ['Like signs repel, so each charge is pushed away from the other. The two forces are a third-law pair.', 'Doubling the separation divides the force by 2².'],
    explanation: '|F| = 9 × 10⁹ × (2 × 10⁻⁶)(5 × 10⁻⁶)/0.30² = 1 N = 1000 mN. The +5 μC charge is pushed right (+1000 mN) and the +2 μC charge left (−1000 mN). At 0.60 m the force is a quarter as large, 250 mN.'
  }),
  problem('midpoint-potential', 'electric-fields', 'electric-potential', 'Separate field and potential at a midpoint', [36000, 0, 72], {
    prompt: 'Two +4 μC point charges are fixed at x = −2 m and x = +2 m. Use k = 9 × 10⁹ N·m²/C² and take V = 0 infinitely far away. Enter [electric potential at the origin in V, x component of the electric field at the origin in N/C, change in electric potential energy in mJ when a +2 μC charge is brought from very far away to the origin] as signed whole numbers without thousands separators.',
    category: 'potential-versus-field',
    hints: ['Potentials are signed numbers and add directly. Fields are vectors and can cancel.', 'Use ΔU = qΔV with the potential change from infinity to the origin.'],
    explanation: 'Each charge contributes 9 × 10⁹ × 4 × 10⁻⁶/2 = 18,000 V, so V = 36,000 V. The two fields at the origin are equal and opposite, so E_x = 0. ΔU = (2 × 10⁻⁶)(36,000) = 0.072 J = +72 mJ.'
  }),
  problem('isolated-capacitor', 'electric-fields', 'capacitance', 'Follow an isolated capacitor as its capacitance changes', [12, 24, 8, 48], {
    prompt: 'A 3 μF capacitor is charged to 4 V and then disconnected. Leakage is negligible. Its plates are then pulled apart until the capacitance is 1.5 μF. Enter [charge on the positive plate in μC, stored energy before the change in μJ, voltage after the change in V, stored energy after the change in μJ] as whole numbers.',
    category: 'fixed-charge-capacitor',
    hints: ['Disconnected plates keep their charge. Find Q first, then use it after the change.', 'Stored energy is ½C(ΔV)². Recompute it with the new capacitance and voltage.'],
    explanation: 'Q = 3 μF × 4 V = 12 μC and the energy is ½ × 3 × 4² = 24 μJ. With Q fixed, V = 12/1.5 = 8 V and the energy is ½ × 1.5 × 8² = 48 μJ. The extra 24 μJ comes from the work done pulling the plates apart.'
  }),
  problem('lamp-budget', 'circuits', 'current-voltage', 'Track current, power, and charge through one resistor', [3, 27, 180], {
    prompt: 'An ideal 9 V source is connected across a single 3 Ω ohmic resistor with ideal wires. Enter [current in A, power absorbed by the resistor in W, charge that passes through the resistor in one minute in C] as whole numbers.',
    category: 'current-voltage-power',
    hints: ['V = IR gives the current. Power is energy per second: P = VI.', 'Current is charge per second. Convert one minute to seconds.'],
    explanation: 'I = 9/3 = 3 A and P = 9 × 3 = 27 W. In 60 s, 3 × 60 = 180 C passes through the resistor; the charge continues through it while the energy becomes thermal energy.'
  }),
  problem('junction-check', 'circuits', 'kirchhoff', 'Solve a junction and check it with a loop', [6, 3, -1, 2], {
    prompt: 'A junction at unknown potential V connects to a fixed +12 V node through 2 Ω, to a fixed +3 V node through 3 Ω, and to ground (0 V) through 3 Ω. Assume both source branches carry current into the junction and the ground branch carries current out. Enter [V in volts, current from the +12 V node in A, current from the +3 V node in A, current to ground in A] as signed whole numbers.',
    category: 'junction-and-loop',
    hints: ['Write each assumed current as (higher assumed potential − lower)/R and set inflow equal to outflow.', 'A negative result keeps its sign; it means the actual current runs opposite to your assumed arrow.'],
    explanation: '(12 − V)/2 + (3 − V)/3 = V/3. Multiplying by 6 gives 36 − 3V + 6 − 2V = 2V, so V = 6 V. The currents are +3 A, −1 A and +2 A, and 3 + (−1) = 2 checks the junction. Around the +12 V loop, 12 − 3 × 2 − 2 × 3 = 0.'
  }),
  problem('rc-switch-on', 'circuits', 'capacitor-time', 'Predict an RC circuit at the moment of switching', [1000, 3, 12], {
    prompt: 'An uncharged 250 μF capacitor is connected through a 4 kΩ resistor to an ideal 12 V source when a switch closes. Enter [time constant in ms, current just after the switch closes in mA, capacitor voltage after a long time in V] as whole numbers without thousands separators.',
    category: 'rc-time-constant',
    hints: ['τ = RC. Convert kΩ and μF to base units before multiplying.', 'An uncharged capacitor has no voltage across it at first, so the resistor takes the whole source voltage.'],
    explanation: 'τ = 4000 Ω × 250 × 10⁻⁶ F = 1 s = 1000 ms. At first the resistor has 12 V across it, so I = 12/4000 A = 3 mA. After a long time the current approaches zero and the capacitor approaches 12 V.'
  }),
  problem('wire-field-compass', 'magnetic-fields', 'magnetic-sources', 'Map the field around a straight current', [90, 180, 270, 270], {
    prompt: 'A long straight wire carries conventional current out of the page. Give field directions as angles in degrees measured counterclockwise from the +x axis (right = 0, up = 90). Enter [field direction at a point to the right of the wire, at a point above it, at a point to the left of it, at the right-hand point after the current is reversed] as whole numbers from 0 to 359.',
    category: 'right-hand-field',
    hints: ['Point your right thumb out of the page. Your fingers show the sense in which the field circles the wire.', 'At each point the field is tangent to the circle through that point.'],
    explanation: 'The field circles counterclockwise as seen from the front. Its tangent is up (90°) at the right, left (180°) at the top and down (270°) at the left. Reversing the current reverses the field, so the right-hand point becomes 270°.'
  }),
  problem('charge-in-field', 'magnetic-fields', 'magnetic-force', 'Apply the charge sign and the angle to a magnetic force', [40, 1, -1, 20], {
    prompt: 'A +4 μC particle moves right at 50 m/s through a uniform 0.20 T field that points into the page. Use up as +1 and down as −1 for direction codes. Enter [force magnitude in μN, force direction code for the +4 μC particle, force direction code for a −4 μC particle with the same velocity, force magnitude in μN if the velocity instead makes a 30° angle with the field] as signed whole numbers.',
    category: 'cross-product-sign',
    hints: ['Find the direction of right × into the page for a positive charge, then reverse it for a negative one.', 'Only the velocity component perpendicular to B contributes: |q|vB sin θ.'],
    explanation: '|F| = 4 × 10⁻⁶ × 50 × 0.20 = 40 μN. Right crossed with into the page points up, so the positive particle is pushed up and the negative one down. At 30°, sin 30° = 0.5 gives 20 μN.'
  }),
  problem('tilted-loop-flux', 'induction', 'magnetic-flux', 'Project a field through a tilted loop', [20, 10, 0, -20], {
    prompt: 'A flat 0.050 m² loop sits in a uniform 0.40 T magnetic field. Enter the signed flux through the loop in mWb when the angle between B and the loop’s chosen normal is [0°, 60°, 90°, 180°]. Use whole numbers; 1 Wb = 1000 mWb.',
    category: 'flux-angle',
    hints: ['Measure θ from the normal, not from the plane of the loop.', 'Φ = BA cos θ. Cos 60° = 0.5 and cos 180° = −1.'],
    explanation: 'BA = 0.40 × 0.050 = 0.020 Wb = 20 mWb. The flux is 20, 10, 0 and −20 mWb. At 90° the field lies in the plane of the loop.'
  }),
  problem('step-down-transformer', 'induction', 'generator-transformer', 'Balance power through an ideal transformer', [20, 60, 250, 0], {
    prompt: 'An ideal transformer has 600 primary turns and 50 secondary turns. Its primary is connected to 240 V RMS AC and its secondary load draws 3 A RMS. Enter [secondary voltage in V RMS, power delivered to the load in W, primary current in mA RMS, sustained secondary voltage in V if the primary were connected to a steady 240 V DC source] as whole numbers.',
    category: 'transformer-ratio',
    hints: ['The voltage ratio equals the turns ratio. Power in equals power out for an ideal transformer.', 'Induction needs a changing flux. What does a steady current do to the core flux?'],
    explanation: 'V_s = 240 × 50/600 = 20 V, so the load takes 20 × 3 = 60 W. The primary supplies the same 60 W at 240 V, which is 0.25 A = 250 mA. A steady DC input makes no sustained change in flux, so the secondary voltage is 0.'
  })
]
