import { coached } from './physics-problems-mechanics.mjs'
import { codingTask } from './math-linear.mjs'

// Physics rework batch 2c (2026-12-09): graded Electricity and magnetism problem sets with the same
// expert coaching sequence as Mechanics (Picture, Principle, Set up, Check). k = 9 × 10⁹ N·m²/C².

export const electricSet = [
  coached('coulomb-scaling', 'electric-fields', 'charge-interactions', 'warmup', 'Scale the force between two charges', [600, 150, 1200], {
    prompt: 'Charges of +2 μC and +3 μC are 0.3 m apart. Use k = 9 × 10⁹ N·m²/C². Enter [force between them in mN, force in mN if the distance is doubled, force in mN if instead the 2 μC charge is doubled].',
    picture: 'Two dots on a line, a repulsive arrow on each.',
    principle: 'Coulomb’s law: F = kq₁q₂/r², an inverse-square law.',
    setup: 'F = 9 × 10⁹ × 2 × 10⁻⁶ × 3 × 10⁻⁶ / 0.09. Then scale: r × 2 divides by 4; q × 2 multiplies by 2.',
    check: 'Units: N·m²/C² × C² / m² = N. Doubling the distance must quarter the force, not halve it.',
    explanation: 'F = 54 × 10⁻³ / 0.09 = 0.6 N = 600 mN. Twice as far: 600/4 = 150 mN. Twice the charge: 1200 mN.',
    mistake: [[600, 300, 1200], null]
  }),
  coached('unequal-charges', 'electric-fields', 'charge-interactions', 'standard', 'Compare the forces on a big and a small charge', [900, 900], {
    prompt: 'A +4 μC charge and a +1 μC charge are 0.2 m apart. Use k = 9 × 10⁹ N·m²/C². Enter [size of the force on the 1 μC charge in mN, size of the force on the 4 μC charge in mN].',
    picture: 'Two dots, one arrow on each, pointing apart.',
    principle: 'Coulomb’s law gives one force for the pair, and Newton’s third law says each charge feels it equally.',
    setup: 'F = 9 × 10⁹ × 4 × 10⁻⁶ × 1 × 10⁻⁶ / 0.04, on both.',
    check: 'The formula is symmetric in q₁ and q₂, so swapping which charge you ask about cannot change the answer.',
    explanation: 'F = 36 × 10⁻³ / 0.04 = 0.9 N = 900 mN on each. The bigger charge does not push harder; the pair of forces is equal and opposite.',
    mistake: [[900, 225], 'phys.third-law-unequal']
  }),
  coached('field-then-force', 'electric-fields', 'electric-field', 'standard', 'Find a field, then the force on a negative charge', [200, -600], {
    prompt: 'A +2 nC charge sits at the origin. At a point 0.3 m to its right, find the field, then the force on a −3 nC test charge placed there. Use k = 9 × 10⁹ N·m²/C², right positive. Enter [field in N/C, force in nN].',
    picture: 'The field arrow at the point points away from the positive source. A negative charge feels a force opposite the field.',
    principle: 'The field is a property of the point; any charge placed there feels F = qE.',
    setup: 'E = kQ/r² = 9 × 10⁹ × 2 × 10⁻⁹ / 0.09. F = (−3 × 10⁻⁹) × E.',
    check: 'The field must be the same whatever test charge you use; only the force changes sign and size.',
    explanation: 'E = 18/0.09 = 200 N/C to the right. F = −3 × 10⁻⁹ × 200 = −6 × 10⁻⁷ N = −600 nN: toward the source, as opposite charges attract.',
    mistake: [[200, 600], null]
  }),
  coached('zero-field-point', 'electric-fields', 'electric-potential', 'two', 'Find where the field vanishes, then the potential there', [40, 0, 135], {
    prompt: 'A +4 nC charge sits at x = 0 and a +1 nC charge at x = 0.6 m. Use k = 9 × 10⁹ N·m²/C². Enter [the position between them, in cm, where the field is zero, the field there in N/C, the potential there in V].',
    picture: 'Between two positive charges the two field arrows point opposite ways; they can cancel nearer the weaker charge.',
    principle: 'Fields add as vectors; potentials add as signed numbers. A zero field says nothing about the potential.',
    setup: 'Zero field: 4/x² = 1/(0.6 − x)². Potential: V = k(4 × 10⁻⁹/x + 1 × 10⁻⁹/(0.6 − x)).',
    check: 'The point must be closer to the 1 nC charge, and the potential must be positive since both charges are positive.',
    explanation: 'Square roots: 2/x = 1/(0.6 − x), so 1.2 − 2x = x and x = 0.4 m = 40 cm. The field there is zero, but V = 9 × (4/0.4 + 1/0.2) = 9 × 15 = 135 V.',
    mistake: [[40, 0, 0], 'phys.zero-field-zero-potential']
  }),
  coached('potential-work', 'electric-fields', 'electric-potential', 'standard', 'Track energy as charges cross a potential difference', [120, -120, 60], {
    prompt: 'A +2 μC charge moves from a point at 100 V to a point at 40 V. Separately, an electron moves from the 40 V point to the 100 V point. Enter [work done by the field on the 2 μC charge in μJ, change in its potential energy in μJ, kinetic energy the electron gains, in eV].',
    picture: 'Potential is a height map for positive charge: positive charges roll downhill, electrons roll uphill.',
    principle: 'ΔU = qΔV, and the field’s work is −ΔU. One electronvolt is the energy an electron gains across 1 V.',
    setup: 'ΔU = 2 × 10⁻⁶ × (40 − 100). W = −ΔU. Electron: ΔU = (−e)(100 − 40).',
    check: 'Both charges move the way their own forces push them, so both gain kinetic energy.',
    explanation: 'ΔU = 2 × 10⁻⁶ × (−60) = −120 μJ, so the field does +120 μJ of work. The electron’s potential energy falls by 60 eV, so it gains 60 eV of kinetic energy.'
  }),
  coached('flash-capacitor', 'electric-fields', 'capacitance', 'context', 'Find the charge and energy in a large capacitor', [200, 200, 50], {
    prompt: 'A defibrillator’s 100 μF capacitor is charged to 2000 V. Enter [charge on the positive plate in mC, stored energy in J, stored energy in J if charged only to 1000 V].',
    picture: 'Two plates, +Q and −Q, with the battery having moved charge from one to the other.',
    principle: 'Q = CV, and the stored energy is ½CV² because the voltage builds up from zero as charge is moved.',
    setup: 'Q = 100 × 10⁻⁶ × 2000. E = ½ × 100 × 10⁻⁶ × 2000².',
    check: 'Energy goes as V², so half the voltage must give a quarter of the energy.',
    explanation: 'Q = 10⁻⁴ × 2000 = 0.2 C = 200 mC. E = ½ × 10⁻⁴ × 4 × 10⁶ = 200 J. At 1000 V: ½ × 10⁻⁴ × 10⁶ = 50 J, a quarter, because both the charge and the average voltage halve.',
    mistake: [[200, 200, 100], null]
  }),
  coached('plate-gap', 'electric-fields', 'capacitance', 'standard', 'Widen a capacitor’s gap, connected and disconnected', [120, 60, 24], {
    prompt: 'A 10 pF parallel-plate capacitor is charged by a 12 V battery. Enter [charge in pC, charge in pC if the plate gap is then doubled while the battery stays connected, voltage in V if instead the battery is first disconnected and then the gap is doubled].',
    picture: 'Two cases: battery attached (voltage fixed) or isolated plates (charge fixed).',
    principle: 'For parallel plates C ∝ 1/d. A connected battery holds V; isolated plates hold Q.',
    setup: 'Q = CV. Doubling d halves C. Connected: Q = (C/2)V. Isolated: V = Q/(C/2).',
    check: 'With the battery disconnected, charge has nowhere to go, so the voltage must rise.',
    explanation: 'Q = 10 × 12 = 120 pC. Connected: C = 5 pF, Q = 60 pC (half the charge flows back to the battery). Isolated: Q stays 120 pC, so V = 120/5 = 24 V.'
  }),
  coached('plate-field', 'electric-fields', 'electric-field', 'challenge', 'Connect voltage, field, force and work between plates', [10000, 10, 200], {
    prompt: 'Two parallel plates 2 cm apart are held at a 200 V difference. A +1 μC charge moves from the positive to the negative plate. Enter [field between the plates in V/m, force on the charge in mN, work done on it by the field in μJ].',
    picture: 'A uniform field from the + plate to the − plate, the charge sliding along it.',
    principle: 'In a uniform field E = ΔV/d. Force qE, work qΔV: two routes that must agree.',
    setup: 'E = 200/0.02. F = 10⁻⁶ × E. W = F × d and W = qΔV.',
    check: 'V/m is the same unit as N/C. The two work routes must give the same number.',
    explanation: 'E = 10 000 V/m. F = 10⁻⁶ × 10⁴ = 0.01 N = 10 mN. W = 0.01 × 0.02 = 2 × 10⁻⁴ J = 200 μJ, and qΔV = 10⁻⁶ × 200 gives the same 200 μJ.'
  })
]

export const circuitSet = [
  coached('heater-rating', 'circuits', 'current-voltage', 'warmup', 'Read a heater’s rating', [23, 2300, 2300], {
    prompt: 'A heater draws 10 A from a 230 V supply. Enter [its resistance in Ω, its power in W, the energy it uses in 1 hour, in Wh].',
    picture: 'One resistor across one source.',
    principle: 'Ohm’s law for the resistance; P = IV for the power; energy is power times time.',
    setup: 'R = 230/10. P = 10 × 230. E = P × 1 h.',
    check: 'A 2.3 kW heater for an hour uses 2.3 kWh, the unit on an electricity bill.',
    explanation: 'R = 230/10 = 23 Ω, P = 10 × 230 = 2300 W, and in one hour it uses 2300 Wh = 2.3 kWh. Check: P = V²/R = 52 900/23 = 2300 W as well.'
  }),
  coached('series-bulbs', 'circuits', 'current-voltage', 'standard', 'Compare two bulbs in series with one alone', [1, 6, 6, 24], {
    prompt: 'Two 6 Ω bulbs are in series with an ideal 12 V battery. Enter [current in A, voltage across each bulb in V, power of each bulb in W, power in W of one such bulb connected alone to the battery].',
    picture: 'One loop: battery, bulb, bulb. Then the same battery with one bulb.',
    principle: 'The battery fixes the voltage; the total resistance sets the current, which is the same through both series bulbs.',
    setup: 'I = 12/(6 + 6). V each = IR. P = I²R. Alone: P = V²/R.',
    check: 'The two bulbs’ voltages must add to 12 V, and each must be dimmer than a bulb on its own.',
    explanation: 'I = 1 A, 6 V across each, 6 W each. Alone, one bulb takes 2 A and 24 W: four times as bright, because the battery supplies voltage, not a fixed current.',
    mistake: [[2, 12, 24, 24], 'phys.battery-constant-current']
  }),
  coached('mixed-network', 'circuits', 'resistor-network', 'standard', 'Reduce a series–parallel network', [6, 3, 2, 1], {
    prompt: 'A 3 Ω and a 6 Ω resistor are in parallel, and that pair is in series with a 4 Ω resistor across an ideal 18 V battery. Enter [total resistance in Ω, battery current in A, current through the 3 Ω resistor in A, current through the 6 Ω resistor in A].',
    picture: 'Trace the paths: one path splits into two branches, which rejoin before the 4 Ω resistor.',
    principle: 'Parallel branches share a voltage; series parts share a current. Reduce, solve, then expand back out.',
    setup: 'Parallel: 3 × 6/(3 + 6). Total: that + 4. I = 18/total. Branch voltage = I × parallel resistance.',
    check: 'The branch currents must add to the battery current, and the smaller resistor must take more.',
    explanation: 'The pair is 2 Ω, total 6 Ω, so I = 3 A. The pair has 3 × 2 = 6 V across it: 2 A through 3 Ω and 1 A through 6 Ω. Check: 2 + 1 = 3 A.',
    mistake: [[13, 1, 1, 1], 'phys.more-resistors-more-resistance']
  }),
  coached('two-batteries', 'circuits', 'kirchhoff', 'two', 'Charge one battery from another', [2, 24, 12, 12], {
    prompt: 'A 12 V battery and a 6 V battery are connected positive to positive in a single loop with a 2 Ω and a 1 Ω resistor, so their voltages oppose. Treat both batteries as ideal. Enter [current in A, power delivered by the 12 V battery in W, power absorbed by the 6 V battery in W, total power in the resistors in W].',
    picture: 'One loop. Walk round it, adding each rise and drop.',
    principle: 'Kirchhoff’s loop rule: the voltage changes round a closed loop sum to zero. Energy conservation then balances the powers.',
    setup: '12 − 6 − I(2 + 1) = 0. P = IV for each battery, I²R for the resistors.',
    check: 'Delivered power must equal absorbed power plus heat.',
    explanation: 'I = 6/3 = 2 A. The 12 V battery delivers 24 W; the 6 V battery is charged at 12 W; the resistors dissipate 4 × 3 = 12 W. Check: 24 = 12 + 12.',
    mistake: [[6, 72, 36, 36], null]
  }),
  coached('flash-charging', 'circuits', 'capacitor-time', 'context', 'Follow a flash capacitor as it charges', [1000, 63, 86, 5], {
    prompt: 'A 500 μF flash capacitor charges from empty through a 2 kΩ resistor from a 10 V supply. Enter [time constant in ms, percentage of full charge after one time constant, percentage after two time constants (nearest whole percent), initial current in mA].',
    picture: 'Sketch the voltage rising quickly at first, then levelling off toward 10 V.',
    principle: 'RC charging is exponential: each time constant closes the same fraction, about 63%, of the remaining gap.',
    setup: 'τ = RC. After t: 1 − e^(−t/τ). Initial current: V/R, since the empty capacitor has no voltage.',
    check: 'After two time constants the gap left is 0.37² ≈ 0.14, not zero.',
    explanation: 'τ = 2000 × 500 × 10⁻⁶ = 1 s = 1000 ms. After 1τ: 63%. After 2τ: 1 − e⁻² ≈ 86%. Initial current: 10/2000 = 5 mA, the largest it will be.',
    mistake: [[1000, 100, 100, 5], 'phys.time-constant-is-full']
  }),
  coached('kitchen-fuse', 'circuits', 'resistor-network', 'context', 'Decide whether a fuse blows', [8, 4, 12, 1], {
    prompt: 'A 2000 W kettle and a 1000 W toaster run at the same time on a 250 V circuit protected by a 10 A fuse. Appliances on a household circuit are in parallel. Enter [kettle current in A, toaster current in A, total current in A, 1 if the fuse blows or 0 if not].',
    picture: 'Two branches across the same supply; the fuse sits in the shared wire.',
    principle: 'Each parallel branch has the full supply voltage; the shared wire carries the sum of the branch currents.',
    setup: 'I = P/V for each. Total = sum.',
    check: 'Adding an appliance in parallel always increases the current in the shared wire.',
    explanation: 'Kettle 8 A, toaster 4 A, total 12 A > 10 A, so the fuse blows. Each extra parallel appliance lowers the circuit’s total resistance.'
  }),
  coached('charge-energy', 'circuits', 'current-voltage', 'standard', 'Count charge and energy round a circuit', [120, 1080, 2], {
    prompt: 'A 9 V battery drives a steady 2 A through a resistor for 60 s. Enter [charge passing through the resistor in C, energy delivered to it in J, current in A in the wire returning to the battery].',
    picture: 'Charge circulates; energy is handed over in the resistor.',
    principle: 'Current is charge per second, the same everywhere in a series loop. Voltage is energy per charge.',
    setup: 'Q = It. E = QV.',
    check: 'The returning current equals the outgoing current: the resistor converts energy, not charge.',
    explanation: 'Q = 2 × 60 = 120 C. E = 120 × 9 = 1080 J, the same as P × t = 18 W × 60 s. The return wire carries the same 2 A: every coulomb that leaves the battery comes back, having handed over 9 J.',
    mistake: [[120, 1080, 0], 'phys.current-used-up']
  }),
  coached('remove-bulb', 'circuits', 'resistor-network', 'challenge', 'Predict what happens when one bulb is removed', [32, 8, 18, 18], {
    prompt: 'Three identical 2 Ω bulbs: A in series with a parallel pair B and C, across an ideal 12 V battery. Enter [power of A in W, power of B in W, power of A in W after C is unscrewed, power of B in W after C is unscrewed].',
    picture: 'Before: A, then a split into B and C. After: a single loop A–B.',
    principle: 'The battery fixes the voltage. Removing a branch raises the total resistance, which redistributes the voltage.',
    setup: 'Before: total 2 + 1 = 3 Ω. After: 4 Ω. P = I²R for each bulb.',
    check: 'Removing C should dim A (less current) but brighten B (a bigger share of the voltage).',
    explanation: 'Before: I = 4 A; A gets 32 W, and B and C share 4 A, so B gets 2² × 2 = 8 W. After: I = 3 A through both, so A and B each get 18 W. A dims and B brightens; the battery does not push a fixed current.',
    mistake: [[32, 8, 32, 8], 'phys.battery-constant-current']
  })
]

export const magneticSet = [
  coached('wire-force', 'magnetic-fields', 'magnetic-force', 'warmup', 'Find the force on a wire at different angles', [400, 200, 0], {
    prompt: 'A 0.5 m wire carries 4 A in a 0.2 T uniform field. Enter [force in mN when the wire is perpendicular to the field, when it makes 30° with the field, when it is parallel to the field].',
    picture: 'Draw the field lines and the wire crossing them at each angle.',
    principle: 'F = ILB sin θ, with θ between the current and the field. Only the current’s component across the field counts.',
    setup: 'ILB = 4 × 0.5 × 0.2. Multiply by sin 90°, sin 30°, sin 0°.',
    check: 'A wire running along the field lines must feel no force.',
    explanation: 'Perpendicular: 4 × 0.5 × 0.2 = 0.4 N = 400 mN. At 30°: 400 × sin 30° = 200 mN. Parallel: sin 0° = 0, so no force at all, however strong the field.',
    mistake: [[400, 200, 400], 'phys.magnetic-force-along-field']
  }),
  coached('charge-signs', 'magnetic-fields', 'magnetic-force', 'standard', 'Use the charge sign in a magnetic force', [400, 1, -1], {
    prompt: 'A +2 μC charge moves right at 500 m/s through a 0.4 T field pointing into the page. Enter [size of the force in μN, its direction code (+1 up the page, −1 down), the direction code for a −2 μC charge with the same velocity].',
    picture: 'Right-handed axes: right × into the page = up the page.',
    principle: 'F = qv × B: perpendicular to both v and B, reversed for negative q.',
    setup: '|F| = |q|vB. Direction: sign(q) × (right × into).',
    check: 'Swapping the charge sign must flip the force and leave its size alone.',
    explanation: '|F| = 2 × 10⁻⁶ × 500 × 0.4 = 4 × 10⁻⁴ N = 400 μN. Positive: up (+1). Negative: down (−1).'
  }),
  coached('radius-scaling', 'magnetic-fields', 'magnetic-paths', 'standard', 'Scale a charged particle’s circle', [20, 5, 0], {
    prompt: 'A charged particle circles with radius 10 cm in a uniform magnetic field. Enter [radius in cm at twice the speed, radius in cm at the original speed in twice the field, change in its speed in m/s over half a circle].',
    picture: 'A circle, the force always pointing to the centre, the velocity along the tangent.',
    principle: 'qvB supplies mv²/r, so r = mv/(qB). The force is perpendicular to the motion and does no work.',
    setup: 'r ∝ v/B.',
    check: 'A stronger field bends harder, so its circle must be smaller.',
    explanation: 'Twice the speed: 20 cm. Twice the field: 5 cm. The speed does not change at all; the magnetic force only turns the velocity.',
    mistake: [[20, 20, 0], null]
  }),
  coached('isotope-split', 'magnetic-fields', 'magnetic-paths', 'two', 'Separate two isotopes in a magnetic field', [5, 10, 10], {
    prompt: 'Two ions with the same charge and the same speed enter a uniform magnetic field together, moving perpendicular to it. The lighter ion circles with radius 5 cm; the heavier has twice the mass. Each completes a half circle and lands on a detector at the entry line. Enter [radius of the lighter ion in cm, radius of the heavier in cm, distance between their landing points in cm].',
    picture: 'Two half circles starting at the same point on a straight line, one twice as wide as the other.',
    principle: 'r = mv/(qB): with v, q and B shared, the radius is proportional to mass.',
    setup: 'r₂ = 2 × 5. Landing points are one diameter from the entry: 2r.',
    check: 'The separation is the difference in diameters, not in radii.',
    explanation: 'Radii 5 cm and 10 cm. Landing points 10 cm and 20 cm from the entry, so they land 10 cm apart. This is how a mass spectrometer sorts isotopes.',
    mistake: [[5, 10, 5], null]
  }),
  coached('wire-field-distance', 'magnetic-fields', 'magnetic-sources', 'context', 'Find the field near a straight wire', [100, 50, 25], {
    prompt: 'A long straight wire carries 10 A. Use B = μ₀I/(2πr) with μ₀/(2π) = 2 × 10⁻⁷ T·m/A. Enter [field in μT at 2 cm, at 4 cm, at 8 cm].',
    picture: 'Circles round the wire; the field weakens outward.',
    principle: 'A long wire’s field falls as 1/r, not 1/r².',
    setup: 'B = 2 × 10⁻⁷ × 10 / r.',
    check: 'Doubling the distance halves the field. Earth’s field is about 50 μT, so a compass 4 cm away swings noticeably.',
    explanation: 'At 2 cm: 2 × 10⁻⁶ / 0.02 = 10⁻⁴ T = 100 μT. At 4 cm: 50 μT. At 8 cm: 25 μT. Each doubling of distance halves the field, the 1/r pattern of a long line source.',
    mistake: [[100, 25, 6], null]
  }),
  coached('motor-coil', 'magnetic-fields', 'magnetic-paths', 'standard', 'Find a motor coil’s torque', [500, 0], {
    prompt: 'A rectangular coil of 50 turns, area 0.01 m², carries 2 A in a 0.5 T field. Enter [greatest torque in mN·m, torque in mN·m when the coil’s plane is perpendicular to the field].',
    picture: 'Side view: the two long sides carry opposite currents, so their forces form a couple.',
    principle: 'The forces on opposite sides are equal and opposite (zero net force) but have a torque NIAB sin θ, with θ between the normal and the field.',
    setup: 'τ_max = 50 × 2 × 0.01 × 0.5.',
    check: 'When the coil’s normal lines up with the field, the two forces pull along the same line and cannot turn it.',
    explanation: 'τ_max = 0.5 N·m = 500 mN·m. With the plane perpendicular to the field, the normal is parallel to it and the torque is zero, which is why motors need a commutator.'
  }),
  coached('parallel-wires', 'magnetic-fields', 'magnetic-sources', 'two', 'Find the force between two parallel wires', [400, 400, 1], {
    prompt: 'Two long parallel wires 0.1 m apart carry 10 A and 20 A in the same direction. Use μ₀/(2π) = 2 × 10⁻⁷ T·m/A. Enter [force per metre on the 10 A wire in μN, force per metre on the 20 A wire in μN, 1 if they attract or 0 if they repel].',
    picture: 'Each wire sits in the other’s circular field.',
    principle: 'Field of one wire, then F/L = I₂B₁. Newton’s third law makes the two forces equal.',
    setup: 'B from the 20 A wire at 0.1 m: 2 × 10⁻⁷ × 20 / 0.1. F/L = 10 × B.',
    check: 'Doing it the other way round (field of the 10 A wire on the 20 A wire) must give the same number.',
    explanation: 'B = 40 μT, so F/L = 10 × 4 × 10⁻⁵ = 4 × 10⁻⁴ N/m = 400 μN per metre on each. Parallel currents attract.',
    mistake: [[400, 800, 1], 'phys.third-law-unequal']
  }),
  coached('velocity-selector', 'magnetic-fields', 'magnetic-force', 'challenge', 'Pick out one speed with crossed fields', [50, 50], {
    prompt: 'In a velocity selector, a 1000 V/m electric field and a 0.02 T magnetic field are perpendicular to each other and to the beam. Enter [speed in km/s of protons that pass straight through, speed in km/s of doubly charged helium ions that pass straight through].',
    picture: 'The electric force pushes one way; the magnetic force on a correctly moving ion pushes the other.',
    principle: 'Straight through means qE = qvB. The charge cancels.',
    setup: 'v = E/B.',
    check: 'Charge and mass cancel, so every species picks out the same speed.',
    explanation: 'v = 1000/0.02 = 50 000 m/s = 50 km/s for protons and for helium ions alike. Faster ions are bent by the magnetic force, slower ones by the electric force.',
    mistake: [[50, 25], null]
  })
]

export const inductionSet = [
  coached('loop-flux', 'induction', 'magnetic-flux', 'warmup', 'Find the flux through a tilted loop', [20, 10, 0], {
    prompt: 'A 0.04 m² loop sits in a uniform 0.5 T field. Enter [flux in mWb with the loop’s normal along the field, with the normal at 60° to the field, with the normal perpendicular to the field].',
    picture: 'Draw the normal arrow sticking out of the loop and the field lines.',
    principle: 'Φ = BA cos θ, θ measured from the normal.',
    setup: 'BA = 0.02 Wb. Multiply by cos 0°, cos 60°, cos 90°.',
    check: 'With the normal perpendicular, the field lies in the loop’s plane and threads nothing.',
    explanation: 'BA = 0.5 × 0.04 = 0.02 Wb = 20 mWb. At 60° from the normal: 20 × cos 60° = 10 mWb. At 90°: the field lies in the loop’s plane and the flux is 0.',
    mistake: [[20, 17, 0], 'phys.flux-orientation']
  }),
  coached('flux-drop', 'induction', 'faraday-lenz', 'standard', 'Find the emf as flux drops, then holds', [20, 0], {
    prompt: 'A 100-turn coil has 20 mWb of flux through each turn. The flux falls steadily to zero in 0.1 s, then stays at zero. Enter [emf in V during the fall, emf in V afterwards].',
    picture: 'Flux against time: a ramp down, then flat.',
    principle: 'Faraday’s law: emf = −N ΔΦ/Δt. Only change counts.',
    setup: '|emf| = 100 × 0.02 / 0.1.',
    check: 'The flat part of the graph has zero slope, so zero emf, whatever the flux level.',
    explanation: '|emf| = 100 × 0.02 / 0.1 = 20 V while the flux falls, and 0 V once it stops changing, even though there was a large flux before the fall.',
    mistake: [[20, 20], 'phys.big-flux-big-emf']
  }),
  coached('generator-speed', 'induction', 'generator-transformer', 'standard', 'Spin a generator faster', [20, 40], {
    prompt: 'A generator coil has 100 turns of area 0.02 m² and turns at 100 rad/s in a 0.1 T field. Its peak emf is NBAω. Enter [peak emf in V, peak emf in V at twice the rotation rate].',
    picture: 'The flux through the coil swings between +BA and −BA once per turn.',
    principle: 'Faster rotation changes the flux faster, so the emf rises in proportion.',
    setup: 'NBAω = 100 × 0.1 × 0.02 × 100.',
    check: 'The frequency of the output also doubles; the peak emf and frequency rise together.',
    explanation: 'Peak emf = 100 × 0.1 × 0.02 × 100 = 20 V. At twice the rate the flux changes twice as fast: 40 V, at twice the frequency.'
  }),
  coached('step-down', 'induction', 'generator-transformer', 'two', 'Step a voltage down and balance the power', [12, 100, 0], {
    prompt: 'An ideal transformer has 1200 primary turns and 60 secondary turns. The primary is on 240 V AC and the secondary supplies 2 A. Enter [secondary voltage in V, primary current in mA, steady secondary voltage in V if the primary were on 240 V DC].',
    picture: 'One iron core linking two coils; the same changing flux threads both.',
    principle: 'Faraday’s law gives V_s/V_p = N_s/N_p. Energy conservation gives V_pI_p = V_sI_s.',
    setup: 'V_s = 240 × 60/1200. I_p = 12 × 2 / 240.',
    check: 'Stepping voltage down must step current up by the same factor; DC gives steady flux and so no steady output.',
    explanation: 'V_s = 12 V. Power 24 W, so I_p = 0.1 A = 100 mA. With DC the flux is steady after switch-on, so the secondary gives 0 V.',
    mistake: [[12, 100, 12], 'phys.big-flux-big-emf']
  }),
  coached('sliding-rod', 'induction', 'faraday-lenz', 'context', 'Power a resistor with a sliding rod', [400, 200, 20, 80], {
    prompt: 'A 0.5 m rod slides at a steady 4 m/s along two rails joined by a 2 Ω resistor, in a 0.2 T field perpendicular to the rails. Enter [emf in mV, current in mA, force needed to keep the rod moving in mN, mechanical power you supply in mW].',
    picture: 'The rod and rails form a loop whose area grows as the rod moves.',
    principle: 'The growing area changes the flux: emf = BLv. The induced current feels a force BIL opposing the motion (Lenz), so you must push.',
    setup: 'emf = 0.2 × 0.5 × 4. I = emf/2. F = BIL. P = Fv.',
    check: 'Mechanical power in must equal electrical power out: Fv = emf × I.',
    explanation: 'emf = 0.4 V = 400 mV, I = 0.2 A = 200 mA, F = 0.2 × 0.2 × 0.5 = 0.02 N = 20 mN, P = 0.08 W = 80 mW. Check: 0.4 × 0.2 = 0.08 W.'
  }),
  coached('radio-light', 'induction', 'electromagnetic-waves', 'standard', 'Relate frequency and wavelength across the spectrum', [3, 600], {
    prompt: 'Electromagnetic waves travel at 3 × 10⁸ m/s in vacuum. Enter [wavelength in m of a 100 MHz radio wave, frequency in THz of 500 nm green light].',
    picture: 'One equation, two ends of the spectrum.',
    principle: 'All electromagnetic waves share the speed c in vacuum, so c = fλ links frequency and wavelength.',
    setup: 'λ = 3 × 10⁸ / 10⁸. f = 3 × 10⁸ / (5 × 10⁻⁷).',
    check: 'Shorter wavelength must mean higher frequency.',
    explanation: 'Radio: 3 × 10⁸ / 10⁸ = 3 m. Green light: 3 × 10⁸ / 5 × 10⁻⁷ = 6 × 10¹⁴ Hz = 600 THz. Same speed, frequencies a few million times apart.'
  }),
  coached('wave-fields', 'induction', 'electromagnetic-waves', 'context', 'Find a light wave’s magnetic field and travel time', [1, 150], {
    prompt: 'A light wave in vacuum has an electric field amplitude of 300 V/m. Sunlight takes 500 s to reach Earth. Use c = 3 × 10⁸ m/s. Enter [magnetic field amplitude in μT, Earth–Sun distance in millions of km].',
    picture: 'E and B oscillate together, perpendicular to each other and to the direction of travel.',
    principle: 'In vacuum |E| = c|B|. Distance = c × time.',
    setup: 'B = 300 / (3 × 10⁸). d = 3 × 10⁸ × 500.',
    check: 'The magnetic field of light is tiny in tesla because c is huge, yet it carries as much energy as the electric field.',
    explanation: 'B = 300 / 3 × 10⁸ = 10⁻⁶ T = 1 μT. d = 3 × 10⁸ × 500 = 1.5 × 10¹¹ m = 150 million km. The sunlight you see left the Sun about 8 minutes ago.'
  }),
  coached('flip-coil', 'induction', 'faraday-lenz', 'challenge', 'Rotate a coil a quarter turn, then a half turn', [100, 100], {
    prompt: 'A 50-turn coil of area 0.1 m² sits with its normal along a 0.4 T field. Enter [average emf in V if it is turned until its normal is perpendicular to the field in 0.02 s, average emf in V if instead it is turned half a turn, so the normal points opposite the field, in 0.04 s].',
    picture: 'Flux per turn: +0.04 Wb at the start; 0 after a quarter turn; −0.04 Wb after a half turn.',
    principle: 'Faraday’s law with signed flux: a half turn reverses the flux, so the change is twice the flux, not zero.',
    setup: 'Quarter: 50 × 0.04 / 0.02. Half: 50 × 0.08 / 0.04.',
    check: 'The flux has the same size at the start and end of the half turn, but opposite sign; the change is not zero.',
    explanation: 'Quarter turn: ΔΦ = 0.04 Wb, emf = 100 V. Half turn: ΔΦ = 0.08 Wb over 0.04 s, emf = 100 V again.',
    mistake: [[100, 0], 'phys.flux-orientation']
  })
]

export const emCode = [
  { ...codingTask('physics-code-axis-field', 'physics-electric-fields', 'physics-electric-field', 'independent', 'Add electric fields along a line',
    'Finish field(charges, x). charges is a list of [q, p] pairs: charge q in nC at position p in metres, all on one line. Return the electric field in N/C at position x, positive pointing right. Use k = 9 × 10⁹, so each charge contributes 9q/d² N/C at distance d. If x sits exactly on a charge the model has no answer: return None.',
    'def field(charges, x):\n    total = 0\n    for q, p in charges:\n        total += 9 * q / (x - p) ** 2\n    return total',
    'def field(charges, x):\n    total = 0\n    for q, p in charges:\n        d = x - p\n        if d == 0:\n            return None\n        direction = 1 if d > 0 else -1\n        total += direction * 9 * q / d ** 2\n    return total',
    [['field', [[[4, 0], [1, 3]], 2], 0, 'Between two positive charges', 'The 4 nC charge pushes right with 9 N/C and the 1 nC charge pushes left with 9 N/C.'],
     ['field', [[[2, 0]], -3], -2, 'Left of a positive charge', 'The field points away from a positive charge, here to the left.'],
     ['field', [[[-2, 0]], 3], -2, 'Right of a negative charge', 'The field points toward a negative charge, here to the left.'],
     ['field', [[[1, 0]], 0], null, 'At the charge itself', 'A point charge’s field grows without limit as d → 0; the model breaks there.']],
    ['Each contribution needs a direction as well as a size. Which way does a positive charge push a positive test charge?', 'The sign of x − p tells you which side of the charge you are on.'],
    'Fields add as vectors, even on a line: signs carry the directions, and contributions can cancel.'), optional: true, level: 'foundation', rung: 'two' },
  { ...codingTask('physics-code-parallel', 'physics-circuits', 'physics-resistor-network', 'independent', 'Combine resistors in parallel',
    'Finish parallel(resistors), the equivalent resistance in Ω of resistors connected in parallel. Round the result to 3 decimal places with round(value, 3). A 0 Ω branch is a short circuit: the whole combination is then 0 Ω.',
    'def parallel(resistors):\n    return round(sum(resistors), 3)',
    'def parallel(resistors):\n    if 0 in resistors:\n        return 0\n    return round(1 / sum(1 / r for r in resistors), 3)',
    [['parallel', [[6, 3]], 2, 'Two branches', '1/6 + 1/3 = 1/2, so 2 Ω, less than either branch.'],
     ['parallel', [[4, 4, 4, 4]], 1, 'Four equal branches', 'Four equal paths divide the resistance by four.'],
     ['parallel', [[6, 3, 2]], 1, 'Three branches', '1/6 + 2/6 + 3/6 = 1, so 1 Ω.'],
     ['parallel', [[5, 0]], 0, 'A short circuit', 'Dividing by zero is the model telling you all the current takes the 0 Ω path.']],
    ['Add the conductances 1/R, then take the reciprocal.', 'Check that your answer is smaller than the smallest resistor.'],
    'Adding a parallel branch always lowers the total resistance; a short circuit lowers it to zero.'), optional: true, level: 'foundation', rung: 'standard' },
  { ...codingTask('physics-code-cross', 'physics-magnetic-fields', 'physics-magnetic-force', 'independent', 'Compute a magnetic force direction',
    'Finish force(q, v, B). q is +1 or −1, and v and B are [x, y, z] lists of integers (x right, y up, z out of the page). Return q(v × B) as an [x, y, z] list.',
    'def force(q, v, B):\n    return [q * v[0] * B[0], q * v[1] * B[1], q * v[2] * B[2]]',
    'def force(q, v, B):\n    x = v[1] * B[2] - v[2] * B[1]\n    y = v[2] * B[0] - v[0] * B[2]\n    z = v[0] * B[1] - v[1] * B[0]\n    return [q * x, q * y, q * z]',
    [['force', [1, [1, 0, 0], [0, 0, -1]], [0, 1, 0], 'Right through a field into the page', 'Right × into = up for a positive charge.'],
     ['force', [-1, [1, 0, 0], [0, 0, -1]], [0, -1, 0], 'Same, negative charge', 'The sign of the charge flips the force.'],
     ['force', [1, [1, 0, 0], [2, 0, 0]], [0, 0, 0], 'Moving along the field', 'Parallel motion gives no magnetic force at all.']],
    ['Write out the cross product component by component.', 'Check that the force is perpendicular to both v and B.'],
    'The magnetic force is perpendicular to both the velocity and the field, so it vanishes along the field and never does work.'), optional: true, level: 'foundation', rung: 'two' },
  { ...codingTask('physics-code-rod', 'physics-induction', 'physics-faraday-lenz', 'independent', 'Compute a sliding-rod generator',
    'Finish rod(B, L, v, R) for a rod of length L (m) sliding at speed v (m/s) on rails joined by a resistance R (Ω), in a perpendicular field B (T). Return [emf, current, force, power]: the emf in V, the current in A, the force needed to keep the rod moving in N, and the mechanical power in W. If R is 0, the ideal model predicts infinite current: return None.',
    'def rod(B, L, v, R):\n    emf = B * L * v\n    current = emf / R\n    return [emf, current, 0, 0]',
    'def rod(B, L, v, R):\n    if R == 0:\n        return None\n    emf = B * L * v\n    current = emf / R\n    force = B * current * L\n    return [emf, current, force, force * v]',
    [['rod', [0.2, 0.5, 4, 2], [0.4, 0.2, 0.02, 0.08], 'The lesson’s rod', 'Mechanical power 0.08 W equals electrical power emf × current.'],
     ['rod', [1, 1, 2, 4], [2, 0.5, 0.5, 1], 'Stronger field', 'Power in = 0.5 N × 2 m/s = 1 W = 2 V × 0.5 A.'],
     ['rod', [1, 1, 2, 0], null, 'No resistance', 'A real rod and rails always have some resistance; the ideal model breaks.']],
    ['The induced current in the field feels a force F = BIL, opposing the motion.', 'Power you supply is force times speed.'],
    'Energy is conserved: the push you supply equals the electrical power delivered. That opposition is Lenz’s law at work.'), optional: true, level: 'foundation', rung: 'challenge' }
]

export const emProblems = [...electricSet, ...circuitSet, ...magneticSet, ...inductionSet]
