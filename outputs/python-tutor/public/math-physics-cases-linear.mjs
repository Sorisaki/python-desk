import { curve, predict, university } from './math-physics-cases.mjs'

export const linearCases = {
  'mp-lin-dot-cross': {
    topic: 'Work, torque and the choice of axis',
    intro: 'A force on a door can strain the hinges without opening it. Find the part of the push that a turning door can use.',
    opening: ['Let the hinge choose the question',
      'Stand beside a door and push its handle toward the hinges. Now press down on it. Finally push in the direction the handle can move. The three efforts feel quite different even when a force gauge reads the same number.',
      'Picture a door with a vertical hinge. Let x run from hinge to handle, y point in the opening direction and z point up, in a right-handed frame. The handle is 0.8 m from the hinge. Choose a point on the hinge level with it.',
      'At this instant your force in newtons is (30, 20, −10). Imagine the door turns through a tiny positive angle while your hand stays on the handle. Sketch the displacement before doing any multiplication.'],
    check: predict('Which components contribute work to first order in that angle?', 1,
      ['Both horizontal components', 'The radius changes direction but its length is fixed. The first displacement is tangent to the circle.'],
      ['Only the 20 N component', 'The handle moves initially along y. The other two components press against constraints.'],
      ['Both components perpendicular to the radius', 'The downward push could turn a different hinge. A vertical hinge keeps the handle at fixed height.']),
    source: university(1, '2-4-products-of-vectors', 'Examples 2.17–2.18'),
    model: 'Calculate the same work two ways',
    reasoning: [
      'For an infinitesimal rotation dθ about z, the handle travels 0.8 dθ metres along y. The dot product with the force gives $dW = 16 dθ$ joules. Work per radian is the turning effect about this particular axis.',
      'The full moment about the chosen point is $r × F = (0, 8, 16)$ in N m. The upward axis selects the last component. The 8 N m component reflects the tendency of the downward push to tilt the door. A rigid mounting has to oppose it even though it contributes no opening work.',
      'Shift the reference point up the hinge by h. The change in the moment is the cross product of a vertical vector with F, which must be horizontal. The opening torque is independent of the point you used on the hinge. This is a stronger check than recomputing with the same coordinates.',
      'For any fixed axis with unit vector n, a small rotation moves a point by $(n × r) dθ$. Taking the dot product with F and cycling the scalar triple product gives $dW = n · (r × F) dθ$. The projection and the cross product play different roles. The hinge alone tells you which projection to take.'
    ],
    worked: ['The door turns at 0.5 rad/s at that instant. Find the power and check it at the handle.', 'The axis torque times the angular speed gives 8 W. The handle moves at 0.4 m/s along y, and 20 N times that speed also gives 8 W. Both calculations are instantaneous.'],
    problem: 'Problems · A force fixed in the room',
    setting: ['Keep a 20 N force pointing along the original y direction while the handle sweeps from zero to a right angle. The other force components vanish.'],
    questions: [
      ['Predict the turning effect at the end. Find it as a function of angle.', 'At the end the push is radial. The x coordinate of the handle, hence the lever arm, is 0.8 cos θ metres. The axis torque is 16 cos θ N m.'],
      ['Find the total work in two ways.', 'Integrate the torque over the angle to obtain 16 J. The fixed force also gives its dot product with the net displacement (−0.8, 0.8, 0) m, again 16 J.'],
      ['Another person walks with the handle and always pushes tangentially with 20 N. Which result changes?', 'The torque stays at 16 N m throughout. The work is now 8π J. Multiplying a single force vector by the net displacement fails when that vector turns.']
    ]
  },

  'mp-lin-orthonormal': {
    topic: 'Components and relative motion',
    intro: 'An instrument on a boat gives two velocity readings. Decide whether to turn the axes, add a current or do both.',
    opening: ['Which observer owns this arrow?',
      'A boat heads along a painted line on a chart. Its log measures speed through the water. A receiver on shore tracks its motion over the riverbed. If you turn the chart, both arrows turn on the page. If the river starts flowing, the two instruments can disagree even on speed.',
      'Draw the tip of the bow axis three squares east and four north of a common origin. A second axis points to port, a quarter turn anticlockwise. The log gives 5 m/s straight ahead through the water. The current runs due east at 2 m/s relative to land.',
      'Before adding numbers, complete the sentence “velocity of the boat relative to …” for each measurement. It is surprisingly easy to add an eastward component to a forward component simply because both appear first in a list.'],
    check: predict('What must keep its value when the through-water arrow is written in east and north components?', 2,
      ['The first component', 'The first component used to mean forward. Now it measures the shadow along east.'],
      ['The speed over land must equal 5 m/s', 'The water itself moves relative to land. That is a change of observer.'],
      ['The length of the through-water arrow', 'The same physical velocity referred to perpendicular unit axes has the same squared length.']),
    source: university(1, '4-5-relative-motion-in-one-and-two-dimensions', 'Example 4.14'),
    model: 'Do the rotation and the addition separately',
    reasoning: [
      'In chart coordinates one forward metre is (3/5, 4/5) and one port metre is (−4/5, 3/5). Their dot product vanishes. Put these columns into Q. Multiplying by Q builds a chart arrow from the two deck readings. The input (5, 0) becomes (3, 4) m/s, still of length 5.',
      'Now follow a small patch of water for one second. It carries the boat 2 m east in addition to the boat’s 3 m east and 4 m north through the water. The shore velocity is (5, 4) m/s. Its speed is √41 m/s. The track lies east of the heading.',
      'What would a deck display show for velocity over land? Dot (5, 4) with the two unit axes to obtain (6.2, −1.6) m/s. The negative port component means a drift to starboard. Check that the squared components still add to 41.',
      'The matrix of these dot products is the transpose of Q. It undoes the coordinate change because the columns are orthonormal. To undo the change of observer, subtract the current expressed in the same axes. These operations solve two different experimental problems.'
    ],
    worked: ['Express the current in deck axes and recover the deck display without first finding the land velocity in chart axes.', 'The projections of (2, 0) are (1.2, −1.6) m/s. Add the through-water reading (5, 0) in that frame. The result is again (6.2, −1.6) m/s.'],
    problem: 'Problems · Make good a northerly track',
    setting: ['The boat can now turn. Its speed through the water stays 5 m/s. The landing is 230 m due north across a uniform eastward current of 2 m/s.'],
    questions: [
      ['Choose the heading without calculating an angle. How long is the crossing?', 'Cancel the eastward drift with a westward component of 2 m/s. The north component is √21 m/s. Point along (−2, √21)/5 in chart coordinates. The crossing takes about 50.2 s.'],
      ['If the landing can move along the bank, find the quickest crossing and its drift.', 'Point due north to maximise the north component. The trip takes 46 s and the current carries the boat 92 m east.'],
      ['The current rises to 5 m/s. Can the original landing be reached by a clever sequence of turns?', 'At every instant the land velocity has nonnegative east component. Making it zero consumes the whole speed westward, leaving no northward progress. A changing heading cannot repair this bound.']
    ]
  },

  'mp-lin-rotation': {
    topic: 'Rotations and moving axes',
    intro: 'A camera fixed to a turntable sees a bead moving straight out. Reconstruct the curved track seen from the ceiling.',
    opening: ['Two films of one experiment',
      'On a slowly turning platform, draw a straight radial groove. Slide a bead outward at constant speed relative to the groove. A camera bolted to the platform sees a perfectly straight trip. A camera fixed above the room sees a spiral.',
      'Stop the bead in the groove with a clip. Its platform coordinates are now constant. Look again at the ceiling film. The bead still moves, and the farther out you clip it the faster it goes. The changing basis can carry an entire velocity.',
      'Let the platform turn anticlockwise at 2 rad/s as seen from above. At this instant the groove points east, the bead is 0.30 m from the centre and slides outward at 0.40 m/s. Take east and north as the fixed axes.'],
    check: predict('Which velocity does the ceiling camera measure?', 0,
      ['(0.40, 0.60) m/s', 'Radial sliding supplies the east component. The turning radius sweeps north at rω.'],
      ['(1.00, 0) m/s', 'The two speeds refer to perpendicular directions. Trace the path of a fixed mark in the groove.'],
      ['(0.40, −0.60) m/s', 'Follow an eastward arrow through a small anticlockwise angle. Its tip goes north.']),
    source: university(1, '10-1-rotational-variables', 'Example 10.3'),
    model: 'Differentiate both the length and the direction',
    reasoning: [
      'Write the position as $r eᵣ$ with the origin at the fixed centre. The radial unit vector has components (cos θ, sin θ). Its derivative is ω times the transverse unit vector (−sin θ, cos θ). The latter turns at the same rate and its derivative points inward.',
      'These two unit vectors are the columns of the rotation matrix from deck to room. Differentiating the position gives a radial speed r′ and transverse speed rω. In the example the room speed is √0.52 m/s, about 0.72 m/s. Neither camera is malfunctioning.',
      'Differentiate again. The radial velocity changes direction, contributing $r′ω$ along the transverse axis. The transverse speed also grows as the bead moves out, contributing another $r′ω$. Its direction changes too, contributing $−rω²$ along the radius. These are three separate changes you could mark on two successive film frames.',
      'With constant sliding speed and constant angular speed the acceleration components are therefore (−1.20, 1.60) m/s² in the instantaneous radial and transverse directions. The groove has to push sideways. Ignoring either contribution to the transverse acceleration would halve the predicted side load.',
      'If the platform also spins up, include $rω′$ transversely. If the bead changes its sliding speed, add r″ radially. The formula assumes a fixed centre. A translating centre contributes its own acceleration.'
    ],
    prediction: 'Before looking at the overhead track, sketch the tangent at release. Will the released bead spend the next half second inside or outside the circle of radius 0.30 m?',
    graph: {
      caption: 'The first half second after the guide either stays or disappears',
      description: 'Both paths leave (0.30, 0) m with the same tangent. The guided spiral bends toward the north, ending near (0.27, 0.42) m. The free path ends at (0.50, 0.30) m, outside the original circle.',
      xLabel: 'East (m)', yLabel: 'North (m)', x: [0, 0.1, 0.2, 0.3, 0.4, 0.5], y: [0, 0.15, 0.3, 0.45],
      curves: [
        { label: 'Guided', points: Array.from({ length: 61 }, (_, i) => {
          const angle = i / 60, radius = 0.30 + 0.20 * angle
          return [radius * Math.cos(angle), radius * Math.sin(angle)]
        }) },
        { label: 'Released', points: [[0.30, 0], [0.50, 0.30]] }
      ]
    },
    worked: ['A 0.25 kg bead slides inward at the same speed instead. Which horizontal force components reverse?', 'At the same radius and orientation the inward acceleration is unchanged. The transverse term changes sign with r′. The required net force becomes (−0.30, −0.40) N.'],
    problem: 'Problems · Release the bead',
    setting: ['Return to outward sliding and the original instant. The groove and its drive disappear. The bead remains on a frictionless horizontal table.'],
    questions: [
      ['Where is the bead after 0.50 s in room coordinates?', 'The horizontal velocity stays (0.40, 0.60) m/s. Starting at (0.30, 0) m gives (0.50, 0.30) m. The bead follows the tangent to the spiral at release.'],
      ['The camera keeps turning. Predict the sign of its transverse coordinate and calculate it.', 'The camera has turned by 1 rad. Project onto (−sin 1, cos 1) to find −0.50 sin 1 + 0.30 cos 1 ≈ −0.259 m. The bead trails the rotating line.'],
      ['Find a quantity involving position and velocity that stays constant after release. Verify it at both times.', 'The signed area rate factor x vᵧ − y vₓ starts at 0.18 m²/s and ends at 0.50 × 0.60 − 0.30 × 0.40 = 0.18 m²/s. Multiplying by mass gives angular momentum about the centre.']
    ]
  },

  'mp-lin-gram-schmidt': {
    topic: 'Building a frame from measurements',
    intro: 'Construct a level, right-handed frame from two imperfect sensor directions. Decide when the measurements are too nearly parallel to trust.',
    opening: ['A compass that points into the ground',
      'To level a camera, first find up. A plumb line gives a good vertical once the camera is at rest. To set the heading as well, you have a second sensor that points roughly north but dips toward the floor. If you use its entire arrow for north, your supposedly level photograph includes part of the ground.',
      'Imagine shining light straight down the plumb line. The shadow of the second arrow on the floor has exactly the heading information you want. Measure its length before stretching it to a unit arrow. A short shadow is a warning.',
      'Work in perpendicular instrument coordinates. The measured up direction is (0, 3, 4). The second reading is (2, 3, 4) in arbitrary units. Assume magnetic north is defined by the horizontal part of that reading.'],
    check: predict('If the second sensor picks up another copy of the up vector, what happens to the reconstructed heading?', 0,
      ['It stays fixed', 'The added part points along the light rays and casts no horizontal shadow.'],
      ['It tilts upward', 'The raw sensor tilts. The question concerns the direction left after levelling.'],
      ['It flips', 'Check the sign of the first component. A vertical addition cannot change it here.']),
    source: ['Margalit & Rabinoff, Interactive Linear Algebra · Orthogonal projections', 'https://textbooks.math.gatech.edu/ila/projections.html'],
    model: 'Decide which reading deserves to be kept',
    reasoning: [
      'Gram–Schmidt starts with a choice about the apparatus. If the plumb line is the reliable direction, preserve it exactly. Divide by its length to get $u = (0, 3/5, 4/5)$. The dot product of the other reading b with u is 5. This is a signed length along the vertical.',
      'Subtract the vector of that length, $b − (b · u)u = (2, 0, 0)$. Its dot product with u vanishes, which checks the subtraction. Normalise the remainder to get north n = (1, 0, 0). Form east as $e = n × u$, giving (0, −4/5, 3/5). The check $e × n = u$ catches an accidental mirror image.',
      'An observed displacement (3, −4, 3) m now reads 5 m east, 3 m north and zero up. Rebuild it as $5e + 3n$ to check all signs. Reversing the order of the original inputs would preserve the tilted sensor instead. Both calculations produce orthogonal axes, but only one levels the camera.',
      'What if the second vector is almost vertical? Its shadow is a small difference between two large readings. An error of 0.01 transverse to a shadow of length 2 turns the heading by about 0.005 rad. On a shadow of length 0.01 the same perpendicular error turns it by 45°. An exactly vertical reading leaves every heading possible.'
    ],
    worked: ['A technician subtracts (b · a)a using the original up vector a = (0, 3, 4). What is the quickest way to spot and repair the error?', 'Take the dot product of the remainder with a. It gives 25 − 25 × 25 instead of zero. Divide the projection coefficient by a · a, or normalise a before using it twice.'],
    problem: 'Problems · Align a telescope',
    setting: ['A telescope must point along (1, 1, 0). A second reference star lies along (1, 2, 2). Keep the pointing direction exactly. Use the second star to set the top of the image.'],
    questions: [
      ['Which part of the second reading appears on the image plane?', 'Subtract 3/2 times (1, 1, 0) to leave (−1/2, 1/2, 2). This lies perpendicular to the pointing direction.'],
      ['Build the other two unit axes with the pointing direction first in a right-handed triple.', 'The top direction is (−1, 1, 4)/√18. Cross the unit pointing direction with it to get (2, −2, 1)/3. The three pairwise dot products vanish.'],
      ['A faint star has a long projected vector and a bright star has a shorter one. What else must you know to choose between them?', 'Estimate the transverse uncertainty of each projected vector. Compare that uncertainty divided by the shadow length. The smaller ratio gives the smaller typical angular error for small errors. Brightness alone cannot settle it.']
    ]
  },

  'mp-lin-elimination': {
    topic: 'Equilibrium and independent constraints',
    intro: 'Predict two scale readings under a loaded beam. See why a third support can make the readings harder to predict.',
    opening: ['What can the scales tell us?',
      'Set a rigid plank on two kitchen scales. Walk a heavy object toward the right end. One reading rises and the other falls, but their sum hardly changes. Imagine moving the scales closer together without moving the object. Can the readings still be found from the total weight alone?',
      'A vertical translation would test the total force. A small rotation would test a different combination, weighted by lever arms. These imagined motions identify the independent rows of the equations before we write down a matrix.',
      'Ignore the weight of the plank. Place scales at x = 0 and x = 3 m and a 120 N load at x = 2 m. Assume only vertical forces and take anticlockwise moments as positive.'],
    check: predict('Take moments about the left scale. Which reading can you find directly?', 2,
      ['The left reading', 'The left force passes through the chosen pivot. Its lever arm vanishes.'],
      ['Neither, because the load is off centre', 'An off-centre load has a known moment. Use the distances from the left scale.'],
      ['The right reading', 'Only the right support and the load have nonzero lever arms about the left scale.']),
    source: university(1, '12-2-examples-of-static-equilibrium', 'Examples 12.3 and 12.6'),
    model: 'Choose a pivot before eliminating',
    reasoning: [
      'Call the readings L and R. Vertical balance gives $L + R = 120$ in newtons. The moment equation about the left end gives $3R = 240$ in newton metres, with lengths in metres. The solution is R = 80 N and L = 40 N. It satisfies the intuitive test that the nearer support carries more.',
      'Suppose you had used the 1 m mark as pivot. The moment row would read $−L + 2R = 120$ in SI units. Add the force row multiplied by one metre and recover the left-end equation. A row operation here is literally a change of pivot. That factor of one metre is essential for the units.',
      'With supports at a and b the two columns of the coefficient matrix are (1, a) and (1, b) in fixed units. Their determinant is b − a. As the supports approach one another they lose leverage. At coincidence you have either an impossible torque demand or infinitely many ways of sharing the load.',
      'For weight W at x the formula $R = W(x − a)/(b − a)$ shows how a small placement error grows when the supports get close. It also exposes a physical constraint absent from the algebra. Put the weight beyond the right support and L becomes negative. An ordinary scale cannot pull down. The plank tips.'
    ],
    worked: ['Add a middle support at 1.5 m carrying an unknown force C. How do the outer readings change?', 'Now 3R + 1.5C = 240 and L + C + R = 120 in SI units. Thus R = 80 − C/2 and L = 40 − C/2. Any C from 0 to 80 N gives nonnegative reactions. To select one you need deformation or another measurement.'],
    problem: 'Problems · Locate an unseen load',
    setting: ['Two supports 4 m apart read 90 N on the left and 150 N on the right. A uniform 40 N plank spans the supports. A single package rests somewhere on it.'],
    questions: [
      ['Recover the package weight and its position from the left.', 'The readings sum to 240 N, leaving 200 N for the package. The moment remaining after the plank is 4 × 150 − 2 × 40 = 520 N m. The package sits 2.6 m from the left.'],
      ['Suppose the right reading was high by 3 N and the left low by 3 N. How far off was the inferred position?', 'Total weight is unchanged. The inferred moment was too large by 12 N m, hence the position was 0.06 m too far right.'],
      ['Could two packages reproduce both original readings? Would taking moments about a new point resolve the ambiguity?', 'Place 100 N at 2.2 m and 100 N at 3.0 m. The total and first moment match. A new moment equation is a linear combination of the original rows. A spatial measurement is needed.']
    ]
  },

  'mp-lin-symmetric': {
    topic: 'Coupled oscillators and normal modes',
    intro: 'Two coupled carts produce a complicated trace. Find the two simple motions inside it and reconstruct what each sensor records.',
    opening: ['Move both carts with your hands',
      'Two identical carts sit on a straight track. Each has a spring to its own fixed wall. A third spring joins them. Displace both to the right by the same amount. Look at the middle spring. You can move the whole pair quite a way without changing its length.',
      'Now move them apart by the same amount. The joining spring stretches by twice that amount. You can already hear, in principle, two distinct notes. One motion hardly notices the coupling while the other feels it strongly.',
      'Measure both displacements to the right from equilibrium. Let each cart have mass 1 kg, each wall spring stiffness 4 N/m and the coupling stiffness 6 N/m. All springs obey Hooke’s law and losses are negligible.'],
    check: predict('Stiffen the joining spring. Which angular frequency changes?', 1,
      ['Both increase', 'Watch the distance between carts when the two displacements agree.'],
      ['Only the opposite motion gets faster', 'The coupling stores energy only through a change in separation. Equal translations leave it relaxed.'],
      ['Only the shared motion gets faster', 'Draw the spring lengths for displacements +1 cm and −1 cm. Which spring changes by 2 cm?']),
    source: ['Howard Georgi, The Physics of Waves · MIT 8.03SC, ch. 3, especially Eqs. 3.101–3.102', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/29afe7e96aadefce1bd80486771aeae9_MIT8_03SCF16_Text_Ch3.pdf'],
    model: 'Build the rows, then forget the individual carts',
    reasoning: [
      'Write the extension of the middle spring as $x₂ − x₁$. It pulls the first cart right when this is positive. The first force is $−4x₁ + 6(x₂ − x₁)$ in SI units. The second is $−4x₂ − 6(x₂ − x₁)$. Add the forces as a check. The internal pulls must cancel.',
      'In $m x″ = −Kx$ the stiffness matrix is $K = [[10, −6], [−6, 10]]$ in N/m. A positive off-diagonal entry here would mean that moving the second cart right pushes the first left. Try that test whenever the overall minus sign makes the matrix hard to read.',
      'The motions you made by hand give the directions (1, 1) and (1, −1). Multiply by K to get 4 and 16 times those directions respectively. After division by mass these are squared angular frequencies. The two rates are 2 and 4 rad/s.',
      'Displace the first cart by 6 cm, leave the second at zero and release both from rest. Split (6, 0) into (3, 3) and (3, −3) cm. Each part keeps its shape and oscillates at its own rate. The sensors read $x₁ = 3 cos(2t) + 3 cos(4t)$ and $x₂ = 3 cos(2t) − 3 cos(4t)$ in centimetres.',
      'At t = 0 both velocities vanish. The first acceleration is −60 cm/s² and the second is +36 cm/s², exactly as the force rows demand. Reconstructing the readings matters. The sum and difference coordinates are convenient, but neither is the reading of a single cart.'
    ],
    prediction: 'Sketch the two readings over half a cycle of the slower motion. When the carts have the same displacement, is the joining spring stretched?',
    graph: {
      caption: 'Two sensors, each recording both modes',
      description: 'Starting at 6 and 0 cm, the readings cross twice before ending at 0 and −6 cm. At each crossing the spring between the carts is relaxed.',
      xLabel: 'Time divided by π seconds', yLabel: 'Displacement (cm)', x: [0, 0.125, 0.25, 0.375, 0.5], y: [-6, -3, 0, 3, 6],
      referenceY: 0,
      curves: [1, -1].map((sign, i) => curve('Cart ' + (i + 1), 0.5,
        u => 3 * (Math.cos(2 * Math.PI * u) + sign * Math.cos(4 * Math.PI * u))))
    },
    worked: ['At π/2 seconds where is the energy? Check the spring lengths.', 'The two cosines are −1 and +1. The displacements are (0, −6) cm with both carts momentarily at rest. The other wall spring now holds 0.0072 J. The middle spring still holds 0.0108 J. Total energy remains 0.018 J.'],
    problem: 'Problems · Infer a hidden spring',
    setting: ['A sealed apparatus has the same symmetric layout with 2 kg carts. In the common motion the measured angular frequency is 3 rad/s. In the opposite motion it is 5 rad/s.'],
    questions: [
      ['Recover both spring constants. Which observation fixes each?', 'The common motion fixes the wall stiffness at 2 × 3² = 18 N/m. The opposite motion adds twice the coupling stiffness. Thus the coupling is (2 × 5² − 18)/2 = 16 N/m.'],
      ['Launch the carts from equilibrium at 8 and −8 cm/s. Predict both readings.', 'Only the opposite motion is excited. The first displacement is (8/5) sin(5t) cm and the second is its negative. Their centre stays fixed.'],
      ['Double just the second mass. Do the equal and opposite shapes still work? Set up the replacement problem.', 'Equal displacements give equal forces but unequal accelerations. Opposite displacements fail for the same reason. Try x = a cos(ωt) to obtain K a = ω² M a with M = diag(2, 4) kg. K remains symmetric but the mass matrix matters.']
    ]
  },

  'mp-lin-principal-axes': {
    topic: 'Inertia and principal axes',
    intro: 'A rotor balances on a point but shakes its bearings at speed. Identify a shaft direction that needs no turning couple.',
    opening: ['Balance is only the first test',
      'Imagine a light rigid frame with two identical beads at opposite corners. The centre of mass sits exactly at the hub. Now tilt the line joining the beads out of the plane of rotation. Each bead still has a partner opposite it. Can the shaft run smoothly?',
      'The forces that bend their paths toward the axis cancel as vectors. But one acts above the hub and the other below it. Together they can make a couple. Static balance tests the centre of mass. Dynamic balance also asks how much of each coordinate occurs with each of the others.',
      'Attach 1 kg beads at (1, 0, 1) and (−1, 0, −1) m relative to the hub. The shaft turns steadily about z at 2 rad/s. Neglect gravity and the inertia of the frame.'],
    check: predict('What must the bearings supply to maintain this rotation?', 2,
      ['A net horizontal force', 'Opposite beads have opposite centripetal accelerations. Add their forces.'],
      ['No force or couple at all', 'Take moments of the two inward forces about the hub. Both the position and the force reverse for the other bead.'],
      ['A couple with zero resultant force', 'Reversing both factors leaves their cross product unchanged. The two moments add.']),
    source: university(1, '10-5-calculating-moments-of-inertia', '§10.5, composite bodies'),
    model: 'Find the angular momentum the shaft must turn',
    reasoning: [
      'At the displayed instant the first bead moves at (0, 2, 0) m/s. Its angular momentum about the hub is (−2, 0, 2) kg m²/s. Its partner contributes exactly the same. The total has a sideways component. As the shaft turns, that component has to turn with it.',
      'The required torque is $ω × L$ for this steady rotation, here (0, −8, 0) N m. Check from the first bead’s force (−4, 0, 0) N. Its moment is (0, −4, 0) N m, and doubling gives the same result. The torque is perpendicular to the spin, so it redirects momentum without supplying power.',
      'For a general shaft direction collect each bead’s contribution $m r × (ω × r)$. Expanding the triple product gives $m(r²ω − r(r · ω))$. This linear map from angular velocity to angular momentum is the inertia tensor. In this configuration its rows form $[[2, 0, −2], [0, 4, 0], [−2, 0, 2]]$ in kg m².',
      'A principal direction makes L parallel to ω or gives zero L. Along the bead line (1, 0, 1) the moment is zero in this ideal point model. Every perpendicular direction has moment 4 kg m². A shaft along y works, as does one along (1, 0, −1). A repeated eigenvalue leaves a whole plane of choices.',
      'The formula for energy, $K = ω · L/2$, samples only the parallel part. A correct scalar energy calculation about z could have missed the bearing load entirely.'
    ],
    worked: ['Mirror both beads across the xy plane and add the two mirror images to the rotor. Will the old z shaft work now?', 'The mixed xz products cancel while the diagonal entries double. The new tensor is diag(4, 8, 4) kg m². The z shaft is principal, and the horizontal couple vanishes even though the rotational energy has increased.'],
    problem: 'Problems · A changing spin',
    setting: ['A skater spins about a vertical principal axis at 1.5 turns per second with moment 2.4 kg m². Drawing the arms in reduces it to 1.2 kg m². Neglect external torque. Assume the arms move radially with no additional angular motion.'],
    questions: [
      ['What stays fixed, and what is the new spin rate?', 'The axial angular momentum stays at 2.4 × 3π kg m²/s. Halving the moment doubles the rate to 3 turns per second.'],
      ['Does kinetic energy stay fixed? Account for any change.', 'At fixed angular momentum K = L²/(2I), so it doubles from 10.8π² to 21.6π² J. Internal muscular work provides the increase.'],
      ['If the moment falls linearly with time during 0.40 s, how many turns occur during the change?', 'With t in seconds the rate is 1.5/(1 − t/0.80) turns per second. Integrating gives 1.2 ln 2 ≈ 0.832 turns. Averaging only the endpoint rates gives 0.90, too high for this convex curve.']
    ],
    reading: university(1, '11-problems', 'compare problem 72')
  }
}
