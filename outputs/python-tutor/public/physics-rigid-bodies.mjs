import { choice, practice } from './studio-defs.mjs'

// Rigid bodies (Physics P1a, 2026-12-10): rotation, the moment of inertia as an integral, angular momentum, and
// the inertia tensor with its principal axes. The tensor's mathematics is taught in Maths for physics
// (mp-lin-symmetric, mp-lin-principal-axes); this chapter uses it. Numbers in every run were computed in Python.
const id = 'physics-rigid-bodies'

export const rodTask = practice('physics-rod-release', id, 'independent', 'Release a rod from rest', {
  objective: 'physics-angular-momentum', physicsWritten: true, format: 'integer-list', accepted: ['[3,30,10]'], solution: '[3, 30, 10]',
  prompt: 'A uniform rod of mass 4 kg and length 1.5 m is pinned at one end and held horizontal, then released from rest. Use g = 10 m/s². In order, give the moment of inertia about the pin in kg·m², the torque about the pin at the instant of release in N·m, and the angular acceleration at that instant in rad/s². Draw the weight at the rod’s centre before you start.',
  reflection: 'Optional reasoning, saved with your draft. Which of the three numbers would change if you pinned the rod at its centre instead, and by what factor?',
  category: 'axis-and-torque', hints: ['The moment of inertia depends on the axis. Use the rod-about-an-end result, derived from an integral in the previous part.', 'The weight acts at the centre, 0.75 m from the pin, and is perpendicular to the rod at release.'],
  explanation: 'About the end, I = ML²/3 = 4 × 2.25 / 3 = 3 kg·m². The weight 40 N acts 0.75 m from the pin and is perpendicular to the rod, so τ = 30 N·m. Then α = τ/I = 10 rad/s². The free end therefore starts with acceleration 15 m/s², more than g.'
})

export const rigidBodiesUnit = {
  id, title: 'Rotation, angular momentum and rigid bodies',
  intro: 'Describe rotation with calculus, build the moment of inertia from an integral, apply torque and angular momentum, and use the inertia tensor to predict when a body’s spin axis and its angular momentum disagree.',
  before: 'Bring derivatives and integrals (Maths for physics, derivative rules and the fundamental theorem), the cross product and orthonormal bases (Maths for physics, dot and cross products), and signed torque from the previous chapter. The last part also uses the symmetric-matrix and principal-axes lessons.',
  practice: rodTask.id,
  parts: [
    {
      id: 'physics-rotation', title: 'Describe rotation, and find which part of a rolling wheel is at rest',
      lesson: [
        'A wheel of radius 0.30 m rolls along a road with its centre moving at 6 m/s. Predict the speed of three points on it, measured by someone standing on the road: the point touching the road, the centre, and the highest point.',
        'The centre moves at 6 m/s. The wheel also spins, and if it does not slip it spins at ω = v/R = 6 / 0.30 = 20 rad/s. A point at the rim moves with the centre and also circles it at ωR = 6 m/s. At the top the two velocities add: 12 m/s. At the bottom they cancel: 0 m/s. The patch of tyre touching the road is momentarily at rest, which is exactly what “not slipping” means.',
        'Now let the wheel spin at only 10 rad/s while the centre still moves at 6 m/s. The bottom point moves at 6 − 3 = 3 m/s forward, and the wheel skids. The condition v = ωR is not a law. It is the constraint that decides whether the contact point slides.'
      ],
      prose: [
        'Orientation is an angle θ(t). The angular velocity is its derivative, ω = dθ/dt, and the angular acceleration is α = dω/dt. If α is constant, the same integration steps that gave the constant-acceleration formulas give ω = ω₀ + αt and θ = θ₀ + ω₀t + αt²/2. Angles are measured in radians, so that an arc length is s = Rθ and a rim speed is v = ωR.',
        'Rotation has a direction as well as a size. Treat ω as a vector along the axis, with the sign given by the right-hand rule. A point at position r from the axis then moves with velocity v = ω × r. For a wheel turning about z with ω = (0, 0, ω), a point at r = (x, y, 0) has velocity ω(−y, x, 0). This is the first place the cross product is used as a tool rather than a definition.',
        'For rolling, add the translation of the centre. Every point has velocity v_centre + ω × r_from_centre. Setting the bottom point’s velocity to zero gives v_centre = ωR. The instantaneous axis of rotation then sits at the contact patch, so every point moves perpendicular to its line to the contact point, at a speed proportional to that distance.'
      ],
      math: ['ω = dθ/dt,   α = dω/dt,   v = ωR for a point at distance R from the axis', 'v_point = v_centre + ω × r,   rolling without slipping: v_centre = ωR'],
      worked: ['A wheel has R = 0.30 m and v_centre = 6 m/s. Find ω without slipping, and the speeds of the top and bottom points.', 'ω = 6 / 0.30 = 20 rad/s. Top: 6 + 20(0.30) = 12 m/s. Bottom: 6 − 20(0.30) = 0 m/s.'],
      check: ['A wheel rolls without slipping with its centre moving at 4 m/s. How fast does the point touching the ground move, relative to the ground?', ['4 m/s forward, the same as the centre', '0 m/s', '8 m/s forward'], 1, 'The spin velocity of the contact point is equal and opposite to the centre’s velocity, so they cancel. Not slipping means the contact point is at rest.'],
      mistakes: {
        0: '4 m/s is the centre’s speed. The contact point also moves backward relative to the centre at ωR = 4 m/s, so the two cancel and the point is momentarily at rest.',
        2: '8 m/s is the speed of the top point, where the spin velocity points the same way as the centre’s velocity. At the bottom they point opposite ways.'
      },
      teaching: {
        predict: 'Before running the code, predict the speed of the bottom point when the wheel spins at 20 rad/s and when it spins at only 10 rad/s, with the centre at 6 m/s.',
        columns: ['Case', 'Spin ω (rad/s)', 'Bottom point (m/s)', 'Top point (m/s)'],
        rows: [['Rolling without slipping', '20', '0', '12'], ['Spinning too slowly (skids)', '10', '3', '9']],
        experiment: {
          prompt: 'Compare a rolling wheel with one that skids.',
          inputs: [
            { id: 'rolling-vs-skid', label: 'R = 0.30 m, centre at 6 m/s; spin 20 and 10 rad/s', code: 'R = 0.30\nv = 6.0\nfor label, omega in [("rolling", 20), ("slipping", 10)]:\n    print(label, omega, round(v - omega * R, 2), round(v + omega * R, 2))', observed: 'rolling 20 0.0 12.0\nslipping 10 3.0 9.0', explanation: 'The bottom point speed is v − ωR. It is zero exactly when v = ωR; at 10 rad/s the wheel skids at 3 m/s.' },
            { id: 'rolling-speeds', label: 'Rolling without slipping at 3, 6 and 12 m/s', code: 'R = 0.30\nfor v in [3.0, 6.0, 12.0]:\n    omega = v / R\n    print(v, round(omega, 2), round(v + omega * R, 2))', observed: '3.0 10.0 6.0\n6.0 20.0 12.0\n12.0 40.0 24.0', explanation: 'The spin rate grows in proportion to the speed, ω = v/R, and the top point always moves at exactly twice the centre’s speed.' }
          ]
        },
        reflection: { question: 'A bicycle wheel rolls without slipping. Which part of the tyre is moving fastest relative to the road, and why does mud fly off the top?', answer: 'The top of the tyre moves at twice the speed of the bicycle. The top point has the largest distance from the contact patch, and its speed is proportional to that distance.' }
      },
      margin: { title: 'Why the rim has the same speed as the road', text: 'Without slipping, a wheel that turns through an angle θ lays out an arc length Rθ on the road. Differentiating both sides in time gives v_centre = ωR, so the rolling constraint is just the derivative of arc length against angle.', source: ['OpenStax · University Physics Volume 1, Chapter 10, Fixed-Axis Rotation', 'https://openstax.org/books/university-physics-volume-1/pages/10-introduction'] },
      source: ['OpenStax · University Physics Volume 1, Chapter 10, Fixed-Axis Rotation', 'https://openstax.org/books/university-physics-volume-1/pages/10-introduction']
    },
    {
      id: 'physics-inertia', title: 'Build the moment of inertia from an integral',
      lesson: [
        'Two rods have the same mass and length. You spin one about its centre and the other about one end, using the same twist. Which is harder to start turning, and by what factor?',
        'Cut a rod of mass M and length L into n slices. Each slice has mass M/n and sits at distance x from the axis. Add up (M/n)x² for every slice. As n grows, the sum settles on 0.36 kg·m² for a 3 kg, 1.2 m rod about its centre and 1.44 kg·m² about one end, which is four times as large. The same rod resists turning four times more about its end, because more of its mass is far from the axis.',
        'The sum is a Riemann sum for an integral. Mass far from the axis counts as the square of its distance, so the moment of inertia is a property of the body and the axis together, never of the body alone.'
      ],
      prose: [
        'For a body made of small masses, I = Σ mᵢrᵢ² where rᵢ is the perpendicular distance to the axis. In the continuum limit this becomes I = ∫ r² dm. For a uniform rod with linear density λ = M/L, dm = λ dx and I about the centre is ∫ from −L/2 to L/2 of λx² dx = ML²/12. About one end it is ∫ from 0 to L of λx² dx = ML²/3.',
        'The parallel-axis theorem relates two parallel axes. If the axis through the centre of mass gives I_cm, an axis a distance d away gives I = I_cm + Md². For the rod, ML²/12 + M(L/2)² = ML²/3, which agrees with the integral. It also says that the centre of mass gives the smallest moment among parallel axes.',
        'The moment of inertia plays the role of mass in rotation. The same torque produces an angular acceleration α = τ/I, so a body with mass spread far from the axis responds slowly. Solid and hollow cylinders with the same mass and radius have different I, which is why they roll down a ramp at different rates in the next part.'
      ],
      math: ['I = Σ mᵢrᵢ²  →  I = ∫ r² dm', 'Uniform rod: I_centre = ML²/12,   I_end = ML²/3,   parallel axis I = I_cm + Md²'],
      worked: ['A 3 kg rod is 1.2 m long. Find I about its centre and about one end, and check the end value with the parallel-axis theorem.', 'I_centre = 3(1.44)/12 = 0.36 kg·m². I_end = 3(1.44)/3 = 1.44 kg·m². Check: 0.36 + 3(0.6)² = 0.36 + 1.08 = 1.44.'],
      check: ['A rod has I = 0.36 kg·m² about its centre and mass 3 kg. What is its moment of inertia about a parallel axis through one end, 0.6 m from the centre?', ['0.36 kg·m², because the mass is unchanged', '1.08 kg·m²', '1.44 kg·m²'], 2, 'Use I = I_cm + Md² = 0.36 + 3(0.6)² = 1.44 kg·m².'],
      mistakes: {
        0: 'Mass is unchanged but its distances from the axis are not. Moving the axis to the end adds Md² to the moment of inertia.',
        1: '1.08 is the Md² term alone. The parallel-axis theorem adds it to I_cm = 0.36, giving 1.44.'
      },
      teaching: {
        predict: 'Before running the sums, predict how the sum for the rod about its end compares with the exact ML²/3 as the number of slices grows. Is the sum with 4 slices too low or too high?',
        columns: ['Slices n', 'I about end (kg·m²)', 'I about centre (kg·m²)', 'Centre + Md² (kg·m²)'],
        rows: [['2', '1.35', '0.27', '1.35'], ['4', '1.4175', '0.3375', '1.4175'], ['100', '1.44', '0.36', '1.44']],
        experiment: {
          prompt: 'Sum m r² over midpoint slices of a 3 kg, 1.2 m rod and compare with ML²/3 and ML²/12.',
          inputs: [
            { id: 'slice-sums', label: 'Midpoint sums for 2, 4 and 100 slices', code: 'M = 3\nL = 1.2\nfor n in [2, 4, 100]:\n    dm = M / n\n    w = L / n\n    end = sum(dm * ((i + 0.5) * w) ** 2 for i in range(n))\n    cen = sum(dm * ((i + 0.5) * w - L / 2) ** 2 for i in range(n))\n    print(n, round(end, 4), round(cen, 4), round(cen + M * (L / 2) ** 2, 4))', observed: '2 1.35 0.27 1.35\n4 1.4175 0.3375 1.4175\n100 1.44 0.36 1.44', explanation: 'The end sum climbs toward ML²/3 = 1.44 as the slices thin, and the midpoint sum is already too low at 4 slices. The last column, I_centre + Md², matches the end sum at every n, so the parallel-axis theorem holds for the sums themselves.' },
            { id: 'axis-sweep', label: 'Slide the axis from the centre to the end; torque 3.6 N·m', code: 'for d in [0, 0.15, 0.3, 0.45, 0.6]:\n    I = 0.36 + 3 * d ** 2\n    print(d, round(I, 4), round(3.6 / I, 3))', observed: '0 0.36 10.0\n0.15 0.4275 8.421\n0.3 0.63 5.714\n0.45 0.9675 3.721\n0.6 1.44 2.5', explanation: 'I grows as d², so the same torque gives an angular acceleration that falls from 10 to 2.5 rad/s² between the centre and the end.' }
          ]
        },
        reflection: { question: 'Why is I about the centre the smallest of all parallel axes?', answer: 'I = I_cm + Md² and Md² is never negative, so moving the axis away from the centre of mass can only increase the moment of inertia.' }
      },
      source: ['OpenStax · University Physics Volume 1, Chapter 10, Moment of Inertia and Rotational Kinetic Energy', 'https://openstax.org/books/university-physics-volume-1/pages/10-introduction']
    },
    {
      id: 'physics-angular-momentum', title: 'Apply torque and angular momentum to spin and roll',
      lesson: [
        'A skater spins at 2 rad/s with arms out, then pulls them in so that the moment of inertia drops from 4.0 to 1.6 kg·m². Predict the new spin rate, and whether the kinetic energy changes.',
        'No external torque acts about the vertical axis, so the angular momentum L = Iω = 4.0 × 2 = 8 kg·m²/s stays put. Then ω = 8 / 1.6 = 5 rad/s. The kinetic energy goes from ½(4.0)(2)² = 8 J to ½(1.6)(5)² = 20 J. The extra 12 J comes from the skater’s muscles pulling the arms inward against the need to keep circling.',
        'The same bookkeeping explains why a solid cylinder beats a hoop down a ramp. Rolling shares the energy mgh between the centre’s motion and the spin. A body whose mass is far from the axis puts more of the energy into spin and therefore moves more slowly.'
      ],
      prose: [
        'For a point mass, angular momentum about a point is L = r × p. Differentiating gives dL/dt = r × F = τ, so the net torque is the rate of change of angular momentum. For rotation about a fixed axis, L = Iω and τ = I dω/dt = Iα. If the net external torque is zero, L is constant. This holds for any internal rearrangement, and it is independent of whether kinetic energy is conserved.',
        'A body that is already spinning needs no torque to keep spinning. Torque changes ω; it does not sustain it. This is Newton’s first law for rotation. A flywheel with friction at its axle slows because the friction torque opposes ω, not because a torque is needed to keep it turning.',
        'For rolling without slipping the total kinetic energy is ½Mv² + ½Iω², and ω = v/R. For a body with I = kMR² this is ½Mv²(1 + k). Dropping through height h from rest gives v = √(2gh/(1 + k)). A sliding block has k = 0, a solid disc k = 1/2 and a hoop k = 1, so the order of finishing is block, disc, hoop. Mass and radius cancel, so only the shape matters.'
      ],
      math: ['τ = dL/dt,   L = Iω (fixed axis),   τ_net = 0 ⇒ L constant', 'Rolling from rest through h: v = √(2gh / (1 + k)),   I = kMR²'],
      worked: ['A solid disc (k = 1/2) rolls from rest down a drop of h = 1.2 m. Use g = 10 m/s². Find its speed at the bottom.', 'v² = 2(10)(1.2)/(1 + 0.5) = 24/1.5 = 16, so v = 4 m/s. A sliding block would reach √24 ≈ 4.9 m/s and a hoop √12 ≈ 3.5 m/s.'],
      check: ['A spinning skater pulls in her arms so that her moment of inertia drops. Which statement is correct?', ['Her angular momentum is unchanged and her spin rate rises', 'Her spin rate is unchanged because no torque acts', 'Her angular momentum rises because her spin rate rises'], 0, 'No external torque acts, so L = Iω is constant. If I falls, ω must rise by the same factor.'],
      mistakes: {
        1: 'No external torque means L = Iω is constant, not ω. When I changes, ω changes to keep the product fixed.',
        2: 'The product Iω does not change. The spin rate rises because I fell, and angular momentum stays the same.'
      },
      teaching: {
        predict: 'Before running the code, predict the order in which a sliding block, a solid disc and a hoop reach the bottom of the same 1.2 m drop.',
        columns: ['Body', 'k = I/(MR²)', 'Speed at the bottom (m/s)', 'Fraction of energy in spin'],
        rows: [['Sliding block', '0', '4.9', '0'], ['Solid disc', '1/2', '4.0', '1/3'], ['Hoop', '1', '3.46', '1/2']],
        experiment: {
          prompt: 'Compute the bottom speed for three bodies, then check the skater’s energy.',
          inputs: [
            { id: 'ramp-race', label: 'Block, disc and hoop through h = 1.2 m', code: 'import math\ng = 10\nh = 1.2\nfor name, k in [("slide", 0), ("disc", 0.5), ("hoop", 1)]:\n    print(name, round(math.sqrt(2 * g * h / (1 + k)), 2))', observed: 'slide 4.9\ndisc 4.0\nhoop 3.46', explanation: 'Only k matters. A larger k sends more of the energy into spin, so less is left for the speed of the centre.' },
            { id: 'skater', label: 'Pull in the arms: I from 4.0 to 1.6, ω from 2 rad/s', code: 'I1, w1, I2 = 4.0, 2.0, 1.6\nL = I1 * w1\nw2 = L / I2\nprint(L, w2, 0.5 * I1 * w1 ** 2, 0.5 * I2 * w2 ** 2)', observed: '8.0 5.0 8.0 20.0', explanation: 'L is kept, so ω rises to 5 rad/s. The kinetic energy rises from 8 J to 20 J because internal work pulls the arms in.' }
          ]
        },
        reflection: { question: 'Angular momentum is conserved when the skater pulls her arms in, but kinetic energy is not. Where does the extra 12 J come from?', answer: 'From the work her muscles do pulling her arms inward against the tension needed to keep them circling. That work is internal, so it changes the kinetic energy without any external torque and without changing L.' }
      },
      source: ['OpenStax · University Physics Volume 1, Chapter 11, Angular Momentum', 'https://openstax.org/books/university-physics-volume-1/pages/11-introduction']
    },
    {
      id: 'physics-spin-axes', title: 'Use the inertia tensor to find when angular momentum and spin disagree',
      lesson: [
        'A body has the inertia tensor I = [[8, −2, 0], [−2, 8, 0], [0, 0, 4]] kg·m². It spins with ω = (1, 0, 0) rad/s. Predict whether its angular momentum points along ω.',
        'Multiply: L = Iω = (8, −2, 0). That vector is tilted 14° away from ω. Try ω = (1, 1, 0) and you get L = (6, 6, 0), which is exactly 6ω. Try ω = (0, 0, 1) and you get L = 4ω. Along some directions the tensor only scales the spin. Along all others it also turns it.',
        'Those special directions are the eigenvectors of the symmetric matrix I, the principal axes. Spin about a principal axis gives L parallel to ω and an axis that needs no torque to stay fixed. Spin about any other axis gives a changing L direction in the body, and the body wobbles.'
      ],
      prose: [
        'For a rotating rigid body the angular momentum is L = Iω, where I is the inertia tensor, a symmetric 3 × 3 matrix whose entries are integrals of the mass distribution: I_xx = ∫(y² + z²)dm and I_xy = −∫xy dm, with the others following the same pattern. Maths for physics shows why a symmetric real matrix has orthonormal eigenvectors. Those eigenvectors are the principal axes, and the eigenvalues I₁, I₂, I₃ are the principal moments.',
        'In the basis of principal axes the tensor is diagonal, so L = (I₁ω₁, I₂ω₂, I₃ω₃). The kinetic energy is ½ ω·Iω = ½(I₁ω₁² + I₂ω₂² + I₃ω₃²). If ω has components along more than one axis with unequal moments, L and ω are not parallel. This is a statement about the body’s geometry: an axis can be dynamically balanced or not, the way a car wheel is balanced.',
        'With no external torque L is fixed in space, but in the body’s own frame it obeys Euler’s equations, I₁ω̇₁ = (I₂ − I₃)ω₂ω₃ and the two cyclic permutations. Linearising about a spin along axis 1 gives a perturbation that oscillates when I₁ is the largest or smallest moment, and grows exponentially when I₁ is the middle moment. This is why a tennis racket flips when spun about the axis with the middle moment.'
      ],
      math: ['L = Iω;   principal axes are the orthonormal eigenvectors of I, with I eᵢ = Iᵢ eᵢ', 'Euler: I₁ω̇₁ = (I₂ − I₃)ω₂ω₃ (and cyclic), stable spin only about the largest or smallest principal moment'],
      worked: ['For I = [[8, −2, 0], [−2, 8, 0], [0, 0, 4]], find L for ω = (1, 1, 0) and decide whether (1, 1, 0) is a principal axis.', 'L = (8 − 2, −2 + 8, 0) = (6, 6, 0) = 6ω. L is parallel to ω, so (1, 1, 0) is an eigenvector with principal moment 6 kg·m².'],
      check: ['A body spins about an axis that is not a principal axis. Which statement is correct?', ['L is parallel to ω', 'L is not parallel to ω, so the axis wobbles without an applied torque', 'L is zero'], 1, 'Off the principal axes, Iω is not a multiple of ω, so L and ω point in different directions and the body’s axis moves.'],
      mistakes: {
        0: 'L = Iω is parallel to ω only for an eigenvector of I. In general the tensor rotates the vector as well as scaling it.',
        2: 'L = Iω is zero only if ω is zero, because I is invertible for a real body.'
      },
      teaching: {
        predict: 'Before running the code, predict the angle between L and ω for ω = (1, 0, 0), and whether any of the four directions in the table gives exactly zero.',
        columns: ['ω (rad/s)', 'L = Iω (kg·m²/s)', 'Angle between L and ω'],
        rows: [['(1, 0, 0)', '(8, −2, 0)', '14.0°'], ['(1, 1, 0)', '(6, 6, 0)', '0.0°'], ['(0, 0, 1)', '(0, 0, 4)', '0.0°'], ['(1, 1, 1)', '(6, 6, 4)', '10.0°']],
        experiment: {
          prompt: 'Find L and its angle to ω for four spins, then spin the body about each principal axis with a small disturbance.',
          inputs: [
            { id: 'tensor-angles', label: 'L = Iω and the angle from ω for four spins', code: 'import math\nI = [[8, -2, 0], [-2, 8, 0], [0, 0, 4]]\n\ndef mul(A, x):\n    return [sum(A[i][j] * x[j] for j in range(3)) for i in range(3)]\n\ndef dot(a, b):\n    return sum(p * q for p, q in zip(a, b))\n\nfor w in ([1, 0, 0], [1, 1, 0], [0, 0, 1], [1, 1, 1]):\n    L = mul(I, w)\n    cosine = dot(L, w) / math.sqrt(dot(L, L) * dot(w, w))\n    print(w, L, round(math.degrees(math.acos(min(1, cosine))), 1))', observed: '[1, 0, 0] [8, -2, 0] 14.0\n[1, 1, 0] [6, 6, 0] 0.0\n[0, 0, 1] [0, 0, 4] 0.0\n[1, 1, 1] [6, 6, 4] 10.0', explanation: 'Only the eigenvectors (1, 1, 0) and (0, 0, 1) give L parallel to ω. Other directions are tilted.' },
            { id: 'free-spin', label: 'Spin about each principal axis with a 0.01 rad/s disturbance (I = 4, 6, 10)', code: 'I1, I2, I3 = 4.0, 6.0, 10.0\n\ndef f(w):\n    a, b, c = w\n    return [(I2 - I3) * b * c / I1, (I3 - I1) * c * a / I2, (I1 - I2) * a * b / I3]\n\ndef step(w, dt):\n    k1 = f(w)\n    k2 = f([w[i] + dt / 2 * k1[i] for i in range(3)])\n    k3 = f([w[i] + dt / 2 * k2[i] for i in range(3)])\n    k4 = f([w[i] + dt * k3[i] for i in range(3)])\n    return [w[i] + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(3)]\n\nfor axis, name in [(0, "smallest"), (1, "middle"), (2, "largest")]:\n    w = [0.01, 0.01, 0.01]\n    w[axis] = 5.0\n    peak = 0\n    for _ in range(4000):\n        w = step(w, 0.005)\n        peak = max(peak, max(abs(w[i]) for i in range(3) if i != axis))\n    print(name, round(peak, 2))', observed: 'smallest 0.02\nmiddle 5.0\nlargest 0.01', explanation: 'The disturbance stays tiny about the smallest and largest axes and grows to the size of the spin about the middle axis.' }
          ]
        },
        reflection: { question: 'Why can a spacecraft spin stably about its long axis only if energy is not slowly lost inside it?', answer: 'The long axis of a rod-like body has the smallest moment, a maximum-energy-per-angular-momentum state. Internal energy loss lowers the kinetic energy at fixed L, and that drives the spin toward the axis with the largest moment, so a spin about the smallest axis eventually tumbles.' }
      },
      margin: { title: 'Euler’s equations for a free body', text: 'Leonhard Euler published the equations for the rotation of a free rigid body in his treatise on the motion of solid bodies, written around 1760 and printed in 1765. The three-equation form above is what you integrated in the free-spin run.', source: ['Euler · Theoria motus corporum solidorum seu rigidorum (E289), Euler Archive', 'https://scholarlycommons.pacific.edu/euler-works/289/'] },
      source: ['OpenStax · University Physics Volume 1, Chapter 11, Angular Momentum', 'https://openstax.org/books/university-physics-volume-1/pages/11-introduction']
    }
  ],
  quiz: [
    { ...choice('physics-q-rolling-top', 'physics-rotation', 'A wheel rolls without slipping with its centre moving at 5 m/s. How fast is the top of the wheel moving relative to the road?', ['5 m/s', '2.5 m/s', '10 m/s'], 2, 'The top has the centre’s 5 m/s plus the spin velocity ωR = 5 m/s in the same direction.'),
      mistakes: { 0: 'The centre moves at 5 m/s. The top also circles the centre in the same direction, so its speed is larger.', 1: 'Half the centre speed would put the top below the centre. Both the centre and the spin velocity point forward at the top.' } },
    { ...choice('physics-q-inertia-axis', 'physics-inertia', 'A uniform rod is spun first about its centre and then about one end. Which statement is correct?', ['I is the same, since the mass is the same', 'I is four times larger about the end', 'I is four times larger about the centre'], 1, 'I_end = ML²/3 and I_centre = ML²/12, a ratio of four.'),
      mistakes: { 0: 'The moment of inertia depends on where the mass is relative to the axis, and the axis moved.', 2: 'Mass is nearer the axis for the centre, so I_centre is smaller. The end axis gives the larger value.' } },
    { ...choice('physics-q-spin-continues', 'physics-angular-momentum', 'A flywheel spins freely at 30 rad/s in a frictionless mount. What net torque keeps it spinning at 30 rad/s?', ['A torque equal to Iω', 'Zero net torque', 'A constant torque of any size'], 1, 'τ = dL/dt. Constant spin needs no net torque.'),
      mistakes: { 0: 'Iω is the angular momentum, not a torque. A torque changes the angular momentum.', 2: 'Any nonzero torque would change the spin rate at a rate τ/I.' } }
  ]
}
