import { predict } from './math-physics-cases.mjs'
import { sys } from './math-physics-systems-a.mjs'

// One investigation per lesson of tranche D3, in the shape that expandChapter() puts around a companion chapter: a
// prediction first, a model with two worked cases, then problems. All cases, numbers and solutions are original.
const university = (slug, label) => ['Ling, Sanny & Moebs, University Physics 1 · ' + label, 'https://openstax.org/books/university-physics-volume-1/pages/' + slug]
const waves = label => ['MIT OpenCourseWare 8.03SC Physics III: Vibrations and Waves · ' + label + ' (unit to check locally)', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/']
const ode = label => ['MIT OpenCourseWare 18.03SC Differential Equations · ' + label + ' (not in the local library; section to check)', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/']

export const systemsCases = {
  [sys.eigen]: {
    topic: 'Two tanks and a quantity that never changes',
    intro: 'Pump brine between a small and a large tank. One direction in the plane of concentrations never changes, and one dies away.',
    opening: ['Where does the salt end up?',
      'Tank A holds 1 m³ and tank B holds 2 m³. Two pipes join them, and each carries 2 m³ per hour, one from A to B and one from B to A, so neither volume changes. Tank A starts with brine at 6 kg/m³ and tank B with fresh water. The pumps run for a long time.',
      'The rate of change of the concentration in a tank is the flow divided by its volume times the difference of the two concentrations. For A that is 2(c_B − c_A) per hour, and for B it is (c_A − c_B). In matrix form c′ = [[−2, 2], [1, −1]] c. Before solving, decide what the two concentrations approach and which quantity is conserved.',
      'The pumps move salt but cannot create it. The mean concentration in the pair is not the arithmetic mean of 6 and 0, because the tanks hold different volumes.'],
    check: predict('What do both concentrations approach?', 0,
      ['2 kg/m³, the total salt over the total volume', 'The 6 kg of salt is shared by 3 m³. Equal concentrations then each equal 2 kg/m³.'],
      ['3 kg/m³, the average of the starting values', 'That treats the tanks as equal in size. The large tank holds twice as much water, so it dilutes the salt more.'],
      ['6 kg/m³ in A, because it started salty', 'The pumps keep mixing as long as the concentrations differ, so the difference must die away.']),
    source: university('15-1-simple-harmonic-motion', 'Section 15.1, a system governed by a linear restoring law (for the idea of modes)'),
    model: 'Find the direction that stays and the direction that dies',
    reasoning: [
      'Try c = e^{λt}v. The eigenvalue equation Av = λv has trace −3 and determinant 0, so λ² + 3λ = 0 and λ = 0 or −3. The eigenvector for λ = 0 is (1, 1): equal concentrations, a state at rest. For λ = −3 the eigenvector is (2, −1).',
      'Write the start as (6, 0) = c₁(1, 1) + c₂(2, −1). Then c₁ + 2c₂ = 6 and c₁ − c₂ = 0, so c₁ = c₂ = 2, and c = 2(1, 1) + 2e^{−3t}(2, −1) = (2 + 4e^{−3t}, 2 − 2e^{−3t}). The late value 2 kg/m³ is the surviving mode.',
      'A zero eigenvalue is a conservation law. The row vector (1, 2) satisfies (1, 2)A = 0, because −2 + 2 = 0 and 2 − 2 = 0. So V_A c_A + V_B c_B = c_A + 2c_B has zero rate: it is the total mass of salt, 6 kg for ever. The dying direction (2, −1) satisfies (1, 2)·(2, −1) = 0, so it moves salt along a line of constant total.',
      'The rate 3 per hour is the sum of the two exchange rates, 2/1 + 1/2 × 2. The difference of the concentrations obeys d′ = −3d, so it falls by e every 20 minutes.'],
    worked: ['How long until the difference between the tanks falls to 1 % of its starting value?', 'The difference is 6e^{−3t} kg/m³ and one percent of 6 is 0.06. So e^{−3t} = 0.01 and t = ln(100)/3 = 1.54 h.'],
    problem: 'Problems · Change the tanks',
    setting: ['Keep the brine, the pipes and the flows of 2 m³/h each way. Change one thing at a time and predict before you solve.'],
    questions: [
      ['Both tanks hold 1 m³. Predict the final concentration and the decay rate of the difference.', 'The total salt 6 kg is shared by 2 m³, so each tank approaches 3 kg/m³. The difference obeys d′ = −2(2)d/1 = −4d, so the rate is 4 per hour.'],
      ['Return to the original volumes, but start with tank A fresh and tank B at 6 kg/m³. What changes?', 'The total salt is 12 kg in 3 m³, so the final value is 4 kg/m³. The decay rate of the difference is still 3 per hour, because the matrix has not changed.'],
      ['Show that no trajectory can leave its line c_A + 2c_B = constant, using the eigenvectors.', 'The only motion with a nonzero rate is along (2, −1), and this is perpendicular to the row vector (1, 2). So the weighted sum cannot change, and every solution moves along one such line toward the point where it meets c_A = c_B.']
    ],
    reading: ode('systems of linear equations, eigenvectors')
  },
  [sys.complex]: {
    topic: 'The overshoot of a pointer',
    intro: 'A scale needle rings after you step on. The overshoot is fixed by the ratio of the decay rate to the frequency.',
    opening: ['How far past the final reading does the needle swing?',
      'A bathroom scale uses a pointer on a spring with some damping. After you step on, the pointer is released at rest from the zero mark, and the final reading is at u = 1. Measure the pointer’s distance from the final reading, so that u(0) = 1 and the pointer is at rest. Its motion obeys u″ + 2u′ + 17u = 0, with time in seconds.',
      'Write z = (u, u′), so that z′ = [[0, 1], [−17, −2]]z. The trace is −2 and the determinant is 17. Predict from these two numbers alone whether the pointer overshoots, and roughly by how much.',
      'Overshoot means u becomes negative: the pointer passes the final reading. The first overshoot is the first extremum of u after the pointer crosses zero.'],
    check: predict('The envelope is e^{−t} and the angular frequency is 4 rad/s. What fraction of the original distance is the first overshoot?', 1,
      ['e^{−1} ≈ 37 %', 'That is the envelope after one second. The first extremum comes at a half-period, π/4 = 0.785 s, not at 1 s.'],
      ['e^{−π/4} ≈ 46 %', 'The extrema of the oscillation occur at multiples of π/ω = π/4, and the envelope has shrunk by e^{−π/4} when the first one arrives.'],
      ['More than 100 %, because the pointer is released from rest', 'The damping removes energy on every swing. The overshoot can never exceed the starting distance.']),
    source: university('15-5-damped-oscillations', 'Section 15.5, damped oscillations'),
    model: 'Read the overshoot from the eigenvalues',
    reasoning: [
      'The eigenvalues are −1 ± 4i, so a = −1 and ω = 4. With u(0) = 1 and u′(0) = 0 the real solution is u(t) = e^{−t}[cos 4t + (1/4) sin 4t]. The coefficient 1/4 is (u′(0) − a u(0))/ω from the matrix formula, and it keeps the slope at zero when t = 0.',
      'Differentiate: u′(t) = −(17/4)e^{−t} sin 4t, because the cosine terms cancel. The slope is zero when sin 4t = 0, that is at t = kπ/4. At the first one, 4t = π, so u = e^{−π/4}cos π = −0.456.',
      'The result does not depend on the start. For any complex pair a ± iω, successive extrema are a half-period π/ω apart and each is smaller than the last by the factor e^{aπ/ω}, here e^{−π/4} = 0.456. This is why the overshoot of a damped system is a function of the ratio a/ω alone.',
      'The pointer first passes the final reading when cos 4t + (1/4) sin 4t = 0, at t = (π − arctan 4)/4 = 0.454 s. The peak is later, at 0.785 s, because the pointer is still moving.'],
    worked: ['How many of the swings overshoot by more than 5 % of the original distance?', 'The k-th extremum has size e^{−kπ/4}, which is 0.456, 0.208, 0.095 and 0.043 for k = 1 to 4. The first three exceed 0.05, so three swings do.'],
    problem: 'Problems · Retune the pointer',
    setting: ['The pointer’s equation is u″ + cu′ + 17u = 0. Keep the stiffness and change the damping c. Predict first.'],
    questions: [
      ['Raise the damping to c = 10. Does the pointer still overshoot?', 'The eigenvalues are −5 ± √(25 − 17) = −5 ± 2.83, both real and negative. There is no oscillation, so the pointer creeps to the final reading without passing it.'],
      ['Remove the damping. Describe the orbit in the (u, u′) plane and say what happens to the energy.', 'The trace is 0, so the eigenvalues are ±i√17 and the orbit is a closed ellipse. The energy ½u′² + (17/2)u² is constant.'],
      ['A faulty circuit feeds energy in, c = −0.5. How does the envelope behave?', 'The real part is +0.25, so the envelope grows like e^{0.25t}. The pointer swings further on each swing and would eventually hit its stops.']
    ],
    reading: ode('second-order equations as systems, complex eigenvalues')
  },
  [sys.expm]: {
    topic: 'Cyclotron motion with drag',
    intro: 'A charged particle in a magnetic field turns at a fixed rate. Drag shrinks the circle, and the exponential splits into those two effects.',
    opening: ['Where is the velocity after one turn?',
      'A charged particle moves in a plane perpendicular to a uniform magnetic field. Without drag, the field turns the velocity at the angular frequency Ω = 2 rad/s and does no work. Add a weak drag that removes 0.5 of the velocity per second: v′ = −0.5v plus the turning term.',
      'In matrix form v′ = Av with A = [[−0.5, 2], [−2, −0.5]]. The trace is −1 and the determinant is 4.25. The matrix has two parts: −0.5I, which only shrinks, and 2J with J = [[0, 1], [−1, 0]], which only turns. Start with v = (1, 0).',
      'Decide what the velocity looks like after exactly one turn of the field, when Ωt = 2π.'],
    check: predict('After exactly one gyration, where is the velocity?', 1,
      ['Back at the start, with the same length', 'The turning term alone would do that, but the drag has been shrinking the velocity the whole time.'],
      ['Pointing the same way, shorter by the factor e^{−0.5 T} with T = π s', 'A full turn restores the direction. The drag multiplies the length by e^{−γT} on every gyration.'],
      ['Pointing the opposite way', 'That happens after half a turn. After a full turn the direction is the starting direction again.']),
    source: university('15-5-damped-oscillations', 'Section 15.5, damping as a decaying envelope (the same factor e^{−γt})'),
    model: 'Split the exponential into a turn and a shrink',
    reasoning: [
      'The two parts of A commute: (−0.5I)(2J) = (2J)(−0.5I), since a multiple of I commutes with everything. For commuting matrices e^{A+B} = e^{A}e^{B}. So e^{At} = e^{−0.5t} e^{2Jt}.',
      'Since J² = −I, the series of e^{θJ} is cos θ I + sin θ J. Therefore e^{At} = e^{−0.5t}[[cos 2t, sin 2t], [−sin 2t, cos 2t]]: a rotation by 2t clockwise inside the envelope e^{−0.5t}. No eigenvector appears anywhere.',
      'The determinant is e^{trace·t} = e^{−t}, and the product of the shrink factor squared, e^{−2·0.5t}, agrees: the rotation keeps areas, so only the drag contracts them. One gyration lasts T = π s, so the area contracts by e^{−π} = 0.043 and the speed by e^{−π/2} = 0.208.',
      'The same factorisation fails if the drag acts on one component only. Then the shrinking part is not a multiple of I, it does not commute with J, and e^{A+B} ≠ e^{A}e^{B}. The commuting rule is a condition, not a habit.'],
    worked: ['Find the velocity 0.5 s after the start.', 'The turn is 2t = 1 rad, so v = e^{−0.25}(cos 1, −sin 1) = 0.7788 × (0.5403, −0.8415) = (0.421, −0.655) in the units of the start.'],
    problem: 'Problems · Drag and field',
    setting: ['The particle has v(0) = (1, 0), Ω = 2 rad/s and drag rate γ = 0.5 s⁻¹ unless a question changes them.'],
    questions: [
      ['Why can the factorisation not be used if only the x component of velocity is damped?', 'A = [[−γ, Ω], [−Ω, 0]] splits as −γ·diag(1, 0) + ΩJ, and diag(1, 0) does not commute with J. The product rule for exponentials needs commuting matrices.'],
      ['By what factor does the area of a small cloud of starting velocities shrink per gyration?', 'The determinant of e^{AT} is e^{−2γT} with T = π s, which is e^{−π} = 0.043. The turn contributes nothing to the contraction.'],
      ['Compare the kinetic energy after one gyration with the start.', 'The speed shrinks by e^{−γT} = e^{−π/2} = 0.208, so the energy, proportional to speed squared, falls by e^{−π} = 0.043.']
    ],
    reading: ode('the matrix exponential')
  },
  [sys.plane]: {
    topic: 'Can enough friction hold a ball on a hilltop?',
    intro: 'A spring with negative stiffness is a hill. The trace and determinant say at once whether damping can ever help.',
    opening: ['More friction, more stability?',
      'A bead moves along a smooth wire in a plane. Near one point its position x obeys x″ + cx′ + kx = 0, where c ≥ 0 is the friction coefficient and k is the stiffness. For a valley k is positive. For a hilltop k is negative, and the force pushes the bead away from the rest point.',
      'Let z = (x, x′), so that z′ = [[0, 1], [−k, −c]]z, with trace −c and determinant k. Try the hilltop k = −4 and a heavy friction c = 5.',
      'Decide whether the bead stays at the rest point if it is nudged. Imagine pouring syrup over the hill.'],
    check: predict('With k = −4 and c = 5, what does the rest point do?', 1,
      ['It is stable, because friction removes energy', 'Friction removes energy from motion, but a negative k means the potential energy decreases as the bead leaves. There is no restoring force to win against.'],
      ['It is a saddle, whatever the friction', 'The determinant is k = −4 < 0, so one eigenvalue is positive and one negative.'],
      ['It is a spiral, because there is friction', 'The discriminant is c² − 4k = 25 + 16 > 0, so the eigenvalues are real. Spirals need a negative discriminant.']),
    source: university('15-5-damped-oscillations', 'Section 15.5, the sign of the restoring term'),
    model: 'Read the sum and the product of the eigenvalues',
    reasoning: [
      'The eigenvalues satisfy λ² + cλ + k = 0, so their sum is −c and their product is k. A negative product forces one root positive and one negative, whatever c is. That is a saddle.',
      'Here λ = (−5 ± √41)/2 = 0.70 and −5.70. The positive root grows like e^{0.7t}: a bead on a frictionless hill has growth rate √4 = 2, and the syrup only slows the fall to 0.7. The fall still happens, only later.',
      'For a valley, k > 0, the sum −c < 0 and the product k > 0 make both real parts negative: friction then decides only the style. When c² > 4k the roots are real and the return is a creep. When c² < 4k they are complex and the bead rings. The border c = 2√k is critical damping.',
      'Friction never moves the determinant, so it can never move a point across the line D = 0, where stability is lost. As friction c increases, T = −c moves left along a horizontal line at D = k. For a valley that line crosses the parabola. For a hilltop the whole line stays below it.'],
    worked: ['For x″ + cx′ + 4x = 0, for which c is the rest point a node rather than a spiral?', 'The discriminant c² − 16 must be positive, so c > 4. At c = 4 the damping is critical, a repeated root λ = −2.'],
    problem: 'Problems · Map the plane',
    setting: ['Treat a, c and k as adjustable. Classify before computing eigenvalues.'],
    questions: [
      ['For x′ = [[a, 1], [0, −2]]x, for which a is the origin stable?', 'The matrix is triangular, so the eigenvalues are a and −2. It is stable when a < 0. In the trace-determinant plane T = a − 2 and D = −2a, and T < 0 with D > 0 again gives a < 0.'],
      ['A ringing system has T = −0.2 and D = 4. How many oscillations occur before the envelope halves?', 'The envelope is e^{−0.1t}, which halves at t = ln 2/0.1 = 6.93 s. The period is 2π/√3.99 = 3.15 s, so about 2.2 oscillations.'],
      ['Give a matrix with T = 0 that is not a centre.', 'Take [[0, 1], [4, 0]], with D = −4. The eigenvalues ±2 are real, so it is a saddle. A zero trace gives a centre only when D > 0.']
    ],
    reading: ode('the trace-determinant plane')
  },
  [sys.linearise]: {
    topic: 'A bead on a spinning hoop',
    intro: 'Spin a hoop faster and its lowest point goes unstable. Linearising at each rest angle shows when and where.',
    opening: ['Where does the bead rest as the hoop spins up?',
      'A bead slides without friction on a vertical hoop of radius R that spins about its vertical diameter at angular speed Ω. Let θ be the angle of the bead from the bottom. In the rotating frame, θ″ = sin θ (Ω² cos θ − g/R). Take g/R = 16 s⁻².',
      'Rest angles satisfy sin θ = 0 or cos θ = g/(RΩ²). The second kind exists only when Ω² > g/R. Take Ω = 5 rad/s, so that Ω² = 25 s⁻².',
      'Decide what happens to a bead resting at the bottom when the hoop is spun at Ω = 5 rad/s and the bead is nudged.'],
    check: predict('At Ω = 5 rad/s, what does a nudged bead at the bottom do?', 1,
      ['It oscillates about the bottom, as for a pendulum', 'The spin adds an outward term Ω² to the bottom’s linearisation, and 25 exceeds 16.'],
      ['It slides to a new rest angle with cos θ = 16/25', 'The bottom has become unstable, and the bead settles where the outward push balances the pull of gravity.'],
      ['It stays at the bottom, because gravity is still down', 'Gravity gives a restoring term −16θ, but the spin gives +25θ, and the sum is positive.']),
    source: university('15-4-pendulums', 'Section 15.4, pendulums and the restoring term'),
    model: 'Linearise at each rest angle',
    reasoning: [
      'Write f(θ) = sin θ (Ω² cos θ − g/R) so that θ″ = f(θ). Near a rest angle θ*, u = θ − θ* obeys u″ ≈ f′(θ*)u, where f′(θ) = cos θ (Ω² cos θ − g/R) − Ω² sin² θ.',
      'At the bottom θ* = 0, f′ = Ω² − g/R = 25 − 16 = 9 > 0. The Jacobian of the first-order system is [[0, 1], [9, 0]], determinant −9, a saddle: the bottom is unstable once Ω² exceeds g/R.',
      'At the new rest angle cos θ* = 16/25, the bracket vanishes, so f′ = −Ω² sin² θ* = −25(1 − 0.4096) = −14.76. The determinant is +14.76 and the trace is 0: a centre with angular frequency 3.84 rad/s. The bead oscillates about θ* = 0.876 rad, 50.2°.',
      'At Ω² = g/R exactly, f′(0) = 0 and the linearisation has a zero eigenvalue. This is the borderline where it does not decide, and the cubic term of f settles the motion there.'],
    worked: ['Find the rest angle and the small-oscillation frequency about it for g/R = 16 and Ω = 5.', 'cos θ* = 16/25 = 0.64, so θ* = 0.876 rad. The frequency squared is Ω² sin² θ* = 25(1 − 0.64²) = 14.76 s⁻², so ω = 3.84 rad/s.'],
    problem: 'Problems · Vary the spin',
    setting: ['Use g/R = 16 s⁻² throughout and linearise at each rest angle.'],
    questions: [
      ['At Ω = 3 rad/s, find the small-oscillation frequency about the bottom.', 'f′(0) = 9 − 16 = −7, so u″ = −7u and ω = √7 = 2.65 rad/s. The only rest angles are the bottom and the top, since 9 < 16.'],
      ['At Ω = 4 rad/s the linearisation at the bottom has a zero eigenvalue. What does that mean for trusting it?', 'The Jacobian is [[0, 1], [0, 0]] with determinant 0. The theorem that the real motion matches the linear one needs no zero real parts, so it does not apply. The cubic term decides.'],
      ['Add friction −cθ′ with c > 0 small. Classify the bottom and the new rest angle at Ω = 5.', 'The bottom has D = −9 < 0, still a saddle. At θ* the trace is −c and D = 14.76 > 0, so the old centre becomes a stable spiral. Friction stabilises the new rest angle and cannot rescue the bottom.']
    ],
    reading: ode('linearisation of nonlinear systems')
  },
  [sys.modes]: {
    topic: 'A two-storey building shaking',
    intro: 'Two floors on springs sway in two patterns. The heavier floor changes both the shapes and the frequencies.',
    opening: ['Which pattern is the slow sway?',
      'A simple model of a two-storey building has a floor of mass 2m on a spring of stiffness k fixed to the ground, and a lighter floor of mass m on a second spring k above it. Let x₁ and x₂ be the sideways displacements of the two floors.',
      'The forces are m₁x₁″ = −kx₁ + k(x₂ − x₁) and m₂x₂″ = −k(x₂ − x₁). So Mx″ = −Kx with M = diag(2m, m) and K = k[[2, −1], [−1, 1]]. A wind gust can excite either of two sway patterns, one slow and one fast.',
      'Before calculating, picture the slow pattern. Do the two floors move together or in opposition, and which floor moves farther?'],
    check: predict('In the slow mode, how do the floors move?', 0,
      ['Together, with the top floor moving farther', 'The slowest pattern has no node. The upper floor is carried on its spring and swings farther than the lower one.'],
      ['Together, by equal amounts', 'Equal motion would leave the middle spring unstretched, so the top floor would feel no force from it, and the pattern would not be a mode.'],
      ['In opposition, the lower floor moving farther', 'Opposite motion is the fast mode, where the middle spring is stretched hardest. The lower floor is heavier and moves less.']),
    source: waves('coupled oscillators and normal modes'),
    aside: ['A building and a molecule', 'The same matrix problem governs both the sway of a building and the vibrations of a molecule: positions weighted by mass on one side, stiffness on the other.'],
    model: 'Solve Kφ = λMφ for the two floors',
    reasoning: [
      'Substitute x = φ cos ωt, so that Kφ = λMφ with λ = ω². The condition det(K − λM) = 0 reads (2k − 2mλ)(k − mλ) − k² = 2m²λ² − 4kmλ + k² = 0, so λ = (k/m)(1 ± √2/2).',
      'The shapes follow from the first row, (2k − 2mλ)φ₁ = kφ₂, which gives φ₂ = (2 − 2mλ/k)φ₁. For the slow mode λ = 0.293k/m, φ = (1, √2). For the fast mode λ = 1.707k/m, φ = (1, −√2).',
      'The two shapes are orthogonal in the mass-weighted product: 2m·(1)(1) + m·(√2)(−√2) = 2m − 2m = 0. In the plain dot product the same pair gives 1 − 2 = −1, which is not zero. This is why the generalised eigenproblem needs the weight.',
      'Every sway of the building is a sum of the two patterns. The coefficient of each is the mass-weighted projection φᵀMx(0)/φᵀMφ. The two frequencies are independent, so a gust that excites the slow pattern leaves the fast one untouched.'],
    worked: ['For k/m = 100 s⁻², find both frequencies and periods.', 'The eigenvalues are 100(1 ∓ 0.7071) = 29.29 and 170.71 s⁻², so ω = 5.41 and 13.07 rad/s, with periods 1.16 s and 0.48 s.'],
    problem: 'Problems · Change the floors',
    setting: ['Use the two-floor model with k/m = 100 s⁻² and masses 2m and m unless a question changes them.'],
    questions: [
      ['In the slow mode the top floor moves 1 cm. How far does the lower floor move?', 'The shape is (1, √2), so the lower floor moves 1/√2 = 0.71 cm, in the same direction.'],
      ['Show that the two shapes are not orthogonal in the plain dot product, yet are in the mass-weighted one.', 'The plain dot product of (1, √2) and (1, −√2) is 1 − 2 = −1. The weighted product 2·1·1 + 1·√2·(−√2) = 0. The kinetic energy ½ẋᵀMẋ uses the weighted one.'],
      ['Let the top floor become very light. Predict what happens to the two frequencies.', 'A massless top floor needs no force to move, so it rides on the lower floor: the system becomes one mass 2m on one spring, and ω² → k/(2m) = 50 s⁻², ω = 7.07 rad/s. The other frequency, the one in which the light floor oscillates against the heavy one, grows without limit.']
    ],
    reading: waves('normal modes of coupled oscillators')
  }
}
