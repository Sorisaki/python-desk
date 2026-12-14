// Optional investigations come before the independent problems in each chapter.
// References: openstax-calculus, fncbook-py, openstax-university-physics.
import { predict, university } from './math-physics-cases.mjs'

const challenges = {
  'mp-calc-first-order-ode': {
    id: 'probe-lag', searchTerms: 'probe thermometer ramp', title: 'Sensor lag and the integrating factor',
    prose: [
      'A bath warms steadily at 2 K/s. A probe that reads correctly in still conditions falls behind. Will the gap keep growing? At switch-on the probe and bath both read 20 °C. Ignore heat taken from the bath and any delay in the display.',
      'Call the bath temperature B and the probe reading P. The probe stores C joules per kelvin and takes in G watts per kelvin of difference, with C and G positive. Energy balance gives $C P′ = G(B − P)$. The time constant $τ = C/G$ is in seconds. Unlike the coasting boat, the target here moves.'
    ],
    worked: ['What quantity could settle even while both temperatures rise?', 'Let d = B − P. Then d′ = 2 − d/τ in K/s with d(0) = 0. The balance d = 2τ is stable because an extra kelvin of lag makes the probe warm faster by 1/τ kelvin per second. The familiar relaxation solution is d = 2τ(1 − exp(−t/τ)). Its derivative is 2 exp(−t/τ), exactly 2 − d/τ. Subtract d from B to get the actual reading.'],
    check: predict('After 12 s the controller holds the bath at 44 °C. What happens to the gap?', 1,
      ['It jumps to zero', 'A finite heat flow cannot change the probe temperature in zero time.'],
      ['It decays from its value at the switch', 'The bath slope becomes zero. The new gap obeys d′ = −d/τ with its previous value as the initial condition.'],
      ['It stays at 2τ', 'A sustained gap would keep heating the probe. What now sets the rate of the bath?']),
    questions: [
      ['What if the bath follows a curve instead of a ramp?', 'For any continuous bath program, write P′ + P/τ = B(t)/τ. Seek a multiplier m such that the left side becomes (mP)′ after multiplication. The product rule requires m′ = m/τ. Choose m = exp(t/τ), so m(0) = 1. Integrate from 0 to t and divide by m(t). The result is P(t) = exp(−t/τ) P(0) + ∫₀ᵗ exp(−(t−s)/τ) B(s) ds/τ. The integration variable s labels earlier readings. Older temperatures get less weight.'],
      ['How can you check the weights without integrating a ramp?', 'Set the bath and initial probe to the same constant. The integral contributes that temperature times 1 − exp(−t/τ). The initial term supplies the missing weight. Together they preserve a constant reading at every time.'],
      ['A second probe trails a long 3 K/s ramp by 12 K. Predict its gap 4 s after the ramp stops.', 'If the transient has died away, τ ≈ 12/3 = 4 s. After the stop the target is fixed. One time constant later the gap is about 12/e = 4.41 K. A single early reading would not justify this calibration.']
    ],
    example: {
      prediction: 'The bath stops rising at 12 s. With τ = 3 s, predict whether the gap is larger at 12 or 15 s. Each row shows step length, then the two gaps in kelvin.',
      label: 'Step the heat balance through the switch',
      code: `for steps in (10, 100, 1000):
    dt = 1 / steps
    probe = 20.0
    gaps = []
    for i in range(15 * steps):
        bath = 20 + 2 * min(i * dt, 12)
        probe += (bath - probe) * dt / 3
        if i + 1 in (12 * steps, 15 * steps):
            gaps.append(round(44 - probe, 4))
    print(dt, *gaps)`,
      observed: '0.1 5.8973 2.1328\n0.01 5.8908 2.1635\n0.001 5.8902 2.1665'
    },
    source: ['OpenStax Calculus, Volume 2 · First-order linear equations', 'https://openstax.org/books/calculus-volume-2/pages/4-5-first-order-linear-equations']
  },
  'mp-lin-elimination': {
    id: 'meter-bias', searchTerms: 'radar bias velocity', title: 'Nearly parallel sensors and ill-conditioning',
    prose: [
      'Two radar heads measure the same boat velocity along different directions. Both pass calibration to within 10 cm/s. Can the reconstructed northward velocity still be wrong by a metre per second?',
      'Take east and north as positive. Write the velocity as (u, v) in cm/s. The unit directions are (c, s) and (c, −s), where c = √(1 − s²) and 0 < s < 1. Each instrument takes a dot product. Its row therefore gives a = cu + sv or b = cu − sv before measurement error.'
    ],
    worked: ['Choose a combination of readings that ignores eastward motion. Why can a unique solution be unreliable?', 'Subtract to get v = (a − b)/(2s). Add to get u = (a + b)/(2c). The determinant −2cs is nonzero. With s = 0.1 the two opposite errors change a − b by 20 cm/s, moving v by 100 cm/s. The error cancels in u. Exact arithmetic still gives this wrong velocity from the biased data.'],
    check: predict('Both meters now read 10 cm/s too high. Which component is biased?', 2,
      ['North only', 'Write (a + 10) − (b + 10). Which error survives?'],
      ['Neither', 'The difference cancels the offset. Check the sum too.'],
      ['East only', 'The sum grows by 20 cm/s, so u grows by 10/c cm/s. The north reading stays unchanged.']),
    questions: [
      ['Would partial pivoting repair the measurement?', 'Pivoting can limit rounding errors during elimination. It cannot recover information absent from the data. At s = 0 the rows coincide and northward motion is invisible. For small positive s the system is invertible but can amplify small input errors. That sensitivity is called ill-conditioning.'],
      ['Why does the determinant alone make a poor warning light?', 'Multiplying both equations by 100 multiplies the determinant by 10,000 without changing the reconstructed velocities or their sensitivity to the same physical errors. Compare responses to specified perturbations in fixed units.'],
      ['Within the symmetric family (c, ±s), choose the directions to minimise the worst error in either component if each bias can independently range from −10 to 10 cm/s.', 'Opposite extremes give 10/s for north. Equal extremes give 10/c for east. Minimise the larger bound by making the smaller of c and s as large as possible. Since c² + s² = 1, choose c = s = 1/√2. The beams are perpendicular and the bound is 10√2 cm/s. If symmetry is optional, aiming directly east and north gives a smaller component bound of 10 cm/s.']
    ],
    example: {
      prediction: 'Which pair of biases gives the largest north error? Each row reports s, then the worst east and north errors in cm/s.',
      label: 'Try all four corners of the calibration range',
      code: `from math import sqrt
for s in (0.5, 0.1, 0.02, sqrt(0.5)):
    c = sqrt(1 - s*s)
    errors = [((a+b)/(2*c), (a-b)/(2*s))
              for a in (-10, 10) for b in (-10, 10)]
    print(round(s, 3), *(round(max(row), 2)
                         for row in zip(*errors)))`,
      observed: '0.5 11.55 20.0\n0.1 10.05 100.0\n0.02 10.0 500.0\n0.707 14.14 14.14'
    },
    source: ['Driscoll and Braun · Fundamentals of Numerical Computation, conditioning', 'https://fncbook.com/']
  },
  'mp-field-source': {
    id: 'cloud-field', searchTerms: 'charge density spherical cloud', title: 'The inverse problem in Gauss’s law',
    prose: [
      'Three spherical clouds have radius R = 4 cm. Each produces an outward field of 16 N/C at the surface. Can a more precise measurement at 8 cm tell them apart? You may instead insert a tiny test probe at 2 cm without disturbing the charge.',
      'Each volume density has the form ρ(r) = A(r/R)ᵖ inside the ball, with p = 0, 1 or 2 and its own positive A chosen to match the surface measurement. There is no surface charge, external field or other source. Take the permittivity to be ε₀ everywhere.'
    ],
    worked: ['What power of radius should appear in the interior field?', 'A layer at radius s contributes 4πs²ρ(s) ds. Integrating from zero to r gives enclosed charge proportional to r to the power p + 3. Divide by the same integral at R to eliminate A. Gauss’s law divides the resulting fraction by the area fraction (r/R)². Thus E(r)/E(R) = (r/R)^(p+1). For p = 1, one sixteenth of the charge inside one quarter of the area gives one quarter of the surface field.'],
    check: predict('With E(2 cm) = 2 N/C and E(4 cm) = 16 N/C, how much charge lies inside 2 cm?', 0,
      ['1/32 of the total', 'The field ratio is 1/8 and the area ratio is 1/4. Their product is the flux ratio.'],
      ['1/8 of the total', 'That is the field ratio alone. The two spheres have different areas.'],
      ['1/2 of the total', 'To recover charge, multiply field by area. Which sphere has the smaller area?']),
    questions: [
      ['Why can no exterior scan separate these models?', 'Outside R, the full charge is enclosed. With spherical symmetry, E(r) = E(R)(R/r)² for every cloud. Each gives 4 N/C at 8 cm. Additional exterior precision cannot identify an exponent that has dropped out of the formula.'],
      ['A fourth cloud has the same surface reading but an unknown exponent. An interior meter reads 1 N/C at 2 cm. Infer p, then name the assumption that makes your answer unique.', 'The field ratio 1/16 is (1/2)⁴, so p = 3 within the assumed power family. Without that restriction, the two readings only fix charge totals inside the two spheres. Redistributing charge radially within either region can leave both readings unchanged.'],
      ['A distant source adds a uniform field. Which measurement still works?', 'A single reading need no longer equal the average normal field. Integrate the outward normal component over each whole sphere. A uniform background has zero net flux, so the ratio of the two fluxes still recovers the enclosed fraction.']
    ],
    example: {
      prediction: 'Sum thin layers numerically using radius in units of R. Each row gives p, the enclosed fraction at half radius and the field in N/C there.',
      label: 'Count charge by spherical layers',
      code: `for p in (0, 1, 2):
    shells = []
    for i in range(1000):
        r = (i + 0.5) / 1000
        shells.append(r**2 * r**p)
    fraction = sum(shells[:500]) / sum(shells)
    print(p, round(fraction, 5), round(16*fraction/0.5**2, 3))`,
      observed: '0 0.125 8.0\n1 0.0625 4.0\n2 0.03125 2.0'
    },
    source: university(2, '6-3-applying-gausss-law', '§6.3, applying Gauss’s law')
  },
  'mp-dyn-modes': {
    id: 'wheel-pair', searchTerms: 'viscous coupling angular momentum', title: 'Coupled flywheels and dissipative modes',
    prose: [
      'A viscous coupling connects two coaxial flywheels. There is no external torque about their axis. A starts at +16 rad/s. Can it slow to rest while the pair still has angular momentum? Take counterclockwise as positive when viewed from the same end.',
      'The moments of inertia are 1 and 3 kg·m² for A and B. Write their signed angular velocities as a and b. The coupling exerts −k(a − b) on A and the opposite torque on B, with k positive in kg·m²/s. Specify both initial velocities. The wheel angles never enter this law.'
    ],
    worked: ['Which combination survives, and which one decays?', 'The torque balances are I₁a′ = −k(a − b) and I₂b′ = k(a − b). Adding gives constant angular momentum L = I₁a + I₂b. Divide by the respective inertias and subtract to obtain d′ = −k(1/I₁ + 1/I₂)d for d = a − b. Equal angular velocities remain equal. Otherwise d decays exponentially. With Ω = L/(I₁ + I₂), solve the two equations for the readings. Here a = Ω + 3d/4 and b = Ω − d/4. At b(0) = 0 the mean is 4 rad/s. Halving d from 16 to 8 gives a = 10 and b = 2 rad/s.'],
    check: predict('A and B start at 16 and −16 rad/s. Which way do they eventually turn?', 2,
      ['They both stop', 'The arithmetic mean is zero. Compare the magnitudes of the two angular momenta.'],
      ['Counterclockwise', 'The initial velocity of A is positive. Which wheel carries more angular momentum in magnitude?'],
      ['Clockwise', 'Total angular momentum is −32 kg·m²/s. The common limit is −8 rad/s. A crosses zero on the way.']),
    questions: [
      ['When does A stop if B starts at −16 rad/s?', 'The conserved angular momentum is −32 kg·m²/s and the final velocity is −8 rad/s. After h half-lives the difference is 32 × 2^(−h), so a = −8 + 24 × 2^(−h). It vanishes at h = ln 3 / ln 2 ≈ 1.585. At that moment B carries all the angular momentum at b = −32/3 rad/s. A then reverses direction.'],
      ['Where does the missing kinetic energy go?', 'Multiply each torque balance by its angular velocity and add. The rate of change of rotational kinetic energy is −ka(a − b) + kb(a − b) = −k(a − b)². The coupling heats up. Zero net torque protects angular momentum even while kinetic energy falls.'],
      ['Where are the eigenvectors?', 'A velocity pair proportional to (1, 1) has no slip, so its rate is zero. The pattern (3, −1) carries zero angular momentum and its rate is −4k/3 times the pattern in SI units for these inertias. Decompose (a, b) = Ω(1, 1) + (d/4)(3, −1). The first coefficient stays fixed and the second decays. The spring carts instead store energy in displacement and can reverse the relative motion.'],
      ['Replace B by a 2 kg·m² wheel. Start at 12 and −3 rad/s. Find both readings after one new half-life.', 'The common limit is (12 − 6)/3 = 2 rad/s. Half the initial difference is 7.5 rad/s. The readings are 2 + 2 × 7.5/3 = 7 and 2 − 7.5/3 = −0.5 rad/s. Their weighted sum is still 6 kg·m²/s. The new half-life is ln 2 divided by k(1/I₁ + 1/I₂).']
    ],
    example: {
      prediction: 'The coupling is chosen for a one-second half-life. Predict the sign of A after two seconds. Read time, both angular velocities, angular momentum and kinetic energy in SI units.',
      label: 'Pass equal and opposite angular impulses',
      code: `from math import log
a, b = 16.0, -16.0
k = 0.75 * log(2)
for step in range(3001):
    if step % 1000 == 0:
        print(step//1000, round(a, 2), round(b, 2),
              round(a+3*b, 2), round((a*a+3*b*b)/2, 2))
    impulse = k * (a-b) * 0.001
    a -= impulse
    b += impulse / 3`,
      observed: '0 16.0 -16.0 -32.0 512.0\n1 4.0 -12.0 -32.0 223.95\n2 -2.0 -10.0 -32.0 151.98\n3 -5.0 -9.0 -32.0 133.99'
    },
    source: university(1, '11-3-conservation-of-angular-momentum', '§11.3, conservation of angular momentum')
  }
}

export function transferFor(id) {
  return challenges[id] ? [challenges[id]] : []
}
