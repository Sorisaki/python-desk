// Each move points to a section of Mathematics for physics. Keep the physics
// question, the short explanation and both directions of navigation together.
const step = (reading, heading, label) => ({ reading: 'mp-' + reading, heading, label })
// The differential-equations lessons keep their own ids, without the mp- prefix.
const deStep = (reading, heading, label) => ({ reading, heading, label })
const slope = step('calc-derivative-rules', 'rules-from-slopes', 'From an interval to a derivative')
const chain = step('calc-derivative-rules', 'chain-rule-in-physics', 'The chain rule')
const slices = step('calc-ftc-substitution', 'slices-and-sums', 'Build an integral from slices')
const area = step('calc-ftc-substitution', 'fundamental-theorem', 'Recover a change from a rate')
const series = step('calc-taylor', 'regime-and-error', 'Bound a small-angle approximation')
const expand = step('calc-taylor', 'taylor-polynomials', 'Approximate near a point')
const exp = step('calc-exp-trig', 'exp-decay', 'Exponential change')
const sine = step('calc-exp-trig', 'oscillator-solutions', 'Sine and cosine solutions')
const phase = step('calc-exp-trig', 'euler-formula', 'Rotating phase and complex exponentials')
const separate = step('calc-first-order-ode', 'separable-equations', 'Separate a first-order equation')
const relax = step('calc-first-order-ode', 'relaxing-to-equilibrium', 'Solve for the gap to equilibrium')
const verify = step('calc-first-order-ode', 'check-a-solution', 'Check a proposed solution')
const gradient = step('calc-gradient', 'gradient-and-force', 'Turn a potential into a field')
const path = step('calc-line-integral', 'parametrise-the-path', 'Build a line integral')
const conservative = step('calc-line-integral', 'conservative-forces', 'Check for path independence')
const dot = step('lin-dot-cross', 'dot-as-projection', 'Project with the dot product')
const cross = step('lin-dot-cross', 'cross-as-area-and-torque', 'Orient a cross product')
const frame = step('lin-orthonormal', 'coordinates-by-dot-product', 'Resolve a vector in a basis')
const orthogonalise = step('lin-gram-schmidt', 'subtract-and-normalise', 'Build perpendicular axes')
const rotation = step('lin-rotation', 'rotation-columns', 'Rotate a coordinate frame')
const turn = step('lin-rotation', 'rotating-position', 'Differentiate a rotation')
const eliminate = step('lin-elimination', 'pivot-and-substitute', 'Eliminate an unknown')
const rank = step('lin-elimination', 'rank-and-statics', 'Count independent constraints')
const axes = step('lin-symmetric', 'rotate-to-diagonal', 'Change to an eigenbasis')
const inertia = step('lin-principal-axes', 'principal-frame', 'Find a principal axis')

// One question at the point of use. Longer investigations use the same heading
// and links but add a prediction, a controllable figure and a second problem.
const paths = [
  ['motion', 'measure', 'Change axes without moving the bead',
    'Turn the axes 90° anticlockwise. Which two components describe a displacement of (3, 4) m now?',
    'The new unit axes are (0, 1) and (−1, 0). Dot the displacement with each to get (4, −3) m. Both pairs have length 5 m. A shift of the origin alone would leave both components unchanged.', frame, rotation],
  ['motion', 'graphs', 'Read velocity at a corner',
    'A cart travels 2 m each second, then instantly reverses at the same speed. A symmetric time window gives zero slope at the turn. Is that its instantaneous velocity?',
    'Approach the turn from one side at a time. The slopes tend to +2 and −2 m/s. They disagree, so this ideal graph has no derivative at the turn. A real cart takes time to reverse.', slope],
  ['motion', 'acceleration', 'Reconstruct a flight from acceleration',
    'At launch the upward velocity is 15 m/s. With acceleration −10 m/s², what is zero at the top, and what is the height gain?',
    'Integrate the acceleration to obtain v = 15 − 10t. Velocity reaches zero at 1.5 s. The area under v is a triangle of area ½(1.5 s)(15 m/s) = 11.25 m. The slope stays −10 m/s². Reversing the vertical axis changes both signs consistently.', slope, area, rotation],
  ['motion', 'samples', 'Interpolate before integrating',
    'Velocity rises from 2 to 6 m/s in two seconds. Do the endpoints force a displacement of 8 m?',
    'A straight segment gives a mean of 4 m/s and hence 8 m. Keep 2 m/s for the first second, then rise linearly to 6. Now the areas give 2 + 4 = 6 m. Integration needs a model between samples.', slices],

  ['forces', 'system', 'Draw the boundary before differentiating',
    'Two skaters push apart. Can the momentum of one change while their total stays fixed?',
    'For the pair, d(p₁ + p₂)/dt is the external force. The internal forces add to zero at each instant. With negligible external horizontal force, the horizontal momentum changes are equal and opposite, even for unequal masses.', slope],
  ['forces', 'components', 'Project a force onto a slope',
    'The uphill unit vector is (0.8, 0.6). What does a force of (0, −50) N do along and across that slope?',
    'Dot with the uphill vector and the outward normal (−0.6, 0.8). The results are −30 N and −40 N. Rebuild the vector as −30(0.8, 0.6) − 40(−0.6, 0.8) = (0, −50) N. How do you get the normal from a vertical reference? Subtract 0.6 times the uphill vector from (0, 1). The remainder (−0.48, 0.64) has length 0.8. Divide by 0.8 to recover the outward normal.', dot, frame, orthogonalise, rotation],
  ['forces', 'contact', 'Compare sliding friction with linear drag',
    'A sliding block slows on a level surface. Does halving its speed halve the resisting force?',
    'With kinetic friction alone, dv/dt = −μₖg while v > 0. Speed falls linearly until rest, where that law stops. With linear drag, m dv/dt = −bv. Each halving of speed halves the force and takes another (m/b) ln 2 seconds.', separate, exp, step('dyn-stability', 'local-clock', 'Find the local time scale'), deStep('de-equilibria', 'linearise-at-equilibrium', 'Linearise at an equilibrium'), deStep('de-euler-rk4', 'order-of-a-method', 'Compare Euler, midpoint and Runge–Kutta')],
  ['forces', 'circular', 'Find acceleration at constant speed',
    'The position is r = R(cos ωt, sin ωt). Which derivative is perpendicular to r and which points inward?',
    'Differentiate each component. The velocity Rω(−sin ωt, cos ωt) has zero dot product with r. Differentiating again gives −ω²r. With R = 50 m and speed 10 m/s, ω = 0.2 rad/s and the inward acceleration is 2 m/s².', chain, sine, turn],

  ['conservation', 'work', 'Choose the component that does work',
    'A sled travels 4 m horizontally. The rope stays at 60° and its tension grows linearly from 0 to 10 N. How much work does the rope do?',
    'Write dW = F · dr. The horizontal component grows from 0 to 5 N. Its graph against position encloses a triangle of area ½(4 m)(5 N) = 10 J. Using the final tension for the whole pull would double the work.', slices, path, dot],
  ['conservation', 'energy', 'Read stability from the shape of energy',
    'Two tracks are flat at x = 0. One has U = ax², the other U = −ax² with a positive. Released from rest a little to the right, which way does the mass start to move?',
    'The force is −dU/dx. A displacement to the right gives a leftward force on the first track and a rightward force on the second. At a smooth stationary point the quadratic term often decides stability. If it vanishes, inspect higher terms.', gradient, conservative, expand],
  ['conservation', 'impulse', 'Split a collision into two motions',
    'Two equal masses collide elastically along a line with velocities 6 and 0 m/s. Which combination of velocities is preserved?',
    'Integrate each force over the contact time. Opposite impulses leave the sum of the velocities fixed. In the basis along (1, 1) and (1, −1) an elastic impact keeps the sum and reverses the difference. From sum 6 and difference −6 recover 0 and 6 m/s.', area, frame, axes, step('dyn-modes', 'free-centre', 'Follow unequal masses through recoil')],

  ['equilibrium', 'moments', 'Add moments of a distributed load',
    'A uniform horizontal 2 m shelf weighs 40 N. With anticlockwise positive, what torque does its own weight exert about the left end?',
    'A slice dx weighs (20 N/m) dx. Multiply by its signed lever arm −x and integrate from 0 to 2 m. The result is −40 N·m, the same as a single 40 N load 1 m from the pivot. A nonuniform shelf can move that point.', slices, cross],
  ['equilibrium', 'couple', 'Shift the torque origin',
    'If you shift the pivot by a vector a, what must be true for the total torque to stay unchanged for every such shift?',
    'Each position changes from r to r − a. Summing (r − a) × F subtracts a × ΣF from the old torque. A couple has zero net force, so its torque is independent of the origin.', cross],
  ['equilibrium', 'supports', 'Ask whether reactions are determined',
    'A beam has three unknown vertical support forces. Can you find each by taking vertical force balance and moments about two points?',
    'Changing the moment origin adds a multiple of the vertical force equation. There are only two independent equations for three unknowns. To predict all three reactions you need another physical relation, such as how the supports deform.', rank],
  ['equilibrium', 'balance', 'Separate balance from stability',
    'Why can a mass balanced directly above a pivot fall away, even though its initial torque is zero?',
    'At a small positive tilt θ from the upward vertical the torque is +mgL sin θ ≈ +mgLθ, which increases the tilt. Measured from the downward vertical the sign is negative. Zero torque identifies both equilibria, while the slope distinguishes them.', expand, cross],

  ['rigid-bodies', 'rotation', 'Add rolling and spinning velocities',
    'A wheel rolls right without slipping at 6 m/s. How can its bottom point stop while its top moves twice as fast?',
    'Differentiate the position of the centre plus the rotating offset. Add the centre velocity to ω × r. The rotational part has size 6 m/s at the rim. It points left at the contact and right at the top, giving 0 and 12 m/s.', chain, cross],
  ['rigid-bodies', 'inertia', 'Choose the origin of the inertia integral',
    'How much harder is it to turn a uniform rod about an end than about its centre?',
    'Use dm = (M/L) dx and integrate x² dm. From 0 to L the result is ML²/3. From −L/2 to L/2 it is ML²/12. With the same torque, angular acceleration about the end is one quarter as large.', slices, step('field-rings', 'field-rings', 'Integrate over a disk')],
  ['rigid-bodies', 'angular-momentum', 'Differentiate a changing moment of inertia',
    'With zero external torque about a fixed spin axis, can angular speed change?',
    'Expand d(Iω)/dt = I dω/dt + ω dI/dt. If the second term is negative, the first must be positive. A skater who halves I doubles ω. The increased spin energy comes from work done while pulling inward.', slope, cross],
  ['rigid-bodies', 'spin-axes', 'Find an axis that keeps its direction',
    'For the two rows (8, −2) and (−2, 8) of a planar inertia matrix, which direction gives the smaller moment, (1, 1) or (1, −1)?',
    'Multiply each direction by the matrix. The first scales by 6 and the second by 10. These perpendicular eigenvectors give directions where angular momentum is parallel to angular velocity. A spin along (1, 0) mixes both.', axes, inertia],

  ['wave-motion', 'repeat-motion', 'Decide when amplitude matters',
    'For a pendulum, the first fractional correction to the period is θ₀²/16 with the angle in radians. How does doubling a small angle affect it?',
    'Doubling the angle quadruples the leading correction. At 0.2 rad it is 0.25% and at 0.4 rad about 1%. This tests the accuracy of the sinusoidal model. Near a half turn the omitted terms matter.', sine, series],
  ['wave-motion', 'spring-motion', 'Count the starting conditions',
    'A spring and a falling body with linear drag both obey rate laws. Why does the spring need two starting numbers to predict position?',
    'The drag equation for speed gives its first derivative from speed alone. The spring gives x″ = −(k/m)x. Two carts at x = 0 can have opposite velocities. The cosine coefficient records x₀ and the sine coefficient records v₀/ω.', sine, verify],
  ['wave-motion', 'wave-travel', 'Follow a point or follow a crest',
    'For y = A sin(kx − ωt), how can a crest travel right while each string element moves vertically?',
    'Hold x fixed to find the vertical velocity −Aω cos(kx − ωt). Instead hold the phase fixed to follow the crest. Differentiating kx − ωt gives k dx/dt − ω = 0, so the crest speed is ω/k.', chain],
  ['oscillators', 'shm-ode', 'Choose two independent solutions',
    'At t = 0 a spring has x = 0.02 m and v = 0.30 m/s, with ω = 20 rad/s. Can x = A cos(20t) fit both readings?',
    'A cosine with zero phase starts with zero slope. Write x = A cos(20t) + B sin(20t). The initial position gives A = 0.02 m. The initial derivative gives 20B = 0.30 m/s, so B = 0.015 m. Scaling v by ω puts both coordinates in metres. The pair (x, v/ω) rotates at fixed length √(A² + B²) = 0.025 m, the amplitude.', chain, sine, frame],
  ['oscillators', 'damped-motion', 'Can a critically damped spring cross zero?',
    'What changes when the same spring is pushed toward equilibrium instead of released from rest?',
    'At a repeated root −γ the two independent solutions are exp(−γt) and t exp(−γt). The second allows the initial velocity to change without changing the initial position.', exp, verify, step('dyn-damping', 'critical-launch', 'Predict a single crossing')],
  ['oscillators', 'driven-resonance', 'Find the response at a quarter-cycle lag',
    'At the undamped natural frequency, which term must balance a sinusoidal drive when the damping c is positive?',
    'In steady motion at ω₀, the spring and inertia terms cancel because mω₀² = k. The remaining equation is c v = F₀ cos(ω₀t). Integrating gives displacement amplitude F₀/(cω₀). Velocity peaks with force, displacement a quarter cycle later.', phase, area, step('dyn-resonance', 'power-peak', 'Compare power and displacement peaks')],
  ['oscillators', 'pendulum-limits', 'Test the small-angle step',
    'At one radian, does replacing sin θ with θ predict too much or too little restoring torque?',
    'The next term in sin θ is −θ³/6. At one radian the linear value is 1 while sin 1 ≈ 0.841. The linear model pulls too hard and predicts too short a period. The fractional torque error and the period error are different quantities.', series],
  ['coupled-oscillators', 'two-masses', 'Add and subtract two coupled equations',
    'Two 1 kg blocks on 100 N/m wall springs are joined by a 150 N/m spring. Which combination of x₁ and x₂ obeys the equation of a single oscillator, and at what frequency?',
    'Add x₁″ = −250x₁ + 150x₂ and x₂″ = −250x₂ + 150x₁ to get s″ = −100s for s = x₁ + x₂. Subtract to get d″ = −400d for d = x₁ − x₂. These are the eigenvectors (1, 1) and (1, −1) of the stiffness matrix with eigenvalues 100 and 400, so ω = 10 and 20 rad/s. A start of (2, 0) cm gives s = d = 2 cm, so each block carries half of each mode.', axes, deStep('de-system-eig', 'ansatz-eigenpair', 'Find the modes as eigenpairs')],
  ['coupled-oscillators', 'mode-expansion', 'Check that two modes are perpendicular',
    'Blocks of 1 and 2 kg have modes (1, 1) and (2, −1). Are the modes perpendicular, and which product should split the start (0.03, 0)?',
    'The ordinary dot product is 1, so they are not perpendicular there. Weighting each term by its mass gives 1 × 1 × 2 + 2 × 1 × (−1) = 0. Projecting with that product gives 0.03/3 = 0.01 m and 0.06/6 = 0.01 m, and 0.01 (1, 1) + 0.01 (2, −1) = (0.03, 0). The kinetic energy ½ vᵀM v defines the product, which is why the masses appear.', frame, deStep('de-generalised-eig', 'mass-weighted-product', 'Project with the mass-weighted product'), step('dyn-modes', 'mass-weight', 'Read oblique mode arrows')],
  ['coupled-oscillators', 'molecule-modes', 'Find a mode that stretches nothing',
    'For masses 2, 1 and 2 kg joined by two 50 N/m springs, what does the stiffness matrix do to the shape (1, 1, 1)?',
    'Each spring extends by the difference of its two ends, which is zero, so K(1, 1, 1) = 0. The eigenvalue is 0 and the mode is the whole molecule sliding. A vibration must keep the weighted sum Σ mᵢφᵢ = 0, so (1, −4, 1) works since 2 − 4 + 2 = 0. A pull of 1 cm on one end atom splits into 5, 1 and 4 mm of the three modes.', rank, deStep('de-generalised-eig', 'free-molecule', 'Find the zero mode of a free molecule'), step('dyn-modes', 'free-centre', 'Follow the missing frequency')],
  ['coupled-oscillators', 'chain-limit', 'Bound the sine that turns a chain into a string',
    'The chain’s frequencies are 2√(k/m) sin(θ/2) with θ = nπ/(N + 1). How close is this to the string value, and where does it fail?',
    'The first correction to sin x is −x³/6, so the relative error is about x²/6 with x = θ/2. For N = 5 and n = 1, x = 15° and the ratio of chain to string is 0.989. For n = 5, x = 75° and the small-angle step is no longer valid: the ratio is 0.738. The string law is a small-angle approximation, and it fails where the chain approaches its ceiling at 2√(k/m).', series, axes],
  ['wave-equation', 'string-equation', 'Differentiate a travelling shape twice',
    'Does y = f(x − ct) satisfy y_tt = c² y_xx for any smooth shape f?',
    'Each t derivative of f(x − ct) brings out a factor −c and each x derivative brings out 1. So y_tt = c² f″ and y_xx = f″, and the equation holds whatever f is. The same works for g(x + ct), and linearity lets the two be added. The shape is chosen by the initial data, not by the equation.', chain, deStep('de-wave-separation', 'separate-the-string', 'Separate the string equation')],
  ['wave-equation', 'reflect-transmit', 'Solve two conditions at the knot',
    'With 1 + r = t and (1 − r)/c₁ = t/c₂, what are r and t when c₂ = 3c₁?',
    'Substitute t = 1 + r into the slope condition: (1 − r)/c₁ = (1 + r)/(3c₁), so 3 − 3r = 1 + r and r = 1/2. Then t = 3/2. The energy check is r² + (c₁/c₂) t² = 1/4 + (1/3)(9/4) = 1.', eliminate],
  ['wave-equation', 'string-fourier', 'Project a shape onto a sine mode',
    'Why does ∫₀ᴸ y(x) sin(nπx/L) dx pick out only the nth coefficient of a sum of sines?',
    'Different sines are perpendicular under this integral: ∫₀ᴸ sin(mπx/L) sin(nπx/L) dx = 0 for m ≠ n and L/2 for m = n. Integrating the whole sum against one sine leaves a single term, bₙ L/2, so bₙ = (2/L) ∫ y sin. It is the dot product of the mode-expansion lesson with an integral in place of a sum.', deStep('de-function-inner-product', 'project-onto-modes', 'Project a function onto modes'), deStep('de-fourier-series', 'coefficients-by-projection', 'Get coefficients by projection')],
  ['wave-equation', 'dispersion', 'Differentiate ω(k) to find how energy moves',
    'For ω = √(gk), how does dω/dk compare with ω/k?',
    'ω = g^½ k^½, so dω/dk = ½ g^½ k^(−½) = ω/(2k). The group moves at half the crest speed for every wavelength. For ω = ck the two are equal, which is why a pulse on an ideal string keeps its shape.', slope],
  ['wave-interference', 'wave-superpose', 'Distinguish a zero shape from zero motion',
    'Two opposite pulses cancel in displacement at one instant. Does the string stay flat?',
    'A wave needs both displacement and velocity as initial data. For y = f(x − ct) − f(x + ct), the displacement at t = 0 is zero but the velocity is −2c f′(x). The sloping sides are already moving.', chain, sine, deStep('de-wave-separation', 'separate-the-string', 'Separate the string equation')],
  ['wave-interference', 'wave-nodes', 'Select modes using the endpoints',
    'Which values of k make a nonzero shape A sin(kx) vanish at both ends of a string of length L?',
    'The left end is zero automatically. The right gives sin(kL) = 0, so k = nπ/L for positive integers n. With wave speed c the frequencies are nc/(2L). The choice n = 0 would leave the entire string still.', sine, deStep('de-wave-separation', 'pluck-amplitudes', 'Find how much of each mode a pluck contains'), deStep('de-fourier-series', 'coefficients-by-projection', 'Get coefficients by projection')],
  ['wave-interference', 'wave-sound', 'Separate loudness from frequency',
    'For a pressure signal A sin(2πft), what changes if you double A while keeping f fixed?',
    'Differentiate to get 2πfA cos(2πft). The maximum rate of pressure change doubles, while the separation of successive peaks stays 1/f. A steeper trace can have exactly the same pitch.', chain, deStep('de-fourier-complex', 'complex-coefficients', 'Write a signal as rotating phases')],

  ['electric-fields', 'charge-interactions', 'Check the stability of a balance point',
    'Between two fixed positive sources, a tiny positive bead balances. If it slides a little to the right along their line, which way is its force?',
    'Writing the rightward force as A/x² − B/(L − x)² gives derivative −2A/x³ − 2B/(L − x)³. Both terms are negative. The force points back after a small shift along the line. A sideways shift instead gives two outward components, so free motion is unstable.', slope, expand],
  ['electric-fields', 'electric-field', 'Build a field one charge at a time',
    'A uniformly charged ring surrounds the origin in the xy plane. Which components survive on the z axis?',
    'Pair opposite pieces of the ring. The transverse fields cancel. At height z each piece dq contributes k z dq/(R² + z²)^(3/2) along the axis. Every factor except dq is constant around the ring, so integration replaces dq by total charge Q. At z = 0 the field vanishes.', slices, gradient, step('field-source', 'field-source', 'Relate field flux to sources')],
  ['electric-fields', 'electric-potential', 'Read the field from a voltage map',
    'Add 20 V everywhere between two plates. Which part of the field calculation could detect the change?',
    'The derivative of a constant is zero. Along the plate normal Eₓ = −dV/dx, so exactly the same field gives the same integral −∫Eₓ dx = ΔV. This also explains why one voltage reading alone cannot give the field.', gradient, conservative, step('field-hole', 'field-hole', 'Check for a global potential')],
  ['electric-fields', 'capacitance', 'Find the energy per extra coulomb',
    'For capacitance C, what is the energy cost of the next tiny amount of charge dq when the plate already carries q?',
    'That increment costs dU = (q/C)dq. Integrate from 0 to Q to get Q²/(2C). Differentiate the result with respect to Q to recover Q/C. A full battery voltage on every increment would give twice the field energy.', slices, slope],
  ['circuits', 'current-voltage', 'Recover charge from a changing current',
    'A current falls linearly from 1 A to zero over 4 s. Would a steady 0.5 A transfer the same charge? Would it heat the same resistor equally?',
    'Both current graphs enclose 2 C. For heat integrate RI² instead. With I = 1 − t/4 in amperes the integral of I² is 4/3 A²·s. At 0.5 A it is 1 A²·s. The varying current heats the resistor more.', area],
  ['circuits', 'resistor-network', 'Model a shared voltage drop',
    'A 12 V source feeds 2 Ω in series with parallel branches of 6 Ω and 3 Ω. What single unknown determines every branch current?',
    'Let V be the voltage across the pair. Current balance gives (12 − V)/2 = V/6 + V/3. Multiplying through by 6 leaves 36 − 3V = 3V. At 6 V the incoming 3 A splits into 1 A and 2 A.', eliminate],
  ['circuits', 'kirchhoff', 'Find the two motions hidden in a circuit',
    'Can a capacitor gain charge after the source has been removed?',
    'Write a current balance at each node. A sum tracks total charge and a difference drives current through the connecting resistor. Those two coordinates evolve independently for identical capacitors.', eliminate, axes, relax],
  ['circuits', 'capacitor-time', 'Solve a charging curve and test a time step',
    'Can a passive charging circuit overshoot its supply voltage?',
    'The voltage left across the resistor sets the current. Solve for that gap and compare its sign with the sign after a numerical step.', relax, exp, slope],
  ['magnetic-fields', 'magnetic-sources', 'Project the compass reading',
    'The horizontal field points 100 μT west and 25 μT north. Would doubling both components double the angle from north?',
    'The needle follows the vector sum. Normalising it divides each component by the same length. The ratio 100/25 stays 4 after doubling, so the angle stays arctan 4 while the magnitude doubles.', frame],
  ['magnetic-fields', 'magnetic-force', 'Turn a force law into a matrix',
    'For a magnetic field B in the positive z direction, what linear map acts on (vₓ, vᵧ)?',
    'Compute v × B. The transverse force is qB(vᵧ, −vₓ), a signed quarter turn and a scale. Its dot product with v is zero because vₓvᵧ − vᵧvₓ cancels. This algebraic check works for either charge sign.', cross, rotation],
  ['magnetic-fields', 'magnetic-paths', 'Recover a circle from the velocity equation',
    'Take B along positive z and write ω = qB/m for a charged particle moving across the field. If vₓ′ = ωvᵧ and vᵧ′ = −ωvₓ, what equation does vₓ obey on its own?',
    'Differentiate once and substitute to get vₓ″ = −ω²vₓ. Both components oscillate at |ω|, a quarter cycle apart. The speed in the plane is constant, so the radius is v⊥/|ω|. Reversing charge reverses the turn and preserves the radius.', turn, sine],
  ['induction', 'magnetic-flux', 'Choose a signed area vector',
    'For a flat loop with upward normal, which component of the field survives the dot product?',
    'The area vector is A times the unit normal. Dotting B with it gives AB cos θ, with θ measured from the normal. Reversing the area vector negates the flux and leaves all field components unchanged.', dot],
  ['induction', 'faraday-lenz', 'When does an average hide two pulses?',
    'A coil returns to its starting flux. Can a voltmeter read zero on average even though energy was dissipated?',
    'A secant sees just the endpoints. The local slope gives the induced voltage wherever the flux is differentiable. Integrating the voltage recovers −N times the change of flux per turn.', slope, area, step('field-gate', 'field-gate', 'Project onto the surface normal'), step('field-spin', 'field-spin', 'Relate circulation to curl')],
  ['induction', 'generator-transformer', 'Differentiate the flux before taking a ratio',
    'Two windings share flux Φ = Φ₀ cos(ωt) per turn. Does the largest voltage occur at the largest flux?',
    'The voltage is −N dΦ/dt = NωΦ₀ sin(ωt). It peaks in magnitude as the flux crosses zero. The two amplitudes scale with turn counts because both windings see the same rate of change. With steady flux both voltages vanish.', chain, phase],
  ['induction', 'electromagnetic-waves', 'Rotate the axes of polarisation',
    'A plane wave travels along z with electric amplitude 3 V/m along x. Turn the measuring axes by 45° from x toward y. Has the wave lost intensity?',
    'The two signed amplitudes become 3/√2 and −3/√2 V/m. Their squared sum stays 9 (V/m)². A single ideal polariser along the new first axis transmits half the intensity, whereas a coordinate change alone leaves it intact.', frame, rotation]
]

export const physicsMathPaths = {}
export const physicsMathBridges = {}
for (const [unit, block, title, prompt, reasoning, ...steps] of paths) {
  const chapter = 'physics-' + unit, part = 'physics-' + block
  const keys = steps.map(({ reading, heading, label }) => {
    const key = block + '-' + reading
    physicsMathBridges[key] = {
      chapter, part, strand: 'physics-maths', reading, heading, label, text: prompt,
      mathChapter: 'math-physics', mathLesson: reading, apply: title
    }
    return key
  })
  physicsMathPaths[part] = { title, prompt, reasoning, keys }
}

export const physicsMathNeeds = Object.fromEntries(Object.entries(physicsMathPaths)
  .map(([id, { keys }]) => [id, keys.map(key => physicsMathBridges[key].reading)]))
