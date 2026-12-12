import { choice } from './studio-defs.mjs'
import { numericProblem, openStaxPhysics, mitElectromagnetism } from './physics-study.mjs'

const id = 'physics-electric-fields'
const charge = 'physics-charge-interactions', field = 'physics-electric-field', potential = 'physics-electric-potential', cap = 'physics-capacitance'
export const fieldTask = numericProblem('physics-check-field-direction', id, field, 'Predict a bead’s force from two fixed charges', [10000, -20], {
  prompt: 'On the x-axis a fixed +1 μC charge is at x = −3 m and a fixed −4 μC charge at x = +2 m. Treat them as point charges and use k = 9 × 10⁹ N·m²/C² and 1 μC = 10⁻⁶ C. Positive x points right. A very small test charge of −2 μC is placed at x = 0 without moving the sources. Enter [signed x component of the net electric field in N/C, signed x component of the force on the test charge in mN] as whole numbers. 1 mN = 10⁻³ N.',
  reflection: 'Optional force sketch. Draw the two electric field arrows first, then decide what a negative test charge does.',
  category: 'electric-field-direction',
  hints: ['Draw the field at the target from each source separately. Use a positive test charge to define those arrows.', 'Convert the actual test charge to coulombs before multiplying by the net field. Keep its sign.'],
  explanation: 'The positive source to the left contributes +1000 N/C, and the negative source to the right contributes +9000 N/C. The net field points right. Multiplying by −2 × 10⁻⁶ C gives −0.020 N = −20 mN.'
})
export const balancePointTask = numericProblem('physics-null-field-point', id, field, 'Find where two like charges cancel the field', [20], {
  prompt: 'Two fixed positive point charges lie on the x-axis: +4 μC at x = 0 and +1 μC at x = 0.30 m. Use k = 9 × 10⁹ N·m²/C². Along the segment between them the net electric field is zero at one point. Enter the distance of that point from the +4 μC charge in whole centimetres as [distance].',
  category: 'electric-field-direction',
  hints: ['Between two like charges the two fields point in opposite directions. Zero net field needs equal magnitudes there.', 'Write kq/d² for each charge, with d measured from that charge, and set the two equal. Take the square root before solving.'],
  explanation: 'Let x be the distance from the +4 μC charge. Equal magnitudes give 4/x² = 1/(0.30 − x)². Taking square roots gives 2(0.30 − x) = x, so x = 0.20 m = 20 cm. The point is closer to the weaker charge, as expected. The other root, x = 0.60 m, lies outside the segment, and there both fields point the same way.'
})

export const electricFieldsUnit = {
  id, title: 'Electric charge, field, and potential', requires: ['physics-forces', 'physics-conservation'],
  intro: 'Use a signed force law, add the field from more than one source, and distinguish field strength from energy per charge.',
  before: 'Bring force and energy, signed directions, and powers of ten. The examples convert microcoulombs into coulombs.',
  practice: fieldTask.id,
  parts: [
    {
      id: charge, title: 'Predict attraction, repulsion, and distance effects',
      lesson: [
        'Like charges repel and opposite charges attract along the line joining them. Sketch the pushes on two positive beads. Now sketch the forces on a third bead between them. Which arrows belong on the same object?',
        'Predict before reading on. Fix +1 μC and +4 μC charges 30 cm apart in air. Which feels the stronger electric push from the other? Where between them could a tiny charged bead feel no net electric force?',
        'Coulomb’s law gives the force magnitude k|q₁q₂|/r². Swapping the two charges leaves the product unchanged. Use 1 μC = 10⁻⁶ C and k ≈ 9 × 10⁹ N·m²/C². Each push has size (9 × 10⁹)(10⁻⁶)(4 × 10⁻⁶)/(0.30)² = 0.40 N. This is a third-law pair. The opposite forces act on different beads.',
        'Let x be the distance in metres from +1 μC to a third, positive bead. The other distance is 0.30 − x. Halfway across, the larger source wins four to one. Move toward the smaller source until the larger one is twice as far away. The extra factor of four in charge then cancels the factor of four in distance squared.',
        'For balance, 0.30 − x = 2x. This puts the bead 10 cm from +1 μC. A negative bead reverses both arrows, so the same spot still works. Reverse just one source instead and the two arrows between them point the same way.'
      ],
      prose: [
        'Charge is measured in coulombs (C). Ordinary objects can gain or lose electrons, but the net charge of an isolated system stays constant. In a conductor some charges can rearrange over macroscopic distances. Charge in an insulator stays close to where it was placed, so only its local distribution shifts. Even a neutral object can be attracted to a charged object after its charge distribution shifts.',
        'For two point charges at rest in vacuum or approximately in air, Coulomb’s law has the same inverse-square distance pattern as gravitation. Use k ≈ 9.0 × 10⁹ N·m²/C². A microcoulomb is 10⁻⁶ C. The pair of forces has equal magnitude and opposite direction, acting on different charges. Fix one charge in place and compare the force after doubling the separation: the magnitude is one-quarter as large.'
      ],
      math: ['|F| = k|q₁q₂|/r²'],
      worked: ['Two charges of +2 μC and −2 μC are 0.30 m apart. Predict attraction or repulsion and the magnitude.', 'They attract. The magnitude is (9 × 10⁹)(4 × 10⁻¹²)/(0.30²) = 0.40 N. At 0.60 m it would be 0.10 N.'],
      check: ['With fixed charges, how does the magnitude change when the distance triples?', ['Becomes three times as large', 'Becomes one-third', 'Becomes one-ninth'], 2, 'The denominator is the square of the distance.'],
      mistakes: {
        0: 'Coulomb force weakens with distance rather than growing; moreover, distance enters as r² in the denominator.',
        1: 'Because of the inverse-square r² law, tripling separation divides the force by 3² = 9, not 3.'
      },
      teaching: {
        predict: 'Keep both charges fixed in size. If you double their separation, then triple it from the original distance, which fraction of the original force remains each time?',
        columns: ['Separation r', 'Relative force |F| / F₀', 'Rule', 'Third-law pair'],
        rows: [
          ['r₀', '1', 'Baseline k|q₁q₂|/r₀²', 'Equal & opposite'],
          ['2 r₀', '1/4', 'Inverse-square falloff', 'Equal & opposite'],
          ['3 r₀', '1/9', 'Inverse-square falloff', 'Equal & opposite']
        ],
        experiment: {
          prompt: 'Verify inverse-square distance scaling and locate the zero-force point between unequal like charges.',
          inputs: [
            {
              id: 'inverse-square-halving',
              label: 'Compare 0.30 m vs 0.60 m separation (+2 μC & +5 μC)',
              code: 'k = 9e9\nfor r in [0.30, 0.60]:\n    print(r, round(k * 2e-6 * 5e-6 / (r * r), 3))',
              observed: '0.3 1.0\n0.6 0.25',
              explanation: 'Doubling distance from 0.30 m to 0.60 m drops force from 1.0 N to 0.25 N (one-quarter).'
            },
            {
              id: 'balance-point',
              label: 'Zero-force location between +1 μC and +4 μC (0.30 m apart)',
              code: 'for x in [0.05, 0.10, 0.15]:\n    print(x, round(1 / x**2 - 4 / (0.30 - x)**2, 1) + 0.0)',
              observed: '0.05 336.0\n0.1 0.0\n0.15 -133.3',
              explanation: 'The equilibrium spot sits at x = 0.10 m, twice as close to the +1 μC charge as to the +4 μC charge.'
            }
          ]
        },
        reflection: {
          question: 'When does Coulomb\'s point-charge law k|q₁q₂|/r² stop applying directly without splitting charges into small pieces?',
          answer: 'Whenever charge distributions are extended objects close together (such as conductors whose free charges shift in response to each other) rather than point-like or spherically symmetric static distributions.'
        }
      },
      margin: { title: 'Coulomb used torque to measure a weak force', text: 'In his first 1785 memoir, Coulomb used the twist of a calibrated suspension to compare the repulsion of charged spheres at different separations. The mechanical balance made a distance law for electric force testable.', source: ['Coulomb · Premier mémoire sur l’électricité et le magnétisme, pp. 569–577', 'https://www.academie-sciences.fr/pdf/dossiers/Coulomb/Coulomb_pdf/Mem1785_p569.pdf'] },
      source: openStaxPhysics('18.3 Coulomb’s law', '18-3-coulombs-law')
    },
    {
      id: field, title: 'Add field vectors before applying a test charge',
      lesson: [
        'A probe is a measuring tool. If you replace it with a different probe, its force reading might change even when the sources have stayed perfectly still. What quantity could both probes agree on?',
        'Predict before reading on. Place a +1 nC probe 0.30 m to the right of a fixed +2 μC source. Swap in a −3 nC probe at exactly the same spot. Predict the direction and relative length of the two force arrows. What happens to the field?',
        'Take right as positive. The field points along the force on a positive probe. Here the source repels it to the right. Its magnitude is kQ/r² = (9 × 10⁹)(2 × 10⁻⁶)/(0.30)² = 2.0 × 10⁵ N/C. This describes the source at the marked spot.',
        'One nanocoulomb is 10⁻⁹ C. Use Fₓ = qEₓ, keeping the sign of each probe charge. The first force is +2.0 × 10⁻⁴ N. The second is −6.0 × 10⁻⁴ N, three times as large and pointing left.',
        'Divide each signed force by its own signed charge. Both give +2.0 × 10⁵ N/C. With several sources, add their field arrows before doing this test. It only compares the same field if neither probe rearranges the sources.'
      ],
      prose: [
        'The field E gives force per unit charge in N/C. It points away from a positive point source and toward a negative point source. Its magnitude is k|q_source|/r². For several fixed sources add the vectors at exactly the same observation point. Field arrows are a map for a possible force, even before you put a test charge there.',
        'Consider the origin with a +1 μC source at (−1, 0) m and a −1 μC source at (0, +1) m. At the origin the first field points right and the second points up. The two equal contributions are (+9000, 0) and (0, +9000) N/C. The total is (+9000, +9000) N/C, with magnitude 9000√2. A −1 μC test charge there feels (−9, −9) mN.'
      ],
      math: ['E_total = E₁ + E₂ + …', 'F_test = q_test E_total'],
      diagram: { caption: 'Two field contributions at the same observation point. Arrows are schematic.',
        description: 'At the origin, the positive source to the left gives a rightward field. The negative source above gives an upward field.',
        arrows: [{ end: [90, 0], at: [99, 5], label: 'From + charge' }, { end: [0, -53], at: [8, -51], label: 'From − charge' }] },
      worked: ['At the midpoint between equal positive sources, predict the electric field and the direction of the force on a test charge.', 'The fields have equal magnitudes and opposite directions, so their sum is zero. The force from the sources is zero for either sign of test charge.'],
      check: ['At the midpoint between equal-magnitude opposite charges, where does the field point?', ['Toward the negative source', 'Toward the positive source', 'Nowhere; the fields cancel'], 0, 'The field away from the positive source and the field toward the negative source point the same way.'],
      mistakes: {
        1: 'Field points away from + sources and toward − sources (the force on a small positive test charge), so both contributions point toward the negative source.',
        2: 'Equal opposite charges cancel scalar potential V at the midpoint, NOT vector field E—their field arrows add in the same direction.'
      },
      teaching: {
        predict: 'At the origin two sources give 9000 N/C right and 9000 N/C up. Which columns in the table should change sign when a +1 μC probe is replaced with −1 μC? What remains if you remove the probe?',
        columns: ['Test charge at (0, 0)', 'E_x (N/C)', 'E_y (N/C)', 'Force F_x (mN)', 'Force F_y (mN)'],
        rows: [
          ['0 μC (probe absent)', '+9000', '+9000', '0', '0'],
          ['+1 μC', '+9000', '+9000', '+9', '+9'],
          ['−1 μC', '+9000', '+9000', '−9', '−9']
        ],
        experiment: {
          prompt: 'Verify that E belongs to sources alone while F = qE flips sign on negative test charges.',
          inputs: [
            {
              id: 'swap-test-charge',
              label: 'Swap +1 nC and −3 nC test charges in same field',
              code: 'e = 9e9 * 2e-6 / 0.30**2\nfor q in [1e-9, -3e-9]:\n    print(e, round(q * e * 1e4, 2))',
              observed: '200000.0 2.0\n200000.0 -6.0',
              explanation: 'E remains 200,000 N/C for both trials while the force reverses from +0.2 mN to −0.6 mN.'
            },
            {
              id: 'vector-2d-sum',
              label: '2D vector field sum at origin (+1 μC at (−1,0), −1 μC at (0,1))',
              code: 'ex, ey = 9000, 9000\nfor q_uC in [1, -1]:\n    print(q_uC, ex * q_uC / 1000, ey * q_uC / 1000)',
              observed: '1 9.0 9.0\n-1 -9.0 -9.0',
              explanation: 'Add orthogonal E_x and E_y components first, then multiply by signed test charge q.'
            }
          ]
        },
        reflection: {
          question: 'Why must a real test charge be kept very small when measuring the electric field near metal objects?',
          answer: 'A large test charge induces charges to rearrange on nearby conductors (or pushes free sources), altering the very source configuration and field you want to measure.'
        }
      },
      bridge: 'electric-components',
      source: mitElectromagnetism('Chapter 2, §2.3 and Example 2.1', 'chap2coulomb_law')
    },
    {
      id: potential, title: 'Separate field arrows from voltage readings',
      lesson: [
        'A voltmeter compares two points. The voltage difference tells you the change in potential energy per coulomb. To find which way a particle accelerates, you also need its charge sign. Imagine walking from left to right between two broad plates and watching the meter climb.',
        'Predict before reading on. Hold the left plate at 0 V and the right at 100 V, separated by 2.0 cm. Release an electron from rest at the inner face of the left plate. Which way does it move? How much kinetic energy does it gain by the right plate?',
        'Away from the edges the voltage rises uniformly. The rise per metre is 100 V / 0.020 m = 5000 V/m. The electric field points toward decreasing voltage, so its rightward component is −5000 V/m.',
        'The electron has charge −1.6 × 10⁻¹⁹ C. Multiplying by the negative field component gives a positive force component. As the electron moves right, its potential energy changes by qΔV = (−1.6 × 10⁻¹⁹ C)(+100 V) = −1.6 × 10⁻¹⁷ J.',
        'With only the electric force doing work, the kinetic energy gain ΔK is 1.6 × 10⁻¹⁷ J, or 100 electronvolts. A proton released at the right plate gains the same energy going left. Its larger mass means a lower final speed. Adding 20 V to both plates changes neither trip.'
      ],
      prose: [
        'A volt is a joule per coulomb. For a charge q moved from A to B, the change in electric potential energy is q(V_B − V_A). The work by a static electric field is the negative of that change. A positive charge lowers its potential energy by moving to lower potential. A negative charge lowers it by moving to higher potential.',
        'With zero potential at infinity, one point source contributes V = kq/r. At the midpoint of equal positive charges, the field vectors cancel while their voltages add. At the midpoint of equal opposite charges, the voltages cancel while the electric fields add. A value of zero and a slope of zero answer different questions. The midpoint of equal opposite charges has V = 0 but a nonzero field, while the midpoint of like charges has a large V with zero field.'
      ],
      math: ['V_point = kq/r, with V = 0 at infinity', 'ΔU = qΔV', 'Along a uniform field: ΔV = −EₓΔx'],
      worked: ['A 2 μC positive charge moves through a potential drop of 3 V. How does its electric potential energy change?', 'The change is (2 μC)(−3 V) = −6 μJ. The field does +6 μJ of work.'],
      check: ['Two identical + charges have zero net field at their midpoint. Their potential relative to infinity is…', ['Negative', 'Zero', 'Positive'], 2, 'Both scalar contributions are positive. It is the two field vectors that cancel.'],
      mistakes: {
        0: 'Each positive charge contributes +kq/r relative to zero at infinity; adding two positive numbers cannot be negative.',
        1: 'E = 0 means zero spatial slope of potential (an extremum/saddle), NOT zero value of potential V.'
      },
      teaching: {
        predict: 'Put +2 μC at x = −2 m and +2 μC at x = +2 m. Set zero potential at infinity. At the midpoint, add the field arrows and the potential values separately. Which sum vanishes? Reverse the right charge and try again.',
        columns: ['Charge pair at x = ±2 m', 'Midpoint E_x (N/C)', 'Midpoint V (V)', 'Negative voltage slope −dV/dx'],
        rows: [
          ['Like (+2 μC, +2 μC)', '0', '+18,000', '0'],
          ['Opposite (+2 μC, −2 μC)', '+9,000', '0', '+9,000 V/m']
        ],
        experiment: {
          prompt: 'Verify scalar potential vs vector field cancellation and check plate acceleration.',
          inputs: [
            {
              id: 'like-vs-opposite-midpoint',
              label: 'Compare ++ vs +− midpoint (V vs E)',
              code: 'k, d, q = 9e9, 2, 2e-6\nfor q2 in [2e-6, -2e-6]:\n    v = k * (q + q2) / d\n    ex = k * (q - q2) / (d * d)\n    print(q2 > 0, v, ex)',
              observed: 'True 18000.0 0.0\nFalse 0.0 9000.0',
              explanation: 'Like charges cancel E while V = +18,000 V; opposite charges cancel V while E = +9,000 N/C.'
            },
            {
              id: 'parallel-plate-electron',
              label: 'Electron vs proton across 100 V plates (2 cm apart)',
              code: 'e_mag = 1.6\nprint("E (V/m):", 100 / 0.02, "dK (1e-17 J):", round(e_mag * 100 / 100, 2))',
              observed: 'E (V/m): 5000.0 dK (1e-17 J): 1.6',
              explanation: 'A 100 V gap of 0.02 m sets E = 5000 V/m and gives any elementary charge ±1.6e−17 J of kinetic energy.'
            }
          ]
        },
        reflection: {
          question: 'Why does changing the choice of zero potential (e.g., setting Earth ground = 0 V instead of infinity) leave ΔU and E completely unchanged?',
          answer: 'Adding a constant offset to V cancels in potential differences ΔV = V_B − V_A and drops out when taking spatial slopes E_x = −ΔV/Δx.'
        }
      },
      source: openStaxPhysics('19.3 Electrical potential due to a point charge', '19-3-electrical-potential-due-to-a-point-charge')
    },
    {
      id: cap, title: 'Explain what a capacitor stores',
      lesson: [
        'The first bit of charge is easy to separate onto two empty plates. Each later bit must be moved against a stronger field. That changing cost is the reason a factor of one-half appears in capacitor energy.',
        'Predict before reading on. An initially uncharged 10 μF capacitor charges through a resistor from a steady 6 V battery. At the end, how much energy is stored in the field? Did the battery supply exactly that amount?',
        'Capacitance measures separated charge per volt. Here Q = CV puts 10 μC on the positive plate for every volt. The final charges are +60 μC and −60 μC. The pair still has zero net charge. The battery transfers 6 J per coulomb throughout, so its work is (6 V)(60 μC) = 360 μJ.',
        'Follow the diagonal on the graph. At 30 μC the capacitor voltage is only 3 V. Since voltage rises linearly with charge, the average cost per coulomb is 3 V. The area of the triangle under the line gives the stored energy U = (3 V)(60 μC) = 180 μJ.',
        'The upper triangle is the other 180 μJ, dissipated in the resistor. Changing the resistance changes the charging time but leaves these areas unchanged for a complete charge from zero. Try a 3 V battery instead. Both the height and width halve, so the stored energy falls to 45 μJ.'
      ],
      prose: [
        'A charged two-plate capacitor has +Q on one plate and −Q on the other. Its net charge can be zero while its field stores energy. Capacitance C = Q/ΔV uses the magnitude of the potential difference; the farad is a coulomb per volt. For ideal parallel plates, closer spacing or greater facing area gives greater capacitance when the insulating material is the same.',
        'A 2 μF capacitor at 6 V holds 12 μC on the positive plate and stores ½C(ΔV)² = 36 μJ. The factor of one-half reflects the rise in voltage from zero to the final value as charge is moved onto the plates. If the charged capacitor is disconnected and leakage is negligible, Q stays fixed. Changing the capacitance can then change the voltage.'
      ],
      math: ['Q = CΔV (magnitudes)', 'Stored energy = ½C(ΔV)²'],
      worked: ['A different 2 μF capacitor is charged to 6 V and disconnected. Double its capacitance without losing charge. What voltage would you measure?', 'The isolated plates retain ±12 μC. The new voltage is 12 μC / 4 μF = 3 V. With the battery still attached it would instead hold 6 V and draw extra charge.'],
      check: ['At the same voltage, how much charge does a capacitor with twice the capacitance store on its positive plate?', ['Half as much', 'The same amount', 'Twice as much'], 2, 'Apply Q = CΔV with ΔV held fixed.'],
      mistakes: {
        0: 'Capacitance C = Q/ΔV is charge per volt: larger capacitance means MORE charge per volt, not less.',
        1: 'Charge stays fixed only when disconnected; at fixed ΔV, doubling C doubles Q = CΔV.'
      },
      teaching: {
        predict: 'Start with 4 μF at 6 V. Pull the plates apart until the capacitance is 2 μF. Compare doing this with the battery attached and with the capacitor isolated. Which case needs extra stored energy, and where could it come from?',
        columns: ['Halve C from 4 μF', 'Fixed quantity', 'New ΔV (V)', 'New Q (μC)', 'New energy U (μJ)'],
        rows: [
          ['Baseline (before change)', '—', '6', '24', '72'],
          ['Connected to 6 V battery', 'ΔV = 6 V', '6', '12 (halves)', '36 (halves)'],
          ['Disconnected (isolated)', 'Q = 24 μC', '12 (doubles)', '24', '144 (doubles)']
        ],
        experiment: {
          prompt: 'Compare connected vs isolated capacitor plate separation and check battery energy accounting.',
          inputs: [
            {
              id: 'connected-vs-isolated',
              label: 'Halve C (4 -> 2 μF) while connected vs disconnected',
              code: 'c0, v0 = 4, 6\nq0 = c0 * v0\nprint("connected (V=6):", 2 * v0, 0.5 * 2 * v0**2)\nprint("isolated (Q=24):", q0 / 2, 0.5 * 2 * (q0 / 2)**2)',
              observed: 'connected (V=6): 12 36.0\nisolated (Q=24): 12.0 144.0',
              explanation: 'Disconnecting traps Q = 24 μC, doubling voltage to 12 V and raising stored energy to 144 μJ via mechanical pull work.'
            },
            {
              id: 'battery-half-split',
              label: 'Battery supplies CV² while capacitor stores ½CV²',
              code: 'c, v = 10e-6, 6\nq = c * v\nprint("stored uJ:", round(0.5 * c * v**2 * 1e6, 1), "battery uJ:", round(q * v * 1e6, 1))',
              observed: 'stored uJ: 180.0 battery uJ: 360.0',
              explanation: 'Half of the 360 μJ supplied by the battery warms the circuit resistor during charging.'
            }
          ]
        },
        reflection: {
          question: 'Why is a charged capacitor\'s net charge zero even though we say it stores charge Q?',
          answer: 'One plate holds +Q and the facing plate holds −Q (total +Q − Q = 0); what is stored is charge separation and electrostatic field energy.'
        }
      },
      source: openStaxPhysics('19.5 Capacitors and dielectrics', '19-5-capacitors-and-dielectrics')
    }
  ],
  quiz: [
    { ...choice('physics-q-charge-distance', charge, 'The same charges are moved from 4 cm apart to 2 cm apart. How does the force magnitude change?', ['Doubles', 'Quadruples', 'Halves'], 1, 'Halving r makes r² one-quarter as large.'),
      mistakes: { 0: 'Force follows an inverse-square 1/r² law, so halving r multiplies the force by 2² = 4, not 2.', 2: 'Moving charges closer together increases their interaction force rather than reducing it.' } },
    { ...choice('physics-q-electric-sign', field, 'An electric field points up. Which way is the force on an electron?', ['Up', 'Down', 'Zero'], 1, 'The negative charge reverses the direction of qE.'),
      mistakes: { 0: 'Only a positive charge feels force along E; an electron has negative charge q < 0, reversing F = qE.', 2: 'A stationary electron still feels electric force qE (unlike magnetic force, which requires motion).' } },
    { ...choice('physics-q-equipotential', potential, 'A charge is moved between two points at the same potential in an electrostatic field. What is the net work done by the electric field?', ['Zero', 'Always positive', 'It is the charge times the absolute potential'], 0, 'The change in potential is zero even when the potential itself is nonzero.'),
      mistakes: { 1: 'Work depends on the difference ΔV between endpoints, which is zero on an equipotential.', 2: 'Work depends on q(V_A − V_B), not on the absolute value V relative to infinity.' } },
    { ...choice('physics-q-capacitance', cap, 'A 3 μF capacitor is at a 4 V potential difference. How much charge is on its positive plate?', ['3/4 μC', '7 μC', '12 μC'], 2, 'Multiply capacitance by potential difference.'),
      mistakes: { 0: 'Divide Q by V to get C, so Q = C × ΔV = 3 × 4 = 12 μC rather than 3/4 μC.', 1: 'Capacitance multiplies voltage (Q = CΔV); do not add C and ΔV.' } }
  ]
}
