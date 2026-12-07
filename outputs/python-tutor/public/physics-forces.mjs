import { choice, practice } from './studio-defs.mjs'

const id = 'physics-forces'
const source = (label, slug) => [label, 'https://openstax.org/books/college-physics-2e/pages/' + slug]
export const forceTask = practice('physics-balance-forces', id, 'independent', 'Explain a crate moving at steady speed', {
  objective: 'physics-components', physicsWritten: true, format: 'integer-list', accepted: ['[-20,32]'], solution: '[-20, 32]',
  prompt: 'A crate slides right at constant speed on a level floor. Its weight is 44 N downward. The rope pulls with 20 N rightward and 12 N upward. The only other forces are floor friction and the floor’s upward normal force. Take right and up as positive. Enter [horizontal friction component, vertical normal component] as signed whole numbers in newtons.',
  category: 'force-balance',
  hints: ['Read “constant speed” together with “right.” What is changing about the velocity?', 'Build one force sum for the horizontal direction and another for the vertical direction.'],
  explanation: 'Constant velocity gives zero acceleration, so the two force sums are zero. Friction cancels +20 N horizontally; N + 12 − 44 = 0 vertically.'
})
export const forcesUnit = {
  id, title: 'Forces and Newton’s laws',
  intro: 'Choose what to analyse, draw its interactions, and use the net force to predict changes in velocity.',
  before: 'Know how to describe acceleration and tell positive and negative directions apart. Use the vector refresher if components are unfamiliar.',
  practice: forceTask.id,
  parts: [
    {
      id: 'physics-system', title: 'Draw only forces on the chosen system',
      lesson: [
        'Circle the object whose motion you are explaining. For each arrow, name an outside object pulling or pushing it. Add the arrows as vectors to find the net force.',
        'Predict before reading on. A 1 kg book rests on a 2 kg box, which rests on a table. Use g = 10 m/s². Choose the box alone as your system. How many vertical forces act on it, and how hard does the table push?',
        'Name each outside object that touches or pulls the box. Earth pulls it down with 20 N. The book presses down on it with 10 N. The table pushes up. Nothing accelerates, so the table must push up with 30 N. The book’s weight does not belong on the box diagram, because Earth pulls on the book, not on the box. The book affects the box only through the contact force it exerts. Now redraw with the book and box together as the system. Their contact forces become an internal pair and drop out, leaving 30 N down from Earth and 30 N up from the table. Changing the system changes the list of arrows, not the physics.'
      ],
      prose: [
        'Newton’s first law describes an inertial frame: with zero net force, an object stays at rest or continues with constant velocity. A rolling cart on an ordinary floor slows because it interacts with the floor and air. Motion alone tells you neither which forces act nor whether they cancel.',
        'In an inertial frame Newton’s second law relates net external force to acceleration for constant mass. One newton (N) is 1 kg·m/s². A 2 kg cart with 7 N right and 3 N left has net force 4 N right and acceleration 2 m/s² right, even if it is currently moving left.',
        'Newton’s third-law pair acts on different objects. If a hand pushes right on a cart, the cart pushes left on the hand with equal magnitude. Only the first force belongs on a cart-only diagram. For a system containing both hand and cart, the pair is internal and cancels from the net force on that larger system.'
      ],
      math: ['ΣF_external = ma'],
      worked: ['A cart moves right steadily while its tow rope pulls right and the floor resists left. Predict the horizontal net force.', 'The velocity is constant. Its horizontal acceleration is zero and the two horizontal forces cancel.'],
      check: ['Your system is the cart. Where does the reaction to the hand’s push belong?', ['On the cart diagram too', 'On a diagram for the hand', 'Nowhere because it cancels gravity'], 1, 'The second force is exerted by the cart on the hand. The object receiving each arrow decides which diagram it belongs on.'],
      mistakes: {
        0: 'Putting both action and reaction forces on the cart diagram would falsely cancel them out! Third-law partners always act on different objects.',
        2: 'Gravity and normal force are vertical interactions with Earth and the floor; neither is the third-law partner of a horizontal push.'
      },
      teaching: {
        predict: 'Before revealing the two-cart system table, predict which stays identical when you reverse which cart receives the 12 N push: acceleration magnitude or contact force.',
        columns: ['System choice', 'Total mass (kg)', 'External horizontal forces', 'Internal forces (excluded)'],
        rows: [
          ['4 kg + 2 kg combined', '6', '12 N push only', 'Contact pair between carts'],
          ['2 kg alone (push on 4 kg)', '2', '4 N contact from 4 kg', 'None'],
          ['4 kg alone (push on 2 kg)', '4', '8 N contact from 2 kg', 'None']
        ],
        experiment: {
          prompt: 'Swap which cart is pushed with 12 N and see why the internal contact force doubles from 4 N to 8 N.',
          inputs: [
            {
              id: 'push-heavy-right',
              label: '12 N right on 4 kg cart',
              code: 'a = 12 / (4 + 2)\nprint("a:", a, "contact on 2kg:", 2 * a)',
              observed: 'a: 2.0 contact on 2kg: 4.0',
              explanation: 'When pushing the 4 kg cart, contact only has to accelerate the 2 kg front cart (2 × 2 = 4 N).'
            },
            {
              id: 'push-light-left',
              label: '12 N left on 2 kg cart (doubles contact!)',
              code: 'a = -12 / (4 + 2)\nprint("a:", a, "contact on 4kg:", 4 * a)',
              observed: 'a: -2.0 contact on 4kg: -8.0',
              explanation: 'When pushing the 2 kg cart, contact must accelerate the heavier 4 kg cart (4 × −2 = −8 N).'
            }
          ]
        },
        reflection: {
          question: 'When can an object move to the right even though the net horizontal force on it points left?',
          answer: 'Whenever it is already moving right and slowing down! Net force sets acceleration (change in velocity), not the current direction of motion, and an inertial frame is required.'
        }
      },
      margin: { title: 'Newton separated motion from change in motion', text: 'In the 1687 Principia, Newton stated a first law about persisting in a state of motion and a second about impressed force changing motion. In the kilogram–metre–second convention, the constant-mass relation above answers a precise question: which acceleration follows from the net force?', source: ['Newton, Philosophiae naturalis principia mathematica, 1687 · Laws of Motion', 'https://www.loc.gov/item/2021667054/'] },
      source: source('OpenStax · 4.6 Newton’s laws problem-solving strategies', '4-6-problem-solving-strategies')
    },
    {
      id: 'physics-components', title: 'Turn a free-body diagram into two equations',
      lesson: [
        'A 4 kg crate slides right on a level floor. Use g = 10 m/s². The rope pulls 12 N right and 5 N up. Kinetic friction is 4 N left. The crate stays on the floor.',
        'Plan before you compute. Draw the crate as a dot and attach every arrow to it: weight, normal force, friction and the rope. Then sort each arrow into a horizontal and a vertical column. The diagonal rope appears in both columns, and every other arrow here appears in just one. Write one Newton equation per column. The crate stays on the floor, so its vertical acceleration is zero even while it speeds up horizontally.',
        'Predict a variation. Suppose the rope’s full 13 N, which is √(12² + 5²) N, pulled horizontally instead. Would the normal force be larger or smaller than with the tilted rope? Without any upward pull, the floor must hold the whole 40 N weight. In the sliding-friction model, friction is proportional to the normal force, so it would rise from 4 N to about 4.6 N. The net force would be about 8.4 N, giving about 2.1 m/s². A tilted rope trades some forward pull for less push from the floor and less friction. Which angle works best depends on the friction coefficient.'
      ],
      prose: [
        'Weight is Earth’s gravitational force, directed down near the surface. The floor pushes perpendicular to its surface with a normal force. Friction acts parallel to the contact surface. A taut rope pulls along itself, so its tension can have both horizontal and vertical components.',
        'Choose right and up as positive. Resolve the single rope arrow into (12, 5) N. Each component goes in exactly one equation. The crate stays at the level of the floor, so a_y = 0 even as a_x is positive. The upward rope component therefore reduces the required floor force. The magnitude of the rope force here is 13 N.'
      ],
      diagram: {
        caption: 'Free-body diagram for the pulled crate. Arrow lengths are schematic.',
        description: 'At the crate: weight down, normal force up, friction left, and rope tension diagonally up and right.',
        arrows: [
          { end: [-90, 0], label: 'Friction', at: [-100, -13], anchor: 'end' },
          { end: [0, 56], label: 'Weight', at: [8, 61] },
          { end: [0, -62], label: 'Normal', at: [-8, -56], anchor: 'end' },
          { end: [95, -42], label: 'Tension', at: [104, -38] }
        ]
      },
      table: { caption: 'Only matching components add', columns: ['Force', 'Horizontal (N)', 'Vertical (N)'],
        rows: [['Rope', '+12', '+5'], ['Friction', '−4', '0'], ['Weight', '0', '−40'], ['Normal', '0', 'N'], ['Net', '+8', 'N − 35']] },
      math: ['12 − 4 = 4a_x', 'N + 5 − 40 = 4(0)'],
      worked: ['Predict the horizontal acceleration and the normal force. Is the normal force equal to the weight?', 'The horizontal net force is +8 N, giving +2 m/s². The vertical equation gives N = 35 N. Adding +5 N from the rope and −40 N from gravity leaves zero.'],
      check: ['If the upward rope component increases while the crate keeps contact, how does the normal force change?', ['It increases', 'It holds at 40 N', 'It decreases'], 2, 'The vertical acceleration stays zero, so a larger upward rope component requires less upward force from the floor.'],
      mistakes: {
        0: 'The floor and upward rope share the job of balancing the 40 N weight: more upward rope pull means less push is needed from the floor.',
        1: 'Normal force equals weight (40 N) only when no other vertical force acts. Here the rope lifts with +5 N.'
      },
      teaching: {
        predict: 'Before running the component sweep, predict what happens to N = 40 − T_y if a steep 50 N pull gives T_y > 40 N.',
        columns: ['Pull configuration', 'T_x (N)', 'T_y (N)', 'Normal N (N)', 'Contact kept?'],
        rows: [
          ['Tilted (12, 5) N', '12', '5', '35', 'Yes'],
          ['Flat (13, 0) N', '13', '0', '40', 'Yes'],
          ['Steep 50 N @ 60°', '25', '43.3', '0 (lifts off)', 'No (a_y > 0)']
        ],
        experiment: {
          prompt: 'Compare tilted vs horizontal pulling and test the lift-off limit where T_y exceeds weight.',
          inputs: [
            {
              id: 'tilted-vs-flat',
              label: 'Flat 13 N vs tilted (12, 5) N pull (μ_k = 0.115)',
              code: 'for tx, ty in [(13, 0), (12, 5)]:\n    n = max(0, 40 - ty)\n    fk = round(0.115 * n, 2)\n    print(tx, n, fk, round((tx - fk) / 4, 2))',
              observed: '13 40 4.6 2.1\n12 35 4.03 1.99',
              explanation: 'Flattening the rope raises forward pull to 13 N and raises N to 40 N (and friction to 4.6 N).'
            },
            {
              id: 'lift-off-limit',
              label: 'Steep 50 N at 60° breaks floor contact (N = 0)',
              code: 'from math import cos, sin, radians\nt, ang = 50, radians(60)\ntx, ty = round(t * cos(ang), 2), round(t * sin(ang), 2)\nn = max(0, round(40 - ty, 2))\nprint(tx, ty, n, ty > 40)',
              observed: '25.0 43.3 0 True',
              explanation: 'Once T_y = 43.3 N exceeds 40 N weight, a resting floor cannot pull down (N = 0) and a_y becomes nonzero upward.'
            }
          ]
        },
        reflection: {
          question: 'Why must a single force never be placed into both axis equations with its full magnitude?',
          answer: 'Its full magnitude F represents √(F_x² + F_y²); using F on both axes double-counts the vector and violates F_x = F cos θ, F_y = F sin θ.'
        }
      },
      bridge: 'force-components',
      source: ['Dourmashkin · Classical Mechanics, Chapter 8, worked free-body diagrams', 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/mit8_01scs22_chapter8.pdf']
    },
    {
      id: 'physics-contact', title: 'Decide whether a contact is slipping',
      lesson: [
        'Static friction resists impending slip and can take values up to a limit. Use kinetic friction along a sliding contact. First decide which model applies.',
        'Predict before reading on. A 5 kg box rests on a level floor with μ_s = 0.50 and μ_k = 0.30. Use g = 10 m/s². A worker pushes horizontally with 20 N, then with 30 N. For each push, is the box at rest or sliding, and how large is the friction force?',
        'Find the limit before choosing a model. The normal force is 50 N, so static friction can supply up to 25 N. The 20 N push is within that limit, so the box stays at rest and friction is exactly 20 N, not 25 N. The 30 N push exceeds the limit, so the box slips and kinetic friction of 0.30 × 50 = 15 N acts. The net force is 15 N, giving 3 m/s². Friction drops from as much as 25 N just before slipping to 15 N just after, which is why a heavy box can lurch once it starts to move. The most common error is to use μ_sN as the friction for every push on a resting box.'
      ],
      prose: [
        'A crate weighing 20 N rests on a level surface. There are no other vertical forces, so N = 20 N. In the simple dry-friction model with μ_s = 0.40, the maximum static friction is 8 N. A horizontal 6 N push calls for just 6 N in the opposite direction. The coefficient is dimensionless.',
        'Change the push to 10 N. Remaining at rest would require more than 8 N, so it slips. With μ_k = 0.25, kinetic friction is approximately 5 N left once the crate is sliding right. Its net horizontal force is +5 N. A 2 kg crate then accelerates right at 2.5 m/s². These coefficient rules are models for these contacts.',
        'Resolve tension along the direction of the rope, pulling away from the object. With an ideal massless rope and ideal frictionless pulley of negligible rotational inertia, a continuous taut rope has the same tension throughout. A real pulley with inertia can require different tensions on its two sides.'
      ],
      math: ['Static: 0 ≤ |f_s| ≤ μ_sN', 'Sliding model: |f_k| = μ_kN'],
      worked: ['Predict the friction force for a 3 N push on the same resting crate.', 'Static friction is 3 N left. The 8 N is an upper limit; using it directly would incorrectly predict acceleration to the left.'],
      check: ['With the 8 N limit, you push with 7 N right while the crate is still at rest. What is the friction magnitude?', ['7 N', '8 N', '5 N'], 0, 'Static friction supplies the amount needed to prevent sliding, up to 8 N.'],
      mistakes: {
        1: '8 N is the upper threshold μ_s N, not the static friction for every push! If friction were 8 N against a 7 N push, the box would accelerate backward.',
        2: '5 N is the kinetic friction μ_k N, which only applies once the contact actually slides.'
      },
      teaching: {
        predict: 'Before running the push sweep on the 5 kg box (limit 25 N, sliding 15 N), predict whether a 20 N push yields 20 N or 25 N of friction.',
        columns: ['Horizontal push (N)', 'Regime (limit 25 N)', 'Friction magnitude (N)', 'Acceleration (m/s²)'],
        rows: [
          ['7', 'Static (≤ 25 N)', '7', '0'],
          ['20', 'Static (≤ 25 N)', '20', '0'],
          ['30', 'Kinetic (> 25 N)', '15', '+3']
        ],
        experiment: {
          prompt: 'Sweep push forces across the static limit and observe the drop from 25 N to 15 N upon slipping.',
          inputs: [
            {
              id: 'sub-threshold-push',
              label: 'Below limit (20 N <= 25 N): static matches push',
              code: 'm, g, mu_s, mu_k = 5, 10, 0.50, 0.30\nlimit = mu_s * m * g\nfor push in [7, 20, 30]:\n    f = mu_k * m * g if push > limit else push\n    a = (push - f) / m if push > limit else 0.0\n    print(push, f, a)',
              observed: '7 7 0.0\n20 20 0.0\n30 15.0 3.0',
              explanation: 'For 7 N and 20 N the box stays stationary with f = push; at 30 N it slips and friction drops to 15 N.'
            },
            {
              id: 'drop-at-slip',
              label: 'Static-to-kinetic lurch at threshold',
              code: 'limit, fk = 0.50 * 50, 0.30 * 50\nprint("just before slip:", limit, "just after slip:", fk)',
              observed: 'just before slip: 25.0 just after slip: 15.0',
              explanation: 'Once the threshold 25 N is exceeded, kinetic friction drops to 15 N, leaving a sudden 10 N+ net force.'
            }
          ]
        },
        reflection: {
          question: 'When does a continuous rope have different tensions on the two sides of a pulley?',
          answer: 'Whenever the pulley has non-negligible rotational inertia (so net torque is needed to spin it up) or axle friction, or when the rope itself has significant mass.'
        }
      },
      source: source('OpenStax · 5.1 Friction', '5-1-friction')
    },
    {
      id: 'physics-circular', title: 'Explain inward acceleration at steady speed',
      lesson: [
        'A moving object can keep the magnitude of its velocity and change its direction. For a circle at constant speed the acceleration points toward the centre.',
        'Predict before reading on. A 1000 kg car rounds a level curve of radius 50 m at a steady 10 m/s. Which force points toward the centre, and how large must it be? What changes at 20 m/s?',
        'The required inward acceleration is v²/r = 100/50 = 2 m/s², so the net inward force is 2000 N. On a level road the only horizontal force from outside the car is the road’s friction on the tyres. Static friction must therefore point toward the centre and supply the 2000 N. No separate outward force acts on the car. The feeling of being thrown outward is your body tending to continue in a straight line while the car turns. At 20 m/s the requirement quadruples to 8000 N. If the tyres cannot grip that hard, the car cannot follow the curve and runs wide.'
      ],
      prose: [
        'At every instant the velocity is tangent to the path. If you compare two nearby velocity arrows tail to tail, their difference points approximately inward. The limiting direction as the time interval shrinks is radial and inward. A shorter radius requires a quicker change in direction at the same speed.',
        'Take a 0.5 kg puck circling on a level low-friction table with radius 2 m and speed 4 m/s. Weight and normal force cancel vertically. Its horizontal net force must be 4 N inward. If a string supplies this entire net force, draw the tension inward once. “Centripetal” describes the inward net force required by the motion.',
        'If the string is cut, the puck initially travels tangent to the circle. With negligible horizontal forces afterward it continues in that tangent direction. It had no outward velocity component immediately before the cut.'
      ],
      math: ['a_inward = v²/r', 'F_net,inward = mv²/r'],
      worked: ['Predict the net inward force if the same puck doubles its speed at the same radius.', 'The required inward net force quadruples, from 4 N to 16 N, because speed is squared.'],
      check: ['At the rightmost point of a circle, a puck is moving upward at steady speed. Where does its acceleration point?', ['Up', 'Right', 'Left'], 2, 'The centre is left of the puck at that instant. The tangent points up.'],
      mistakes: {
        0: 'Upward is the instantaneous tangent velocity direction; a force along v would speed the puck up rather than bend its circle.',
        1: 'Rightward points outward away from the centre; no outward centrifugal force pushes on the puck in an inertial frame.'
      },
      teaching: {
        predict: 'Before running the speed/radius scaling test, predict how doubling speed affects required tension vs halving the radius.',
        columns: ['Scenario (m = 0.5 kg)', 'Speed v (m/s)', 'Radius r (m)', 'Inward a = v²/r (m/s²)', 'Required tension (N)'],
        rows: [
          ['Baseline', '4', '2.0', '8', '4'],
          ['Double speed', '8', '2.0', '32 (4×)', '16 (4×)'],
          ['Halve radius (v = 2 m/s)', '2', '0.5 -> 0.25', '8 -> 16 (2×)', '4 -> 8 (2×)']
        ],
        experiment: {
          prompt: 'Compare doubling speed vs halving radius in F = mv²/r.',
          inputs: [
            {
              id: 'double-speed',
              label: 'Double speed at fixed r = 2 m (4× force)',
              code: 'm, r = 0.5, 2\nfor v in [4, 8]:\n    print(v, v * v / r, m * v * v / r)',
              observed: '4 8.0 4.0\n8 32.0 16.0',
              explanation: 'Speed is squared in v²/r, so doubling speed quadruples inward acceleration and required string tension.'
            },
            {
              id: 'halve-radius',
              label: 'Halve radius at fixed v = 2 m/s (2× force)',
              code: 'm, v = 0.5, 2\nfor r in [0.5, 0.25]:\n    print(r, v * v / r, m * v * v / r)',
              observed: '0.5 8.0 4.0\n0.25 16.0 8.0',
              explanation: 'Halving radius at steady speed doubles curvature and doubles the inward net force.'
            }
          ]
        },
        reflection: {
          question: 'Why must you never draw "centripetal force" as a separate extra arrow alongside tension or friction on a free-body diagram?',
          answer: '"Centripetal" names the required net inward force (ma_r), not a physical interaction; real forces like string tension, friction, or gravity supply it.'
        }
      },
      source: source('OpenStax · 6.2 Centripetal acceleration', '6-2-centripetal-acceleration')
    }
  ],
  quiz: [
    { ...choice('physics-q-system', 'physics-system', 'A tow truck pulls a trailer forward. Which force is the third-law partner of the pull on the trailer?', ['The road’s friction on the trailer', 'The trailer’s backward pull on the tow truck', 'The trailer’s downward weight'], 1, 'Swap the objects that exert and receive the interaction.'),
      mistakes: { 0: 'Road friction involves the road and trailer, whereas the partner to truck-on-trailer must be trailer-on-truck.', 2: 'Weight is Earth pulling the trailer down, unrelated to the horizontal hitch interaction.' } },
    { ...choice('physics-q-friction', 'physics-contact', 'A resting box needs 5 N of static friction to stay put. Its limit is 9 N. What does the floor supply?', ['5 N', '9 N', '0 N'], 0, 'Only 5 N is needed and it is within the static limit.'),
      mistakes: { 1: '9 N is the maximum threshold μ_s N; static friction never pushes harder than needed to stop slipping.', 2: 'With 0 N friction, the 5 N external push would accelerate the box immediately.' } },
    { ...choice('physics-q-circle', 'physics-circular', 'An object travels at 3 m/s around a circle of radius 1.5 m. What is its acceleration?', ['0 m/s²', '2 m/s² tangent', '6 m/s² inward'], 2, 'The radial acceleration magnitude is 3²/1.5 = 6 m/s².') ,
      mistakes: { 0: 'Constant speed does not mean constant velocity: changing direction requires radial acceleration.', 1: 'Compute v²/r (9/1.5 = 6), not v/r, and note it points inward rather than tangent.' } }
  ]
}
