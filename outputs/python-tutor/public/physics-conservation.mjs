import { choice, practice } from './studio-defs.mjs'

const id = 'physics-conservation'
export const collisionTask = practice('physics-dock-collision', id, 'independent', 'Predict a latch collision on a level track', {
  objective: 'physics-impulse', physicsWritten: true, format: 'integer-list', accepted: ['[2,24]'], solution: '[2, 24]',
  prompt: 'A 2 kg trolley rolls right at 6 m/s. It latches to a stationary 4 kg trolley. Right is positive. External horizontal impulse is negligible during contact. Find the common final velocity and the amount of translational kinetic energy lost in this idealized collision. Enter [velocity in m/s, energy lost in J] as signed whole numbers. “Lost” is initial minus final kinetic energy.',
  category: 'conservation-conditions',
  hints: ['Choose both trolleys as the system during the brief collision.', 'Compare the total momentum before and after. Then calculate each kinetic energy from its own speeds.'],
  explanation: 'Initial momentum is +12 kg·m/s. The 6 kg pair moves at +2 m/s. The initial kinetic energy is 36 J and the final is 12 J, so the loss is 24 J.'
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
      source: ['Dourmashkin · Classical Mechanics, Chapter 15 §§15.3–15.4', 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter15.pdf']
    }
  ],
  quiz: [
    choice('physics-q-work-sign', 'physics-work', 'A constant 3 N force pulls left as a sample moves 4 m right. What work does it do?', ['−12 J', '0 J', '+12 J'], 0, 'The displacement component along the leftward force is −4 m.'),
    choice('physics-q-drop', 'physics-energy', 'A ball dropped from rest with negligible drag reaches speed v just before contact. What drop height would give 2v in the same model?', ['Twice the height', 'Four times the height', 'The same height'], 1, 'The factor comes from squaring the speed in kinetic energy.'),
    choice('physics-q-impulse', 'physics-impulse', 'A constant force of +8 N acts for 0.25 s on a system with no other net force. What is its momentum change?', ['+32 kg·m/s', '+2 kg·m/s', '−2 kg·m/s'], 1, 'The external impulse is +8 × 0.25 = +2 N·s.')
  ]
}
