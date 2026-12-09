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
        'A current creates a magnetic field around it. For a long straight wire, point your right thumb along conventional current. Your fingers curl in the direction of the field.',
        'Predict before reading on. A long wire runs north–south just above a compass on a table, and the needle points north. You switch on a large steady current flowing north in the wire. Which way does the needle swing?',
        'Grip the wire with your right thumb pointing north. Your fingers curl east over the top of the wire, down its east side and back west underneath it. Below the wire, where the compass is, the wire’s field points west. The needle aligns with the total field, the sum of the wire’s westward field and Earth’s northward one, so it swings toward the west. A wire 2 cm away carrying 10 A makes about 100 μT, more than the horizontal part of Earth’s field in most places, so the swing is large. Reverse the current and the needle swings east. Put the compass above the wire and it also swings east.'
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
        predict: 'Before checking the compass vector sum, predict whether a compass sits above or below a northward wire to swing west.',
        columns: ['Current source', 'Right-hand rule step', 'Field direction', 'Effect of reversing I'],
        rows: [
          ['Wire carrying I north', 'Thumb north -> fingers curl west below', 'West below wire, east above', 'Swings east below wire'],
          ['Wire out of page', 'Thumb out -> fingers curl CCW', 'Up on the right side', 'Down on the right side'],
          ['CCW loop face-on', 'Fingers curl CCW along wire', 'Out of page through centre', 'Points into page']
        ],
        experiment: {
          prompt: 'Compare wire field strength against Earth\'s horizontal field (20 μT) and test 1/r radial falloff.',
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
        'The magnetic part of the force is q(v × B). First find the right-hand direction for a positive charge, then reverse it for a negative one.',
        'Predict before reading on. A proton moves right at 2.0 × 10⁵ m/s through a 0.50 T field pointing out of the page. Which way is the magnetic force, and how large is it? What changes if the velocity is tilted to make 30° with the field?',
        'Curl your right-hand fingers from right toward out of the page. Your thumb points down the page, so the force on the positive proton points down. Its size is qvB = (1.6 × 10⁻¹⁹)(2.0 × 10⁵)(0.50) = 1.6 × 10⁻¹⁴ N. At 30° from the field, only the perpendicular part of the velocity counts, v sin 30°, which is half. The force halves to 8.0 × 10⁻¹⁵ N. The force is always perpendicular to both v and B, so it bends the path without changing the proton’s speed. An electron with the same velocity would feel a force of the same size pointing up.'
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
        predict: 'Before testing angles and charge signs, predict the dot product F_magnetic · v (and work done) for any moving point charge in a static magnetic field.',
        columns: ['Velocity vs B', 'Charge sign', 'Magnitude |q|vB sin θ', 'Direction & work'],
        rows: [
          ['Right (⊥ to B into page)', '+q', '|q|vB (max)', 'Up, W = 0'],
          ['Right (⊥ to B into page)', '−q', '|q|vB (max)', 'Down, W = 0'],
          ['Parallel (θ = 0° or 180°)', '±q', '0', 'No force, W = 0']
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
        'With uniform B and a perpendicular velocity, magnetic force supplies the inward force for circular motion. Force can also turn a current loop.',
        'Predict before reading on. A proton and an electron enter the same 0.10 T field at 1.0 × 10⁶ m/s, both moving perpendicular to it. Which makes the larger circle, and do they circle the same way?',
        'Use r = mv/(|q|B). Both have the same charge magnitude and speed, so the radius is proportional to mass. The proton’s radius is (1.67 × 10⁻²⁷)(1.0 × 10⁶)/((1.6 × 10⁻¹⁹)(0.10)) ≈ 0.10 m. The electron’s mass is about 1836 times smaller, so its radius is only about 0.06 mm. Opposite charges feel opposite forces at the same velocity, so the two circle in opposite senses. The magnetic force never speeds either particle up; it only turns it. A mass spectrometer uses the same rule: ions with equal charge and speed land at radii proportional to their masses.'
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
        predict: 'If a charged bead moves at 60 m/s in 0.50 T and tilts so v_⊥ = 36 m/s and v_∥ = 48 m/s, predict whether it traces a circle, helix, or straight line.',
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
