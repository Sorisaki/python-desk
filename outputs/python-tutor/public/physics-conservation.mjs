import { choice, practice } from './studio-defs.mjs'
import { numericProblem } from './physics-study.mjs'

const id = 'physics-conservation'
export const collisionTask = practice('physics-dock-collision', id, 'independent', 'Predict a latch collision on a level track', {
  objective: 'physics-impulse', physicsWritten: true, format: 'integer-list', accepted: ['[2,24]'], solution: '[2, 24]',
  prompt: 'A 2 kg trolley rolls right at 6 m/s. It latches to a stationary 4 kg trolley. Right is positive. External horizontal impulse is negligible during contact. Find the common final velocity and the amount of translational kinetic energy lost in this idealized collision. Enter [velocity in m/s, energy lost in J] as signed whole numbers. “Lost” is initial minus final kinetic energy.',
  category: 'conservation-conditions',
  hints: ['Choose both trolleys as the system during the brief collision.', 'Compare the total momentum before and after. Then calculate each kinetic energy from its own speeds.'],
  explanation: 'Initial momentum is +12 kg·m/s. The 6 kg pair moves at +2 m/s. The initial kinetic energy is 36 J and the final is 12 J, so the loss is 24 J.'
})
export const elasticTask = numericProblem('physics-elastic-head-on', id, 'physics-impulse', 'Solve an elastic collision from momentum and energy', [-2, 4], {
  prompt: 'A 2 kg trolley rolls right at 6 m/s and strikes a stationary 4 kg trolley head on. The collision is elastic, so kinetic energy is conserved as well as momentum. Right is positive. Enter [velocity of the 2 kg trolley after the collision, velocity of the 4 kg trolley after the collision] in m/s as whole numbers.',
  category: 'conservation-conditions',
  hints: ['Write two equations, one for momentum and one for kinetic energy, with unknown final velocities v₁ and v₂.', 'One root of the energy equation is the trivial case where nothing happens. Find which root describes the collision.'],
  explanation: 'Momentum gives 2v₁ + 4v₂ = 12, so v₁ = 6 − 2v₂. Energy gives v₁² + 2v₂² = 36. Substituting gives 6v₂² − 24v₂ = 0, so v₂ = 0 or v₂ = 4. The root v₂ = 0 is the case with no collision, so v₂ = 4 m/s and v₁ = −2 m/s. Check: 12 = 2(−2) + 4(4), and 36 = ½(2)(4) + ½(4)(16).'
})

export const energyDropTask = numericProblem('physics-drop-speed-energy', id, 'physics-impulse', 'Find the speed after a frictionless drop from energy conservation', [10, 100], {
  prompt: 'A 2 kg block slides from rest down a frictionless ramp and drops 5 m vertically. Ignore air resistance and use g = 10 m/s². Enter [speed at the bottom in m/s, kinetic energy at the bottom in J] as whole numbers.',
  category: 'conservation-conditions',
  hints: ['Only the vertical drop sets the change in gravitational energy, so the ramp length does not matter.', 'Set the kinetic energy at the bottom equal to the potential energy lost, then solve ½mv² = mgh for v.'],
  explanation: 'Only the vertical drop matters, so the block loses mgh = 2 × 10 × 5 = 100 J of gravitational energy. Energy conservation gives ½mv² = 100 J, so v² = 2 × 100 / 2 = 100 and v = 10 m/s. Check: ½(2)(10²) = 100 J.'
})

export const conservationUnit = {
  id, title: 'Work, energy, momentum, and impulse',
  intro: 'Choose a model based on the information you have and what you want to predict.',
  before: 'Be comfortable with signed displacements and forces. Each example states which interactions matter.',
  practice: collisionTask.id,
  parts: [
    {
      id: 'physics-work', title: 'Use work to track a change in speed',
      lesson: [
        'A force can change kinetic energy as its point of application moves. For a constant force on a particle, multiply its component along the displacement by the displacement magnitude.',
        'Predict before reading on. You pull a sled 4 m across level snow with a steady 10 N tension in a rope tilted 60° above the horizontal. How much work does the rope do? Would a harder pull at a steeper angle always do more work?',
        'Only the component along the displacement counts. That component is 10 cos 60° = 5 N, so the rope does 5 × 4 = 20 J. The vertical component of about 8.7 N is perpendicular to the motion and does no work, though it does reduce the normal force. A 20 N pull at 80° has a forward component of only about 3.5 N, giving about 14 J: more force but less work. Work is not a measure of effort. A hand that holds a heavy bag still does no work on it. A hand that lowers a box at constant speed pushes against the motion and does negative work.'
      ],
      prose: [
        'Work is a scalar with unit joule (J), equal to N·m. If a constant force makes angle θ with the displacement, its work is Fd cos θ. This is the dot product of force and displacement. A perpendicular force does zero work in this situation. Friction on a block sliding over a stationary floor points against its displacement and does negative work on the block.',
        'For the particle model the work–kinetic energy theorem says the sum of the work by forces is the change in ½mv². A 2 kg sled moving at 2 m/s travels 3 m right under a constant 5 N pull and 1 N opposing friction. The vertical forces are perpendicular to the motion. Net work is +12 J; its kinetic energy rises from 4 to 16 J, so its speed becomes 4 m/s. The square gives speed, and the direction comes from the motion model.'
      ],
      math: ['W = F · Δr = Fd cos θ for a constant force', 'W_net = ΔK, with K = ½mv²'],
      table: { caption: 'Account for each force over the horizontal slide', columns: ['Force', 'Component along motion', 'Work'],
        rows: [['Pull', '+5 N', '+15 J'], ['Friction', '−1 N', '−3 J'], ['Weight and normal', '0 N', '0 J'], ['Net', '+4 N', '+12 J']] },
      worked: ['Predict the change in kinetic energy if the pull instead drops to 1 N for the same rightward displacement.', 'The pull and friction do equal and opposite work. Net work is zero; the sled keeps its 4 J of kinetic energy and 2 m/s speed.'],
      check: ['A sled travels horizontally while gravity acts vertically. What work does gravity do over that displacement?', ['Positive work', 'Zero work', 'Negative work'], 1, 'Its force has no component along the displacement.'],
      mistakes: {
        0: 'Gravity acts downward, perpendicular (90°) to the horizontal displacement, so cos 90° = 0 and it transfers no energy.',
        2: 'Negative work requires a force component pointing opposite the displacement; a perpendicular force does zero work.'
      },
      teaching: {
        predict: 'Before sweeping force angle from 0° to 180°, predict at which angle a 6 N push removes all 4 J of initial kinetic energy fastest.',
        columns: ['Force direction θ', 'F cos θ (N)', 'Work over 5 m (J)', 'Effect on kinetic energy'],
        rows: [
          ['0° (east, along Δx)', '+6', '+30', 'Speeds up'],
          ['60° (angled pull)', '+3', '+15', 'Speeds up less'],
          ['90° (north, transverse)', '0', '0', 'No change in speed'],
          ['180° (west, opposing)', '−6', '−30', 'Slows down / stops']
        ],
        experiment: {
          prompt: 'Sweep angle in W = Fd cos θ and watch when negative work exhausts kinetic energy.',
          inputs: [
            {
              id: 'angle-sweep',
              label: 'Sweep angle 0°, 60°, 90°, 180° for 6 N over 5 m',
              code: 'from math import cos, radians\nfor deg in [0, 60, 90, 180]:\n    print(deg, round(6 * 5 * cos(radians(deg)), 2))',
              observed: '0 30.0\n60 15.0\n90 0.0\n180 -30.0',
              explanation: 'Only the cosine projection along Δx contributes; at 90° work is 0 J, and at 180° work is −30 J.'
            },
            {
              id: 'turnaround-stop',
              label: 'Opposing force stops a 4 J sled before 3 m',
              code: 'k0, f = 4.0, -4.0\nfor d in [0.5, 1.0, 2.0]:\n    k = k0 + f * d\n    print(d, k, "stops at 1 m" if k <= 0 else "moving")',
              observed: '0.5 2.0 moving\n1.0 0.0 stops at 1 m\n2.0 -4.0 stops at 1 m',
              explanation: 'Kinetic energy cannot go negative! A constant −4 N braking force brings a 4 J sled to rest at 1 m and reverses it.'
            }
          ]
        },
        reflection: {
          question: 'Why does holding a heavy bag stationary or walking with it level at constant speed do zero gravitational work?',
          answer: 'Holding still has Δr = 0, and moving horizontally is perpendicular (θ = 90°) to the vertical holding force and weight, so F · Δr = 0 J.'
        }
      },
      source: ['OpenStax · 7.1 Work', 'https://openstax.org/books/college-physics-2e/pages/7-1-work-the-scientific-definition']
    },
    {
      id: 'physics-energy', title: 'Decide when mechanical energy is conserved',
      lesson: [
        'With negligible air resistance, a falling object trades gravitational potential energy for kinetic energy. Define the system and account for dissipative interactions before using the same rule elsewhere.',
        'Predict before reading on. Two frictionless slides each drop 5 m from top to bottom. One is a short, steep chute and the other a long, gentle curve. A child starts from rest at the top of each. Use g = 10 m/s². Which child is faster at the bottom?',
        'Gravity is the only force doing work, because the normal force from an ideal slide is perpendicular to the motion. Each child loses mgh of potential energy and gains the same amount of kinetic energy, so ½v² = gh and v = √(2 × 10 × 5) = 10 m/s at the bottom of both. The steep chute gets there sooner, but the final speed is the same. Only the height change enters, so the energy method can skip the details of the path. That shortcut fails when a real slide’s friction matters. If a 30 kg child arrives at 8 m/s, then 1500 − 960 = 540 J has gone into internal energy of the child, slide and air. Total energy is still conserved, but mechanical energy is not.'
      ],
      prose: [
        'For a small height range near Earth use gravitational potential energy U_g = mgh for the object–Earth system and choose a convenient zero height. Lowering h decreases U_g. If gravity is the only force that does work on the object, kinetic energy rises by that amount. Changing the chosen zero shifts both U values by the same constant and leaves the calculation unchanged.',
        'Drop a 1 kg ball from rest through 1.8 m with g ≈ 10 m/s². Its gravitational potential energy decreases by 18 J. With negligible air drag it gains 18 J of kinetic energy and reaches a speed of 6 m/s, just before contact. Energy gives that speed without calculating the flight time.',
        'If drag matters, using Δ(K + U_g) = 0 would predict too large a speed. Mechanical energy can turn into internal energy in a larger system that includes air. When you account for all forms in an isolated system, total energy is conserved even when mechanical energy changes.'
      ],
      math: ['ΔU_g = mgΔh', 'ΔK + ΔU_g = 0 under the stated no-dissipation model'],
      worked: ['Two balls are released from rest at the same height, with one twice as massive. Predict their speeds just before landing in this ideal model.', 'Both acquire the same v because m appears in both mgh and ½mv² and cancels. The heavier ball acquires twice the kinetic energy.'],
      check: ['Which change invalidates this particular mechanical-energy calculation?', ['Measure height from a shelf instead of the floor', 'Include appreciable drag without accounting for its energy transfer', 'Double the mass under the same no-drag model'], 1, 'Drag changes the energy balance, while a different height reference changes neither Δh nor the speed.'],
      mistakes: {
        0: 'Shifting the zero-height level adds the same constant to both U_top and U_bottom, leaving ΔU_g = mgΔh unchanged.',
        2: 'Under negligible drag, mass cancels between mgh and ½mv², leaving the landing speed identical.'
      },
      teaching: {
        predict: 'Before comparing ideal vs drag drops, predict how shifting the reference height to the top (y = 0 at release) affects final kinetic energy.',
        columns: ['Drop model (2 kg, Δh = −5 m)', 'U_top (J)', 'U_bot (J)', 'K_bot (J)', 'E_thermal (J)'],
        rows: [
          ['Ideal, y = 0 at ground', '+100', '0', '+100', '0'],
          ['Ideal, y = 0 at top', '0', '−100', '+100', '0'],
          ['With drag (v_bot = 8 m/s)', '+100', '0', '+64', '+36']
        ],
        experiment: {
          prompt: 'Verify mass cancellation in ideal drops and quantify thermal energy transfer under drag.',
          inputs: [
            {
              id: 'mass-cancels-ideal',
              label: 'Ideal drop speed independent of mass',
              code: 'from math import sqrt\ng, h = 10, 5\nfor m in [1, 2, 10]:\n    u = m * g * h\n    print(m, u, sqrt(2 * u / m))',
              observed: '1 50 10.0\n2 100 10.0\n10 500 10.0',
              explanation: 'Gravitational energy scales with m, and ½mv² also scales with m, so all three masses hit 10.0 m/s.'
            },
            {
              id: 'drag-dissipation',
              label: 'Compare ideal 10 m/s vs measured 8 m/s with drag',
              code: 'm, g, h, v_meas = 2, 10, 5, 8\nu_drop = m * g * h\nk_meas = 0.5 * m * v_meas * v_meas\nprint(u_drop, k_meas, u_drop - k_meas)',
              observed: '100 64.0 36.0',
              explanation: 'Mechanical energy dropped by 36.0 J, transferred into internal thermal energy of ball and air.'
            }
          ]
        },
        reflection: {
          question: 'When total energy is always conserved in an isolated system, why do we say mechanical energy is NOT conserved with friction?',
          answer: 'Mechanical energy includes only kinetic plus potential energy (K + U); friction converts part of K + U into thermal/internal energy outside the mechanical ledger.'
        }
      },
      margin: { title: 'Joule measured a conversion to heat', text: 'Joule’s 1850 account used falling weights to drive paddles and measured the resulting rise in temperature. Keeping track of the work and the warming made the connection quantitative. A decrease in mechanical energy can have a measurable destination.', source: ['James Prescott Joule · On the Mechanical Equivalent of Heat (1850), plate and water paddle experiments', 'https://commons.princeton.edu/josephhenry/wp-content/uploads/sites/71/2021/02/Joule.pdf'] },
      source: ['OpenStax · 7.4 Conservative forces and potential energy', 'https://openstax.org/books/college-physics-2e/pages/7-4-conservative-forces-and-potential-energy']
    },
    {
      id: 'physics-impulse', title: 'Use impulse and momentum to reason about a collision',
      lesson: [
        'Momentum carries direction. The total momentum of a chosen system changes by the net external impulse. In a short collision that impulse can be negligible even when the internal contact forces are large.',
        'Predict before reading on. A 0.5 kg ball hits a wall at 6 m/s. In one test it stops dead. In a second it bounces straight back at 6 m/s. Take the direction toward the wall as positive. Which test needs the larger impulse from the wall?',
        'In the first test the momentum changes from +3 kg·m/s to 0, so the wall’s impulse is −3 N·s. In the bounce it changes from +3 to −3 kg·m/s, an impulse of −6 N·s. That is twice as much, even though the ball ends with the same speed it started with. Direction matters. Duration matters too. If the bounce lasts 0.01 s, the average force is 600 N. If padding stretches it to 0.05 s, the average falls to 120 N for the same impulse. Padding and bent knees reduce the force without changing the change in momentum.'
      ],
      prose: [
        'Momentum is mass times velocity, with units kg·m/s. Impulse is the signed area under a force–time graph, in N·s. For a constant force, it is force times duration. If a 3 N force acts left for 2 s, it adds −6 N·s of impulse and changes the momentum by −6 kg·m/s.',
        'Consider two low-friction carts during contact. One is 2 kg and goes +3 m/s; the other is 1 kg and goes −3 m/s. Their total momentum is +3 kg·m/s. Neglect horizontal impulse from outside the two-cart system. If the carts latch, the combined 3 kg moves at +1 m/s. The initial total kinetic energy was 13.5 J; the final total is 1.5 J. The ability to compute one conserved total does not imply that another total is conserved.'
      ],
      math: ['p = mv', 'J_external = Δp_system', 'For carts that latch and have negligible external horizontal impulse: p_initial = (m₁ + m₂)v_final'],
      table: { caption: 'Choose an approach for the question', columns: ['Ask about…', 'Start from…', 'Needed evidence'],
        rows: [['Acceleration now', 'Net force', 'Interactions at that instant'],
          ['Speed after a height change', 'Energy', 'Height, initial speed, and any energy transfer'],
          ['Speed just after a latch collision', 'Momentum', 'Initial momenta and external impulse']] },
      worked: ['Predict the final velocity of two equal masses travelling at equal speeds in opposite directions if they latch and have negligible external impulse.', 'Their total momentum is zero and the final common velocity is zero. Their initial kinetic energies add to a positive amount; the loss of translational kinetic energy can go into deformation, sound, and thermal energy.'],
      check: ['At the midpoint of a short collision the two carts exert equal and opposite forces on each other. Which conservation condition still needs attention?', ['The two carts have equal masses', 'The net external impulse on the two-cart system is negligible', 'The two carts keep all of their kinetic energy'], 1, 'Internal forces cancel in the total momentum equation. External impulse determines whether the total changes.'],
      mistakes: {
        0: 'Momentum conservation does not require equal masses: internal third-law pairs are equal and opposite regardless of mass ratio.',
        2: 'A latch loses translational kinetic energy unless the carts already move at the same velocity, while still conserving total momentum.'
      },
      teaching: {
        predict: 'Compare stopping a ball vs bouncing it back at the same speed: predict which takes twice the impulse, and check whether latching conserves K.',
        columns: ['Collision event', 'P_before (kg·m/s)', 'P_after (kg·m/s)', 'K_before (J)', 'K_after (J)'],
        rows: [
          ['0.5 kg ball stops on wall', '+3', '0 (J = −3 N·s)', '9', '0'],
          ['0.5 kg ball bounces back', '+3', '−3 (J = −6 N·s)', '9', '9'],
          ['2 kg@+3 & 1 kg@−3 latch', '+3', '+3 (v = +1 m/s)', '13.5', '1.5']
        ],
        experiment: {
          prompt: 'Verify bounce vs stop impulse and check why latching conserves P while losing K.',
          inputs: [
            {
              id: 'latch-vs-bounce',
              label: 'Latch vs wall bounce impulse on 0.5 kg at 6 m/s',
              code: 'm, vi = 0.5, 6\nfor vf in [0, -6]:\n    print(vf, m * vf - m * vi)',
              observed: '0 -3.0\n-6 -6.0',
              explanation: 'Reversing velocity doubles the signed momentum change from −3 N·s to −6 N·s.'
            },
            {
              id: 'two-cart-latch',
              label: 'Two-cart latch: momentum conserved, K drops',
              code: 'm1, v1, m2, v2 = 2, 3, 1, -3\np = m1 * v1 + m2 * v2\nvf = p / (m1 + m2)\nk0 = 0.5 * m1 * v1 ** 2 + 0.5 * m2 * v2 ** 2\nkf = 0.5 * (m1 + m2) * vf ** 2\nprint(p, vf, k0, kf)',
              observed: '3 1.0 13.5 1.5',
              explanation: 'Total momentum stays +3 kg·m/s while 12 J of translational kinetic energy turns into deformation and heat.'
            }
          ]
        },
        reflection: {
          question: 'When a ball bounces off a rigid wall, why is the ball\'s momentum NOT conserved on its own?',
          answer: 'The wall exerts an external impulse on the ball, so the ball alone is not isolated. Momentum is conserved for the ball, wall and Earth together, because the wall’s push on the ball is then internal.'
        }
      },
      source: ['Dourmashkin · Classical Mechanics, Chapter 15 §§15.3–15.4', 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter15.pdf']
    }
  ],
  quiz: [
    { ...choice('physics-q-work-sign', 'physics-work', 'A constant 3 N force pulls left as a sample moves 4 m right. What work does it do?', ['−12 J', '0 J', '+12 J'], 0, 'The displacement component along the leftward force is −4 m.'),
      mistakes: { 1: 'Force and displacement are collinear (180°), not perpendicular, so work is nonzero.', 2: 'Work carries a minus sign because the force opposes the rightward displacement.' } },
    { ...choice('physics-q-drop', 'physics-energy', 'A ball dropped from rest with negligible drag reaches speed v just before contact. What drop height would give 2v in the same model?', ['Twice the height', 'Four times the height', 'The same height'], 1, 'The factor comes from squaring the speed in kinetic energy.'),
      mistakes: { 0: 'mgh = ½mv² makes h proportional to v², so doubling speed requires 2² = 4 times the drop height.', 2: 'Dropping from the same height gives the same potential energy change and the same landing speed.' } },
    { ...choice('physics-q-impulse', 'physics-impulse', 'A constant force of +8 N acts for 0.25 s on a system with no other net force. What is its momentum change?', ['+32 kg·m/s', '+2 kg·m/s', '−2 kg·m/s'], 1, 'The external impulse is +8 × 0.25 = +2 N·s.'),
      mistakes: { 0: 'Multiply force by duration (8 × 0.25), rather than dividing by 0.25.', 2: 'Impulse keeps the sign of the net force (+8 N).' } }
  ]
}
