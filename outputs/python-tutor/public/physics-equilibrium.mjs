import { choice, practice } from './studio-defs.mjs'
import { codingTask } from './math-linear.mjs'

const id = 'physics-equilibrium'
const torqueCheck = { ...codingTask('physics-signed-torques', id, 'physics-moments', 'independent',
  'Write a signed-torque calculator',
  'Implement sum_torques(pivot, loads). A pivot is [px, py] in metres. Each load is [x, y, fx, fy], a point in metres and force components in newtons. Right and up are positive. Return the total signed torque in N·m, positive for counterclockwise turning and zero for no loads. All inputs are integers. Keep the inputs unchanged.',
  'def sum_torques(pivot, loads):\n    pass',
  'def sum_torques(pivot, loads):\n    px, py = pivot\n    total = 0\n    for x, y, fx, fy in loads:\n        total += (x - px) * fy - (y - py) * fx\n    return total',
  [['sum_torques', [[2, 1], [[4, 1, 0, 3], [2, 3, 4, 0]]], -2, 'Vertical and horizontal forces', 'The upward force contributes +6 N·m and the rightward force −8 N·m.'],
   ['sum_torques', [[3, -1], [[4, 1, 2, 4]]], 0, 'Force along its radius', 'Its line of action passes through the pivot.'],
   ['sum_torques', [[0, 0], [[2, 0, 0, -3], [-2, 0, 0, 3]]], -12, 'Both forces turn clockwise', 'The forces cancel in translation but have the same turning sign.'],
   ['sum_torques', [[5, 5], [[6, 5, 0, 7], [4, 5, 0, 7]]], 0, 'Torques cancel', 'The offsets have opposite signs about this pivot.'],
   ['sum_torques', [[1, 2], []], 0, 'No forces', 'An empty sum is zero.']],
  ['Draw the offset from the given pivot to each force, component by component.', 'Keep both terms of rₓFᵧ − rᵧFₓ even if one happens to be zero on your sample.'],
  'One useful test keeps the application point fixed and reverses just the force. The torque must reverse sign. Any computation that loses the force’s direction fails this comparison.'), optional: true,
  reflection: 'Optional test plan. Which pair of loads would expose a calculator that ignores force direction?' }

export const torqueTask = { ...torqueCheck, tests: torqueCheck.tests.map(test => ({ ...test, preserveArgs: true })) }

const oneTorque = 'def one_moment(pivot, load):\n    dx = load[0] - pivot[0]\n    dy = load[1] - pivot[1]\n    return dx * load[3] - dy * load[2]'
export const torqueLab = { ...codingTask('physics-torque-directions', id, 'physics-moments', 'lab',
  'Trace a force and its reversal',
  'Finish one_moment(pivot, load) for a single force. The pivot is [px, py] and the load is [x, y, fx, fy]. Positions are in metres and forces in newtons. Right and up are positive. Return the signed moment in N·m, positive counterclockwise. All inputs are integers. Use the exact offset from the given pivot.',
  oneTorque.replace('    return dx * load[3] - dy * load[2]', '    # Decide how the upward and rightward components turn about the pivot.\n    return 0'),
  oneTorque,
  [['one_moment', [[1, 0], [3, 1, 0, -4]], -8, 'Downward force to the right', 'The vertical force is negative, and the horizontal offset is +2 m.'],
   ['one_moment', [[1, 0], [3, 1, 0, 4]], 8, 'Same point, reversed force', 'Only the force direction changes.'],
   ['one_moment', [[3, 1], [0, 4, -2, 0]], 6, 'Horizontal force from above', 'This case needs the −dy × fx term.']],
  ['Subtract the pivot position from the point of application before using either force component.', 'Trace the horizontal and vertical contributions separately. What changes if you flip the force arrow?'],
  'The offset stays fixed when the force reverses. The two component products both reverse, so their signed difference reverses.'), optional: true }

export const balanceTask = practice('physics-balance-final', id, 'independent', 'Balance a beam with an unknown load', {
  objective: 'physics-balance', physicsWritten: true, format: 'integer-list', accepted: ['[1,30,76]'], solution: '[1, 30, 76]',
  prompt: 'A horizontal beam is held level on a frictionless pin at x = 0 m before release. The beam’s own weight is 16 N at the pin. A load of 18 N hangs at x = −1.50 m and a load of 12 N hangs at x = +0.75 m. An unknown load can hang at x = +0.60 m. Draw each force, including the pin reaction. Predict the initial turning direction if the beam is released before adding the unknown load. Find the load that will keep the beam at rest and the upward pin force with that load installed. Enter [turn code, unknown load in N, pin force in N] as whole numbers: +1 for counterclockwise, −1 for clockwise, 0 for neither.',
  reflection: 'Optional reasoning, saved with your draft. Name the arrows on your diagram and explain one check on your answer.',
  category: 'moment-and-force-balance',
  hints: ['Choose the pin as the moment centre. Which forces have a zero perpendicular moment arm there?', 'Use the torque equation to find the load first. Then write one vertical force equation.'],
  explanation: 'About the pin, the known loads give +27 − 9 = +18 N·m, so the initial turn is counterclockwise. The new moment must be −18 N·m; 18/0.60 = 30 N. Force balance then requires 16 + 18 + 12 + 30 = 76 N upward.'
})
export const supportsTask = practice('physics-check-support-reactions', id, 'transfer', 'Solve and verify two support reactions', {
  objective: 'physics-supports', physicsWritten: true, format: 'integer-list', accepted: ['[30,50]'], solution: '[30, 50]',
  prompt: 'A horizontal rigid sign is supported vertically at its left end x = 0 m and right end x = 6 m. Its weight of 40 N acts at x = 3 m and an added load of 40 N acts at x = 4.5 m. All weights point down. Find both upward support forces. Check that their moments about the right support cancel the moments of the two weights. Enter [left, right] in whole newtons.',
  reflection: 'Optional check, saved with your draft. Give the signed moment sum about the right support.',
  category: 'support-reactions', hints: ['Use one equation for vertical forces and one for moments about a specified origin.'],
  explanation: 'Taking moments about the left support gives 6R − 120 − 180 = 0, so R = 50 N and L = 30 N. About the right support the moments sum to −180 + 120 + 60 = 0 N·m.'
})

const leftPosition = -2, leftForce = -15, rightForce = -10
export const torqueSign = value => value > 0 ? '+' + value : String(value).replace('-', '−')
export const turningLabel = { counterclockwise: 'Counterclockwise', balance: 'Balance', clockwise: 'Clockwise' }

export function beamState(arm) {
  const loads = [
    { side: 'Left load', x: leftPosition, force: leftForce },
    { side: 'Right load', x: arm, force: rightForce }
  ].map(load => ({ ...load, torque: load.x * load.force }))
  const net = loads[0].torque + loads[1].torque
  return { pivot: 0, loads, net, turn: net > 0 ? 'counterclockwise' : net < 0 ? 'clockwise' : 'balance' }
}

const experiment = {
  prompt: 'Move the right load. Which way will the horizontal beam initially tend to turn when released from rest? The pin is at 0 m. Take counterclockwise torque as positive. The beam’s own weight and the pin force act through the pivot.',
  label: 'Distance of the right load from the pivot',
  choices: [2, 3, 4],
  state: beamState,
  values: distance => {
    const { loads, net, turn } = beamState(distance)
    return 'Left torque ' + torqueSign(loads[0].torque) + ' N·m. Right torque ' +
      torqueSign(loads[1].torque) + ' N·m. Net ' + torqueSign(net) + ' N·m. ' +
      (turn === 'balance' ? 'No initial turn. The torques balance.' : turningLabel[turn] + ' tendency.')
  }
}
export const equilibriumUnit = {
  id, title: 'Torque and static equilibrium',
  intro: 'Predict which way a force turns a body and solve for the forces that keep both its position and orientation steady.',
  before: 'Bring signed force components and two-variable arithmetic. The lessons introduce moment arms and rotation conventions.',
  practice: balanceTask.id,
  parts: [
    {
      id: 'physics-moments', title: 'Find a perpendicular arm and sign the torque',
      lesson: [
        'Choose a pivot. Extend the force arrow into a line. Its perpendicular distance from the pivot sets how strong the turning effect is. Take counterclockwise as positive throughout.',
        'Predict before reading on. You push on the end of a 0.25 m wrench with 40 N. Compare three directions: perpendicular to the handle, at 30° to the handle, and straight along the handle toward the bolt. Rank their turning effects.',
        'Perpendicular to the handle, the line of action is 0.25 m from the bolt, giving 40 × 0.25 = 10 N·m. At 30° to the handle, the perpendicular distance from the bolt to the line of action is 0.25 sin 30° = 0.125 m, so the torque is 5 N·m. Pushing along the handle sends the line of action straight through the bolt. The arm is zero and so is the torque, however hard you push. The point of application is the same in all three cases; only the line of action moved. Each torque is positive if it would turn the wrench counterclockwise, the convention used throughout this unit.'
      ],
      prose: [
        'For planar rotation, orientation can be specified by an angle θ. A right angle is π/2 radians and a full turn is 2π. The average angular velocity is Δθ/Δt in rad/s. It describes rotation rate. Torque (a moment of a force) describes a turning effect. A body can already be rotating while the net torque about its fixed axis is zero.',
        'From the pivot to a force point draw the vector r. Extend the force arrow along its line of action. The perpendicular moment arm d_⊥ is the shortest distance to that line. The torque magnitude is Fd_⊥. If the arrow lies along the radius, its line goes through the pivot and the torque is zero even if the point of application is far away.',
        'For rightward x and upward y, the component rule is τ = rₓFᵧ − rᵧFₓ. An upward force to the right of the pivot contributes positive torque. A rightward force above the pivot contributes negative torque. If r = (3, 2) m and F = (4, 0) N, the horizontal line is 2 m above the pivot. Torque is −8 N·m. The full distance √13 m would give the wrong magnitude. Newton-metres here describe turning; joules describe work.'
      ],
      math: ['|τ| = Fd_⊥', 'τ = rₓFᵧ − rᵧFₓ, using offsets from the chosen pivot'],
      worked: ['A force (4, 2) N acts at offset (2, 1) m. Predict the torque and sketch its line of action.', 'The force points along the radius. Its line of action passes through the pivot and d_⊥ = 0. The component contributions cancel as well: 2(2) − 1(4) = 0.'],
      check: ['A force of 6 N right acts at (3, 1) m relative to the pivot. What torque does it exert?', ['−6 N·m', '+18 N·m', '0 N·m'], 0, 'The horizontal line of action is 1 m above the pivot; pushing right there tends to turn clockwise.'],
      mistakes: {
        1: '18 N·m multiplies 6 N by the x-coordinate 3 m! A rightward force has zero arm in x; its perpendicular distance to the pivot is y = 1 m, and pushing right above the pivot turns clockwise (−6 N·m).',
        2: 'The line of action runs horizontally at y = 1 m, missing the pivot at y = 0, so the lever arm is 1 m rather than 0.'
      },
      teaching: {
        predict: 'Before running the wrench angle test, predict whether pushing straight along a 0.25 m handle toward the bolt produces any torque.',
        columns: ['Force case', 'Offset r (m)', 'Perpendicular arm d_⊥', 'Torque τ (N·m)'],
        rows: [
          ['40 N at 90° to 0.25 m wrench', '0.25', '0.25 m', '+10'],
          ['40 N at 30° to 0.25 m wrench', '0.25', '0.125 m', '+5'],
          ['40 N along handle (0°)', '0.25', '0 m', '0'],
          ['(6, 0) N at (3, 1) m', '(3, 1)', '1 m above pivot', '−6']
        ],
        experiment: {
          prompt: 'Verify lever-arm angles and check τ = r_x F_y − r_y F_x when force lies along the radius.',
          inputs: [
            {
              id: 'angle-on-wrench',
              label: '40 N on 0.25 m wrench at 90°, 30°, and 0° (along arm)',
              code: 'from math import sin, radians\nfor deg in [90, 30, 0]:\n    arm = round(0.25 * sin(radians(deg)), 4)\n    print(deg, arm, round(40 * arm, 2))',
              observed: '90 0.25 10.0\n30 0.125 5.0\n0 0.0 0.0',
              explanation: 'Only the perpendicular arm d_⊥ = r sin θ contributes; along the handle (0°), d_⊥ = 0 so torque is zero.'
            },
            {
              id: 'radial-force-zero',
              label: 'Component rule τ = r_x F_y − r_y F_x along radius',
              code: 'def tau(rx, ry, fx, fy):\n    return rx * fy - ry * fx\nprint(tau(2, 1, 4, 2), tau(3, 1, 6, 0))',
              observed: '0 -6',
              explanation: 'A radial force (4, 2) N at (2, 1) m cancels identically in r_x F_y − r_y F_x, while (6, 0) N at (3, 1) gives −6 N·m.'
            }
          ]
        },
        reflection: {
          question: 'Can a large force applied far from the pivot still produce zero torque? Give an example.',
          answer: 'Yes: whenever its line of action passes straight through the pivot (such as pulling directly away from or pushing directly toward a hinge along the handle), d_⊥ = 0 so τ = 0.'
        }
      },
      bridge: 'torque-code',
      example: { label: 'Compare the two force directions',
        code: ['def one_torque(pivot, load):', '    px, py = pivot', '    x, y, fx, fy = load',
          '    return (x - px) * fy - (y - py) * fx', '',
          'pivot = [1, 1]', 'print(one_torque(pivot, [2, 3, 5, 0]))',
          'print(one_torque(pivot, [2, 3, -5, 0]))'].join('\n'), observed: '-10\n10',
        prediction: 'Keep the point fixed and reverse a horizontal force. Predict both torque signs before running.' },
      margin: { title: 'Archimedes made balance a comparison', text: 'In Book I, propositions 6–7 of On the Equilibrium of Planes relate balancing magnitudes to inverse distances from a fulcrum. A smaller load can balance a larger one farther from the pivot. The signed-moment rule lets you check that relation and also handle forces in other directions.', source: ['Archimedes · On the Equilibrium of Planes I.6–7, Heath translation', 'https://geometor.github.io/archimedes/equilibrium_of_planes/index.html'] },
      source: ['Dourmashkin · Classical Mechanics, Chapter 17 §17.4, Figure 17.12', 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter17.pdf']
    },
    {
      id: 'physics-couple', title: 'Check force balance and moment balance separately',
      lesson: [
        'A rigid body at static equilibrium is at rest and stays at rest. Both the net force and the net torque must vanish. Check them separately.',
        'Predict before reading on. Seen from above, a 1 m stick lies on frictionless ice. Compare three ways of pushing it with horizontal forces: (a) 3 N north at each end; (b) 3 N north at the west end and 3 N south at the east end; (c) a single 6 N north at the middle. Which pushes make the centre accelerate, and which start the stick spinning?',
        'Sum the forces first. Cases (a) and (c) both give 6 N north, so the centre accelerates north in each. Case (b) sums to zero, so the centre stays put. Now take torques about the centre. In (a) the two forces point the same way on opposite sides, 0.5 m out, so their torques cancel and the stick slides without turning. In (c) the line of action passes through the centre and the torque is zero. In (b) both forces turn the stick clockwise as seen from above, for a total of 2 × 3 × 0.5 = 3 N·m. It spins with its centre at rest. Each condition detects a different kind of motion, so neither can replace the other.'
      ],
      prose: [
        'Imagine a bar with an 8 N up force 1 m to the right of the centre and an 8 N down force 1 m to its left. Their sum is zero. Their turning tendencies both point counterclockwise. Each contributes +8 N·m, so if these are the only forces the bar has a net torque of +16 N·m. This pair is called a couple.',
        'The converse can also fail. A single push through the centre of mass has zero torque about that centre but accelerates it. An object at rest remains in static equilibrium only if the net force is zero and there is no net torque. Zero net force and torque mean zero acceleration, not that the body is at rest. A body already sliding steadily also satisfies both conditions.',
        'For a planar static problem you may take moments about any point. Choosing a point on an unknown force’s line of action makes its moment vanish, simplifying the equation. If the net force is zero, shifting the moment centre does not change the net torque.'
      ],
      math: ['ΣFₓ = 0 and ΣFᵧ = 0', 'Στ = 0'],
      worked: ['Two equal opposite forces act along the very same line. Predict both sums.', 'Both vanish. About a point on the shared line each arm is zero. Moving the moment centre cannot alter the sum because the net force is zero.'],
      check: ['Two equal opposite parallel forces act along different lines. Which condition must fail if those are the only forces?', ['Net force is zero', 'Net torque is zero', 'Both must fail'], 1, 'There is a perpendicular separation between the lines. Their moments add, even though the forces cancel.'],
      mistakes: {
        0: 'Equal and opposite forces add to zero vector sum, so ΣF = 0 holds!',
        2: 'Net force vanishes while net torque is nonzero; the two equilibrium conditions are independent.'
      },
      teaching: {
        predict: 'When ΣF = 0 for a force couple, predict whether moving the pivot point changes the net torque of the couple.',
        columns: ['Force pair (1 m bar)', 'Net force ΣF (N)', 'Net torque Στ about centre (N·m)', 'Outcome'],
        rows: [
          ['3 N north at both ends', '6 N north', '0', 'Translates without spin'],
          ['3 N north west, 3 N south east', '0', '−3 (clockwise)', 'Spins with fixed centre'],
          ['6 N north at centre', '6 N north', '0', 'Translates without spin']
        ],
        experiment: {
          prompt: 'Verify pivot independence of a couple (ΣF = 0) vs pivot dependence when ΣF ≠ 0.',
          inputs: [
            {
              id: 'couple-pivot-invariant',
              label: 'Couple (ΣF = 0) gives same torque about any pivot',
              code: 'def net_tau(px):\n    return (-1 - px) * (-10) + (2 - px) * 10\nfor px in [0, 2, -5]:\n    print(px, net_tau(px))',
              observed: '0 30\n2 30\n-5 30',
              explanation: 'Because −10 N and +10 N sum to zero, px cancels out and Στ = +30 N·m about every pivot.'
            },
            {
              id: 'single-force-depends',
              label: 'Single 6 N force (ΣF ≠ 0) depends on pivot choice',
              code: 'for px in [0, 1, -2]:\n    print(px, (1 - px) * 6)',
              observed: '0 6\n1 0\n-2 18',
              explanation: 'When ΣF ≠ 0, torque depends on pivot choice (vanishing only on the line of action px = 1).'
            }
          ]
        },
        reflection: {
          question: 'If ΣF = 0 and Στ = 0 hold on an object, can it still be moving?',
          answer: 'Yes: zero net force and zero net torque only require zero acceleration and zero angular acceleration, so a coasting rigid body keeps constant velocity and steady spin.'
        }
      },
      source: ['OpenStax · 9.2 The second condition for equilibrium', 'https://openstax.org/books/college-physics-2e/pages/9-2-the-second-condition-for-equilibrium']
    },
    {
      id: 'physics-supports', title: 'Solve for two reactions and check another pivot',
      lesson: [
        'A 4 m beam lies horizontally on two vertical supports, one at each end. Its own weight is 20 N at the centre. A 40 N load hangs 3 m from the left support.',
        'Predict before writing equations. The load hangs closer to the right end, so the right support should carry more of it. A weight at the centre is shared equally between two end supports. More generally, a weight placed a fraction f of the way from the left support sends f of itself to the right support and the rest to the left. The 20 N beam sends 10 N to each end. The load at 3/4 of the way sends 3/4 of its 40 N, or 30 N, to the right. That estimate predicts R = 40 N and L = 20 N.',
        'Now confirm the estimate with the two equilibrium conditions. The force equation alone cannot split 60 N between two unknowns. A moment equation about the left support removes L because its arm is zero, leaving one unknown. Finish by checking moments about a different point, such as the right support or the centre. A fresh pivot usually exposes an arithmetic slip. If a support force came out negative, the beam would have to be held down there, which a simple resting support cannot do.'
      ],
      prose: [
        'Draw four forces: upward L and R from the supports and the two weights down. A support reaction is the force the support exerts on the beam. Take right as positive x. The vertical force equation is L + R = 60 N. With only that equation, many pairs would work.',
        'Take moments about the left support to eliminate L. The other arm lengths are 4, 2 and 3 m. Counterclockwise is positive, so 4R − 2(20) − 3(40) = 0. This is a second linear equation in L and R. The support at the right must supply 40 N and the left supplies the remaining 20 N.',
        'Substitute the answers into a new check. About the right support, the left support pushes up 4 m to its left, turning clockwise. The weights point down, 2 and 1 m to its left, turning counterclockwise. The signed sum is −80 + 40 + 40 = 0 N·m. Both supports push up as the model requires.'
      ],
      math: ['Force row: L + R = 60 N', 'Moment row about left: 0L + (4 m)R = 160 N·m'],
      table: { caption: 'Distance with sign is measured from the stated pivot', columns: ['Force', 'Offset from left (m)', 'Offset from right (m)'],
        rows: [['L ↑', '0', '−4'], ['20 N ↓', '+2', '−2'], ['40 N ↓', '+3', '−1'], ['R ↑', '+4', '0']] },
      worked: ['Predict what happens to R if the 40 N load moves to 1 m from the left support.', 'The two weights now turn the beam clockwise by 40 + 40 = 80 N·m, so R must supply 80 N·m counterclockwise about the left support. That gives 4R = 80, so R = 20 N. The force sum then gives L = 60 − 20 = 40 N.'],
      check: ['Take moments about the right support. Which unknown force is absent from this equation?', ['L', 'R', 'Both'], 1, 'R has zero perpendicular arm about that point. It still contributes to the force balance.'],
      mistakes: {
        0: 'L sits 4 m left of the right support, so its moment is −4L and appears explicitly in the equation.',
        2: 'Only forces whose line of action crosses the pivot drop out; L has a 4 m arm about the right support.'
      },
      teaching: {
        predict: 'Before running the outboard-load check, predict what a negative reaction force L < 0 means for a board resting freely on two supports.',
        columns: ['6 m board (20 N @ 3 m), supports @ 1, 5 m', 'Right reaction R (N)', 'Left reaction L (N)', 'Push-only feasible?'],
        rows: [
          ['30 N load at 4 m', '+32.5', '+17.5', 'Yes'],
          ['100 N load at 6 m (outboard)', '+135.0', '−15.0', 'No (lifts at left)']
        ],
        experiment: {
          prompt: 'Check support feasibility for inboard vs outboard loads and verify with a second pivot.',
          inputs: [
            {
              id: 'feasible-vs-tip',
              label: '30 N at 4 m (feasible) vs 100 N at 6 m (left lifts!)',
              code: 'for w, x in [(30, 4), (100, 6)]:\n    r = (40 + (x - 1) * w) / 4\n    l = 20 + w - r\n    print(w, r, l, l >= 0 and r >= 0)',
              observed: '30 32.5 17.5 True\n100 135.0 -15.0 False',
              explanation: 'A resting support can only push upward (≥ 0); L = −15 N warns that the board lifts off the left support and tips.'
            },
            {
              id: 'second-pivot-check',
              label: 'Verify solution by taking moments about right support',
              code: 'l, r = 20, 40\ncheck_about_right = -4 * l + 2 * 20 + 1 * 40\nprint(check_about_right)',
              observed: '0',
              explanation: 'A zero moment sum about the second pivot confirms no arithmetic slip occurred.'
            }
          ]
        },
        reflection: {
          question: 'Why must a uniform beam\'s weight be placed at its midpoint rather than split only if convenient or placed at an end?',
          answer: 'In uniform gravity the center of gravity coincides with the geometric centre, which preserves the exact total gravitational torque about every pivot.'
        }
      },
      bridge: 'support-reactions',
      source: ['OpenStax · 9.4 Applications of statics, example 9.2 and Figures 9.18–9.20', 'https://openstax.org/books/college-physics-2e/pages/9-4-applications-of-statics-including-problem-solving-strategies']
    },
    {
      id: 'physics-balance', title: 'Predict a turn before balancing the beam',
      lesson: [
        'Draw the forces and predict the sign of the net moment before adding a balancing load. Once the moment is zero, also check the pivot’s support force.',
        'Predict before reading on. A seesaw is pivoted at its centre, so its own weight acts through the pivot. A 30 kg child sits 2.0 m left of the pivot. Where must a 40 kg child sit on the right to balance it? Apart from supporting the board’s weight, how hard must the pivot then push up? Use g = 10 m/s².',
        'The left child gives 300 N × 2.0 m = +600 N·m. The right child must give −600 N·m, so 400 N × d = 600 N·m and d = 1.5 m. The heavier child sits closer, because the product of force and arm matters, not either one alone. Zero net torque about the pivot says nothing about the pivot force, so check the vertical force balance separately. The pivot pushes up 300 + 400 = 700 N, plus the board’s weight. If the heavier child slides out to 2.0 m, the net torque becomes −200 N·m and the board starts to turn clockwise, right side down.'
      ],
      prose: [
        'Keep one side fixed and change the distance of the load on the other. Increasing the moment arm can reverse the net turning effect without changing the force sum. Start with the pictured horizontal configuration. Each result predicts initial turning before the geometry changes.',
        'When solving for an unknown weight, first find the moment needed to cancel the existing moments about the pivot. Use its proposed side and arm to determine the required force. If a calculation gives a negative weight under your assumed downward sign, rethink which side the load belongs on.'
      ],
      experiment,
      worked: ['A left-side weight gives +12 N·m. Predict the downward force 1.5 m to the right that balances it.', 'The right-hand force must exert −12 N·m. A downward 8 N force at +1.5 m supplies it. Include the two loads and the beam’s own weight in a separate equation for the upward pin reaction.'],
      check: ['If a missing load must supply clockwise torque, where can a downward force act?', ['Left of the pivot', 'Right of the pivot', 'Directly at the pivot'], 1, 'Downward force on the right contributes negative torque in this convention.'],
      mistakes: {
        0: 'A downward force left of the pivot has x < 0 and F_y < 0, so r_x F_y > 0 (counterclockwise).',
        2: 'A force acting directly through the pivot has zero lever arm and supplies 0 N·m.'
      },
      teaching: {
        predict: 'Before sweeping right-side placement arms [1, 2, 4] m, predict whether moving the balancing load farther right increases or decreases the upward pin reaction.',
        columns: ['Right arm (m)', 'Needed downward load (N)', 'Load torque (N·m)', 'Upward pin reaction (N)'],
        rows: [
          ['+1', '24', '−24', '46'],
          ['+2', '12', '−24', '34'],
          ['+4', '6', '−24', '28']
        ],
        experiment: {
          prompt: 'Sweep right-side balancing arms and test what happens when an arm is placed on the wrong side.',
          inputs: [
            {
              id: 'arm-sweep',
              label: 'Right arm 1, 2, 4 m changes both load and pin force',
              code: 'for arm in [1, 2, 4]:\n    w = 24 / arm\n    print(arm, w, 10 + 12 + w)',
              observed: '1 24.0 46.0\n2 12.0 34.0\n4 6.0 28.0',
              explanation: 'Longer arms need smaller balancing weights, which also reduces the total weight the pin must carry.'
            },
            {
              id: 'wrong-side-sign',
              label: 'Same-side arm gives negative weight warning',
              code: 'known_moment = (-2) * (-12)\nfor arm in [-2, 2]:\n    print(arm, known_moment / arm)',
              observed: '-2 -12.0\n2 12.0',
              explanation: 'A negative downward weight (−12 N at −2 m) tells you the load belongs on the opposite side of the pivot.'
            }
          ]
        },
        reflection: {
          question: 'Why does Στ = 0 about the pivot never tell you the pivot pin\'s upward reaction force?',
          answer: 'The pin force acts directly through the pivot with zero lever arm, so it cancels out of the pivot moment equation and requires ΣF_y = 0.'
        }
      },
      example: { label: 'Run three possible load configurations',
        prediction: 'For a separate beam, a 12 N load at −2 m creates +24 N·m. The beam weighs 10 N at the pivot. Predict how the required downward load and the upward pin reaction change if you can hang that new load at +1, +2, or +4 m.',
        code: ['def balance_load(right_arm):', '    known_moment = (-2) * (-12)',
          '    weight = known_moment / right_arm', '    reaction = 10 + 12 + weight',
          '    return weight, reaction', '', 'for arm in [1, 2, 4]:',
          '    weight, reaction = balance_load(arm)', '    print(arm, weight, reaction)'].join('\n'), observed: '1 24.0 46.0\n2 12.0 34.0\n4 6.0 28.0' },
      questions: [['What happens when the load you need has a negative weight?',
        'The proposed downward load would turn the beam in the wrong direction. Choose an arm on the other side or change an existing load. A negative answer is a prompt to revise the setup.']],
      source: ['PhET · Balancing Act, Balance Lab teacher guide', 'https://phet.colorado.edu/en/simulations/balancing-act']
    }
  ],
  quiz: [
    { ...choice('physics-q-torque-through', 'physics-moments', 'A force line passes through the pivot, with the force point 1 m from the pivot. What is its moment arm?', ['1 m', '0 m', 'It depends on the force magnitude'], 1, 'The perpendicular distance to the line is zero.'),
      mistakes: { 0: '1 m is the straight-line distance to the point of application, not the perpendicular distance to the extended line of action.', 2: 'Moment arm is purely geometric (perpendicular distance from pivot to the line of action) and never depends on force size.' } },
    { ...choice('physics-q-couple', 'physics-couple', 'A level bar has 3 N up at x = −2 m and 3 N down at x = +2 m. What is its net torque about x = 0?', ['0 N·m', '+12 N·m', '−12 N·m'], 2, 'Each force contributes −6 N·m. The force sum vanishes independently.'),
      mistakes: { 0: 'Net force is zero, not net torque! Upward force on the left and downward force on the right both turn clockwise.', 1: 'Check turning sense: pushing up on the left (−2 m) and down on the right (+2 m) rotates clockwise (−12 N·m).' } },
    { ...choice('physics-q-pin', 'physics-balance', 'A balanced beam and its loads weigh 50 N total. The only upward force is from the pin. What is its magnitude?', ['0 N because net torque is zero', '25 N', '50 N'], 2, 'The sum of vertical forces must also be zero.'),
      mistakes: { 0: 'Balanced torques do not make the support force vanish: vertical forces must also add to zero.', 1: 'There is only one upward support pin here, so it must carry the full 50 N weight.' } }
  ]
}
