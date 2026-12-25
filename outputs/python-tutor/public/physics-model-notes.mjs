export const physicsModelNotes = {
  'physics-samples': {
    title: 'Compare exact motion with a sampled estimate',
    model: 'A cart follows x(t) = t³ for 0 ≤ t ≤ 2 s, with the numerical value of x in metres. Its supplied speed is v(t) = 3t² in m/s, using the numerical value of t in seconds. The exact displacement is 8 m. Between measured speeds, the trapezoid estimate assumes a straight velocity segment.',
    predict: 'Using just 0 and 2 s, the speeds are 0 and 12 m/s. Sketch the line joining them. Will it give more or less than 8 m? What changes if you add the real 1 s reading?',
    comparison: { caption: 'Same trip, different sample times', columns: ['Times (s)', 'Speeds (m/s)', 'Estimate (m)', 'Estimate − exact (m)'],
      rows: [['0, 2', '0, 12', '12', '+4'], ['0, 1, 2', '0, 3, 12', '9', '+1']] },
    reason: 'The curve v = 3t² bends upward, so each straight chord sits above it. The long chord uses the mean speed 6 m/s over 2 s. The split uses two shorter chords, giving 1.5 + 7.5 = 9 m. Each width multiplies its own mean speed.',
    check: 'Compare the error here with the earlier straight-line velocity example. The earlier trapezoids were exact under that model. Smaller steps helped on this curve; the table makes no assumption about unmeasured motion in other logs.',
    related: ['physics-induction', 'physics-faraday-lenz', 'Compare with signed flux change per second'],
    example: { code: ['for pieces in [1, 2, 4]:', '    dt = 2 / pieces', '    speed = [3 * (i * dt) ** 2 for i in range(pieces + 1)]',
      '    estimate = sum(dt * (a + b) / 2 for a, b in zip(speed, speed[1:]))',
      '    print(pieces, estimate, estimate - 8)'].join('\n'), observed: '1 12.0 4.0\n2 9.0 1.0\n4 8.25 0.25',
      caption: 'Run the same trip with four intervals' },
    source: ['Driscoll & Braun · Fundamentals of Numerical Computation §5.6, composite trapezoid rule', 'https://fncbook.com/integration/']
  },
  'physics-system': {
    title: 'Move the push and redraw the system',
    model: 'Two carts touch on a horizontal frictionless track, with a 4 kg cart left of a 2 kg cart. In one trial a 12 N horizontal push acts on the heavy cart toward the right. In another it acts on the light cart toward the left. The carts remain in contact.',
    predict: 'Compare the acceleration magnitudes and the contact forces. If the total mass and push magnitude stay fixed, which quantity can still change?',
    comparison: { caption: 'Which mass does the contact force accelerate?', columns: ['Push', 'Both carts’ acceleration', 'Cart driven by contact alone', 'Contact force magnitude'],
      rows: [['Heavy cart rightward', '+2 m/s²', '2 kg', '4 N'], ['Light cart leftward', '−2 m/s²', '4 kg', '8 N']] },
    reason: 'Draw the outer boundary around both carts first. Contact is internal and the 12 N push accelerates the total 6 kg. Redraw around the cart that has no direct push. Its only horizontal force is contact, so its own mass determines the magnitude.',
    check: 'In the second trial, the light cart feels 12 N left and 8 N right. Its net 4 N left gives the same −2 m/s². Two contact forces cancel only on the combined system.',
    related: ['physics-conservation', 'physics-impulse', 'Choose a two-cart system during a collision']
  },
  'physics-work': {
    title: 'Change the force direction while keeping its magnitude',
    model: 'A bead travels 5 m east along a straight horizontal guide. It starts with 50 J of kinetic energy. Change the direction of a steady 6 N horizontal force between trials. An ideal frictionless guide constrains the bead and its reactions do no work.',
    predict: 'Which force changes the kinetic energy the most in magnitude? Can the guide push on the bead while transferring zero energy to it?',
    comparison: { caption: 'Only the component along the displacement enters the product', columns: ['Force direction', 'East component', 'Work', 'Final kinetic energy'],
      rows: [['East', '+6 N', '+30 J', '80 J'], ['North', '0 N', '0 J', '50 J'], ['West', '−6 N', '−30 J', '20 J']] },
    reason: 'Multiply the signed east component by the same +5 m every time. A northward push can still produce a guide reaction. Neither transverse force contributes work along the eastward path.',
    check: 'If the bead traverses the same segment westward with the force still east, the work is −30 J. Reversing just one vector reverses the dot product.',
    related: ['physics-magnetic-fields', 'physics-magnetic-force', 'See why a magnetic force does no work on a point charge']
  },
  'physics-supports': {
    title: 'Ask whether a calculated support can push that way',
    model: 'A 6 m board weighs 20 N at x = 3 m. It rests on two uncoupled supports at x = 1 and 5 m. In one trial a 30 N load sits at x = 4 m. In another a 100 N load sits at x = 6 m. Each support can push up but cannot pull down on the board.',
    predict: 'In the outboard-load trial, can an upward force at the left still keep the board horizontal? Solve the equations before deciding.',
    comparison: { caption: 'Use force balance and moments about the left support', columns: ['Load', 'Right support from moment balance', 'Left support from force balance', 'Feasible?'],
      rows: [['30 N at 4 m', '(40 + 90)/4 = 32.5 N', '+17.5 N', 'Yes'], ['100 N at 6 m', '(40 + 500)/4 = 135 N', '−15 N', 'No for a contact-only support']] },
    reason: 'The right reaction has a 4 m arm. The negative left result in the second trial would require a downward force. The board lifts at the left and can tip about the right support under this model.',
    check: 'For the first trial, moments about the right support give −4(17.5) + 2(20) + 1(30) = 0 N·m. For the second trial, the two weights give a net −60 N·m about that support when the left contact lifts.',
    related: ['physics-magnetic-fields', 'physics-magnetic-paths', 'Compare with two opposing forces that still turn a loop']
  },
  'physics-damped-motion': {
    title: 'Compare four dampers on the same spring',
    model: 'A 2 kg mass hangs on a 50 N/m spring with a damper of strength c. Displace it 1 m from equilibrium and release it from rest. Ignore every other loss.',
    predict: 'Which of c = 4, 10, 20 and 50 kg/s brings the mass inside the 1 cm band for good soonest, and does the strongest damper win?',
    comparison: { caption: 'The same spring and mass, four dampers', columns: ['c (kg/s)', 'Regime', 'Q', 'Time to stay within 1 % (s)'],
      rows: [['4', 'Underdamped', '2.5', '4.59'], ['10', 'Underdamped', '1.0', '1.76'], ['20', 'Critical', '0.5', '1.33'], ['50', 'Overdamped', '0.2', '4.46']] },
    reason: 'The roots of r² + (c/m)r + k/m = 0 are complex for small c, so the mass rings, and real for large c, with one root that moves toward zero as c grows. The two effects balance at c = 2√(mk) = 20 kg/s, where the double root −5 is the fastest decay available.',
    check: 'Among these four dampers the shortest time is 1.33 s at c = 20, and c = 50 takes 4.46 s, about as long as c = 4.',
    related: ['physics-wave-motion', 'physics-spring-motion', 'Compare with the undamped spring in the earlier chapter']
  },
  'physics-two-masses': {
    title: 'Change the coupling, not the blocks',
    model: 'Two 1 kg blocks are each held by a 100 N/m wall spring and joined by a coupling spring. The left block is pulled 2 cm and both are released from rest. Ignore friction.',
    predict: 'With a coupling of 5, 50 or 150 N/m, how often does the energy pass from the left block to the right?',
    comparison: { caption: 'The same blocks, three couplings', columns: ['Coupling (N/m)', 'Mode frequencies (rad/s)', 'Energy passes in (s)'],
      rows: [['5', '10 and 10.49', '6.44'], ['50', '10 and 14.14', '0.76'], ['150', '10 and 20', '0.31']] },
    reason: 'The pull is half of each normal mode. The in-phase mode never stretches the coupling spring and stays at 10 rad/s, while the opposed mode stretches it twice as much and has ω² = (k + 2κ)/m. The energy changes blocks after half a beat, π divided by the difference of the two frequencies.',
    check: 'Run the three couplings in the lesson: the transfer time falls from 6.44 s to 0.31 s as the coupling grows.',
    related: ['physics-oscillators', 'physics-damped-motion', 'Compare with a single block on one spring']
  },
  'physics-reflect-transmit': {
    title: 'Change the second string, not the pulse',
    model: 'A 10 mm pulse travels along a 0.2 kg/m string toward a knot. Both strings carry 80 N. Ignore loss and the mass of the knot.',
    predict: 'For second strings of 0.05, 0.2, 0.8 and 20 kg/m, which way up is the echo, and how much energy comes back?',
    comparison: { caption: 'The same pulse, four second strings', columns: ['Second string (kg/m)', 'Reflected (mm)', 'Transmitted (mm)', 'Energy back'],
      rows: [['0.05', '+3.3', '13.3', '11 %'], ['0.2', '0', '10', '0 %'], ['0.8', '−3.3', '6.7', '11 %'], ['20', '−8.2', '1.8', '67 %']] },
    reason: 'The knot keeps the height and the slope continuous, giving r = (c₂ − c₁)/(c₂ + c₁). A lighter second string is faster, so r is positive; a heavier one is slower, so r is negative. Energy depends only on r², so a factor of four either way reflects the same share.',
    check: 'Run the grid pulse in the lesson: a heavy second string returns −3.32 mm and passes 6.67 mm.',
    related: ['physics-wave-interference', 'physics-wave-superpose', 'Compare with two pulses that add on one string']
  },
  'physics-inertia': {
    title: 'Change the axis and the shape, not the mass',
    model: 'A uniform rod of mass 3 kg and length 1.2 m is spun by a steady 3.6 N·m torque, once about an axis through its centre and once about one end. Both axes are perpendicular to the rod. Treat the rod as thin and ignore friction.',
    predict: 'Which axis gives the larger angular acceleration, and by what factor? Then predict how a hoop of the same mass would compare with a disc.',
    comparison: { caption: 'The same rod and the same torque, two axes', columns: ['Axis', 'Moment of inertia', 'I (kg·m²)', 'Angular acceleration τ/I (rad/s²)'],
      rows: [['Through the centre', 'ML²/12', '0.36', '10'], ['Through one end', 'ML²/3', '1.44', '2.5']] },
    reason: 'More of the mass is far from an end axis, and distance enters squared. The parallel-axis term M(L/2)² = 1.08 kg·m² added to 0.36 gives 1.44, so the end axis resists the same torque four times as strongly.',
    check: 'Run the slice sums in the lesson: with 100 slices the end sum is 1.44 and the centre sum is 0.36, matching the formulas. Dividing the same 3.6 N·m by each gives 2.5 and 10 rad/s².',
    related: ['physics-equilibrium', 'physics-moments', 'Compare with torque as force times perpendicular arm']
  },
  'physics-wave-travel': {
    title: 'Separate what the driver changes from what the string changes',
    model: 'A uniform ideal string has linear density 0.25 kg/m, tension 4 N and a driver at 2 Hz. The wave speed is √(tension/density). Change either the driver frequency or tension, one at a time. Treat the waves as small and ignore reflections. Start the clock when a marked crest leaves the driver.',
    predict: 'To cut crest spacing in half, would you double the frequency or quadruple the tension? Predict which change also affects how quickly the marked crest reaches a marker 12 m away.',
    comparison: { caption: 'Wave speed and crest spacing respond differently', columns: ['Trial', 'Wave speed', 'Wavelength', 'Travel time to the 12 m marker'],
      rows: [['Original', '4 m/s', '2 m', '3 s'], ['Driver at 4 Hz', '4 m/s', '1 m', '3 s'], ['Tension at 16 N', '8 m/s', '4 m', '1.5 s']] },
    reason: 'The faster driver places more crests on each metre at the same speed. A tauter string carries a crest faster. At fixed drive frequency the faster crest travels farther during each period.',
    check: 'Multiply each frequency by its wavelength to recover speed. Use the speed to predict a single crest’s arrival, and use the period to predict gaps between arrivals.',
    related: ['physics-induction', 'physics-electromagnetic-waves', 'Compare two radio frequencies at the same vacuum speed'],
    example: { code: ['from math import sqrt', 'for tension, frequency in [(4, 2), (4, 4), (16, 2)]:',
      '    speed = sqrt(tension / 0.25)', '    print(speed, speed / frequency, 12 / speed)'].join('\n'),
      observed: '4.0 2.0 3.0\n4.0 1.0 3.0\n8.0 4.0 1.5', caption: 'Run the three wave trials' }
  },
  'physics-wave-nodes': {
    title: 'Distinguish a flat snapshot from a permanent node',
    model: 'Use the second harmonic on a string fixed at x = 0 and 4 m. At time zero the left lobe is at its positive maximum and the right lobe at its negative maximum. This is one standing mode, with every point sharing its period T.',
    predict: 'A quarter of a period later the string lies along its equilibrium line. Which of the points at 1, 2 and 3 m is actually stationary? Predict the direction of motion of the others.',
    comparison: { caption: 'Observe the same points on two different snapshots', columns: ['Point', 'Displacement at t = 0', 'Displacement at t = T/4', 'Motion at t = T/4'],
      rows: [['1 m', 'Positive maximum', '0', 'Downward'], ['2 m', '0', '0', 'Stationary'], ['3 m', 'Negative maximum', '0', 'Upward']] },
    reason: 'The lobes leave their extreme positions toward equilibrium. At the flat instant the moving points pass through equilibrium. The position halfway along the string is a node because it stays zero throughout the cycle.',
    check: 'Watch another quarter period. The left lobe is now at its negative maximum and the right at its positive maximum, while the centre has stayed at zero. A single flat frame couldn’t establish that.',
    related: ['physics-wave-interference', 'physics-wave-superpose', 'Connect the standing pattern to the sum of two waves']
  },
  'physics-electric-potential': {
    title: 'Compare a zero value with a zero slope',
    model: 'Two fixed point charges of magnitude 2 μC sit at x = −2 and +2 m. Take k = 9 × 10⁹ N·m²/C² and zero potential at infinity. The left charge is positive. The right charge is positive in one case and negative in the other.',
    predict: 'At the midpoint, in which case does the voltage cancel? In which case does the electric field cancel?',
    comparison: { caption: 'Compare potential values and field directions on the x-axis', columns: ['Right source', 'V at x = 0', 'V at x = +1 m', 'Eₓ at x = 0'],
      rows: [['+2 μC', '+18000 V', '+24000 V', '0 N/C'], ['−2 μC', '0 V', '−12000 V', '+9000 N/C']] },
    reason: 'At the midpoint each potential has magnitude 9000 V. Add the signed numbers. Each field has magnitude 4500 N/C. Add the arrows, away from a positive charge and toward a negative one. For like charges the voltage is symmetric left and right, with zero local slope at the centre.',
    check: 'In the opposite-sign case the potential drops as you move right through the midpoint, so the electric field points right. The finite change from 0 to +1 m gives an average rate, while −Eₓ at the midpoint is the local rate.',
    related: ['physics-motion', 'physics-graphs', 'Review a graph’s height versus its local slope']
  },
  'physics-kirchhoff': {
    title: 'Change an arrow, then change the circuit',
    model: 'Use the textbook circuit with an 8 V source through 2 Ω, a second source through 4 Ω, and a 4 Ω return to ground, all meeting at one node. Initially the second source is 4 V. Compare changing the direction written on paper with changing the second source to 8 V.',
    predict: 'The 4 V branch was labelled as incoming. If you redraw its arrow outgoing, does its current through the physical wire reverse? What happens if you change the actual source value?',
    comparison: { caption: 'A reversed reference arrow differs from a changed source', columns: ['Trial', 'Node potential', 'Second branch convention', 'Second branch reading'],
      rows: [['4 V source, base case', '5 V', 'Toward the node', '−0.25 A'],
        ['4 V source, reverse the arrow', '5 V', 'Away from the node', '+0.25 A'],
        ['8 V source, original arrow', '6 V', 'Toward the node', '+0.50 A']] },
    reason: 'The first two rows refer to the same physical current. The last row changes the equation itself. From (8 − V)/2 + (8 − V)/4 = V/4, the new V is 6 V. The second source now drives current into the node.',
    check: 'In the last row 1.0 + 0.5 = 1.5 A, matching the return current 6/4 A. In the base case the junction equation is 1.5 − 0.25 = 1.25 A.',
    example: { code: ['for source_two in [4, 8]:', '    node = (8 / 2 + source_two / 4) / (1 / 2 + 1 / 4 + 1 / 4)',
      '    i1, i2, out = (8 - node) / 2, (source_two - node) / 4, node / 4',
      '    print(node, i2, i1 + i2 - out)'].join('\n'),
      observed: '5.0 -0.25 0.0\n6.0 0.5 0.0', caption: 'Run both cases and check the junction residual' }
  },
  'physics-magnetic-paths': {
    title: 'Tilt the velocity while keeping its speed',
    model: 'A positive 2 μC bead enters a uniform magnetic field of 0.50 T. Ignore other forces. In all three trials its initial speed is 60 m/s. Split its velocity into components perpendicular and parallel to the field.',
    predict: 'Which component makes the bead curve? If the speedometer gives 60 m/s in every trial, do you expect the same bend in all three?',
    comparison: { caption: 'The field responds to the perpendicular velocity', columns: ['Perpendicular component', 'Parallel component', 'Force magnitude', 'Motion'],
      rows: [['60 m/s', '0 m/s', '60 μN', 'Circle'], ['36 m/s', '48 m/s', '36 μN', 'Helix'], ['0 m/s', '60 m/s', '0 μN', 'Straight along the field']] },
    reason: 'The middle pair has speed √(36² + 48²) = 60 m/s. Only the perpendicular component contributes to |q|Bv_perp. The parallel component carries the bead along the field while its perpendicular motion circles, producing the helix.',
    check: 'Hold charge magnitude and field fixed. The helix’s radius perpendicular to B is 36/60 of the first trial’s radius for the same mass. The kinetic energy stays fixed in all three trials despite the different forces.',
    related: ['physics-forces', 'physics-circular', 'Apply the inward-force rule from Mechanics']
  },
  'physics-faraday-lenz': {
    title: 'Detect a reversal hidden between flux samples',
    model: 'Consider a two-turn coil with the same signed flux per turn, φ(t) = t(4 − t). Here the numerical time is in ms and the numerical flux in μWb on 0 ≤ t ≤ 4. Viewed from the front, outward flux and counterclockwise emf are positive. The flux rises and falls, returning to its starting value.',
    predict: 'What does one average over the full interval say? Predict the signs when the same record is split at 2 ms.',
    comparison: { caption: 'Different windows answer different questions', columns: ['Interval', 'Flux change per turn', 'Average emf'],
      rows: [['0–4 ms', '0 μWb', '0 mV'], ['0–2 ms', '+4 μWb', '−4 mV'], ['2–4 ms', '−4 μWb', '+4 mV']] },
    reason: 'Faraday’s law changes the sign of the sampled slope and multiplies by the two turns. A zero net change over the large window gives zero average emf even though the coil has signals of both signs within it.',
    check: 'Average the two half-window voltages using their equal durations and you recover 0 mV. For this differentiable flux model, the instantaneous emf at 2 ms is also zero because the flux has a maximum there.',
    related: ['physics-motion', 'physics-samples', 'Compare with signed displacement and sampling error'],
    example: { code: ['def flux(t):', '    return t * (4 - t)', 'for start, end in [(0, 4), (0, 2), (2, 4)]:',
      '    print(start, end, -2 * (flux(end) - flux(start)) / (end - start))'].join('\n'),
      observed: '0 4 0.0\n0 2 -4.0\n2 4 4.0', caption: 'Run the long and short windows' }
  }
}

export const cppMotionComparison = {
  objective: 'cpp-values-divide',
  prediction: 'Two positions are 7 m and 2 m, taken 2 s apart. Predict the signed velocity from each division in the program.',
  code: ['#include <iostream>', 'int main() {', '    int change_m = 2 - 7;', '    int elapsed_s = 2;',
    '    std::cout << change_m / elapsed_s << " " << change_m / static_cast<double>(elapsed_s) << "\\n";', '}'].join('\n'),
  observed: '-2 -2.5',
  explanation: 'The first division uses two integers, so C++ truncates the quotient toward zero. The second converts elapsed_s to double before the division, giving −2.5 m/s. Storing the first result as a double afterward would keep the already truncated value.'
}
