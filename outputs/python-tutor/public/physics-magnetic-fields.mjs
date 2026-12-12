import { choice } from './studio-defs.mjs'
import { numericProblem, openStaxPhysics, mitElectromagnetism } from './physics-study.mjs'

const id = 'physics-magnetic-fields'
const sources = 'physics-magnetic-sources', force = 'physics-magnetic-force', paths = 'physics-magnetic-paths'
export const magneticTask = numericProblem('physics-check-bending-charge', id, paths, 'Predict which way a charged bead bends', [40, 8, -1], {
  prompt: 'A bead of mass 2 × 10⁻⁹ kg and charge −2 μC enters a uniform 0.50 T magnetic field. Initially it moves right at 40 m/s and the field points into the page. Ignore gravity, air resistance, and electric forces. Define right and up as positive. Enter [force magnitude in μN, radius in cm, initial bend code] as whole numbers. Use +1 for up or −1 for down. 1 μN = 10⁻⁶ N and 1 m = 100 cm.',
  reflection: 'Optional explanation. Why can the bead speed stay constant even as its velocity changes?',
  category: 'magnetic-force-sign',
  hints: ['Find the direction for a positive charge, then apply the bead’s charge sign.', 'Use the perpendicular force in mv²/r. Make sure μC has been converted to C.'],
  explanation: 'A positive charge moving right with B into the page would turn up. The negative bead turns down. The magnitude is |q|vB = 40 μN, and r = mv²/F = 0.08 m = 8 cm.'
})
export const magneticFieldsUnit = {
  id, title: 'Magnetic fields, forces, and motion', requires: ['physics-forces', 'physics-circuits'],
  intro: 'Start with a compass, then predict how a field directs a moving charge or turns a current loop.',
  before: 'Bring vectors, the idea of a net force, circular motion, and the turning effect of a couple.',
  practice: magneticTask.id,
  parts: [
    {
      id: sources, title: 'Read a magnetic field around a current',
      lesson: [
        'A compass needle points along the horizontal part of the total magnetic field. A current in a nearby wire adds a second field to Earth’s. To predict the needle, first find the direction around the wire, then add the arrows.',
        'Predict before reading on. A long straight wire runs north above a compass. The current is 10 A toward north. Earth’s horizontal field points north at 25 μT. The compass sits 2 cm directly below the wire. Does its north tip swing east or west? Does it turn a full 90°?',
        'Look north along the wire. Current goes away from you, into the drawing. Point your right thumb that way. Your fingers curl clockwise. At the bottom of that circle, where the compass sits, the tangent points west.',
        'For a long straight wire in air, B ≈ (2 × 10⁻⁷ T·m/A)I/r. At 0.020 m the wire contributes 100 μT westward. In a top view, lay the 25 μT north arrow at its tip. The resultant runs from the start of the first arrow to the end of the second.',
        'Measure the angle θ from north toward west. Its tangent is the westward part divided by the northward part. The inverse tangent of 4 gives about 76° west of north. Reversing the current flips only the westward component. Moving the compass above the wire has the same effect. Doing both restores the original direction.'
      ],
      prose: [
        'The magnetic field B is a vector measured in teslas (T). A small compass points approximately along the local field, including contributions from other sources. Around a long straight wire, ideal field lines are circles centred on the wire. At a given point, the field is tangent to the circle. It grows with current and weakens as you move farther from the wire.',
        'For a loop, curl your fingers along the conventional current; your thumb gives the field direction through its centre. Putting many turns together makes a coil. A long closely wound coil has an approximately uniform interior field away from its ends. Magnetic field lines form closed paths. Poles always come in pairs: cut a bar magnet in half and each piece has its own north and south end.'
      ],
      worked: ['A straight wire carries current out of the page. At a point to its right, which way does the wire’s field point?', 'You see the right-hand fingers curl counterclockwise, so at the rightmost point the tangent is up. Reversing current reverses that arrow.'],
      check: ['Viewed face-on, a loop carries counterclockwise conventional current. Which way does its field point through the centre?', ['Into the page', 'Out of the page', 'Right, in the plane of the page'], 1, 'Curl your fingers counterclockwise; your right thumb points toward you.'],
      mistakes: {
        0: 'Clockwise conventional current sends your right thumb into the page; counterclockwise curls your fingers toward you (out of the page).',
        2: 'Through the loop centre the field runs perpendicular to the loop plane along the right-hand thumb, not in the loop plane.'
      },
      teaching: {
        predict: 'Curl the fingers of your right hand along a counterclockwise current in a circular loop. Does your thumb point toward you or away? Compare this rule with the grip for a straight wire.',
        columns: ['Current source', 'Right-hand rule step', 'Field direction', 'Effect of reversing I'],
        rows: [
          ['Wire carrying I north', 'Thumb north -> fingers curl west below', 'West below wire, east above', 'Swings east below wire'],
          ['Wire out of page', 'Thumb out -> fingers curl CCW', 'Up on the right side', 'Down on the right side'],
          ['CCW loop face-on', 'Fingers curl CCW along wire', 'Out of page through centre', 'Points into page']
        ],
        experiment: {
          prompt: 'Move to a site where the horizontal field is 20 μT. How does doubling the distance from the wire affect its contribution?',
          inputs: [
            {
              id: 'wire-compass-sum',
              label: '10 A wire 2 cm above compass: vector sum with Earth B = 20 μT north',
              code: 'b_earth = 20.0\nfor current_a in [10, -10]:\n    b_wire = round(2e-7 * current_a / 0.02 * 1e6, 1)\n    print(current_a, b_wire, round(abs(b_wire) / b_earth, 1))',
              observed: '10 100.0 5.0\n-10 -100.0 5.0',
              explanation: 'A 10 A wire 2 cm away creates 100 μT (5× Earth\'s field), swinging the needle strongly toward west or east.'
            },
            {
              id: 'distance-falloff',
              label: 'Double distance from straight wire halves field B',
              code: 'for d_cm in [2, 4]:\n    print(d_cm, round(2e-7 * 10 / (d_cm / 100) * 1e6, 1))',
              observed: '2 100.0\n4 50.0',
              explanation: 'A long straight wire\'s field falls as 1/r, halving from 100 μT to 50 μT when distance doubles.'
            }
          ]
        },
        reflection: {
          question: 'Why does a compass near a current-carrying wire point partway between north and west rather than purely west?',
          answer: 'A compass aligns with the total local magnetic field vector B_Earth + B_wire, not just the wire\'s field alone.'
        }
      },
      margin: { title: 'Ørsted watched a compass turn', text: 'Ørsted’s 1820 pamphlet describes how a wire in a completed circuit deflected a nearby magnetic needle. The direction of the deflection depended on how the wire and needle were arranged, showing an effect around the wire rather than a simple pull along it.', source: ['Ørsted · Experimenta circa effectum conflictus electrici in acum magneticam (1820), Smithsonian Libraries', 'https://library.si.edu/digital-library/book/experimentacirc00orst'] },
      source: openStaxPhysics('22.9 Magnetic fields produced by currents', '22-9-magnetic-fields-produced-by-currents-amperes-law')
    },
    {
      id: force, title: 'Use the charge sign and the perpendicular component',
      lesson: [
        'Imagine a charged bead moving along a magnetic field line, then receiving a sideways nudge. Only the motion across the field produces a magnetic force. Call the angle between the velocity and the field θ. Direction and size are easiest to work out separately.',
        'Predict before reading on. A proton moves right at 2.0 × 10⁵ m/s in a 0.50 T field pointing out of the page. Which way does it bend? Keep its speed fixed and tilt the velocity toward the field until it makes 30° with the field. What happens to the force?',
        'The magnetic force is q(v × B). Curl the fingers of your right hand from the velocity toward the field, from right to out of the page. Your thumb points down, the force direction for a positive charge. For an electron moving the same way, reverse the result.',
        'At first the whole speed is perpendicular to the field. Multiplying (1.6 × 10⁻¹⁹ C)(2.0 × 10⁵ m/s)(0.50 T) gives 1.6 × 10⁻¹⁴ N. After the tilt, only v sin 30° = 1.0 × 10⁵ m/s points right. The downward force halves to 8.0 × 10⁻¹⁵ N.',
        'At 0° or 180° the proton moves along the field line with no magnetic force. At other angles the force is perpendicular to the velocity. It can redirect the proton without doing work or changing its speed.'
      ],
      prose: [
        'The force magnitude is |q|vB sin θ, where θ is the angle between velocity and field. Curl the fingers of your right hand from the velocity toward the magnetic field through the smaller angle. The thumb gives the force direction for a positive charge. In a right-handed frame, right crossed with up is out of the page; right crossed with into the page is up.',
        'For a charge at rest or moving parallel to the field, the magnetic force is zero. For a perpendicular velocity it is largest at the given speed and field. A magnetic force on a point charge is perpendicular to its instantaneous velocity so it does no work. The electric part of the Lorentz force qE can change speed when it has a component along the velocity.'
      ],
      math: ['F_magnetic = q(v × B)', '|F_magnetic| = |q|vB sin θ'],
      schematic: { caption: 'Initial force for a charge moving right into a region with B into the page',
        description: 'Velocity points right from the centre. The field points into the page. The positive-charge force arrow points up and the negative-charge force arrow points down.',
        box: [400, 190], paths: ['M155 85h105l-9-5 M260 85l-9 5', 'M155 85V29l-5 9 M155 29l5 9', 'M155 85v59l-5-9 M155 144l5-9', 'M62 73l14 14 M76 73L62 87'],
        labels: [[282, 89, 'Velocity'], [171, 28, 'Force on +q'], [171, 147, 'Force on −q'], [18, 117, 'B into page']], dots: [[155, 85]] },
      worked: ['A +3 μC particle moves upward at 20 m/s in a 0.40 T field that points upward. Find its magnetic force.', 'The directions are parallel. The perpendicular component is zero, so its magnetic force is zero even though it is moving.'],
      check: ['A negative charge moves right. The field points into the page. Which way does its force point?', ['Up', 'Down', 'Into the page'], 1, 'The right-hand direction is up for a positive charge. The negative charge flips it.'],
      mistakes: {
        0: 'Up is the right-hand v × B direction for a POSITIVE charge; a negative charge flips the direction to down.',
        2: 'Magnetic force is always perpendicular to BOTH velocity and B, so it can never point along B (into the page).'
      },
      teaching: {
        predict: 'Reverse the field so it points into the page. Keep the velocity to the right. Sketch the new force on a positive charge and on a negative one. Could either force change the speed?',
        columns: ['Velocity vs B', 'Charge sign', 'Magnitude |q|vB sin θ', 'Direction & work'],
        rows: [
          ['Right (⊥ to B into page)', '+q', '|q|vB (max)', 'Up, W = 0'],
          ['Right (⊥ to B into page)', '−q', '|q|vB (max)', 'Down, W = 0'],
          ['Along the field line (0° or 180°)', '±q', '0', 'No force, W = 0']
        ],
        experiment: {
          prompt: 'Verify sin θ scaling with angle and confirm F · v = 0 regardless of charge sign.',
          inputs: [
            {
              id: 'tilt-angle-factor',
              label: 'Proton at 90° vs 30° vs 0° in 0.50 T field',
              code: 'from math import sin, radians\nq, v, b = 1.6e-19, 2e5, 0.50\nfor deg in [90, 30, 0]:\n    print(deg, round(q * v * b * sin(radians(deg)) * 1e15, 2))',
              observed: '90 16.0\n30 8.0\n0 0.0',
              explanation: 'Only v sin θ perpendicular to B contributes: 8.0 fN at 30° and 0 fN along the field (0°).'
            },
            {
              id: 'sign-reversal-work',
              label: 'Flip charge sign: force reverses while F · v stays 0',
              code: 'for q in [2e-6, -2e-6]:\n    fx, fy, vx, vy = 0, q * 40 * 0.5, 40, 0\n    print(q > 0, round(fy * 1e6, 1), fx * vx + fy * vy)',
              observed: 'True 40.0 0.0\nFalse -40.0 0.0',
              explanation: 'Reversing q reverses the perpendicular force between +40 μN and −40 μN while F · v remains zero.'
            }
          ]
        },
        reflection: {
          question: 'Unlike electric force qE, can a static magnetic field accelerate a charge from rest or increase its speed?',
          answer: 'No: at rest v = 0 gives zero magnetic force, and when moving F_mag ⊥ v always does zero work on a point charge so kinetic energy stays constant.'
        }
      },
      source: openStaxPhysics('22.4 Magnetic field and force on a moving charge', '22-4-magnetic-field-strength-force-on-a-moving-charge-in-a-magnetic-field')
    },
    {
      id: paths, title: 'Connect bending and motor torque to mechanics',
      lesson: [
        'A charged particle can bend in a circle at constant speed. A tighter turn requires a larger acceleration. If two particles feel the same force magnitude, which one can turn more sharply?',
        'Predict before reading on. A proton and an electron enter a uniform 0.10 T field pointing into the page. Both move right at 1.0 × 10⁶ m/s. Sketch each first bend. Whose track has the larger radius, and by roughly what factor?',
        'Point your right index finger to the right and your middle finger into the page. Your thumb points up. The positive proton bends up and the negative electron bends down. They have the same charge magnitude, so each feels the same force magnitude |q|vB. The lighter electron has greater acceleration.',
        'That magnetic force supplies the inward force mv²/r. Cancel a factor of v to get r = mv/(|q|B). Using 1.67 × 10⁻²⁷ kg for the proton and 1.6 × 10⁻¹⁹ C for the charge magnitude gives 0.104 m, about 10.4 cm.',
        'The proton is about 1836 times as massive as the electron. Divide its radius by 1836 to get about 0.057 mm. This mass dependence lets a mass spectrometer separate ions of equal charge and speed. If either particle also drifts along the field, use only its perpendicular speed in the radius formula. The drift turns a circle into a helix.'
      ],
      prose: [
        'With no other forces, a point charge moving perpendicular to a uniform magnetic field feels a force of constant magnitude that stays perpendicular to its motion. Apply the circular-motion rule from Mechanics: |q|vB = mv²/r, so r = mv/(|q|B). A velocity component parallel to B goes unchanged, yielding a helix if a perpendicular component is present.',
        'A straight wire segment of length L in uniform B feels a force of magnitude ILB sin θ. Conventional current sets the direction of the length vector. On two opposite sides of a current loop the forces are opposite. A loop in a uniform field has zero net force, yet the separated forces can turn it like the couple in the torque chapter. With the loop normal parallel to the field its torque is zero.'
      ],
      math: ['r = mv/(|q|B) for circular motion with v perpendicular to B', '|F_wire| = ILB sin θ for a straight segment in uniform B'],
      worked: ['For the same charge and field, predict the orbit radius if the initial perpendicular speed doubles.', 'The radius doubles. Doubling v doubles the magnetic force |q|vB, and the radius r = mv/(|q|B) also doubles. Then mv²/r stays equal to |q|vB, so the balance still holds.'],
      check: ['A current loop in a uniform field feels zero total force. Which outcome is still possible?', ['Its centre of mass accelerates from that field', 'Its orientation changes due to a torque', 'Only a heavier loop can turn'], 1, 'Opposite forces on different parts of a loop may have moments of the same sign.'],
      mistakes: {
        0: 'With zero net force, the loop\'s centre of mass cannot accelerate (ΣF = ma = 0); separated opposite forces form a turning couple.',
        2: 'Any loop whose plane is tilted relative to B experiences a nonzero torque regardless of its mass.'
      },
      teaching: {
        predict: 'A +2 μC bead moves at 60 m/s in 0.50 T. Split its velocity into 36 m/s across the field and 48 m/s along it. Which component sets the radius? Which controls the advance per turn?',
        columns: ['Velocity split (|v| = 60 m/s)', 'v_⊥ (m/s)', 'v_∥ (m/s)', 'Force (2 μC, 0.5 T)', 'Trajectory'],
        rows: [
          ['Purely perpendicular', '60', '0', '60 μN', 'Circle'],
          ['Tilted', '36', '48', '36 μN', 'Helix (advances along B)'],
          ['Purely parallel', '0', '60', '0 μN', 'Straight line along B']
        ],
        experiment: {
          prompt: 'Compare proton vs electron cyclotron radii and verify helical force components.',
          inputs: [
            {
              id: 'proton-vs-electron-radius',
              label: 'Proton vs electron orbit radius at 1.0×10⁶ m/s in 0.10 T',
              code: 'q, v, b = 1.6e-19, 1e6, 0.10\nfor name, m in [("proton", 1.67e-27), ("electron", 9.11e-31)]:\n    print(name, round(m * v / (q * b), 6))',
              observed: 'proton 0.104375\nelectron 5.7e-05',
              explanation: 'With equal speed and |q|, the proton\'s ~1836× larger mass gives a ~1836× wider circle (10.4 cm vs 0.057 mm).'
            },
            {
              id: 'helical-tilt',
              label: 'Tilt velocity (60 m/s): circle vs helix vs straight',
              code: 'for vp, vl in [(60, 0), (36, 48), (0, 60)]:\n    print(vp, vl, round(2 * vp * 0.5, 1))',
              observed: '60 0 60.0\n36 48 36.0\n0 60 0.0',
              explanation: 'Only v_⊥ enters magnetic force |q|B v_⊥ while v_∥ drifts steadily along the field.'
            }
          ]
        },
        reflection: {
          question: 'If the magnetic field becomes nonuniform (stronger on one side than the other), does a current loop still feel zero net force?',
          answer: 'No! Only in a uniform field do opposite wire segments feel equal-magnitude opposing forces; field gradients create a net force on a magnetic dipole/loop.'
        }
      },
      questions: [['Why is there no bend when the velocity is parallel to the field?', 'A parallel velocity contributes zero to the cross product. There is no perpendicular acceleration from the field in that case.']],
      source: mitElectromagnetism('Chapter 8, §§8.3–8.5, forces, torque and trajectories', 'ch8magneti_field')
    }
  ],
  quiz: [
    { ...choice('physics-q-wire-field', sources, 'Viewed from above, a wire carries current into the page. Which way does its field circle?', ['Clockwise', 'Counterclockwise', 'Along the wire'], 0, 'The thumb points away from you and the fingers curl clockwise.'),
      mistakes: { 1: 'Counterclockwise corresponds to current coming OUT of the page toward your eye; pointing your right thumb away (into the page) curls fingers clockwise.', 2: 'Around a long straight wire, magnetic field lines form closed circles around the wire, not lines along it.' } },
    { ...choice('physics-q-magnetic-work', force, 'Only a magnetic force acts on a moving charge. What can change?', ['Its direction of motion', 'Its speed only', 'Its kinetic energy only'], 0, 'The force is perpendicular to motion and does no work on the charge.'),
      mistakes: { 1: 'Because magnetic force is perpendicular to velocity, it does zero work and cannot change speed.', 2: 'Zero work means kinetic energy stays strictly constant while momentum direction turns.' } },
    { ...choice('physics-q-field-radius', paths, 'For the same perpendicular speed and mass, what does doubling the magnetic field do to r?', ['Doubles it', 'Halves it', 'Keeps it the same'], 1, 'The radius is inversely proportional to B for these conditions.'),
      mistakes: { 0: 'Stronger magnetic field bends the particle tighter (r = mv/(|q|B)), shrinking the radius rather than growing it.', 2: 'Since F = |q|vB doubles, tighter curvature (half the radius) is needed for mv²/r to match.' } }
  ]
}
