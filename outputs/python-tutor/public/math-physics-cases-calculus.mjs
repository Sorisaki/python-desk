import { curve, predict, university } from './math-physics-cases.mjs'

export const calculusCases = {
  'mp-calc-derivative-rules': {
    topic: 'Rates of change and mechanical power',
    intro: 'A lift motor pulls hardest just as the car starts. When does it deliver the most power?',
    opening: ['Listen to the motor, watch the cable',
      'Mark a metre of cable with chalk. As the car rises, the motor does work against the tension each time another metre passes over the drum. Now imagine two identical lifts carrying identical loads. One takes twice as long to pass each mark. Which motor has to supply energy faster?',
      'The tension tells you how costly each metre is. The speed tells you how many metres the motor pays for each second. You can feel the distinction by holding a heavy bag motionless. Your arm tires, although your hand delivers no mechanical work to the bag. Its muscles have their own energy budget.',
      'Follow a 200 kg car in the building frame. Take up as positive, ignore friction and counterweights, and use 10 m/s² for gravity. The cable is taut and light. Assume a direct drive with no pulley advantage. Just after launch the upward acceleration is 2 m/s². Later the car cruises at 3 m/s.'],
    check: predict('At the instant of release from rest, how does the cable power compare with its cruising value?', 1,
      ['Greater, because the tension is greater', 'A large force buys very little work if the cable barely moves. Compare distances in the first short interval.'],
      ['Zero, despite the larger tension', 'In a short time from rest the car rises in proportion to time squared. Work divided by time therefore tends to zero.'],
      ['Equal, because the mass stays fixed', 'The same car can gain height at many rates. How far does it move each second?']),
    source: university(1, '7-4-power', 'Examples 7.11–7.12'),
    model: 'Follow the energy through the drum',
    reasoning: [
      'To size the cable, start with force balance. To size the motor, follow the energy. Over a short upward displacement Δy the cable does about T Δy of work. For smooth motion and tension, shortening the interval makes the variation in tension negligible. Divide by Δt and take the limit to obtain $P = T v$. A newton times a metre per second is a watt.',
      'The force law gives $T − mg = ma$. At launch the tension is 2400 N. At cruise it falls to 2000 N, yet the motor now supplies 6000 J every second. All of that power goes into gravitational potential energy. If you had multiplied the net force by the speed you would have obtained zero. That calculation answers a perfectly good question about kinetic energy.',
      'Here is why the distinction survives any smooth speed profile. For constant mass, differentiate the energy of the car and its interaction with Earth. The chain rule gives $dK/dt = mv a$ and $dU/dt = mgv$. Adding them recovers $(ma + mg)v = Tv$. The two terms are readings you could infer separately from an accelerometer and a speed sensor.',
      'Suppose acceleration stays at 2 m/s² until the car reaches cruising speed. Just before the switch the cable delivers 7200 W. Just after it delivers 6000 W. The jump is an artefact of switching acceleration abruptly. A real drive smooths the transition. Its maximum load still deserves a check during acceleration.'
    ],
    worked: ['At 2 m/s upward the car begins braking at 1 m/s². Does energy now flow back into the motor?',
      'The cable still pulls up with 1800 N. It supplies 3600 W while potential energy increases at 4000 W. The missing 400 W comes from decreasing kinetic energy. Braking describes the net force. The cable alone still does positive work.'],
    problem: 'Problems · A hoist on the way down',
    setting: ['Keep the same car and sign convention. A technician wants to recover energy on descent. Make a sketch of height against time before assigning signs.'],
    questions: [
      ['At 2 m/s steadily downward, what power crosses the cable? What would an ideal generator receive in 8 s?', 'The tension is 2000 N and v is −2 m/s. The cable delivers −4000 W to the car. The generator receives 32 kJ, consistent with a 16 m loss of height.'],
      ['The descending car slows at 1.5 m/s². At 2 m/s downward, separate the two energy rates and find the tension.', 'The acceleration points up. The kinetic rate is −600 W and the gravitational rate is −4000 W. Divide −4600 W by −2 m/s to get 2300 N. Force balance gives the same answer.'],
      ['An engineer differentiates T(t)y(t) to infer power. Design a test that exposes the mistake.', 'Change the zero of height by a constant H while the tension varies. The inferred rate changes by H times the tension derivative. The motor cannot sense the arbitrary datum. Work accumulated along the trip is the integral of T dy.']
    ]
  },

  'mp-calc-ftc-substitution': {
    topic: 'Impulse and signed accumulation',
    intro: 'Two buffers give the same rebound. Can a camera tell which one subjects the load to the greater peak force?',
    opening: ['What survives a slow camera?',
      'A camera records a cart just before it enters a soft buffer and just after it leaves. A force sensor records a hundred readings in between. Cover the sensor trace. How much of it could you reconstruct from the two photographs if they also gave you the velocities?',
      'Imagine replacing the smooth push by a train of short, steady pushes. A push twice as hard lasting half as long produces the same change in velocity. That is the first clue about what a camera can recover. It also explains why spreading a stop over a longer time can spare a fragile load.',
      'Take right as positive. A 3 kg cart arrives at 4 m/s and rebounds at 1 m/s to the left. The track is level. Neglect rolling resistance.'],
    check: predict('Which signed impulse must the horizontal sensor report for the force on the cart?', 2,
      ['−9 N·s', 'This treats the outgoing velocity as positive. Draw the momentum arrows tail to tail.'],
      ['−12 N·s', 'That brings the cart to rest. A further push sends it back.'],
      ['−15 N·s', 'The final momentum is −3 kg m/s and the initial momentum is +12 kg m/s. Their difference includes the rebound.']),
    source: university(1, '9-2-impulse-and-collisions', 'Examples 9.2 and 9.4'),
    model: 'Reconstruct a pulse from its area',
    reasoning: [
      'The sensor records force, while the camera constrains a change in momentum. On each short time interval the increment is approximately $F(t_i) Δt_i$. The seconds in this product matter. Adding raw samples would make the same impact look twice as strong at twice the sampling rate.',
      'As the largest interval shrinks, the sum converges for a continuous pulse. Newton’s law identifies the integrand as the derivative of momentum. The fundamental theorem then says that all the intermediate momentum values cancel in pairs, leaving $J = p(T) − p(0)$. There is one number here and a whole curve of possibilities.',
      'Try a model with a single rounded peak. Write $F(t) = −A sin(πt/T)$ for a contact of duration T. The minus sign fixes the direction and A is a positive force. Measure time as the fraction u of contact already elapsed. Then $dt = T du$. All impacts of this shape share the same dimensionless integral, the area under one arch of sine on the unit interval.',
      'That area is $2/π$, so $J = −2AT/π$. For a 0.10 s impact, A must be 75π N, about 236 N. Its average magnitude is 150 N. Check the order before trusting the arithmetic. A rectangle at the peak must enclose more area than the arch.',
      'For this same duration a triangular pulse would need a peak of 300 N. Both curves satisfy the photographs. If the load has a 250 N limit, the choice of model changes the safety verdict. You need another measurement.'
    ],
    prediction: 'Sketch two force histories with the same impulse. Which lies higher near the ends of contact? Compare the magnitudes below.',
    graph: {
      caption: 'Two ways to reverse the same cart',
      description: 'Both pulses enclose 15 newton seconds. The sine arch is higher near both ends. The triangle rises to 300 N at 50 ms, compared with about 236 N for the arch.',
      xLabel: 'Time (ms)', yLabel: 'Force magnitude (N)', x: [0, 25, 50, 75, 100], y: [0, 100, 200, 300],
      curves: [curve('Rounded pulse', 100, t => 75 * Math.PI * Math.sin(Math.PI * t / 100)),
        curve('Triangular pulse', 100, t => 300 - 6 * Math.abs(t - 50), 2)]
    },
    worked: ['The instrument gives force on the buffer. It samples a triangular pulse at 0, 0.02 and 0.10 s, reading 0, 300 and 0 N. Recover the cart impulse.',
      'The two triangles have areas 3 and 12 N·s. The buffer receives +15 N·s. The cart receives −15 N·s by the action and reaction pair. Equal weighting of the three samples discards the time intervals.'],
    problem: 'Problems · Reconstruct a journey',
    setting: ['The same accumulation argument works when a velocity sensor replaces the force sensor. A trolley starts at x = 5 m. Its velocity graph consists of straight segments through (0, 2), (2, 2), (4, −2) and (5, 0), with seconds and m/s on the axes. Sketch the position graph.'],
    questions: [
      ['When does the trolley get farthest to the right? Find its position there.', 'Velocity changes sign at 3 s. The first rectangle contributes 4 m and the next triangle 1 m. The peak is at 10 m. The graph of position has a horizontal tangent there.'],
      ['Find the final position and the distance registered by a wheel.', 'After the turn two negative triangles contribute −1 m each. The trolley ends at 8 m. Its wheel counts 5 m out and 2 m back, a total of 7 m.'],
      ['A second instrument reports only the starting and ending positions. Can it place an upper bound on distance travelled? What extra specification would suffice?', 'Insert an arbitrarily long round trip in the available time by increasing speed. The endpoints survive. A speed bound V would give a distance bound of V times 5 s, even without knowing the turns.']
    ],
    reading: ['Matt Boelkins, Active Calculus · compare Activity 4.1.4', 'https://activecalculus.org/single/sec-4-1-velocity-distance.html#act-4-1-3']
  },

  'mp-calc-taylor': {
    topic: 'Small oscillations and approximation error',
    intro: 'A bead slips off the top of a curved track. Decide when a spring is a good local model and when even the sign of that model is wrong.',
    opening: ['A bowl turned upside down',
      'Displace a bead a little from the bottom of a smooth circular bowl and let go. Now turn the bowl over, balance the bead on the summit and repeat the experiment. At the starting point of each track the tangent is horizontal. Why does one bead come back?',
      'Look a little to either side. At the bottom both neighbouring points cost energy to reach. At the top they release energy. A tangent line has thrown away precisely the information you need. The first useful term in an approximation depends on the question you ask.',
      'Use signed arc length s measured from the equilibrium, positive to the right. The track has radius R and the bead is constrained to it without friction.'],
    check: predict('Near the bottom, roughly how does the rise in height change when you double a small displacement?', 1,
      ['It doubles', 'That would require a nonzero slope at the bottom. Try reversing the displacement.'],
      ['It quadruples', 'Left and right give the same height. The linear term vanishes and a circle has nonzero curvature.'],
      ['It stays zero', 'A horizontal tangent tells you only the first derivative. Compare a point just above the bottom.']),
    source: university(1, '15-1-simple-harmonic-motion', '§15.1, restoring forces'),
    model: 'Count powers in the quantity you will measure',
    reasoning: [
      'A centimetre can be large or small. Compare it with the radius by writing $θ = s/R$ in radians. The exact rise is $R(1 − cos θ)$. Symmetry removes odd powers. The leading term in the gravitational energy measured from the bottom is therefore $mg s²/(2R)$.',
      'Compare this with the energy of a spring stretched a distance s. The effective stiffness is $mg/R$, in newtons per metre. Differentiating the energy with respect to arc length and changing sign gives a tangential force of approximately $−mg s/R$. The normal reaction does no work along the track.',
      'At the summit the height change has the opposite sign. The same calculation drives the bead away, so copying the frequency formula from a bowl would give a negative squared frequency. That sign warns of a growing disturbance. At the bottom, $ω² = g/R$ predicts a period independent of mass.',
      'How small is small enough? The first omitted term in the height is $−Rθ⁴/24$. Compared with the retained term its magnitude is $θ²/12$. For the restoring force the corresponding fraction is $θ²/6$, because the exact force contains sine. Differentiating has doubled the leading fractional error.',
      'At 0.3 rad the two estimates are 0.75% and 1.5%. Check with the original functions if a tolerance matters. These are estimates relative to the leading terms. The error in a full period is a third question, since the bead spends unequal times in different places.'
    ],
    worked: ['A lab accepts 1% error in force relative to the exact force. Does 0.25 rad pass?',
      'The estimate gives 0.25²/6, about 1.04%. The exact comparison is (0.25 − sin 0.25)/sin 0.25 ≈ 1.05%. The setting just fails. Using the height criterion would have approved it.'],
    problem: 'Problems · A trap with a flat bottom',
    setting: ['A measured potential near the origin is $U(x) = ax² + bx⁴$ with b positive. A particle of mass m moves along x. Decide which measurement would identify a harmonic trap.'],
    questions: [
      ['For positive a, predict the small oscillation frequency and estimate the displacement where the nonlinear force reaches 5% of the linear force.', 'The force is −2ax − 4bx³. Thus ω² = 2a/m. The ratio 2bx²/a reaches 0.05 at |x| = √(0.025a/b). The ratio has no units.'],
      ['Set a to zero. Is the origin unstable? Predict how the period scales with release amplitude A.', 'Energy still rises on both sides. A force of order bA³ gives a time scale from mA/T² of the same order. Thus T scales as √(m/b)/A. Substitution of x = A u and time in these units removes A entirely.'],
      ['Now let a become negative. Locate both new stable points and find their leading stiffness.', 'Factor the force as −2x(a + 2bx²). At x = ±√(−a/(2b)), the curvature 2a + 12bx² is −4a, positive. The origin has become a local maximum.']
    ],
    reading: university(1, '8-2-conservative-and-non-conservative-forces', 'Example 8.6')
  },

  'mp-calc-exp-trig': {
    topic: 'Oscillations, phase and initial data',
    intro: 'Two carts pass the same mark at the same time. Reconstruct which way each is going and how far each will travel.',
    opening: ['What a photograph leaves out',
      'Freeze a film of a spring cart as it passes the centre mark. Run it forward, then backwards. Both films obey the same force law, and the frozen photograph belongs to both. Which extra reading would tell you which film you were watching?',
      'Now freeze a film of a warm cup cooling in a room. In a simple cooling model the temperature excess determines its own rate of change. Play this film backwards and the cup warms spontaneously. The contrast tells us how much information a model needs before we look for functions to solve it.',
      'Let x measure distance to the right of the relaxed position of a horizontal spring. Ignore friction. A sensor reports x = 3 cm and a velocity of −8 cm/s. The mass is 0.50 kg and the stiffness is 2 N/m.'],
    check: predict('Which way is the cart accelerating, and what happens to its speed immediately?', 0,
      ['Left, speeding up', 'The spring pulls toward zero. The cart already moves left, so the force adds kinetic energy.'],
      ['Right, slowing down', 'A restoring force opposes displacement. Mark the cart’s position before drawing the force.'],
      ['Left, slowing down', 'Both the velocity and its change point left. Look at the magnitude of the new velocity.']),
    source: university(1, '15-1-simple-harmonic-motion', 'Example 15.2'),
    model: 'Make a circle from the two readings',
    reasoning: [
      'Newton’s law gives $m x″ = −kx$. The ratio k/m has units of inverse seconds squared. Its square root is the angular frequency, here 2 rad/s. Whatever solution we choose has to turn into its own negative after two derivatives, with a factor of four in SI units.',
      'Build two experiments in your head. Release the cart from a displacement with zero speed and the cosine describes it. Give the centred cart a push and the sine describes it. Because the force law is linear, we may add the two motions. At time zero only the cosine contributes to position and only the sine contributes to velocity.',
      'Write $x = a cos(ωt) + b sin(ωt)$. The first reading gives a = 3 cm. Differentiation gives $ωb = −8$ cm/s, so b = −4 cm. A velocity could never have been added directly to the first length. Dividing it by ω supplies just the conversion needed.',
      'Imagine plotting x horizontally and v/ω vertically, both in centimetres. The point starts at (3, −4). Its horizontal rate is v and its vertical rate is −ωx. The arrow of motion is perpendicular to the radius, clockwise. The distance from the centre stays 5 cm.',
      'That radius is the largest possible displacement, because at a turning point the vertical coordinate vanishes. Multiply its square by k/2 and you recover the conserved mechanical energy, 0.0025 J. A complex exponential packages this same rotating point into a single number.'
    ],
    worked: ['Where is the cart one quarter period after the sensor reading? What is its velocity?', 'Rotate (3, −4) clockwise by a right angle to get (−4, −3). The position is −4 cm and the velocity is −6 cm/s. Substitution at ωt = π/2 checks both signs. A quarter period from an arbitrary reading need not end at a turning point.'],
    problem: 'Problems · Read an unfamiliar trace',
    setting: ['A second cart crosses equilibrium moving right at 12 cm/s. Its next crossing occurs 0.60 s later. Assume ideal spring motion unless a reading contradicts it.'],
    questions: [
      ['Find the period, amplitude and phase convention for a formula that reproduces the crossing.', 'Successive crossings are half a cycle apart. T = 1.20 s and ω = π/0.60 rad/s. Use x = (12/ω) sin(ωt) in centimetres. The amplitude is about 2.29 cm.'],
      ['A colleague doubles the mass while keeping stiffness and launch speed fixed. What would you see?', 'The angular frequency falls by √2. The cart travels √2 times farther before turning and takes √2 times longer between crossings. The initial kinetic energy has doubled.'],
      ['The next crossing speed is only 9 cm/s. Can a different initial phase repair the ideal model?', 'No phase changes the radius of the circle between crossings. At x = 0 all the energy is kinetic. Only 9²/12² = 9/16 of the initial energy remains. Check dissipation and sensor calibration.']
    ]
  },

  'mp-calc-first-order-ode': {
    topic: 'Balances and relaxation',
    intro: 'An engine cuts out on a moving boat. Use the coast to test a resistance law, then predict what happens when the engine restarts.',
    opening: ['Watch the gaps between buoys',
      'A boat drifts past markers on a straight canal. You switch off the drive and mark its position every two seconds. The spacings shrink. Must the boat ever come to a definite stop? Will it pass a buoy a hundred metres ahead? Those are different questions.',
      'Measure velocity relative to still water, positive along the canal. Over the observed speed range assume that doubling this velocity doubles the resistive force. A mass of 120 kg enters the test at 6 m/s and is moving at 3 m/s two seconds later.',
      'Try to predict the next reading without finding a coefficient. The boat now feels half the original force. Think about what happens to the whole velocity history if every velocity is divided by two.'],
    check: predict('What does this drag model predict after another two seconds?', 1,
      ['0 m/s', 'This subtracts the first loss again. The slowing force has already halved.'],
      ['1.5 m/s', 'Halving velocity halves the force and hence every subsequent acceleration. The scaled motion satisfies the same law.'],
      ['2 m/s', 'That fits a reciprocal decay with quadratic resistance. Test whether doubling speed doubles or quadruples the force.']),
    source: university(1, '6-4-drag-force-and-terminal-speed', 'Example 6.18'),
    model: 'Solve for what is still changing',
    reasoning: [
      'Draw the horizontal force arrows. With a constant forward thrust F and resistance coefficient b greater than zero, the balance is $m dv/dt = F − bv$. The only starting datum needed for velocity is v at the switch. A position prediction needs a starting position as well.',
      'Look for a steady run before dividing by anything. At $vₑ = F/b$ the arrows cancel. Start faster and the boat slows, start slower and it speeds up. Subtract this steady speed to leave a signed gap u. Then $du/dt = −u/τ$ with $τ = m/b$. The unit of b is kg/s, so τ measures time.',
      'The zero gap stays zero. For a nonzero gap the fractional rate is constant, giving $u(t) = u(0) exp(−t/τ)$. At t = 0 the exponential is one. Its derivative supplies −1/τ, exactly what the balance requires. The sign of the gap survives every finite time.',
      'With the engine off, the observed half time gives $τ = 2/ln(2)$ seconds and b about 41.6 kg/s. Add the distances covered in successive two-second intervals. Each is half the previous one. Integrating the speed gives the limiting distance $v₀ τ$, about 17.3 m. In the model the boat moves forever and still misses the distant buoy.',
      'A step calculation can manufacture a stop. Euler multiplies the gap by $1 − Δt/τ$. A step of τ erases the gap, a slightly longer step reverses it, and steps above 2τ amplify it. Only the interval strictly between zero and 2τ gives decay in magnitude. Reducing the step tests the computation. Measuring another coast tests the law.'
    ],
    prediction: 'A second boat has the same first half time but slows from 3 to 2 m/s over the next two seconds. Predict which covers more distance from 2 to 8 seconds.',
    graph: {
      caption: 'The observations agree twice, then separate',
      description: 'The two speeds start at 6 m/s and coincide at 3 m/s after 2 seconds. By 8 seconds the first is 0.375 m/s and the second 1.2 m/s. The second encloses more area after 2 seconds.',
      xLabel: 'Time (s)', yLabel: 'Speed (m/s)', x: [0, 2, 4, 6, 8], y: [0, 1, 2, 3, 4, 5, 6],
      curves: [curve('First boat', 8, t => 6 * 2 ** (-t / 2)), curve('Second boat', 8, t => 6 / (1 + t / 2))]
    },
    worked: ['Restart at 3 m/s with thrust set for a steady 5 m/s. Predict the speed two seconds later.', 'The starting gap is −2 m/s. In one half time it becomes −1 m/s, so the new speed is 4 m/s. The thrust is about 208 N. Substituting the initial speed into the force balance gives positive acceleration, as required.'],
    problem: 'Problems · Which resistance law?',
    setting: ['Another boat coasts at 6, 3 and 2 m/s at successive two-second marks. Consider a force of magnitude c times the square of speed opposing the motion.'],
    questions: [
      ['What should you plot to get a straight line? Determine c/m.', 'For positive v, divide the balance by −mv² to obtain d(1/v)/dt = c/m. The reciprocals rise by 1/6 s/m every 2 s, so c/m = 1/12 per metre.'],
      ['Will this model give a finite limiting distance? Compare the two boats long after the engine stops.', 'Here v = 6/(1 + t/2) in SI units. The distance is 12 ln(1 + t/2) metres. It grows without bound, very slowly. The same first half time concealed very different tails.'],
      ['What fails if a current sends the boat backwards relative to the water? Repair the force law.', 'A force −cv² would accelerate a negative velocity farther left. Use −c|v|v with v relative to the water. For zero relative velocity the drag vanishes. Extrapolating a measured law to tiny speeds also needs experimental support.']
    ]
  },

  'mp-calc-gradient': {
    topic: 'Potentials and local forces',
    intro: 'Reconstruct an invisible force from energy readings, then predict what a probe moving on a rail can actually detect.',
    opening: ['A force hidden by a guide rail',
      'A tiny bead slides on a polished straight rail through a magnetic trap. At several stops an experimenter measures the work needed to move the bead slowly from a common reference point. Suppose this work defines a smooth potential energy U in the plane.',
      'Slide the rail sideways and repeat. The result resembles a contour map. Tightly packed contours mean that a short move costs a lot of energy, provided you cross them. Moving along a contour costs nothing to first order. The trap can still exert a substantial sideways pull.',
      'At one position a map gives a rise of 6 mJ for each millimetre east and a fall of 8 mJ for each millimetre north, locally. Think of the two moves as separate experiments, holding the other coordinate fixed.'],
    check: predict('Release the bead from rest with the rail removed. Which way does it first move?', 2,
      ['Northeast', 'East raises the potential. The force would have to supply energy to climb in that direction from rest.'],
      ['Southeast', 'This points toward the steepest rise. Check the sign of the work done by the trap.'],
      ['Northwest', 'West and north both lower the energy. Their rates set the exact direction.']),
    source: university(1, '8-2-conservative-and-non-conservative-forces', 'Examples 8.5–8.6'),
    model: 'Turn the map into a force measurement',
    reasoning: [
      'The external agent does work against the trap in a slow move. If the bead starts and ends with negligible kinetic energy, the trap’s work is the negative of the energy rise. Along a tiny eastward step that work is also the east component of force times the step. Dividing the two expressions by the same displacement fixes both the sign and the units.',
      'One millijoule per millimetre is one newton. In east and north coordinates the gradient is (6, −8) N. The trap force is (−6, 8) N. An unconstrained bead therefore has initial acceleration of magnitude 10 N divided by its mass.',
      'Replace the rail along the direction (4, 3). The corresponding unit vector is (4/5, 3/5). Per metre along it the energy change is $6(4/5) − 8(3/5) = 0$ joules per metre. That zero is a measurement of a projection. The rail supplies the balancing normal force.',
      'Rotate the rail a quarter turn so its positive direction is (−3/5, 4/5). Every newton of the trap force now acts along it. This is the operational meaning of steepest descent. The comparison is fair because each trial uses the same length of displacement.',
      'There is a further distinction when the magnets themselves move. A reading can change because the bead crosses contours or because contours sweep past it. Along its journey $dU/dt = ∂U/∂t + ∇U · v$. Only the spatial term determines instantaneous mechanical power from the trap, with a minus sign.'
    ],
    worked: ['The bead moves east at 2 m/s while the potential at fixed points rises at 5 J/s. What does the bead record, and what power does the trap deliver?', 'Motion contributes 12 J/s, so the reading rises at 17 J/s. The force does −12 W. A spatially uniform adjustment to the zero of energy could produce the other 5 J/s without changing the force.'],
    problem: 'Problems · Map a valley',
    setting: ['In SI units a second trap has $U = 2x² + 2xy + y²$. Work at (1, −1) m. Keep the 2xy term when taking either partial derivative.'],
    questions: [
      ['Find the free force and a direction of zero first-order work.', 'The gradient is (4x + 2y, 2x + 2y), here (2, 0) N. The force is westward at 2 N. A northward displacement is tangent to the contour.'],
      ['A student predicts no energy cost to travel a full metre north. Check with the original map.', 'Along x = 1 the energy is 1 + (y + 1)² joules in SI units. The first derivative vanishes at the start but the finite move costs 1 J.'],
      ['Can an energy minimum be established without taking another derivative?', 'Complete the square to obtain x² + (x + y)². Both squares vanish together only at the origin. This proves a strict global minimum and identifies the line of least energy for each fixed x.']
    ]
  },

  'mp-calc-line-integral': {
    topic: 'Work along a path',
    intro: 'Can two routes between the same loading bays draw different amounts of energy from a force field?',
    opening: ['A detour that pays',
      'A small cart moves on a horizontal table. Fans blow east. Their push is weak at the south edge and grows stronger toward the north. A guide can take the cart from the southwest corner to the northeast corner by either pair of edges.',
      'Stand at a corner and imagine the next few centimetres. If the cart moves north the wind presses against the guide but does no work. Eastward travel is different. A metre travelled near the north edge earns more energy from the fans than a metre near the south edge.',
      'Use metres east and north as x and y. The table is 2 m wide and 1 m deep. The force points east with magnitude ky, where k = 3 N/m. Ignore friction and consider only the work of the fans.'],
    check: predict('Choose the route with greater work by the fans.', 0,
      ['North first', 'The whole eastward leg then takes place where the push is strongest.'],
      ['East first', 'Along the southern edge y is zero. What component of force acts along the final leg?'],
      ['Either, since the endpoints agree', 'That shortcut requires a potential. Compare the push along the two eastward legs.']),
    source: university(1, '7-1-work', 'Examples 7.3–7.4'),
    model: 'Give the route a mathematical voice',
    reasoning: [
      'A little displacement (dx, dy) earns $dW = ky dx$. Here dW denotes an increment of work along the chosen route. The lack of a dy term does not let you ignore y. It tells you to ask at what height each increment of x occurs.',
      'On the northern edge every eastward metre earns 3 J. The north-first trip earns 6 J while the east-first trip earns zero. Take the better trip out and the other one backwards. The fans do 6 J in a closed trip. Their power supply makes this possible.',
      'For the straight diagonal, $y = x/2$. The average force along x is 1.5 N and the work is 3 J. Now bend the diagonal by setting $x = 2u$ and $y = u²$ in metres with u from 0 to 1. Much of the eastward travel now happens low on the table. Expect less work.',
      'Insert the path into the force and differentiate the position with respect to u. Their dot product is $6u²$ joules per unit u. Integrating gives 2 J. One factor of two came from dx/du. Using the full arc length there would have counted sideways pressure as useful force.',
      'You may run that path at a different speed. A faster passage raises instantaneous power and shortens the time spent there in exactly compensating proportions. This cancellation assumes a fixed force at each point. Drag depending on speed will break it.'
    ],
    prediction: 'Sketch y against x for the two routes. Each square metre between them accounts for 3 J of work difference. Can you see why?',
    graph: {
      caption: 'The area between the paths measures the difference in work',
      description: 'Both paths run from (0, 0) to (2, 1). The parabola passes through (1, 0.25), below the line at (1, 0.5). Integrating their vertical separation gives one third of a square metre.',
      xLabel: 'East (m)', yLabel: 'North (m)', x: [0, 0.5, 1, 1.5, 2], y: [0, 0.25, 0.5, 0.75, 1],
      curves: [curve('Curved route', 2, x => x * x / 4), curve('Diagonal', 2, x => x / 2, 1)]
    },
    worked: ['Follow the curved route using u = t² with time measured in units of the trip duration. How does the integrand change?', 'For the same forward route x = 2t² and y = t⁴. Force times dx/dt gives 12t⁵ in the chosen units. Its integral from 0 to 1 remains 2 J. Reversing the direction of traversal instead gives −2 J.'],
    problem: 'Problems · Can a battery replace the fans?',
    setting: ['A designer proposes a static electric field acting on a charged cart to imitate the fan force. Allow an extra northward component G(x, y). Keep the eastward component ky.'],
    questions: [
      ['What closed trip rules out a purely eastward electrostatic replacement?', 'The trip around the edges gives 6 J clockwise. A static electric potential would give zero work on every closed trip.'],
      ['Choose the simplest G that repairs the discrepancy. Construct the potential energy.', 'Matching cross derivatives requires ∂G/∂x = k. Choose G = kx. Then U = −kxy gives both force components upon taking the negative gradient.'],
      ['Compare all three routes again. How much work does the extra component do on the curved path?', 'Every trip now earns 6 J from the potential drop. The curved path already earned 2 J eastward. Directly, G dy = 3(2u)(2u du) joules, whose integral gives the missing 4 J.']
    ]
  }
}
