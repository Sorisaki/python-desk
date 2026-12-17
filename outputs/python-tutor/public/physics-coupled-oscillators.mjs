import { choice, practice } from './studio-defs.mjs'

// Coupled oscillators (Physics P2b, 2026-12-16): normal modes of two masses, mode expansion by M-orthogonal projection,
// a three-atom molecule with a zero mode, and the long chain that becomes a string. The mathematics (the generalised
// eigenproblem K φ = λ M φ) is taught in Maths for physics (differential equations, systems and modes); this chapter
// uses it on physical systems. Numbers in every run were computed in Python.
const id = 'physics-coupled-oscillators'

export const modeTask = practice('physics-mode-amplitudes', id, 'independent', 'Split a start into normal modes', {
  objective: 'physics-mode-expansion', physicsWritten: true, format: 'integer-list', accepted: ['[30,-10,524]'], solution: '[30, -10, 524]',
  prompt: 'A 1 kg block and a 3 kg block have M = diag(1, 3) kg and K = [[117, −81], [−81, 189]] N/m. Their normal modes are φ₁ = (1, 1) at 6 rad/s and φ₂ = (3, −1) at 12 rad/s. The 3 kg block is pulled 0.04 m while the 1 kg block stays at its rest position, and both are released from rest. Enter [amplitude of mode 1 in mm, amplitude of mode 2 in mm (negative if its pattern starts reversed), period of mode 2 in ms rounded to a whole number].',
  reflection: 'Optional reasoning, saved with your draft. Rebuild the starting displacements from your two amplitudes, and say what the plain dot product would have given for mode 1 and why it is wrong here.',
  category: 'mode-projection', hints: ['Mode amplitudes come from projecting with the mass matrix: c = φᵀMx₀ / φᵀMφ.', 'Mode 1: φᵀMx₀ = 3 × 1 × 0.04 = 0.12 and φᵀMφ = 1 × 1 + 3 × 1 = 4.', 'Mode 2: φᵀMx₀ = 3 × (−1) × 0.04 = −0.12 and φᵀMφ = 1 × 9 + 3 × 1 = 12. The period is 2π divided by the angular frequency.'],
  explanation: 'c₁ = 0.12/4 = 0.03 m = 30 mm and c₂ = −0.12/12 = −0.01 m = −10 mm. Rebuild: 0.03 (1, 1) − 0.01 (3, −1) = (0, 0.04), the starting displacements. The period of mode 2 is 2π/12 = 0.524 s = 524 ms. The plain dot product would give 0.04/2 = 20 mm for mode 1, because the modes are perpendicular in the mass-weighted product and not in the plain one.'
})

export const coupledOscillatorsUnit = {
  id, title: 'Coupled oscillators and normal modes',
  intro: 'Predict what happens when one of two coupled masses is pulled, find the normal modes from a generalised eigenproblem, rebuild any motion from them by projection, and follow a chain of masses to the string it becomes.',
  before: 'Bring the oscillator equation and its solutions (the Oscillators chapter), matrices acting on vectors and eigenvectors (Maths for physics, linear algebra for physics), and the systems and modes lessons of Maths for physics (differential equations). Each part states the result it needs and checks it numerically.',
  practice: modeTask.id,
  parts: [
    {
      id: 'physics-two-masses', title: 'Pull one of two coupled masses and find the motions that keep their shape',
      lesson: [
        'Two 1 kg blocks sit between walls. Each is held by a 100 N/m spring to its wall, and a 150 N/m spring joins them. You pull the left block 2 cm to the left and release both from rest. Predict whether the right block stays still, and how each block moves.',
        'The right block does not stay still: the coupling spring drags it. Each block feels its own wall spring and the coupling spring, so x₁″ = −(250x₁ − 150x₂) and x₂″ = −(250x₂ − 150x₁). Neither equation can be solved alone. Add and subtract them. The sum s = x₁ + x₂ obeys s″ = −100s, a plain oscillator at 10 rad/s. The difference d = x₁ − x₂ obeys d″ = −400d, at 20 rad/s. In the sum the blocks move together and the coupling spring is never stretched. In the difference they move in opposition and the coupling spring is stretched twice as much.',
        'Those two patterns are the normal modes. The start (2 cm, 0) is half the in-phase pattern plus half the opposition pattern, so each block is a sum of two cosines: x₁ = 0.01(cos 10t + cos 20t) and x₂ = 0.01(cos 10t − cos 20t). Pulling one block has set two independent oscillators going.'
      ],
      prose: [
        'For masses on springs the equations take the form M x″ = −K x, with a mass matrix M and a stiffness matrix K. A normal mode is a motion x(t) = φ cos(ωt + δ) in which every part moves at one frequency with a fixed shape φ. Substituting gives K φ = ω² M φ, the generalised eigenproblem: φ is a vector that K and M send in the same direction, and ω² is the eigenvalue. For two equal masses M = m·I, and the shapes are eigenvectors of K. Here K = [[250, −150], [−150, 250]] has eigenvectors (1, 1) with ω² = 100 and (1, −1) with ω² = 400.',
        'Any starting motion is a combination of the modes, and each mode then runs independently. The change of variables from (x₁, x₂) to the mode amplitudes is a change of basis into the eigenvector basis. In that basis the coupled equations become two uncoupled oscillators. This is the point of the whole method: a hard coupled problem is an easy problem in the right basis.',
        'When the coupling is weak the two mode frequencies are close, and the motion shows beats. With a 5 N/m coupling the frequencies are 10 and 10.49 rad/s. The energy passes from the first block to the second and back, with a transfer time of π/(ω₂ − ω₁) = 6.4 s. The weaker the coupling, the more slowly the energy moves, and the more completely: after the transfer the pulled block is almost still.'
      ],
      math: ['M x″ = −K x;   x = φ cos(ωt + δ) gives K φ = ω² M φ', 'Equal masses, coupling κ: modes (1, 1) with ω² = k/m and (1, −1) with ω² = (k + 2κ)/m;   beat transfer time π/(ω₂ − ω₁)'],
      worked: ['Two 1 kg blocks have wall springs 100 N/m and a coupling spring 150 N/m. Find the two mode frequencies, and x₁(t) when the left block is pulled 2 cm and released from rest.', 'The in-phase mode never stretches the coupling spring, so ω₁² = 100/1 and ω₁ = 10 rad/s. In the opposed mode the coupling spring is stretched twice as much: ω₂² = (100 + 2 × 150)/1 = 400, so ω₂ = 20 rad/s. The start is half of each mode, so x₁ = 0.01(cos 10t + cos 20t).'],
      check: ['Two coupled blocks are set going by pulling only the left one. Which statement is correct?', ['The right block stays still, since it was not pulled', 'Both blocks move, and each motion is a sum of the two normal-mode frequencies', 'Both blocks oscillate at the frequency of a single block alone'], 1, 'Pulling one block excites both normal modes. Each block’s motion is the sum of two cosines, one at each mode frequency.'],
      mistakes: {
        0: 'The coupling spring transmits force at once, so the right block feels a pull as soon as the left one moves.',
        2: 'A single block alone would oscillate at √(k/m) = 10 rad/s, but the coupling changes the equations. The motion contains 10 and 20 rad/s together.'
      },
      teaching: {
        predict: 'Before running the code, predict whether the right block’s displacement at t = 0.1 s is positive or negative, and whether with a weak 5 N/m coupling the right block’s swing will ever grow as large as the pulled block’s was.',
        columns: ['Quantity', 'Strong coupling (150 N/m)', 'Weak coupling (5 N/m)'],
        rows: [['In-phase mode', '10 rad/s', '10 rad/s'], ['Opposed mode', '20 rad/s', '10.49 rad/s'], ['Energy transfer time', 'about 0.31 s', '6.4 s']],
        experiment: {
          prompt: 'Step the two coupled equations forward and compare with the sum of the two modes, then watch the energy move with weak coupling.',
          inputs: [
            { id: 'two-mass-check', label: 'Fourth-order Runge-Kutta steps against the mode sum at t = 0.1 s (150 N/m coupling)', code: `import math
k, kc, m = 100.0, 150.0, 1.0

def f(s):
    x1, x2, v1, v2 = s
    return [v1, v2, (-(k + kc) * x1 + kc * x2) / m, (kc * x1 - (k + kc) * x2) / m]

def step(s, dt):
    k1 = f(s)
    k2 = f([a + dt / 2 * b for a, b in zip(s, k1)])
    k3 = f([a + dt / 2 * b for a, b in zip(s, k2)])
    k4 = f([a + dt * b for a, b in zip(s, k3)])
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(s, k1, k2, k3, k4)]

s = [0.02, 0.0, 0.0, 0.0]
for _ in range(200):
    s = step(s, 0.0005)
t = 0.1
print(round(s[0], 5), round(s[1], 5), round(0.01 * (math.cos(10 * t) + math.cos(20 * t)), 5), round(0.01 * (math.cos(10 * t) - math.cos(20 * t)), 5))`, observed: '0.00124 0.00956 0.00124 0.00956', explanation: 'The stepped displacements match the two-cosine formulas: the right block has moved to 0.00956 m while the left is at 0.00124 m, so the motion is the sum of the two modes.' },
            { id: 'weak-coupling', label: 'Weak coupling (5 N/m): the swing envelope of each block at the start and after half a beat', code: `import math
k, kc, m = 100.0, 5.0, 1.0
w1, w2 = math.sqrt(k / m), math.sqrt((k + 2 * kc) / m)
d = w2 - w1
transfer = math.pi / d
print(round(w1, 3), round(w2, 3), round(transfer, 2))
for t in (0.0, transfer):
    env1 = abs(0.02 * math.cos(d * t / 2))
    env2 = abs(0.02 * math.sin(d * t / 2))
    print(round(t, 2), round(env1, 4), round(env2, 4))`, observed: '10.0 10.488 6.44\n0.0 0.02 0.0\n6.44 0.0 0.02', explanation: 'Each block swings at about 10.24 rad/s inside a slow envelope. At the start the pulled block has the whole 0.02 m envelope. After 6.44 s its envelope is zero and the other block has all of it. Weak coupling passes the energy slowly and almost completely.' }
          ]
        },
        reflection: { question: 'Two identical pendulums hang from a shared, slightly flexible beam. Why does one pendulum, set swinging, slowly stop while the other builds up?', answer: 'The beam couples them weakly, so the two normal modes (swinging together and in opposition) have slightly different frequencies. Their beating moves the energy back and forth, and at the half-beat the first pendulum is nearly still and the second has all of the swing.' }
      },
      margin: { title: 'Huygens and the clocks that agreed', text: 'In 1665 Christiaan Huygens noticed that two pendulum clocks hung from one beam ended up swinging in exact opposition. The beam is a weak coupling, and the opposed-swing pattern is one of the normal modes of the pair.', source: ['Huygens · Horologium Oscillatorium, 1673', 'https://en.wikipedia.org/wiki/Christiaan_Huygens'] },
      source: ['OpenStax · University Physics Volume 1, Chapter 15, Oscillations', 'https://openstax.org/books/university-physics-volume-1/pages/15-introduction']
    },
    {
      id: 'physics-mode-expansion', title: 'Split any start into modes with the mass-weighted projection',
      lesson: [
        'A 1 kg block and a 2 kg block sit between walls. The light block has a 100 N/m wall spring, the heavy one a 200 N/m wall spring, and a 200 N/m spring joins them. The two normal modes are (1, 1) at 10 rad/s and (2, −1) at 20 rad/s. Pull only the light block 3 cm and release. Predict how much of the starting displacement belongs to each mode.',
        'Your first move is probably the dot product, the tool that gave components along perpendicular axes in the vectors lessons. Try it: (0.03, 0) · (1, 1) / (1, 1) · (1, 1) = 0.015, and (0.03, 0) · (2, −1) / (2, −1) · (2, −1) = 0.012. Rebuild the start: 0.015 (1, 1) + 0.012 (2, −1) = (0.039, 0.003). That is not (0.03, 0). The dot product has been used on two vectors that are not perpendicular, since (1, 1) · (2, −1) = 1.',
        'The modes are perpendicular in a different sense. Weight each product by the mass of its block: 1 × (1)(2) + 2 × (1)(−1) = 0. With that mass-weighted dot product ⟨a, b⟩ = aᵀM b the amplitudes are c = ⟨φ, x₀⟩ / ⟨φ, φ⟩: c₁ = 0.03/3 = 0.01 m and c₂ = 0.06/6 = 0.01 m. Rebuild: 0.01 (1, 1) + 0.01 (2, −1) = (0.03, 0). The motion is x(t) = 0.01 (1, 1) cos 10t + 0.01 (2, −1) cos 20t.'
      ],
      prose: [
        'Why the mass matrix belongs in the projection: the kinetic energy is ½ vᵀM v, so the mass-weighted dot product is the natural inner product for this system. Two modes with different frequencies satisfy ⟨φ₁, φ₂⟩ = 0. To see it, take Kφ₁ = λ₁Mφ₁ and Kφ₂ = λ₂Mφ₂, multiply the first by φ₂ᵀ and the second by φ₁ᵀ, and subtract. Because K and M are symmetric, φ₂ᵀKφ₁ = φ₁ᵀKφ₂, so (λ₁ − λ₂) φ₁ᵀMφ₂ = 0. Distinct eigenvalues force the mass-weighted dot to vanish. When all masses are equal, M is a multiple of the identity and the usual dot product is correct. That is the spectral theorem in a physical setting.',
        'With the amplitudes known, the motion from rest is x(t) = Σ cᵢ φᵢ cos ωᵢt. For a start with velocities, each mode with a nonzero frequency also gets a sine part, with amplitude ⟨φᵢ, v₀⟩ / (ωᵢ ⟨φᵢ, φᵢ⟩). A mode of zero frequency has no sine to fit: it moves steadily as φᵢ(cᵢ + bᵢt), with bᵢ = ⟨φᵢ, v₀⟩ / ⟨φᵢ, φᵢ⟩, which the free molecule in the next part needs. Each mode is a separate oscillator, so the previous chapter’s solutions apply to it, and the full answer is a sum.',
        'Energy splits cleanly too. The total energy ½ x₀ᵀK x₀ equals the sum over modes of ½ ωᵢ² cᵢ² ⟨φᵢ, φᵢ⟩, with no cross terms. For the pull above, mode 1 holds ½ × 100 × 0.01² × 3 = 0.015 J, mode 2 holds ½ × 400 × 0.01² × 6 = 0.12 J, and the total is ½ × 300 × 0.03² = 0.135 J. Almost 90 % of the energy sits in the faster mode, a fact the amplitudes alone, which are equal, do not show.'
      ],
      math: ['M x″ = −K x,   K φᵢ = λᵢ M φᵢ,   ωᵢ = √λᵢ,   ⟨a, b⟩ = aᵀM b,   ⟨φᵢ, φⱼ⟩ = 0 for λᵢ ≠ λⱼ', 'x₀ = Σ cᵢ φᵢ,   cᵢ = ⟨φᵢ, x₀⟩ / ⟨φᵢ, φᵢ⟩,   x(t) = Σ cᵢ φᵢ cos ωᵢt (released from rest),   E = Σ ½ ωᵢ² cᵢ² ⟨φᵢ, φᵢ⟩'],
      worked: ['With M = diag(1, 2) and modes φ₁ = (1, 1), φ₂ = (2, −1), find the amplitudes for the start x₀ = (0, 0.03), and check the result.', 'c₁ = ⟨φ₁, x₀⟩/⟨φ₁, φ₁⟩ = (2 × 1 × 0.03)/3 = 0.02 m. c₂ = (2 × (−1) × 0.03)/6 = −0.01 m. Rebuild: 0.02 (1, 1) − 0.01 (2, −1) = (0, 0.03). The negative sign means mode 2 starts with its pattern reversed.'],
      check: ['Two blocks of different mass have normal modes φ₁ and φ₂. To find how much of mode 1 a given start contains, which procedure is correct?', ['Dot x₀ with φ₁ and divide by φ₁ · φ₁, as with perpendicular axes', 'Weight each component by the mass of its block in both products, then divide', 'Divide the first component of x₀ by the first component of φ₁'], 1, 'The modes are perpendicular in the mass-weighted dot product. Only there does projecting on one mode ignore the other.'],
      mistakes: {
        0: 'The plain dot product treats the modes as perpendicular axes. For unequal masses they are not, so the pieces do not rebuild the start.',
        2: 'A single component cannot give the share of a mode, because both modes contribute to each block’s starting displacement.'
      },
      teaching: {
        predict: 'Before running the code, predict whether the plain-dot amplitudes (0.015 and 0.012 m) rebuild the start exactly, and which mode holds most of the energy of the pull.',
        columns: ['Method', 'Mode 1 amplitude (m)', 'Mode 2 amplitude (m)', 'Rebuilt start (m)'],
        rows: [['Plain dot product', '0.015', '0.012', '(0.039, 0.003)'], ['Mass-weighted', '0.010', '0.010', '(0.030, 0.000)']],
        experiment: {
          prompt: 'Check the modes, project with and without the mass weighting, then compare a numerical run with the mode sum and split the energy.',
          inputs: [
            { id: 'mass-projection', label: 'Verify Kφ = λMφ, then project x₀ with the plain and the mass-weighted dot products', code: `M = [1.0, 2.0]
K = [[300.0, -200.0], [-200.0, 400.0]]
modes = [((1.0, 1.0), 100.0), ((2.0, -1.0), 400.0)]
x0 = [0.03, 0.0]

def dot(a, b, w=(1.0, 1.0)):
    return sum(w[i] * a[i] * b[i] for i in range(2))

for phi, lam in modes:
    Kphi = [sum(K[i][j] * phi[j] for j in range(2)) for i in range(2)]
    ok = all(abs(Kphi[i] - lam * M[i] * phi[i]) < 1e-9 for i in range(2))
    print(phi, ok)
print(dot(modes[0][0], modes[1][0]), dot(modes[0][0], modes[1][0], M))
for w in ((1.0, 1.0), (1.0, 2.0)):
    cs = [dot(phi, x0, w) / dot(phi, phi, w) for phi, lam in modes]
    rebuilt = [sum(cs[j] * modes[j][0][i] for j in range(2)) for i in range(2)]
    print(w, [round(c, 4) for c in cs], [round(r, 4) for r in rebuilt])`, observed: '(1.0, 1.0) True\n(2.0, -1.0) True\n1.0 0.0\n(1.0, 1.0) [0.015, 0.012] [0.039, 0.003]\n(1.0, 2.0) [0.01, 0.01] [0.03, 0.0]', explanation: 'Both modes pass the eigenvalue check. The plain dot product of the modes is 1, so they are not perpendicular in it, and projecting with it rebuilds (0.039, 0.003). With the mass weighting the product of the modes is 0 and the start is rebuilt exactly.' },
            { id: 'mode-run-energy', label: 'Run the coupled blocks numerically and compare x(0.1 s) with the mode sum; split the energy among the modes', code: `import math
M = [1.0, 2.0]
K = [[300.0, -200.0], [-200.0, 400.0]]

def f(s):
    x, v = s[:2], s[2:]
    a = [-sum(K[i][j] * x[j] for j in range(2)) / M[i] for i in range(2)]
    return v + a

def step(s, dt):
    k1 = f(s)
    k2 = f([a + dt / 2 * b for a, b in zip(s, k1)])
    k3 = f([a + dt / 2 * b for a, b in zip(s, k2)])
    k4 = f([a + dt * b for a, b in zip(s, k3)])
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(s, k1, k2, k3, k4)]

s = [0.03, 0.0, 0.0, 0.0]
for _ in range(200):
    s = step(s, 0.0005)
t = 0.1
mode_sum = [0.01 * math.cos(10 * t) + 0.02 * math.cos(20 * t), 0.01 * math.cos(10 * t) - 0.01 * math.cos(20 * t)]
print([round(v, 5) for v in s[:2]], [round(v, 5) for v in mode_sum])
E1 = 0.5 * 100 * 0.01 ** 2 * 3
E2 = 0.5 * 400 * 0.01 ** 2 * 6
total = 0.5 * 300 * 0.03 ** 2
print(round(E1, 4), round(E2, 4), round(total, 4))`, observed: '[-0.00292, 0.00956] [-0.00292, 0.00956]\n0.015 0.12 0.135', explanation: 'The stepped motion and the mode sum agree to five places. The mode energies 0.015 J and 0.12 J add to the 0.135 J stored in the starting stretch, so the energy has no cross terms between the modes.' }
          ]
        },
        reflection: { question: 'A guitar string is plucked near one end. Why does the sound contain mostly the first few harmonics at once, instead of a single pure tone?', answer: 'A pluck is a shape that is not a single mode, so it is a sum of several modes, and each sounds at its own frequency. The projection of the plucked shape onto each mode gives that mode’s amplitude, and plucking nearer an end puts more energy into higher modes.' }
      },
      margin: { title: 'Daniel Bernoulli and the shapes that keep their form', text: 'In the 1730s Daniel Bernoulli argued that a vibrating string can swing in a family of simple shapes, and that its general motion is a sum of them. Fourier and others built this idea into a systematic theory of expansion in modes, which is the projection used here.', source: ['Bernoulli · Commentarii Academiae Scientiarum Imperialis Petropolitanae, 1732–1733', 'https://en.wikipedia.org/wiki/Daniel_Bernoulli'] },
      source: ['MIT OpenCourseWare · 8.03SC Physics III: Vibrations and Waves, coupled oscillators', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/']
    },
    {
      id: 'physics-molecule-modes', title: 'Find the vibrations of a three-atom molecule, including the one that is not a vibration',
      lesson: [
        'A linear molecule like carbon dioxide is three masses in a row joined by two identical springs, with nothing holding it to a wall. Take the end atoms as 2 kg, the middle atom as 1 kg and each spring as 50 N/m. How many normal modes does it have, and what does each look like? One is surprising, so predict before you read on.',
        'The stiffness matrix has no wall springs: K = [[50, −50, 0], [−50, 100, −50], [0, −50, 50]], and M = diag(2, 1, 2). Three patterns satisfy Kφ = λMφ. In (1, 0, −1) the end atoms swing in opposition while the middle atom stays still: λ = 25, so ω = 5 rad/s. In (1, −4, 1) the end atoms move together and the middle atom moves against them four times as far, to keep the centre of mass fixed: λ = 125, so ω = 11.2 rad/s. The third pattern is (1, 1, 1), where all three atoms shift together: Kφ = 0, so λ = 0 and ω = 0.',
        'A mode at zero frequency is not a vibration. It is the whole molecule moving along the line, since no spring is stretched. A free object always has such a mode for each way it can translate. Pull one end atom 1 cm and release: the pull splits as 5 mm of the first mode, 1 mm of the second and 4 mm of the zero mode. The last piece is the centre of mass, which does not oscillate but moves at constant velocity, here staying put because the start is at rest.'
      ],
      prose: [
        'Count the modes. A chain of N masses has N modes, and each translation direction that the system is free to move in contributes a zero-frequency mode. The bounded chain of the previous part had none. The molecule has one along its axis. Zero modes come from symmetry: shifting every atom by the same amount costs no energy, and Noether’s link between that symmetry and momentum conservation shows up as a mode with Kφ = 0.',
        'Each mode’s shape follows from the physics. In the first mode the middle atom is at the centre of symmetry and cannot move. In the second the centre of mass must stay fixed, so the weighted sum 2(1) + 1(−4) + 2(1) = 0 must vanish. In the zero mode all atoms move together. These three shapes are mass-weighted perpendicular, so the projection of the previous part gives the amplitudes: for the pull on one end atom, c = ⟨φ, x₀⟩/⟨φ, φ⟩ = 0.02/4, 0.02/20 and 0.02/5, that is 0.005, 0.001 and 0.004 m.',
        'In spectroscopy the molecule’s modes are the lines seen in its infrared and Raman spectra, and symmetry decides which are visible: the asymmetric stretch changes the molecule’s electric dipole and absorbs light, while the symmetric stretch does not. The lowest-frequency modes of real molecules, such as the bend, are weaker oscillators than the stretches and appear at lower frequencies. This chapter’s toy values give the structure and not the actual numbers.'
      ],
      math: ['K = k [[1, −1, 0], [−1, 2, −1], [0, −1, 1]],   M = diag(m_end, m_mid, m_end)', 'Modes: (1, 0, −1) with ω² = k/m_end;   (1, −m_end·2/m_mid, 1) with ω² = k(1/m_end + 2/m_mid);   (1, 1, 1) with ω = 0'],
      worked: ['For masses (2, 1, 2) kg and springs of 50 N/m, check that (1, −4, 1) is a mode and find its frequency.', 'Kφ = (50 + 200, −50 − 400 − 50, 200 + 50) = (250, −500, 250). Mφ = (2, −4, 2). So Kφ = 125 Mφ, and λ = 125, ω = √125 = 11.2 rad/s. The centre of mass 2(1) + 1(−4) + 2(1) = 0 stays fixed.'],
      check: ['A free molecule of three atoms on a line has one normal mode with ω = 0. What does that mode describe?', ['A very slow vibration that has not yet been excited', 'The whole molecule translating, with no spring stretched', 'The middle atom staying still while the others vibrate'], 1, 'The shape (1, 1, 1) stretches no spring, so it costs no energy and has no restoring force. It is uniform motion of the centre of mass.'],
      mistakes: {
        0: 'A zero frequency means no restoring force at all. It is not a slow oscillation but a motion that does not oscillate.',
        2: 'That describes the symmetric stretch, the mode (1, 0, −1), which has a nonzero frequency.'
      },
      teaching: {
        predict: 'Before running the code, predict the sizes of the three pieces of the pull, and whether the centre of mass of the molecule moves after release from rest.',
        columns: ['Mode', 'Shape', 'ω (rad/s)', 'Share of a 1 cm pull on one end atom (mm)'],
        rows: [['Symmetric stretch', '(1, 0, −1)', '5.00', '5'], ['Asymmetric stretch', '(1, −4, 1)', '11.18', '1'], ['Translation', '(1, 1, 1)', '0', '4']],
        experiment: {
          prompt: 'Check the three shapes with the stiffness and mass matrices, then simulate the pull and track the centre of mass.',
          inputs: [
            { id: 'molecule-residuals', label: 'Residuals of Kφ − λMφ for the three shapes, and the mass-weighted amplitudes of the pull', code: `M = [2.0, 1.0, 2.0]
k = 50.0
K = [[k, -k, 0.0], [-k, 2 * k, -k], [0.0, -k, k]]
modes = [((1.0, 0.0, -1.0), 25.0), ((1.0, -4.0, 1.0), 125.0), ((1.0, 1.0, 1.0), 0.0)]
x0 = [0.01, 0.0, 0.0]

def wdot(a, b):
    return sum(M[i] * a[i] * b[i] for i in range(3))

for phi, lam in modes:
    Kphi = [sum(K[i][j] * phi[j] for j in range(3)) for i in range(3)]
    res = max(abs(Kphi[i] - lam * M[i] * phi[i]) for i in range(3))
    c = wdot(phi, x0) / wdot(phi, phi)
    print(phi, round(lam ** 0.5, 3), round(res, 9), round(c * 1000, 3))`, observed: '(1.0, 0.0, -1.0) 5.0 0.0 5.0\n(1.0, -4.0, 1.0) 11.18 0.0 1.0\n(1.0, 1.0, 1.0) 0.0 0.0 4.0', explanation: 'All residuals are zero, so the three shapes are modes with frequencies 5, 11.18 and 0 rad/s. The pull is 5 mm, 1 mm and 4 mm of the three modes, adding back to the 10 mm start.' },
            { id: 'molecule-run', label: 'Simulate the pull to t = 0.3 s: compare with the mode sum and follow the centre of mass', code: `import math
M = [2.0, 1.0, 2.0]
k = 50.0
K = [[k, -k, 0.0], [-k, 2 * k, -k], [0.0, -k, k]]

def f(s):
    x, v = s[:3], s[3:]
    a = [-sum(K[i][j] * x[j] for j in range(3)) / M[i] for i in range(3)]
    return v + a

def step(s, dt):
    k1 = f(s)
    k2 = f([a + dt / 2 * b for a, b in zip(s, k1)])
    k3 = f([a + dt / 2 * b for a, b in zip(s, k2)])
    k4 = f([a + dt * b for a, b in zip(s, k3)])
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(s, k1, k2, k3, k4)]

s = [0.01, 0.0, 0.0, 0.0, 0.0, 0.0]
for _ in range(600):
    s = step(s, 0.0005)
t = 0.3
w2 = math.sqrt(125.0)
a, b, c = 0.005 * math.cos(5 * t), 0.001 * math.cos(w2 * t), 0.004
mode_sum = [a + b + c, -4 * b + c, -a + b + c]
com = sum(M[i] * s[i] for i in range(3)) / sum(M)
print([round(v, 5) for v in s[:3]], [round(v, 5) for v in mode_sum], round(com, 5))`, observed: '[0.00338, 0.00791, 0.00267] [0.00338, 0.00791, 0.00267] 0.004', explanation: 'The stepped motion matches the sum of the three modes. The centre of mass stays at 0.004 m, the zero-mode amplitude, because the molecule started at rest and no external force acts on it.' }
          ]
        },
        reflection: { question: 'A satellite is built from two modules joined by a flexible truss. Why does a vibration analysis of the whole satellite list rigid-body modes at zero frequency?', answer: 'Nothing holds the satellite in place, so shifting or rotating the whole structure stretches no part of it and costs no energy. Those free motions are modes with zero frequency, and the engineers separate them from the true vibrations.' }
      },
      margin: { title: 'Why the molecule sings in the infrared', text: 'Infrared spectra of small molecules are read as lists of their normal-mode frequencies. Carbon dioxide has a symmetric stretch, a bend and an asymmetric stretch, and the bend and the asymmetric stretch absorb infrared strongly, which is part of why the gas traps heat.', source: ['Herzberg · Infrared and Raman Spectra of Polyatomic Molecules, 1945', 'https://en.wikipedia.org/wiki/Infrared_spectroscopy'] },
      source: ['MIT OpenCourseWare · 8.03SC Physics III: Vibrations and Waves, coupled oscillators', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/']
    },
    {
      id: 'physics-chain-limit', title: 'Add masses to the chain until it behaves like a string',
      lesson: [
        'Five equal masses of 1 kg sit in a row between two walls, joined to each other and to the walls by six springs of 100 N/m. Predict the lowest mode frequency, and whether the fifth mode is five times as fast as the first.',
        'The modes of this chain have the shape sin(nπj/6) for atom j = 1 to 5, and frequencies ω_n = 2√(k/m) sin(nπ/12). With k/m = 100, that gives 5.18, 10.0, 14.1, 17.3 and 19.3 rad/s. A stretched string of the same length and stiffness has modes at multiples of one frequency, and for this chain the multiple is π√(k/m)/(N + 1) = 5.24 rad/s, so a string would give 5.24, 10.5, 15.7, 20.9 and 26.2. The low modes agree to a few percent. The highest mode, at 19.3 rad/s, falls well short of 26.2.',
        'The disagreement grows with n because the chain has a ceiling: no mode can exceed 2√(k/m) = 20 rad/s, which is the pattern where neighbours move in opposition. Make the chain longer and the low modes track the string more closely, while the ceiling stays at 20 rad/s. A long chain is a string for slow, long-wavelength motion and a lattice for fast, short-wavelength motion.'
      ],
      prose: [
        'The result comes from the same method. For equal masses and springs the stiffness matrix K/m has 2k/m on the diagonal and −k/m next to it. Trying φ_j = sin(nπj/(N + 1)), the product sin((j − 1)θ) + sin((j + 1)θ) = 2 cos θ sin(jθ) turns the matrix product into a number times φ_j, so φ is an eigenvector with λ = (k/m)(2 − 2 cos θ) = (4k/m) sin²(θ/2), where θ = nπ/(N + 1). The boundary conditions are built in because the sine vanishes at j = 0 and j = N + 1.',
        'For small θ the sine is nearly its argument, so ω ≈ (k/m)^½ θ, which is linear in the wavenumber: waves of all wavelengths travel at the same speed v = a√(k/m), with a the spacing. That is the nondispersive string. For larger θ the frequency curves below the straight line, so short waves travel more slowly than long ones. This is dispersion, the subject of the Waves chapters that follow, and it limits how sharply a pulse can be carried by a chain of atoms.',
        'The same formula describes a crystal’s sound waves and the cutoff above which a crystal cannot carry vibration, a maximum frequency that sets the scale of the Debye temperature. It also describes a ladder of coupled LC circuits, a model of an electrical transmission line. The distinctive result is the ceiling: a lattice has a highest frequency and a continuum does not.'
      ],
      math: ['φ_j = sin(nπj/(N + 1)),   ω_n = 2√(k/m) sin(nπ/(2(N + 1))),   n = 1…N', 'String limit (small n/N): ω_n ≈ nπ√(k/m)/(N + 1) = nπv/L,   v = a√(k/m),   L = (N + 1)a;   ceiling: ω < 2√(k/m)'],
      worked: ['For N = 5, k/m = 100 s⁻², find the third mode’s frequency and compare it with the string value.', 'θ = 3π/12 = 45°. ω₃ = 2 × 10 × sin 45° = 14.14 rad/s. The string value is 3π × 10/6 = 15.71 rad/s, so the chain’s mode is 10 % lower.'],
      check: ['A chain of 100 masses joined by springs is a good model of a string for slow waves. What happens to its modes at the highest frequencies?', ['They continue as multiples of the fundamental with no limit', 'They are slower than the string formula and stop below a maximum frequency 2√(k/m)', 'They become faster than the string formula'], 1, 'The sine in ω_n = 2√(k/m) sin(θ/2) is below its argument, so the chain falls under the straight line and has a ceiling of 2√(k/m).'],
      mistakes: {
        0: 'A chain of discrete masses has a highest frequency, and the modes bend below the evenly spaced string ladder as n grows.',
        2: 'sin x is smaller than x, so the chain’s frequencies lie below the straight string line.'
      },
      teaching: {
        predict: 'Before running the code, predict the ratio of chain to string frequency for the first and the last of five masses, and whether making the chain ten times longer brings the last mode closer to the string.',
        columns: ['Mode n', 'Chain ω (rad/s)', 'String ω (rad/s)', 'Chain / string'],
        rows: [['1', '5.18', '5.24', '0.989'], ['2', '10.00', '10.47', '0.955'], ['3', '14.14', '15.71', '0.900'], ['4', '17.32', '20.94', '0.827'], ['5', '19.32', '26.18', '0.738']],
        experiment: {
          prompt: 'Verify the sine shapes as eigenvectors of the matrix, tabulate the five modes, then repeat for fifty masses.',
          inputs: [
            { id: 'chain-five', label: 'Eigenvector check for N = 5, with chain and string frequencies', code: `import math
N, kom = 5, 100.0
w0 = math.sqrt(kom)
for n in range(1, N + 1):
    th = n * math.pi / (N + 1)
    phi = [math.sin(th * j) for j in range(1, N + 1)]
    lam = kom * (2 - 2 * math.cos(th))
    res = 0.0
    for j in range(N):
        left = phi[j - 1] if j > 0 else 0.0
        right = phi[j + 1] if j < N - 1 else 0.0
        res = max(res, abs(kom * (2 * phi[j] - left - right) - lam * phi[j]))
    chain = math.sqrt(lam)
    string = n * math.pi * w0 / (N + 1)
    print(n, round(chain, 3), round(string, 3), round(chain / string, 4), round(res, 9))`, observed: '1 5.176 5.236 0.9886 0.0\n2 10.0 10.472 0.9549 0.0\n3 14.142 15.708 0.9003 0.0\n4 17.321 20.944 0.827 0.0\n5 19.319 26.18 0.7379 0.0', explanation: 'The residuals are zero, so the sine shapes are eigenvectors. The chain-to-string ratio falls from 0.989 for the first mode to 0.738 for the fifth.' },
            { id: 'chain-fifty', label: 'Fifty masses: frequency ratio for selected modes and the ceiling', code: `import math
N, kom = 50, 100.0
w0 = math.sqrt(kom)
for n in (1, 5, 10, 25, 50):
    chain = 2 * w0 * math.sin(n * math.pi / (2 * (N + 1)))
    string = n * math.pi * w0 / (N + 1)
    print(n, round(chain, 3), round(string, 3), round(chain / string, 4))
print(2 * w0)`, observed: '1 0.616 0.616 0.9998\n5 3.068 3.08 0.9961\n10 6.063 6.16 0.9843\n25 13.923 15.4 0.9041\n50 19.991 30.8 0.649\n20.0', explanation: 'For fifty masses the first modes match the string to better than 1 %, the twenty-fifth is 10 % low, and the highest mode is at 19.99 rad/s, just under the ceiling of 20.' }
          ]
        },
        reflection: { question: 'A guitar string behaves almost like an ideal string, but a thick stiff piano wire has overtones slightly sharper than exact multiples. Is that the same effect as the chain’s ceiling?', answer: 'No, it has the opposite sign. The chain’s high modes fall below the multiples because the springs between masses act weaker for short waves. A stiff wire adds an extra restoring force for sharply bent shapes, so the high modes rise above multiples. Both are dispersion, with opposite signs.' }
      },
      margin: { title: 'Born and von Kármán count the modes of a crystal', text: 'In 1912 Max Born and Theodore von Kármán treated a crystal as a long chain of masses and springs and found that its vibrations have a highest frequency. That cutoff helped explain why the heat capacity of solids falls at low temperature.', source: ['Born and von Kármán · Physikalische Zeitschrift, 1912', 'https://en.wikipedia.org/wiki/Born%E2%80%93von_K%C3%A1rm%C3%A1n_boundary_condition'] },
      source: ['MIT OpenCourseWare · 8.03SC Physics III: Vibrations and Waves, coupled oscillators', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/']
    }
  ],
  quiz: [
    { ...choice('physics-q-pull-one-block', 'physics-two-masses', 'Two identical blocks are joined to walls and to each other by springs. Only the left block is pulled aside and released. What does the right block do?', ['Stays at rest, because it was not pulled', 'Oscillates at the frequency of a single block alone', 'Oscillates, with motion that contains both normal-mode frequencies'], 2, 'Pulling one block excites both normal modes, and the coupling spring passes force to the other block at once.'),
      mistakes: { 0: 'The coupling spring stretches as soon as the left block moves, so the right block feels a force from the first instant.', 1: 'Each block’s motion is a sum of the two mode frequencies. A single-block frequency would apply only with no coupling.' } },
    { ...choice('physics-q-mode-projection', 'physics-mode-expansion', 'Two blocks of unequal mass have normal modes φ₁ and φ₂. To find the amplitude of mode 1 in a given start, what should be done?', ['Take the plain dot product with φ₁ and divide by φ₁ · φ₁', 'Weight each component by its block’s mass in the product and the norm', 'Use only the displacement of the heavier block'], 1, 'Modes of different frequency are perpendicular in the mass-weighted product, and only there does a projection ignore the other mode.'),
      mistakes: { 0: 'Unequal masses make the modes non-perpendicular in the plain product, so the amplitudes would not rebuild the start.', 2: 'Both modes contribute to each block, so one block’s displacement cannot give the mode’s amplitude alone.' } },
    { ...choice('physics-q-chain-ceiling', 'physics-chain-limit', 'A long chain of equal masses and springs has modes of increasing frequency. Which statement about its highest modes is correct?', ['Their frequencies keep growing in equal steps', 'Their frequencies fall below equal steps and cannot pass 2√(k/m)', 'Their frequencies rise faster than equal steps'], 1, 'The frequency is 2√(k/m) sin(θ/2), and the sine is below its argument and never exceeds 1.'),
      mistakes: { 0: 'Equal steps describe a continuous string. A chain of discrete masses has a maximum frequency.', 2: 'sin x < x, so the chain lies below the equally spaced string values.' } }
  ]
}
