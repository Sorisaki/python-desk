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
      foundations: ['physics-lift-scale', 'physics-table-pulley', 'physics-skater-push'],
      lesson: [
        'Newton’s second law in its general form is F = dp/dt: the net external force on a fixed collection of particles is the rate of change of their total momentum P. For one body of constant mass, P = mv and this reduces to F = ma. Mass that enters or leaves a region carries momentum across its boundary, so when mass changes, follow a fixed set of particles instead (the next paragraphs do), and the choice of system decides which forces count. Circle the thing whose motion you are explaining, name an outside object for every arrow, and add the arrows as vectors to find the net force.',
        'Predict before reading on. A 1 kg book rests on a 2 kg box, which rests on a table. Use g = 10 m/s². Choose the box alone as your system. How many vertical forces act on it, and how hard does the table push?',
        'Name each outside object that touches or pulls the box. Earth pulls it down with 20 N. The book presses down on it with 10 N. The table pushes up. Nothing accelerates, so the table must push up with 30 N. The book’s weight does not belong on the box diagram, because Earth pulls on the book, not on the box. The book affects the box only through the contact force it exerts. Now redraw with the book and box together as the system. Their contact forces become an internal pair and drop out, leaving 30 N down from Earth and 30 N up from the table. Changing the system changes the list of arrows, not the physics.',
        'Write the law for a system of parts. The total momentum is P = Σpᵢ, and dP/dt = ΣFᵢ,ext + ΣFᵢ,int. The third law pairs the internal forces equal and opposite, so they cancel in the sum and dP/dt = ΣF_ext. That is exactly why the book and box needed no contact arrow once they were one system. Because forces are vectors, the law is one equation in R², and its components are independent: you may write it in any basis you like, which the next lesson does deliberately.',
        'Now let the mass change, where F = ma gives the wrong answer. Rain falls vertically into a cart that is pulled by a horizontal force F. Take as your system the cart together with every drop that will land in it: a fixed set of particles, so F = dP/dt applies. The airborne drops have no horizontal momentum, so the system’s horizontal momentum is just m(t)v, where m(t) is the cart plus the drops already landed. Hence F = d(mv)/dt = m dv/dt + v dm/dt with dm/dt = λ, and the acceleration is (F − λv)/m(t), not F/m. The extra term λv is the force that brings each new drop up to the cart’s speed. (This shortcut works because the incoming mass has zero horizontal momentum; for mass that arrives or leaves with momentum, count that momentum too, as the rocket does.) With F = 50 N, m₀ = 20 kg, λ = 2 kg/s, the cart reaches 8.33 m/s after 5 s, against 12.5 m/s if you forgot the rain. The cells below integrate this numerically.'
      ],
      prose: [
        'Newton’s first law describes an inertial frame: with zero net force, an object stays at rest or continues with constant velocity. A rolling cart on an ordinary floor slows because it interacts with the floor and air. Motion alone tells you neither which forces act nor whether they cancel.',
        'In an inertial frame Newton’s second law relates net external force to acceleration for constant mass. One newton (N) is 1 kg·m/s². A 2 kg cart with 7 N right and 3 N left has net force 4 N right and acceleration 2 m/s² right, even if it is currently moving left.',
        'Newton’s third-law pair acts on different objects. If a hand pushes right on a cart, the cart pushes left on the hand with equal magnitude. Only the first force belongs on a cart-only diagram. For a system containing both hand and cart, the pair is internal and cancels from the net force on that larger system.'
      ],
      math: ['F_net,ext = dp/dt', 'dP/dt = ΣF_ext, because internal pairs cancel', 'Constant mass: ΣF = ma', 'Fixed set of particles: F_ext = dP/dt', 'Cart gathering rain (drops have no horizontal momentum): F = m dv/dt + v dm/dt'],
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
            },
            {
              id: 'rain-cart',
              label: 'Integrate a cart gathering rain: F = d(mv)/dt',
              code: 'F, m0, lam = 50.0, 20.0, 2.0\ndt, v = 0.001, 0.0\nfor step in range(5000):\n    t = step * dt\n    v += dt * (F - lam * v) / (m0 + lam * t)\nprint(round(v, 2), round(F * 5 / (m0 + lam * 5), 2), round(F * 5 / m0, 2))',
              observed: '8.33 8.33 12.5',
              explanation: 'The numerical speed matches F t/(m₀ + λt), the momentum F t divided by the current mass. Using F = m₀a throughout would give 12.5 m/s.'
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
      foundations: ['physics-angled-pull', 'physics-ring-balance', 'physics-ramp-slide'],
      lesson: [
        'A force is a vector, and a component is a projection: the part of F along a chosen unit vector ê is F·ê. How many numbers you write depends on the basis you pick, but the vector, and so the acceleration, does not. The skill in this lesson is choosing the basis that makes the equations short. Start with a crate where the obvious basis works.',
        'A 4 kg crate slides right on a level floor. Use g = 10 m/s². The rope pulls 12 N right and 5 N up. Kinetic friction is 4 N left. The crate stays on the floor.',
        'Plan before you compute. Draw the crate as a dot and attach every arrow to it: weight, normal force, friction and the rope. Then sort each arrow into a horizontal and a vertical column. The diagonal rope appears in both columns, and every other arrow here appears in just one. Write one Newton equation per column. The crate stays on the floor, so its vertical acceleration is zero even while it speeds up horizontally.',
        'Predict a variation. Suppose the rope’s full 13 N, which is √(12² + 5²) N, pulled horizontally instead. Would the normal force be larger or smaller than with the tilted rope? Without any upward pull, the floor must hold the whole 40 N weight. In the sliding-friction model, friction is proportional to the normal force, so it would rise from 4 N to about 4.6 N. The net force would be about 8.4 N, giving about 2.1 m/s². A tilted rope trades some forward pull for less push from the floor and less friction. Which angle works best depends on the friction coefficient.',
        'For an orthonormal basis (ê₁, ê₂) the components are Fᵢ = F·êᵢ and F = F₁ê₁ + F₂ê₂, with no cross terms because ê₁·ê₂ = 0. Now tilt the axes by θ as for an incline: ê₁′ = (cos θ, sin θ) along the slope and ê₂′ = (−sin θ, cos θ) perpendicular to it. The new components are F′ = Rᵀ(θ)F, the same matrix that turned axes in the Motion chapter. Weight (0, −mg) becomes (−mg sin θ, −mg cos θ). A rotation preserves lengths, so |F′| = |F|, and recomputing the length is a check on any resolution you do.',
        'Choose the basis that puts the unknown on an axis. On an incline the normal force lies along ê₂′ and friction along ê₁′, so the perpendicular equation gives N, the friction law gives μN, and the along-slope equation gives a. In the horizontal and vertical basis friction would appear in both equations and couple them. The acceleration is the same either way; only the bookkeeping changes. The cells below resolve weight in a tilted basis and confirm that its length is unchanged.'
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
      math: ['Fᵢ = F·êᵢ for an orthonormal basis', 'F′ = Rᵀ(θ)F, |F′| = |F|', '12 − 4 = 4a_x', 'N + 5 − 40 = 4(0)'],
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
            },
            {
              id: 'tilted-basis',
              label: 'Resolve a 50 N weight in a basis tilted by 25°',
              code: 'from math import cos, sin, radians, hypot\nm, g, th = 5, 10, radians(25)\nW = (0, -m * g)\nalong = W[0] * cos(th) + W[1] * sin(th)\nperp = -W[0] * sin(th) + W[1] * cos(th)\nprint(round(along, 3), round(perp, 3), round(hypot(along, perp), 3), hypot(*W))',
              observed: '-21.131 -45.315 50.0 50.0',
              explanation: 'The two components are −mg sin θ and −mg cos θ. Their length is still 50 N, because the tilted unit vectors are orthonormal.'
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
      foundations: ['physics-ramp-slide'],
      lesson: [
        'Contact forces obey three different kinds of law. Static friction is a constraint: it takes whatever value stops the slip, up to a limit. Kinetic friction has a fixed size. Drag depends on the velocity itself, which turns Newton’s law into a differential equation. Decide which law applies before any arithmetic. Start with the friction pair.',
        'Predict before reading on. A 5 kg box rests on a level floor with μ_s = 0.50 and μ_k = 0.30. Use g = 10 m/s². A worker pushes horizontally with 20 N, then with 30 N. For each push, is the box at rest or sliding, and how large is the friction force?',
        'Find the limit before choosing a model. The normal force is 50 N, so static friction can supply up to 25 N. The 20 N push is within that limit, so the box stays at rest and friction is exactly 20 N, not 25 N. The 30 N push exceeds the limit, so the box slips and kinetic friction of 0.30 × 50 = 15 N acts. The net force is 15 N, giving 3 m/s². Friction drops from as much as 25 N just before slipping to 15 N just after, which is why a heavy box can lurch once it starts to move. The most common error is to use μ_sN as the friction for every push on a resting box.',
        'Drag is the first force that depends on the motion. For a ball falling through a fluid, with downward positive, gravity gives +mg and linear drag −kv, so m dv/dt = mg − kv. Separate the variables: dv/(g − kv/m) = dt. Integrating from rest gives v(t) = v_t(1 − e^(−t/τ)), where v_t = mg/k is the terminal speed, the value at which the right-hand side vanishes, and τ = m/k is the time constant. For m = 2 kg and k = 0.5 kg/s, v_t = 39.2 m/s and τ = 4 s: the ball reaches 63% of v_t after 4 s and 95% after 12 s.',
        'You can read the solution without solving it. The acceleration is g − kv/m, so the speed climbs fastest when it is small and stops climbing when drag balances weight. Integrating once more gives the distance fallen, x(t) = v_t t − v_t τ(1 − e^(−t/τ)), and expanding the exponential to second order recovers ½gt² at small t, which is the check that the formula is not off by a factor. For quadratic drag kv², the terminal speed is √(mg/k), and the speed as a function of distance is simpler than as a function of time, because v dv/dx = g − (k/m)v² is linear in v². The cells below step the linear ODE forward and compare with the closed form.'
      ],
      prose: [
        'A crate weighing 20 N rests on a level surface. There are no other vertical forces, so N = 20 N. In the simple dry-friction model with μ_s = 0.40, the maximum static friction is 8 N. A horizontal 6 N push calls for just 6 N in the opposite direction. The coefficient is dimensionless.',
        'Change the push to 10 N. Remaining at rest would require more than 8 N, so it slips. With μ_k = 0.25, kinetic friction is approximately 5 N left once the crate is sliding right. Its net horizontal force is +5 N. A 2 kg crate then accelerates right at 2.5 m/s². These coefficient rules are models for these contacts.',
        'Resolve tension along the direction of the rope, pulling away from the object. With an ideal massless rope and ideal frictionless pulley of negligible rotational inertia, a continuous taut rope has the same tension throughout. A real pulley with inertia can require different tensions on its two sides.'
      ],
      math: ['Static: 0 ≤ |f_s| ≤ μ_sN', 'Sliding model: |f_k| = μ_kN', 'Linear drag: m dv/dt = mg − kv, v = v_t(1 − e^(−t/τ)), v_t = mg/k, τ = m/k'],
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
            },
            {
              id: 'drag-ode',
              label: 'Step m dv/dt = mg − kv for 12 s and compare with the closed form',
              code: 'from math import exp\nm, k, g = 2.0, 0.5, 9.8\ntau, vt = m / k, m * g / k\ndt, v = 0.01, 0.0\nfor _ in range(int(12 / dt)):\n    v += dt * (g - k / m * v)\nprint(round(v, 2), round(vt * (1 - exp(-12 / tau)), 2), vt)',
              observed: '37.26 37.25 39.2',
              explanation: 'After three time constants the speed is within 5% of the terminal speed 39.2 m/s, and the stepped solution tracks the exponential.'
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
      foundations: ['physics-hump-bridge', 'physics-flat-curve'],
      lesson: [
        'A bead on a circle at constant speed is accelerating, and a rotation matrix says why with no similar-triangle geometry. Its position is r(t) = R(ωt)r₀, where R turns a vector by a given angle, and differentiating twice gives a = −ω²r. The same move, differentiating a rotation, will give the fictitious forces of a rotating frame. A moving object can keep the size of its velocity and change its direction, and for a circle the acceleration points toward the centre.',
        'Predict before reading on. A 1000 kg car rounds a level curve of radius 50 m at a steady 10 m/s. Which force points toward the centre, and how large must it be? What changes at 20 m/s?',
        'The required inward acceleration is v²/r = 100/50 = 2 m/s², so the net inward force is 2000 N. On a level road the only horizontal force from outside the car is the road’s friction on the tyres. Static friction must therefore point toward the centre and supply the 2000 N. No separate outward force acts on the car. The feeling of being thrown outward is your body tending to continue in a straight line while the car turns. At 20 m/s the requirement quadruples to 8000 N. If the tyres cannot grip that hard, the car cannot follow the curve and runs wide.',
        'Take R(φ) with rows (cos φ, −sin φ) and (sin φ, cos φ). Differentiating each entry gives R′(φ) = J R(φ), where J has rows (0, −1) and (1, 0): J turns a vector a quarter turn and J² = −I. Then r = R(ωt)r₀ gives v = ωJr and a = ω²J²r = −ω²r. The velocity is r turned a quarter turn and scaled by ω, so v ⊥ r and |v| = ω|r|, and the acceleration points back along −r with |a| = ω²|r| = v²/|r|. For the car, ω = v/r = 0.2 rad/s, so a = 0.04 × 50 = 2 m/s², as before.',
        'Now describe the same world from a turntable rotating at constant Ω. A point with turntable coordinates s has inertial position r = R(Ωt)s. Differentiating twice with R′ = ΩJR gives r″ = R(s″ + 2ΩJs′ − Ω²s). A free particle has r″ = 0, so on the turntable s″ = −2ΩJs′ + Ω²s. The first term is the Coriolis acceleration, perpendicular to the velocity, and the second is the centrifugal one, pointing away from the axis. No force acts: they are the cost of using a rotating description for a straight-line motion. In the inertial frame there is no outward force, which is why the car’s diagram has friction alone. The cells below differentiate a rotation numerically and draw a straight line as the turntable sees it.'
      ],
      prose: [
        'At every instant the velocity is tangent to the path. If you compare two nearby velocity arrows tail to tail, their difference points approximately inward. The limiting direction as the time interval shrinks is radial and inward. A shorter radius requires a quicker change in direction at the same speed.',
        'Take a 0.5 kg puck circling on a level low-friction table with radius 2 m and speed 4 m/s. Weight and normal force cancel vertically. Its horizontal net force must be 4 N inward. If a string supplies this entire net force, draw the tension inward once. “Centripetal” describes the inward net force required by the motion.',
        'If the string is cut, the puck initially travels tangent to the circle. With negligible horizontal forces afterward it continues in that tangent direction. It had no outward velocity component immediately before the cut.'
      ],
      math: ['r(t) = R(ωt)r₀, R′ = ωJR, J² = −I', 'a = −ω²r, |a| = v²/r', 'F_net,inward = mv²/r', 'Rotating frame: s″ = −2ΩJs′ + Ω²s for a free particle'],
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
            },
            {
              id: 'differentiate-rotation',
              label: 'Differentiate R(ωt)r₀ twice numerically and compare with −ω²r',
              code: 'from math import cos, sin\nw, r0, t, h = 3.0, (2.0, 1.0), 0.4, 1e-3\ndef pos(s):\n    return (r0[0] * cos(w * s) - r0[1] * sin(w * s), r0[0] * sin(w * s) + r0[1] * cos(w * s))\na = [(pos(t + h)[i] - 2 * pos(t)[i] + pos(t - h)[i]) / h ** 2 for i in range(2)]\nprint([round(c, 2) for c in a], [round(-w ** 2 * c, 2) for c in pos(t)])',
              observed: '[1.87, -20.04] [1.87, -20.04]',
              explanation: 'The second difference of the rotating position equals −ω² times the position: the acceleration points at the centre with size ω² |r|.'
            },
            {
              id: 'turntable-line',
              label: 'A straight inertial path, seen from a turntable rotating at 0.5 rad/s',
              code: 'from math import cos, sin\nOm = 0.5\ndef seen(p, t):\n    c, s = cos(Om * t), sin(Om * t)\n    return (c * p[0] + s * p[1], -s * p[0] + c * p[1])\npts = [seen((1.0 + t, 0.0), t) for t in (0, 1, 2, 3)]\nprint([(round(x, 3), round(y, 3)) for x, y in pts])',
              observed: '[(1.0, 0.0), (1.755, -0.959), (1.621, -2.524), (0.283, -3.99)]',
              explanation: 'The particle moves at constant velocity along a straight line, with no force on it, but the turntable’s coordinates trace a curve. The apparent sideways push is the Coriolis term.'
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
