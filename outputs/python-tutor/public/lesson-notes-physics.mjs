// Physics lesson notes, keyed by block ID. See lesson-notes.mjs for the fields.
export const physicsNotes = {
  // Measurement and motion
  'physics-measure': {
    key: 'Report an **origin**, a **positive direction** and **units**. A fixed shift of the origin cancels in a displacement. A moving origin can change how far the bead travels in your frame.',
    terms: [['displacement', 'final position minus initial position, with a sign'], ['distance', 'total path length, never negative'], ['resolution', 'the smallest step an instrument displays, not its accuracy']],
    pitfall: 'Mixing units in one calculation, such as centimetres with metres. Convert everything to SI units first (1 m = 100 cm) and keep the unit on every number.',
    contrast: {
      bad: '# Out to +3 m, back to +1 m from -2 m:\ndisp = abs(3 - (-2)) + abs(1 - 3)   # 7 m (this is distance!)\n# Adding mixed units directly: 2.0 m + 40 cm = 42',
      fixed: 'disp = 1 - (-2)                     # +3 m (signed end - start)\ndist = abs(3 - (-2)) + abs(1 - 3)   # 7 m (path length)\nlength_m = 2.0 + 40 / 100           # 2.40 m (SI matched)',
      why: 'Displacement (`x_final - x_initial`) tracks signed change and flips when the positive axis flips; **distance** adds step magnitudes, and units must match (`1 m = 100 cm`) before adding.'
    },
    sources: ['`openstax-college-physics-2e` (§1.2 units & §2.1 displacement)', '`mit-8.01sc` (kinematics coordinates)']
  },
  'physics-graphs': {
    key: 'Read **position** from height and **velocity** from slope. A line joining two samples gives the average velocity between them. A tangent gives the instantaneous velocity where it exists.',
    terms: [['velocity', 'rate of change of position, with direction'], ['speed', 'the size of the velocity']],
    pitfall: 'Reading the higher line as the faster object. Height compares positions; steepness compares velocities.',
    contrast: {
      bad: '# Naive height rule at t = 2 s (plateau at x = 6 m vs ramp 1->9 m):\nv_plateau = 6 / 2                   # +3 m/s (divides height by t!)\n# Crossing x(t) lines => equal velocities',
      fixed: 'v_plateau = (6 - 6) / (4 - 2)       # 0 m/s (flat slope)\nv_ramp = (9 - 1) / (4 - 0)          # +2 m/s (faster despite lower x)\n# Crossing x(t) lines => equal position only',
      why: 'Height on an `x(t)` graph gives **position**; only **slope** (`Δx / Δt`, later minus earlier) gives velocity, so a flat plateau at `6 m` has zero velocity.'
    },
    sources: ['`openstax-college-physics-2e` (§2.8 graphical analysis)', '`carlson-2002-covariation`', '`ainsworth-2006-deft`']
  },
  'physics-acceleration': {
    key: 'Acceleration measures **change in velocity**. With constant acceleration, velocity changes by equal amounts in equal times. In projectile motion both axes share one clock.',
    terms: [['acceleration', 'rate of change of velocity'], ['projectile', 'an object moving under gravity alone']],
    pitfall: 'Using different times for the horizontal and vertical motion. Both components share one clock: find the flight time from the vertical motion, then use it for the horizontal distance.',
    contrast: {
      bad: '# At top of vertical throw (v_y == 0):\na_y_apex = 0                        # assumes v=0 forces a=0!\n# Or splits x and y onto separate clocks',
      fixed: '# Constant g = 10 m/s^2 downward everywhere after release:\nv_y = 15 - 10 * 1.5                 # 0.0 m/s at apex t = 1.5 s\na_y = -10                           # -10 m/s^2 (slope of v_y)',
      why: 'Velocity and acceleration answer different questions: at the apex `v_y` crosses zero while the downward gravitational acceleration `-g` stays constant across the entire shared flight clock.'
    },
    sources: ['`openstax-college-physics-2e` (§3.4 projectile motion)', '`hestenes-1992-fci`', '`crouch-2004-demonstrations`']
  },
  'physics-samples': {
    key: 'Count **signed area** for displacement. Count both directions positively for distance. Straight joins give exact trapezoid areas for that model. Sparse readings alone cannot rule out a missed turn.',
    pitfall: 'Taking absolute values of negative velocities. Area below the axis is backward displacement and must count as negative.',
    contrast: {
      bad: '# Drops unequal interval widths or takes abs() of signed velocities:\ndisp = sum(abs(u + v) / 2 for (_, u), (_, v) in zip(pts, pts[1:]))',
      fixed: '# Weight every strip by (t1 - t0) and preserve sign:\ndisp = sum((t1 - t0) * (u + v) / 2 for (t0, u), (t1, v) in zip(pts, pts[1:]))',
      why: 'Velocity below zero contributes **negative** displacement, and unequal sample gaps `(t1 - t0)` weight each strip differently.'
    },
    sources: ['`driscoll-braun-fnc` (piecewise trapezoid quadrature)', '`fncbook-py` (numerical integration)']
  },

  // Forces
  'physics-system': {
    key: 'Only **external forces** change the total momentum of a fixed set of particles. Internal forces come in cancelling pairs. For a constant mass, the net force equals mass times acceleration.',
    terms: [['free-body diagram', 'a sketch of one system with every external force on it'], ['Newton\'s third law', 'A pushes B exactly as hard as B pushes A, in the opposite direction, on a different object']],
    pitfall: 'Adding a "force of motion" because the object is moving. Every force needs an outside object that exerts it; if you cannot name one, the arrow does not belong.',
    contrast: {
      bad: '# Cart moving left while slowing down:\nF_motion = -8 N                     # phantom arrow in motion direction\nF_third_law = +F_hand - F_on_hand   # cancels 3rd-law pair on one FBD!',
      fixed: '# Only forces from outside objects acting ON the chosen cart:\nF_net_on_cart = F_floor_on_cart     # rightward friction slows leftward v\n# Cart-on-hand belongs ONLY on the hand FBD',
      why: 'Every arrow on a free-body diagram must name an **external agent** acting on the chosen system; third-law partners act on different objects and never cancel on one diagram.'
    },
    sources: ['`mit-8.01sc` (Ch. 8 free-body diagrams)', '`openstax-college-physics-2e` (§4.6)', '`hestenes-1992-fci`']
  },
  'physics-components': {
    key: 'Project each force onto your chosen axes. Write **one equation per axis**. A change of axes leaves the length of the force vector unchanged.',
    terms: [['component', 'the part of a vector along one axis'], ['normal force', 'the perpendicular push of a surface']],
    pitfall: 'Putting the whole rope tension into the horizontal equation. Only its horizontal component pulls the crate along; the vertical component belongs in the other equation.',
    contrast: {
      bad: '# 13 N rope tilted (12, 5) N pulling 4 kg (40 N) crate:\nF_x = 13 - f_k                      # puts full T into x-axis!\nN = 40                              # assumes normal always equals weight',
      fixed: 'F_x = 12 - f_k                      # horizontal component T_x = 12 N only\nN = max(0, 40 - 5)                  # 35 N (upward T_y relieves floor!)',
      why: 'A diagonal tension enters **each** axis with its own component (`T_x`, `T_y`), and upward `T_y` reduces the floor\'s normal force until `T_y > mg` lifts the crate off.'
    },
    sources: ['`mit-8.01sc` (Ch. 8 component decomposition)', '`openstax-college-physics-2e` (§4.6)']
  },
  'physics-contact': {
    key: '**Static friction** adjusts up to a limit. Once surfaces slide, use kinetic friction. For motion through a fluid, drag depends on relative velocity.',
    terms: [['static friction', 'friction between surfaces not sliding relative to each other'], ['kinetic friction', 'friction on a sliding contact']],
    pitfall: 'Using μₖ for an object that has not started sliding, or μₛ for one that already slides. Decide first whether the contact is slipping.',
    contrast: {
      bad: '# Resting 50 N box (mu_s = 0.50 -> 25 N max) pushed with 20 N:\nf_static = 0.50 * 50                # 25 N! Box would accelerate backward!',
      fixed: 'fs_max = 0.50 * 50                  # 25 N slip threshold\nf_fric = 20 if push <= 25 else 15   # 20 N static holds; 15 N kinetic slides',
      why: '`μ_s N` is an **upper threshold**, not the value for every resting push; below slip static friction matches the push, and only after slip does kinetic friction `μ_k N` act.'
    },
    sources: ['`openstax-college-physics-2e` (§5.1 friction)', '`hake-1998-interactive-engagement`']
  },
  'physics-circular': {
    key: 'At constant speed on a circle, velocity turns and acceleration points **towards the centre**. Double the speed at the same radius and you need four times the inward force.',
    terms: [['centripetal acceleration', 'the centre-pointing acceleration of circular motion, v²/r']],
    pitfall: 'Adding a "centrifugal force" to the free-body diagram. No outside object exerts it. The real forces (tension, friction, gravity) supply the net inward force.',
    contrast: {
      bad: '# Steady circle (or immediately after cutting the string):\nF_fbd = T_inward + F_centrifugal    # invents outward force\npath_after_cut = "spirals outward"',
      fixed: '# Inertial FBD has real interactions only:\nF_net = T_inward = m * v**2 / r     # net inward toward centre\npath_after_cut = "straight tangent" # inertia keeps instantaneous v',
      why: 'Circular acceleration `v²/r` points **inward** because velocity direction turns inward; cutting the string leaves zero horizontal force, so the puck coasts straight along the **tangent**.'
    },
    sources: ['`openstax-college-physics-2e` (§6.2 centripetal acceleration)', '`hestenes-1992-fci`', '`crouch-2004-demonstrations`']
  },

  // Work, energy and momentum
  'physics-work': {
    key: 'Only the component **along the path** does work. Add the signed contributions of every force to find the change in kinetic energy.',
    terms: [['work', 'energy transferred by a force acting through a displacement'], ['kinetic energy', '½mv²']],
    pitfall: 'Forgetting that work can be negative. A force opposing the motion, such as friction, does negative work and lowers the kinetic energy.',
    contrast: {
      bad: '# Holding a 40 N weight still, or 10 N rope at 60 deg over 4 m:\nW_hold = 40 * 10                    # effort != physical work\nW_rope = 10 * 4                     # drops cos(60 deg) = 0.5!',
      fixed: 'W_hold = 40 * 0                     # 0 J when displacement is zero\nW_rope = 10 * 4 * cos(radians(60))  # +20 J (along displacement only)',
      why: 'Work `F · Δr = F d cos θ` measures energy transfer along motion: perpendicular forces (`90°`) do **zero** work, and opposing forces (`180°`) do **negative** work.'
    },
    sources: ['`openstax-college-physics-2e` (§7.1 work)', '`openstax-university-physics` (Vol. 1 Ch. 7)']
  },
  'physics-energy': {
    key: 'With a time-independent potential, mechanical energy stays constant when other forces do **no net work**. A fixed, smooth slide can turn the velocity without changing the speed through its normal force.',
    terms: [['gravitational potential energy', 'mgh relative to a chosen reference height'], ['dissipative force', 'a force that converts mechanical energy into heat or sound']],
    pitfall: 'Mixing reference heights. Potential energy depends on the chosen zero, so pick one level and use it for every position in the calculation.',
    contrast: {
      bad: '# Child drops 5 m on frictionless steep chute vs gentle slide:\nv_steep > v_gentle                  # thinks steeper means faster at bottom\n# Or drops thermal drag loss when friction acts',
      fixed: 'v_ideal = sqrt(2 * g * 5)           # same 10 m/s for any frictionless shape\nE_thermal = m * g * 5 - 0.5 * m * v_meas**2  # tracks drag dissipation',
      why: 'Without dissipation, only vertical drop `Δh` sets bottom speed (`v = √(2gΔh)`); with drag or friction, **total** energy stays conserved while mechanical energy drops by `E_thermal`.'
    },
    sources: ['`openstax-college-physics-2e` (§7.4 conservative forces)', '`gick-holyoak-1983-analogical-transfer`']
  },
  'physics-impulse': {
    key: 'Impulse is **change in momentum**. A reversal can require more impulse than a stop. For a pair of colliding objects, only external impulse changes their total momentum.',
    terms: [['momentum', 'mass × velocity'], ['impulse', 'force × time, equal to the change in momentum']],
    pitfall: 'Adding momentum magnitudes and ignoring direction. Choose a positive direction; a cart moving left has negative momentum.',
    contrast: {
      bad: '# 2 kg at +3 m/s latches to 1 kg at -3 m/s (and 0.5 kg bounces back at -6 m/s):\np_total = 2*3 + 1*3                 # drops minus sign on -3 m/s!\nJ_bounce = 0                        # thinks same speed means zero impulse!',
      fixed: 'p_total = 2 * 3 + 1 * (-3)          # +3 kg*m/s (signed vector sum)\nJ_bounce = 0.5 * (-6) - 0.5 * 6     # -6 N*s (twice stopping impulse!)',
      why: 'Momentum is a **signed vector** (`p = mv`): reversing direction doubles impulse, and latching collisions conserve total momentum while losing translational kinetic energy (`ΔK < 0`).'
    },
    sources: ['`mit-8.01sc` (Ch. 15 momentum & impulse)', '`openstax-college-physics-2e` (§8.1–§8.3)']
  },

  // Torque and equilibrium
  'physics-moments': {
    key: 'Torque = force × **perpendicular** distance from the pivot to the force\'s line of action. Sign it by the turn it causes; here counterclockwise is positive.',
    terms: [['torque (moment)', 'the turning effect of a force about a pivot'], ['lever arm', 'the perpendicular distance from pivot to the line of action']],
    pitfall: 'Multiplying the force by the straight-line distance to its point of application. Only the perpendicular distance counts; a force pointing straight at the pivot has zero torque.',
    contrast: {
      bad: '# 6 N horizontal right at offset (3, 1) m from pivot:\ntau = 6 * sqrt(3**2 + 1**2)         # uses full distance r instead of arm y!',
      fixed: 'tau = r_x * F_y - r_y * F_x         # 3*0 - 1*6 = -6 N*m (clockwise)',
      why: 'Only the **perpendicular** moment arm `d_⊥` between the pivot and the extended line of action contributes; `r_x F_y − r_y F_x` captures both magnitude and turning sign automatically.'
    },
    sources: ['`mit-8.01sc` (Ch. 17 torque & angular momentum)', '`openstax-college-physics-2e` (§9.1)']
  },
  'physics-couple': {
    key: 'Static equilibrium needs **both** ΣF = 0 and Στ = 0. Satisfying one says nothing about the other.',
    terms: [['couple', 'two equal, opposite, parallel forces acting along different lines']],
    pitfall: 'Taking moments about only one convenient point. In equilibrium the net torque is zero about **every** point, so a second pivot is a free check of your answer.',
    contrast: {
      bad: '# 3 N up at x = -0.5 m and 3 N down at x = +0.5 m:\nF_net = 3 - 3                       # 0 -> concludes "in equilibrium!"',
      fixed: 'F_net = 3 - 3                       # 0 N (centre does not accelerate)\ntau_net = (-0.5)*3 - (0.5)*3        # -3 N*m (spins clockwise!)',
      why: 'A **couple** satisfies `ΣF = 0` while exerting a nonzero torque (`Στ ≠ 0`) that is identical about every pivot; true static equilibrium requires `ΣF = 0`, `Στ = 0`, and initial rest.'
    },
    sources: ['`openstax-college-physics-2e` (§9.2 second condition)', '`mit-8.01sc` (Ch. 17 static equilibrium)']
  },
  'physics-supports': {
    key: 'Take moments about a point where an **unknown force acts**, so it drops out of the equation. Then check your answer with a second pivot or the force balance.',
    pitfall: 'Placing a beam\'s weight at the end. A uniform beam\'s weight acts at its centre.',
    contrast: {
      bad: '# Outboard load gives R = 135 N, L = -15 N on resting supports:\nanswer = [L, R]                     # misses that resting support cannot pull down!',
      fixed: 'if L < 0 or R < 0:\n    status = "lifts & tips"         # unilateral contact requires L >= 0 and R >= 0',
      why: 'Solving moments about one support isolates the other reaction, checking a second pivot catches arithmetic slips, and a **negative** reaction warns that a push-only support lifts off.'
    },
    sources: ['`openstax-college-physics-2e` (§9.4 statics strategies)', '`mit-8.01sc` (Ch. 17)']
  },
  'physics-balance': {
    key: 'Predict the sign of the net moment before adding a balancing load: the new load must supply an equal and opposite moment. Then check the support force with ΣF = 0.',
    pitfall: 'Stopping once the moments balance. The pivot still has to carry the total weight, so the vertical forces must balance too.',
    contrast: {
      bad: '# 300 N at 2 m left balanced by 400 N at 1.5 m right:\nF_pin = 0                           # assumes balanced torque => zero pin load!',
      fixed: 'tau_net = 300*2 - 400*1.5           # 0 N*m\nF_pin = 300 + 400 + W_board         # ΣF_y = 0 requires pin to carry all weights',
      why: 'The pivot reaction acts through the pivot (`arm = 0`) so it drops out of `Στ = 0`; you must solve `ΣF_y = 0` separately to find the upward support force.'
    },
    sources: ['`openstax-college-physics-2e` (§9.4)', '`crouch-2004-demonstrations`']
  },

  // Oscillations and waves
  'physics-repeat-motion': {
    key: 'The period T is the time to return to the **same state**, same position and same direction of motion. Frequency f = 1/T.',
    terms: [['amplitude', 'the greatest distance from equilibrium'], ['period', 'time for one full cycle'], ['frequency', 'cycles per second, in hertz (Hz)']],
    pitfall: 'Measuring amplitude from one extreme to the other. That distance is twice the amplitude; amplitude is measured from equilibrium.',
    contrast: {
      bad: '# Peaks at 100, 300, 500, 700 ms (4 marks):\nT = (700 - 100) / 4                 # divides by 4 peaks (off-by-one!)\namp = peak_to_trough                # measures 2A instead of A',
      fixed: 'T = (700 - 100) / (4 - 1)           # 200 ms (3 complete intervals)\namp = peak_to_trough / 2            # measured from equilibrium',
      why: 'Count **intervals** (`n - 1` gaps between `n` equivalent peaks moving the same direction), measure **amplitude** from equilibrium, and check direction at equilibrium crossings.'
    },
    sources: ['`openstax-college-physics-2e` (§16.2 period & frequency)', '`mit-8.03sc` (Ch. 1 oscillations)']
  },
  'physics-spring-motion': {
    key: 'Hooke\'s law F = −kx always pulls back towards equilibrium, so the cart overshoots and oscillates with period T = 2π√(m/k), whatever the amplitude.',
    terms: [['restoring force', 'a force pointing back towards equilibrium'], ['spring constant k', 'force per unit stretch, in N/m']],
    pitfall: 'Expecting a bigger swing to take longer. For an ideal spring the period depends only on m and k: a larger amplitude covers more distance at higher speeds in the same time.',
    contrast: {
      bad: '# Double stretch A from 4 cm to 8 cm:\nT_new = 2 * T_old                   # thinks longer path takes longer\na_eq = "max at centre"',
      fixed: 'T_new = 2 * pi * sqrt(m / k)        # unchanged! Larger F speeds cart 2x faster\na_eq = 0                            # F = -k(0) = 0 while speed peaks',
      why: 'In linear SHM (`F = −kx`), doubling amplitude doubles acceleration and top speed proportionally so **period stays constant**; at equilibrium `F = 0` while speed is greatest.'
    },
    sources: ['`openstax-college-physics-2e` (§16.5 SHM & energy)', '`mit-8.03sc` (Ch. 1)']
  },
  'physics-wave-travel': {
    key: 'A wave moves a **pattern**, not the medium: v = fλ. A snapshot shows wavelength along position; a sensor record shows period along time.',
    terms: [['wavelength λ', 'distance between neighbouring crests'], ['wave speed', 'how fast the pattern travels']],
    pitfall: 'Reading a time spacing on a sensor graph as the wavelength. Check the horizontal axis: metres give λ, seconds give T.',
    contrast: {
      bad: '# Flick string harder (3x amplitude) or cross into heavier string:\nv = "faster when flicked harder"    # Particle Pulses misconception\nf_heavy = "changes with v"',
      fixed: 'v = sqrt(T / mu)                    # medium (T, mu) fixes speed, NOT amplitude\nlam_heavy = v_heavy / f_source      # source keeps f fixed; lambda adjusts!',
      why: 'A harder hand flick raises **amplitude**, not speed `v = √(T/μ)`; across a knot `f` stays fixed by the source while `v` and `λ = v/f` change together, and string particles move **transversely**.'
    },
    sources: ['`wittmann-1999-mechanical-waves`', '`mit-8.03sc` (Ch. 8 travelling waves)', '`openstax-college-physics-2e` (§16.9)']
  },
  'physics-wave-superpose': {
    key: '**Superposition:** where waves overlap in a linear medium, the displacement is the sum of the separate signed displacements. Each wave then continues unchanged.',
    terms: [['constructive interference', 'displacements add to a larger size'], ['destructive interference', 'displacements cancel at least in part']],
    pitfall: 'Adding sizes and ignoring signs. A crest of +2 cm meeting a trough of −3 cm gives −1 cm, not 5 cm.',
    contrast: {
      bad: '# +3 mm and -3 mm pulses overlap completely (string looks flat):\ny_later = 0                         # thinks pulses destroyed each other!\n# Or adds only peak heights for asymmetric pulses',
      fixed: 'y_overlap = [a + b for a, b in zip(y1, y2)]  # point-by-point signed sum\n# At flat overlap energy is all kinetic; pulses re-emerge intact afterward',
      why: 'Linear waves superpose **point by point** (`y₁(x) + y₂(x)`): even when opposite pulses momentarily flatten the string, transverse motion carries both pulses right through each other.'
    },
    sources: ['`wittmann-1999-mechanical-waves`', '`openstax-college-physics-2e` (§16.10 superposition)']
  },
  'physics-wave-nodes': {
    key: 'Fixed ends must be **nodes**, so a whole number of half-wavelengths fits the length: L = nλ/2, giving fₙ = n v / (2L).',
    terms: [['node', 'a point that never moves'], ['antinode', 'a point with the largest oscillation'], ['harmonic', 'the standing wave with n half-wavelengths']],
    pitfall: 'Counting nodes as half-wavelengths. The nth harmonic has n half-wavelengths and n + 1 nodes, including both fixed ends.',
    contrast: {
      bad: '# 3rd harmonic on fixed-fixed string (or flat instant t = T/4):\nlam_3 = 2 * L / 4                   # divides by 4 nodes instead of 3 loops!\nnodes_at_quarter_T = "all points"',
      fixed: 'lam_n = 2 * L / n                   # n half-wave intervals, n + 1 fixed nodes\n# At t = T/4 antinodes cross zero fast; nodes stay zero for ALL t',
      why: 'Nodes count **endpoints of half-waves** (`n + 1` nodes for `n` loops), and a node must stay zero at **every** instant rather than merely passing through zero in one snapshot.'
    },
    sources: ['`mit-8.03sc` (Lecture 9 & Ch. 5 standing waves)', '`openstax-college-physics-2e` (§16.10)']
  },
  'physics-wave-sound': {
    key: 'Pitch follows **frequency**, loudness follows **amplitude**, and the speed is set by the medium. Beats occur at |f₁ − f₂|; a moving source changes the frequency heard, not the speed of sound.',
    terms: [['beat frequency', 'the rate the loudness rises and falls, |f₁ − f₂|'], ['Doppler shift', 'a frequency change caused by the motion of source or listener']],
    pitfall: 'Confusing beats with a Doppler shift. Beats come from two sources of slightly different frequency heard together; a Doppler shift comes from motion and needs only one source.',
    contrast: {
      bad: '# Turning up speaker volume or siren driving toward listener:\nv_sound = "faster when louder or moving"\nf_beat = (f1 + f2) / 2              # average pitch != beat rate',
      fixed: 'v_sound = c_medium                  # air sets sound speed (not loudness/source motion)\nf_beat = abs(f1 - f2)               # loudness envelope pulses at difference',
      why: 'Medium properties fix sound speed: turning up volume raises pressure amplitude (not `v` or `λ`), an approaching siren compresses `λ` (raising `f_obs`), and beats pulse at `|f₁ − f₂|`.'
    },
    sources: ['`openstax-college-physics-2e` (§17.4 Doppler & beats)', '`openstax-university-physics` (Vol. 1 Ch. 17)']
  },

  // Electric charge and field
  'physics-charge-interactions': {
    key: 'Like charges repel, unlike attract, along the line joining them. **Coulomb\'s law** F = k|q₁q₂|/r² falls off as the inverse square of distance.',
    terms: [['inverse-square law', 'double the distance, a quarter of the force'], ['coulomb (C)', 'the SI unit of charge']],
    pitfall: 'Scaling force linearly with distance. Because of the r², halving the distance multiplies the force by 4, not 2.',
    contrast: {
      bad: '# +1 uC and +4 uC separated by r (then moved to 2r):\nF_on_1_vs_4 = "4 uC pushes 4x harder"\nF_at_2r = F_0 / 2                   # linear scaling instead of 1/r^2',
      fixed: 'F_on_1 == F_on_4                    # equal & opposite 3rd-law pair\nF_at_2r = F_0 / 4                   # inverse square (r -> 2r gives 1/4)',
      why: 'The two Coulomb forces form an equal-magnitude **third-law pair** regardless of unequal charge sizes, and separation `r` enters squared in the denominator.'
    },
    sources: ['`openstax-college-physics-2e` (§18.3 Coulomb’s law)', '`mit-8.02t` (Ch. 2)']
  },
  'physics-electric-field': {
    key: 'The field **E** is the force per unit positive charge, a vector. Add the field vectors from every source first, then F = qE gives the force on any charge.',
    terms: [['electric field', 'force per coulomb on a small positive test charge, in N/C']],
    pitfall: 'Forgetting that a negative charge feels a force **opposite** to E. The field direction is defined for a positive test charge.',
    contrast: {
      bad: '# Swap +1 nC test charge for -3 nC test charge at same point:\nE_new = -3 * E_old                  # conflates E with test-charge force!\nF_on_neg = "+q_abs * E"             # forgets negative charge reverses F',
      fixed: 'E_field = sum(k * q_src / r**2 * r_hat)  # independent of test charge\nF_test = q_test * E_field                # q < 0 flips F opposite to E',
      why: 'Sources alone create the vector map **E** (`N/C`); multiplying by the test charge `q_test` gives `F = qE`, which reverses direction whenever `q_test < 0`.'
    },
    sources: ['`mit-8.02t` (Ch. 2 §2.3 electric field)', '`openstax-college-physics-2e` (§18.4)']
  },
  'physics-electric-potential': {
    key: 'Potential V is energy per unit charge, a **scalar**: add the signed values from each source as plain numbers. Field is a vector and can cancel where potential does not.',
    terms: [['electric potential', 'potential energy per coulomb, in volts'], ['potential difference', 'the change in V between two points, which is what a voltmeter reads']],
    pitfall: 'Mixing up the units. Field is in N/C (the same as V/m) and points somewhere; potential is in volts and has no direction. A voltmeter reads a potential **difference**, never a field.',
    contrast: {
      bad: '# Midpoint of equal + charges (E = 0):\nV_mid = 0                           # assumes E == 0 forces V == 0!\n# Or moves electron toward lower V!',
      fixed: 'V_mid = k*q/d + k*q/d               # scalar values add (> 0 while E = 0!)\ndU = q_neg * (+dV)                  # electron (-q) loses U going to HIGHER V',
      why: 'Potential `V` is a **scalar** (`J/C`) while `E` is its negative spatial slope: `E = 0` never requires `V = 0`, and negative charges accelerate toward **higher** electric potential.'
    },
    sources: ['`openstax-college-physics-2e` (§19.1–§19.3 electric potential)', '`mit-8.02t` (Ch. 3)']
  },
  'physics-capacitance': {
    key: 'A capacitor stores separated charge, +Q and −Q, and energy in its field. **C = Q/V**: capacitance is charge per volt.',
    terms: [['capacitance', 'charge stored per volt, in farads (F)']],
    pitfall: 'Thinking a capacitor stores net charge. Its two plates hold equal and opposite charge; the total is zero, and what is stored is the separation (and its energy).',
    contrast: {
      bad: '# Disconnected plates pulled to 2d (halving C -> C/2):\nV_new = V_0                         # forgets disconnecting traps Q!\nU_cap = Q * V                       # forgets 1/2 factor from rising V',
      fixed: 'Q = Q_0; V_new = Q / (C / 2)        # isolated Q fixes 2*V_0 and 2*U_0\nU_cap = 0.5 * C * V**2              # half of battery Q*V becomes resistor heat',
      why: 'Whether `Q` stays fixed (**disconnected**) or `ΔV` stays fixed (**connected to battery**) decides how `Q`, `V`, and `U = ½CV²` respond when geometry changes.'
    },
    sources: ['`openstax-college-physics-2e` (§19.5 capacitors & energy)', '`mit-8.02t` (Ch. 5)']
  },

  // Circuits
  'physics-current-voltage': {
    key: 'Current I is charge per second through a point; voltage V is energy per coulomb between two points; power P = IV. A resistor obeys **V = IR**.',
    terms: [['ampere (A)', 'one coulomb per second'], ['volt (V)', 'one joule per coulomb'], ['resistance', 'V/I, in ohms (Ω)']],
    pitfall: 'Saying a voltage flows through a component. Voltage is measured **across** two points; current flows **through** a point.',
    contrast: {
      bad: '# Single resistor in steady DC loop:\nI_after < I_before                  # assumes resistor "uses up" current!\nV_source_fixes = "constant I"       # treats battery as current source',
      fixed: 'I_after == I_before                 # charge conserved; energy is transferred\nI = V_source / R                    # ideal battery fixes V, R sets I',
      why: 'Charge is **never consumed** in a resistor (`I_in == I_out`); an ideal battery holds **voltage** fixed across its terminals, transferring energy `P = IV` to heat or light.'
    },
    sources: ['`openstax-college-physics-2e` (§20.1–§20.4)', '`mit-8.02t` (Ch. 7)']
  },
  'physics-resistor-network': {
    key: '**Series:** same current, resistances add. **Parallel:** same voltage, conductances add: 1/R = 1/R₁ + 1/R₂. Identify the nodes before calculating.',
    terms: [['series', 'one path, so the same current flows through each part'], ['parallel', 'both ends connected to the same two nodes']],
    pitfall: 'Calling two resistors parallel because they look side by side. They are parallel only if both of their ends share the same two nodes.',
    contrast: {
      bad: '# Adding a parallel 3 ohm path across 6 ohm (with 0 ohm wire vs 2 ohm R_s):\nR_total = 6 + 3                     # adds parallel resistors like series!\nI_source = "stays constant"',
      fixed: 'R_par = 1 / (1/6 + 1/3)             # 2 ohm (< smallest branch!)\n# More parallel paths => lower R_eq => MORE total source current',
      why: 'Every extra parallel path between two nodes lowers equivalent resistance (`1/R_eq = Σ 1/Rᵢ`) and raises source current; **only** a shared upstream series resistance drops node voltage.'
    },
    sources: ['`openstax-college-physics-2e` (§21.1 series & parallel)', '`mit-8.02t` (Ch. 7)']
  },
  'physics-kirchhoff': {
    key: '**Junction rule:** current in equals current out. **Loop rule:** the signed voltage changes around any closed loop add to zero.',
    terms: [['junction', 'a point where three or more wires meet'], ['conventional current', 'the direction positive charge would move']],
    pitfall: 'Mixing sign conventions within one loop. Pick a direction to walk the loop and keep it: crossing a resistor in the direction of the current is a drop of IR, against it a rise.',
    contrast: {
      bad: '# Equation yields I = -0.25 A on an upward arrow, or loop hits reversed cell:\nI_total = 0; V_loop = +9 + 3        # treats -0.25 A as zero or adds opposing V',
      fixed: '# Negative answer simply reverses arrow (0.25 A downward):\n9 - 3 - 2*I - 4*I == 0              # walk direction sets consistent signs',
      why: 'Algebraic signs follow your drawn reference arrows: crossing from `+` to `−` on a reversed cell subtracts `V`, and a negative current simply flows opposite the arrow.'
    },
    sources: ['`mit-8.02t` (Ch. 7 §7.3–§7.4 Kirchhoff rules)', '`openstax-college-physics-2e` (§21.3)']
  },
  'physics-capacitor-time': {
    key: 'Through a resistor a capacitor\'s voltage changes **exponentially** with time constant τ = RC; after about 5τ it has essentially finished.',
    terms: [['time constant τ', 'the time to cover about 63% of the remaining change']],
    pitfall: 'Expecting the capacitor voltage to jump when the switch closes. The charge on the plates cannot change instantly, so the voltage starts where it was.',
    contrast: {
      bad: '# Switch closes onto uncharged C through R (9 V battery):\nV_C_at_0 = 9.0; V_C_at_tau = 9.0    # expects instant full charge!',
      fixed: 'V_C(0) = 0.0                        # continuous across t = 0; V_R = 9 V\nV_C(tau) = 9 * (1 - exp(-1))        # ~5.69 V (63% of change at t = RC)',
      why: 'Resistor current is finite, so capacitor charge `Q = CV_C` cannot jump instantly at switching (`V_C(0⁺) = V_C(0⁻)`); each `τ = RC` closes ~63% of the remaining voltage gap.'
    },
    sources: ['`mit-8.02t` (Ch. 7 §7.6 RC circuits)', '`openstax-college-physics-2e` (§21.6)']
  },

  // Magnetism
  'physics-magnetic-sources': {
    key: 'Currents make magnetic fields. Around a straight wire the field circles the current (**right-hand grip**: thumb along I, fingers along B).',
    terms: [['magnetic field B', 'measured in teslas (T)'], ['right-hand grip rule', 'thumb along current, curled fingers give the field direction']],
    pitfall: 'Using your left hand, or following electron flow. The rule uses the right hand with **conventional** current.',
    contrast: {
      bad: '# Compass sits BELOW wire carrying current north:\nB_below = B_above                   # forgets fingers curl opposite below wire!\n# Or points compass strictly along B_wire, ignoring Earth',
      fixed: '# Right thumb north => fingers point WEST below wire, EAST above:\nB_total = B_Earth + B_wire          # compass aligns with vector sum',
      why: 'Magnetic field lines form closed circles around conventional current (opposite directions above vs below a wire), and a compass aligns with the **vector sum** `B_Earth + B_wire`.'
    },
    sources: ['`openstax-college-physics-2e` (§22.9 magnetic fields from currents)', '`mit-8.02t` (Ch. 9)']
  },
  'physics-magnetic-force': {
    key: 'F = q(**v** × **B**): perpendicular to both v and B, of size |q|vB sin θ. Find the direction for a positive charge, then reverse it for a negative one.',
    terms: [['cross product', 'a vector perpendicular to both factors, direction by the right-hand rule']],
    pitfall: 'Forgetting the charge sign. An electron moving the same way as a proton feels the opposite magnetic force.',
    contrast: {
      bad: '# Electron (q < 0) moves right into B into page (or v parallel to B):\nF_electron = F_proton               # ignores charge sign flip!\nF_parallel = abs(q) * v * B         # forgets sin(0 deg) == 0',
      fixed: 'F_electron = -abs(q) * (v_vec x B)  # flips opposite right-hand v x B\nF_parallel = abs(q) * v * B * 0     # zero force along B (sin 0 = 0)',
      why: 'Lorentz magnetic force `q(v × B)` vanishes when `v ∥ B` (`sin θ = 0`), flips sign for negative charges, and always points **perpendicular** to both `v` and `B`.'
    },
    sources: ['`openstax-college-physics-2e` (§22.4 magnetic force on charge)', '`mit-8.02t` (Ch. 8)']
  },
  'physics-magnetic-paths': {
    key: 'A magnetic force is always perpendicular to velocity, so it **does no work**: it bends a path (radius r = mv/(|q|B)) without changing speed. On a current loop the forces on opposite sides can also turn the loop, which is how a motor works.',
    pitfall: 'Thinking a magnetic field can speed up a charged particle. It changes only the direction of motion; an electric field is needed to change the speed.',
    contrast: {
      bad: '# Proton vs electron at equal speed in uniform B:\nW_mag = F_mag * arc_length          # thinks magnetic force speeds particle up!\nr_proton == r_electron              # ignores mass m in r = mv/(|q|B)',
      fixed: 'W_mag = 0                           # F_mag perp v keeps speed & K constant\nr = m * v_perp / (abs(q) * B)       # heavier proton curves 1836x wider!',
      why: 'Because magnetic force is perpendicular to instantaneous velocity (`F · v = 0`), it **never** changes kinetic energy; it bends paths with radius proportional to `m v_⊥` (or turns loops via torque).'
    },
    sources: ['`mit-8.02t` (Ch. 8 §8.3–§8.5 trajectories & torque)', '`openstax-college-physics-2e` (§22.5–§22.8)']
  },

  // Induction
  'physics-magnetic-flux': {
    key: 'Flux Φ = BA cos θ, where θ is the angle between **B** and the loop\'s **normal**. It is largest when the field passes straight through the loop.',
    terms: [['magnetic flux', 'how much field passes through a loop, in webers (Wb)'], ['normal', 'an arrow perpendicular to the loop\'s surface']],
    pitfall: 'Measuring θ from the plane of the loop instead of its normal. That swaps cos for sin and gives zero flux where it should be largest.',
    contrast: {
      bad: '# Field tilted 30 deg from loop plane (theta_normal = 60 deg):\nphi = B * A * cos(radians(30))      # plugs plane angle into cos(theta)!',
      fixed: 'theta = 90 - 30                     # angle from loop NORMAL n_hat = 60 deg\nphi = B * A * cos(radians(theta))   # 0.5 * B * A (signed relative to n_hat)',
      why: 'In `Φ = B · A = BA cos θ`, `θ` is always measured from the surface **normal** `n̂` (so a field lying in the loop plane has `θ = 90°` and threads zero flux).'
    },
    sources: ['`mit-8.02t` (Ch. 10 §10.1 magnetic flux)', '`openstax-college-physics-2e` (§23.1)']
  },
  'physics-faraday-lenz': {
    key: '**Faraday:** emf = −N ΔΦ/Δt, so only a **changing** flux induces an emf. **Lenz:** the induced current opposes the change that causes it.',
    pitfall: 'Thinking the induced current always opposes the field. It opposes the **change** in flux: when the flux is falling, the induced field points the same way as the original field.',
    contrast: {
      bad: '# Large steady flux (dPhi = 0) or falling outward flux:\nemf_steady = -N * Phi               # confuses flux Phi with dPhi/dt!\nB_induced_drop = "opposes B"        # reverses Lenz when flux decreases!',
      fixed: 'emf = -N * (Phi_2 - Phi_1) / dt     # 0 V when Phi is steady!\n# When outward flux drops, induced B points OUTWARD to oppose the drop',
      why: 'Faraday\'s law responds solely to **change** `ΔΦ/Δt`, and Lenz\'s law opposes the **change**—so induced current opposes rising flux yet reinforces falling flux.'
    },
    sources: ['`openstax-college-physics-2e` (§23.2 Faraday & Lenz)', '`mit-8.02t` (Ch. 10 §10.2)']
  },
  'physics-generator-transformer': {
    key: 'A generator changes flux by **motion** and turns mechanical work into electrical energy. A transformer changes flux with an alternating current: V_s/V_p = N_s/N_p, and an ideal one conserves power.',
    pitfall: 'Thinking a step-up transformer creates energy. Raising the voltage lowers the current in the same ratio, so power in equals power out at best.',
    contrast: {
      bad: '# 12 V steady DC connected to 1:4 step-up transformer (or flux at sine peak):\nV_sec_DC = 12 * 4                   # expects 48 V DC output!\nemf_at_max_flux = "maximum"',
      fixed: 'V_sec_DC = 0                        # steady DC gives dPhi/dt = 0 -> 0 V out\nemf_at_max_flux = 0                 # dPhi/dt = 0 at peak; power P_s <= P_p',
      why: 'Transformers need **changing** core flux (`AC`, never steady `DC`) and step current down proportionally when stepping voltage up; generator emf peaks where flux crosses zero steepest, not at flux crests.'
    },
    sources: ['`openstax-college-physics-2e` (§23.5 generators & §23.7 transformers)', '`mit-8.02t` (Ch. 10–11)']
  },
  'physics-electromagnetic-waves': {
    key: 'Light and radio are electromagnetic waves: perpendicular E and B fields regenerating each other, travelling at c ≈ 3.00 × 10⁸ m/s in vacuum, with c = fλ.',
    terms: [['electromagnetic spectrum', 'radio, microwave, infrared, visible, ultraviolet, X-ray and gamma, in order of rising frequency']],
    pitfall: 'Thinking electromagnetic waves need a medium, like sound does. They cross the vacuum of space; a medium such as glass only slows them.',
    contrast: {
      bad: '# Comparing 2.45 GHz microwaves and 550 nm green light in vacuum:\nv_green > v_microwave               # thinks higher frequency travels faster!',
      fixed: 'v_vacuum = c = 3.00e8               # same vacuum speed c = f * lambda for all!\nB_peak = E_peak / c                 # transverse E perp B perp propagation',
      why: 'All electromagnetic waves share the exact same vacuum speed `c = fλ` (no material medium required); raising frequency `f` shortens wavelength `λ` proportionally while `|E| = c|B|`.'
    },
    sources: ['`mit-8.02t` (Ch. 13 plane EM waves)', '`openstax-college-physics-2e` (§24.1–§24.3)']
  },
  'physics-rotation': {
    key: 'Rotation has its own kinematics: **ω = dθ/dt** and v = ωR. For a wheel that **rolls without slipping**, the contact patch is momentarily at rest and the top moves at twice the centre’s speed.',
    terms: [['angular velocity', 'the rate of change of orientation, in radians per second'], ['rolling without slipping', 'the contact point does not slide, so v_centre = ωR']],
    pitfall: 'Giving every point of a rolling wheel the centre’s speed. The spin adds ωR backward at the bottom and forward at the top, so the speeds are 0, v and 2v.',
    contrast: {
      bad: '# Wheel centre at 6 m/s, R = 0.30 m:\nbottom = 6.0                        # "the wheel moves at 6 m/s everywhere"',
      fixed: 'omega = 6.0 / 0.30                  # 20 rad/s without slipping\nbottom = 6.0 - omega * 0.30         # 0.0 m/s: the contact patch is at rest\ntop = 6.0 + omega * 0.30            # 12.0 m/s',
      why: 'Every point has the centre’s velocity plus the spin velocity `ω × r`. At the contact point the two cancel.'
    },
    sources: ['`openstax-university-physics-1` (Ch. 10 fixed-axis rotation)']
  },
  'physics-inertia': {
    key: 'The moment of inertia is **I = ∫ r² dm**, measured from a chosen axis. It belongs to the body and the axis together, and the parallel-axis theorem I = I_cm + Md² moves it.',
    terms: [['moment of inertia', 'resistance to a change in spin about a given axis'], ['parallel-axis theorem', 'I about any axis equals I about the parallel axis through the centre of mass plus Md²']],
    pitfall: 'Quoting one moment of inertia for a whole body. The same rod has ML²/12 about its centre and ML²/3 about its end, a factor of four apart.',
    contrast: {
      bad: '# 3 kg rod, 1.2 m:\nI = 3 * 1.2 ** 2 / 12               # used for every axis',
      fixed: 'I_centre = 3 * 1.2 ** 2 / 12        # 0.36 kg m^2\nI_end = I_centre + 3 * 0.6 ** 2     # 1.44 kg m^2',
      why: 'Moving the axis changes each mass element’s distance, so the integral `∫ r² dm` changes; the parallel-axis term `Md²` accounts for the shift.'
    },
    sources: ['`openstax-university-physics-1` (Ch. 10 moment of inertia)']
  },
  'physics-angular-momentum': {
    key: '**τ = dL/dt**: torque changes angular momentum, and with no net external torque L = Iω is constant. A steady spin needs no torque.',
    terms: [['angular momentum', 'r × p summed over the body; Iω about a fixed axis'], ['conservation of angular momentum', 'L is constant when the net external torque is zero']],
    pitfall: 'Saying a spinning body needs a torque to keep spinning, or that conserving L also conserves kinetic energy. Torque changes ω, and internal work can change the energy at fixed L.',
    contrast: {
      bad: '# Skater: I from 4.0 to 1.6, spin 2 rad/s\nw2 = 2.0                            # "no torque, so spin is unchanged"',
      fixed: 'L = 4.0 * 2.0                       # conserved: 8.0\nw2 = L / 1.6                        # 5.0 rad/s',
      why: 'No external torque keeps the product `Iω` fixed, not `ω`. When `I` falls, `ω` rises by the same factor.'
    },
    sources: ['`openstax-university-physics-1` (Ch. 11 angular momentum)']
  },
  'physics-spin-axes': {
    key: 'Angular momentum is **L = Iω** with I a symmetric matrix. L is parallel to ω only along a **principal axis**, an eigenvector of I. Spin about the middle axis is unstable.',
    terms: [['inertia tensor', 'the symmetric matrix that maps angular velocity to angular momentum'], ['principal axes', 'the orthonormal eigenvectors of the inertia tensor']],
    pitfall: 'Using a single moment of inertia for a body that is not spinning about a principal axis. L = Iω then tilts away from ω, and the axis wobbles.',
    contrast: {
      bad: '# I = diag(2, 5, 6), w = (1, 1, 0):\nL = [5 * 1, 5 * 1, 0]                # one number for I',
      fixed: 'L = [2 * 1, 5 * 1, 6 * 0]            # (2, 5, 0): each axis has its own moment',
      why: 'In the principal frame each component of ω is scaled by its own principal moment, so unequal moments turn L away from ω.'
    },
    sources: ['`openstax-university-physics-1` (Ch. 11 angular momentum)']
  },
  'physics-shm-ode': {
    key: 'A spring obeys **x″ = −ω₀²x**, with ω₀ = √(k/m). Its solutions form a two-dimensional space fixed by the starting position and velocity, and the **period contains no amplitude**.',
    terms: [['angular frequency', 'ω₀ = √(k/m), in radians per second'], ['amplitude', 'A = √(x₀² + (v₀/ω₀)²), set by the starting position and velocity together']],
    pitfall: 'Taking the starting displacement to be the amplitude. A push at the start adds to the swing, and the amplitude is √(x₀² + (v₀/ω₀)²).',
    contrast: {
      bad: '# x0 = 0.02 m, v0 = 0.3 m/s, w = 20 rad/s:\nA = 0.02                           # "it was pulled to 2 cm"',
      fixed: 'import math\nA = math.hypot(0.02, 0.3 / 20)      # 0.025 m: the push adds to the swing',
      why: 'Position and velocity are two coordinates of one point in the solution space, and the amplitude is its length in the (x, v/ω₀) plane.'
    },
    sources: ['`openstax-university-physics-1` (Ch. 15 oscillations)']
  },
  'physics-damped-motion': {
    key: 'Damping adds the term **2γx′**. The roots of the characteristic equation decide the regime, and the fastest nonoscillating return from a displacement released at rest is at **critical damping**, c = 2√(mk).',
    terms: [['critical damping', 'the borderline between ringing and creeping, with a double root'], ['quality factor', 'Q = ω₀/(2γ), approximately the phase advance in radians per e-fold of energy for weak damping']],
    pitfall: 'Believing more damping always settles faster. Beyond the critical value the slow root moves toward zero and the mass creeps.',
    contrast: {
      bad: '# m = 2, k = 50:\nc_best = 1000                      # "strongest damper wins"',
      fixed: 'import math\nc_best = 2 * math.sqrt(2 * 50)       # 20 kg/s, the critical value',
      why: 'The characteristic equation has a double root only at c = 2√(mk), the fastest nonoscillating choice for a release from rest.'
    },
    sources: ['`openstax-university-physics-1` (Ch. 15 damped oscillations)']
  },
  'physics-driven-resonance': {
    key: 'With positive damping a sinusoidally driven oscillator settles into **motion at the driver’s frequency**, with amplitude A = (F₀/m)/√((ω₀² − ω²)² + (2γω)²). Power peaks at ω₀ with lag 90°. The displacement peak lies lower, at zero for γ ≥ ω₀/√2.',
    terms: [['steady state', 'the response left after the transient has decayed'], ['resonance', 'the large response when the driver’s frequency is close to the natural frequency']],
    pitfall: 'Expecting a driven system to vibrate at its own natural frequency. Free ringing occurs only for γ < ω₀, at √(ω₀² − γ²), and dies away.',
    contrast: {
      bad: '# natural 10 rad/s, driven at 8 rad/s:\nfrequency = 10                     # "it keeps its own frequency"',
      fixed: 'frequency = 8                      # the steady response follows the driver',
      why: 'The general solution is a decaying free transient plus a steady response at the driver’s frequency.'
    },
    sources: ['`openstax-university-physics-1` (Ch. 15 forced oscillations)']
  },
  'physics-pendulum-limits': {
    key: 'A pendulum obeys **θ″ = −(g/L) sin θ**. Replacing sin θ by θ gives the spring’s equation, but the **period grows with amplitude** once the swing is large.',
    terms: [['linearisation', 'replacing a force law by its first-order Taylor term near an equilibrium'], ['separatrix', 'the energy curve that divides swinging from going over the top']],
    pitfall: 'Using 2π√(L/g) for every swing. On a rigid rod the period is about 7 % longer at 60° and 37 % longer at 120° than the small-swing prediction.',
    contrast: {
      bad: '# 1.0 m pendulum released from 120°:\nT = 2 * math.pi * math.sqrt(1.0 / 9.8)    # 2.007 s, small-angle value',
      fixed: '# step theta_ddot = -(g / L) sin(theta) in a loop:\nT = 2.7555                                # measured, a 37 % longer period',
      why: 'sin θ falls below θ at large angles, so the restoring force is weaker than the linear one and the swing takes longer.'
    },
    sources: ['`openstax-university-physics-1` (Ch. 15 pendulums)']
  },
  'physics-two-masses': {
    key: 'Coupled masses obey **M x″ = −K x**. A **normal mode** moves at one frequency with a fixed shape, found from **K φ = ω² M φ**, and pulling one block sets **both** modes going.',
    terms: [['normal mode', 'a pattern in which every mass moves at the same frequency with a fixed shape'], ['coupling', 'the spring or force that lets one mass change the other’s motion, and puts off-diagonal terms in K']],
    pitfall: 'Expecting each block to keep the frequency it has alone. The mode frequencies come from the whole matrix, so 100 N/m wall springs and a 150 N/m coupling give 10 and 20 rad/s, and a single block alone is 10.',
    contrast: {
      bad: '# k = 100, kc = 150, m = 1:\nw = (k / m) ** 0.5                 # 10 rad/s for both blocks',
      fixed: 'w_in = (100 / 1) ** 0.5               # 10: coupling spring not stretched\nw_out = ((100 + 2 * 150) / 1) ** 0.5   # 20: coupling stretched twice as much',
      why: 'Adding and subtracting the two equations uncouples them, and each combination is an ordinary oscillator with its own frequency.'
    },
    sources: ['`mit-8.03sc` (coupled oscillators)']
  },
  'physics-mode-expansion': {
    key: 'A start splits into modes with the **mass-weighted projection** cᵢ = ⟨φᵢ, x₀⟩ / ⟨φᵢ, φᵢ⟩, where ⟨a, b⟩ = aᵀM b. Modes of different frequency are perpendicular **in that product**.',
    terms: [['mass-weighted dot product', 'aᵀM b, the inner product the kinetic energy defines'], ['mode amplitude', 'the coefficient cᵢ of a mode shape in the starting displacement']],
    pitfall: 'Using the ordinary dot product when the masses differ. For masses 1 and 2 kg and modes (1, 1) and (2, −1) it gives 0.015 and 0.012 m and rebuilds (0.039, 0.003) m instead of (0.03, 0).',
    contrast: {
      bad: 'phi = (1, 1); x0 = (0.03, 0)\nc = (phi[0] * x0[0] + phi[1] * x0[1]) / (phi[0] ** 2 + phi[1] ** 2)   # 0.015',
      fixed: 'M = (1, 2)\nc = sum(M[i] * phi[i] * x0[i] for i in range(2)) / sum(M[i] * phi[i] ** 2 for i in range(2))   # 0.01',
      why: 'Two eigenvectors of K φ = λ M φ with different λ satisfy φ₁ᵀMφ₂ = 0, so the mass matrix belongs in the projection.'
    },
    sources: ['`mit-8.03sc` (coupled oscillators)']
  },
  'physics-molecule-modes': {
    key: 'A system with no wall has a **zero mode**: shifting every mass together stretches no spring, so **K φ = 0**. The other modes are vibrations that keep the **centre of mass** fixed.',
    terms: [['zero mode', 'a normal mode of frequency zero: free motion of the whole system'], ['centre-of-mass constraint', 'Σ mᵢφᵢ = 0 for every vibration of a free system']],
    pitfall: 'Treating every normal mode as a vibration, and a zero eigenvalue as an error. For a free molecule one zero mode per direction of translation is expected.',
    contrast: {
      bad: '# masses (2, 1, 2), springs 50 N/m:\nmodes = [5.0, 11.18]               # "three atoms, but only two vibrations, so one mode is missing"',
      fixed: 'modes = [5.0, 11.18, 0.0]          # the third is (1, 1, 1): the molecule sliding, no spring stretched',
      why: 'N masses give N modes. The zero mode is the motion of the centre of mass, and its amplitude 0.004 m is the part of a pull that moves the whole molecule.'
    },
    sources: ['`mit-8.03sc` (coupled oscillators)']
  },
  'physics-chain-limit': {
    key: 'A chain of N masses has modes **ωₙ = 2√(k/m) sin(nπ/(2(N + 1)))**. Low modes match a string, **high modes fall below equal steps**, and no mode exceeds 2√(k/m).',
    terms: [['dispersion', 'the dependence of wave speed on wavelength'], ['cutoff frequency', 'the highest frequency a lattice can carry, 2√(k/m) for this chain']],
    pitfall: 'Assuming the overtones of a chain are whole-number multiples of its fundamental. For five masses the fifth mode is 3.7 times the first, not 5.',
    contrast: {
      bad: 'N = 5; w1 = 5.18\nw5 = 5 * w1                        # 25.9 rad/s, above the ceiling of 20',
      fixed: 'import math\nw5 = 2 * 10 * math.sin(5 * math.pi / 12)   # 19.32 rad/s',
      why: 'sin x is smaller than x, so the chain falls below the straight line of a string, and it can never pass 2√(k/m).'
    },
    sources: ['`mit-8.03sc` (coupled oscillators)']
  },
  'physics-string-equation': {
    key: 'A stretched string obeys **μ ∂²y/∂t² = T ∂²y/∂x²**, so waves travel at **c = √(T/μ)**. A shape released from rest splits into two halves moving opposite ways.',
    terms: [['wave equation', 'acceleration of each piece is proportional to the curvature there'], ['Courant number', 'c Δt/Δx, which must not exceed 1 in a stepping calculation']],
    pitfall: 'Expecting a released bump to travel one way whole. With no starting velocity it divides equally.',
    contrast: {
      bad: '# c = 20 m/s, after 0.03 s:\ny = bump(x - 20 * 0.03)              # "it moves right"',
      fixed: 'y = (bump(x - 0.6) + bump(x + 0.6)) / 2',
      why: 'The solution is f(x − ct) + g(x + ct), and zero starting velocity forces f = g = half the shape.'
    },
    sources: ['`mit-8.03sc` (Georgi, section 6.1)']
  },
  'physics-reflect-transmit': {
    key: 'At a junction the height and the slope are continuous: **r = (c₂ − c₁)/(c₂ + c₁)**, **t = 2c₂/(c₁ + c₂)**. Energy fractions are r² and (c₁/c₂)t², and they add to 1.',
    terms: [['reflection factor', 'reflected height divided by incoming height, negative for an inverted echo'], ['matched', 'no change in the medium, so nothing is reflected']],
    pitfall: 'Treating height fractions as energy fractions. A transmitted pulse can be taller than the incoming one and still carry less energy.',
    contrast: {
      bad: '# t = 4/3:\nenergy_onward = t ** 2               # 178 %, impossible',
      fixed: 'energy_onward = c1 / c2 * t ** 2     # 8/9 when c2 = 2 * c1',
      why: 'At equal tension the power in a wave is proportional to height² divided by the speed.'
    },
    sources: ['`mit-8.03sc` (Georgi, sections 9.1.2–9.1.5)']
  },
  'physics-string-fourier': {
    key: 'A plucked string is a sum of modes with **bₙ = (2/L)∫ y sin(nπx/L) dx**. A mode with a **node at the pluck point is absent**.',
    terms: [['Fourier coefficient', 'the projection of a shape on one sine mode'], ['harmonic', 'a mode whose frequency is a whole multiple of the lowest']],
    pitfall: 'Believing the pluck point only changes loudness. It decides which harmonics are present.',
    contrast: {
      bad: '# pluck at L/5:\nharmonics = [1, 2, 3, 4, 5, 6]       # "all present"',
      fixed: 'harmonics = [n for n in range(1, 7) if n % 5 != 0]   # 5 is missing',
      why: 'sin(nπp/L) is zero when n is a multiple of 5 and p = L/5.'
    },
    sources: ['`mit-8.03sc` (Georgi, section 6.2)']
  },
  'physics-dispersion': {
    key: 'Crests move at **ω/k** and a group of waves, with its energy, at **dω/dk**. On deep water the group moves at half the crest speed.',
    terms: [['phase velocity', 'ω/k, the speed of a single crest'], ['group velocity', 'dω/dk, the speed of the envelope']],
    pitfall: 'Using the crest speed for the travel time of a wave group in a dispersive medium.',
    contrast: {
      bad: '# 100 m swell, 1000 km:\nhours = 1000e3 / 12.49 / 3600        # 22 h',
      fixed: 'hours = 1000e3 / (12.49 / 2) / 3600   # 44.5 h',
      why: 'ω = √(gk) gives dω/dk = ω/(2k).'
    },
    sources: ['`mit-8.03sc` (Georgi, sections 10.2 and 11.5)']
  }
}
