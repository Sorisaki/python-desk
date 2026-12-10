import { numericProblem } from './physics-study.mjs'
import { codingTask } from './math-linear.mjs'

// Physics rework batch 2a (2026-12-09): graded Mechanics problem sets with expert coaching.
//
// Each chapter gets eight written problems on a ladder (warm-up, standard, two-principle, context,
// challenge) and one Python "compute it" problem. Every written problem's hints follow one expert
// sequence, revealed one level at a time:
//   1 Picture  – choose the system, sketch it, fix the axes and signs
//   2 Principle – which law applies here, and why its conditions hold
//   3 Set up   – the equations in symbols, before any number
//   4 Check    – units, signs, a limiting case or a size check
// The explanation is a full worked solution that ends with its own check.
// `misconceptions` maps a plausible wrong answer (normalized as the grader stores it) to the
// catalogued belief that produces it, so feedback can name the idea and the tutor can count it.
// tests/physics-mechanics-problems.test.mjs recomputes every answer from its prompt.

export const rungs = { warmup: 'Warm-up', standard: 'Standard', two: 'Two principles', context: 'Real context', challenge: 'Challenge',
  // Calculus-first tasks (physics-mechanics-hard.mjs): the fluency ladder's set-up, tool-choice and verify rungs.
  setup: 'Set it up', tool: 'Choose the tool', verify: 'Verify like a physicist' }

export const coached = (id, skill, objective, rung, title, answer, { prompt, picture, principle, setup, check, explanation, mistake }) =>
  numericProblem('physics-' + id, 'physics-' + skill, 'physics-' + objective, title, answer, {
    kind: 'transfer', rung, level: 'foundation', prompt, category: 'coached-' + skill,
    hints: ['Picture. ' + picture, 'Principle. ' + principle, 'Set up. ' + setup, 'Check. ' + check],
    explanation,
    ...(mistake?.[1] ? { misconceptions: { [JSON.stringify(mistake[0])]: mistake[1] } } : {})
  })

export const motionSet = [
  coached('lift-trip', 'motion', 'measure', 'warmup', 'Follow a lift down to the basement and back up', [27, -9, -1, 3], {
    prompt: 'A lift starts at y = +12 m, goes down to the basement at y = −6 m, then rises to y = +3 m. Up is positive. The whole trip takes 9 s. Enter [distance travelled in m, displacement in m, average velocity in m/s, average speed in m/s] as signed whole numbers.',
    picture: 'Draw a vertical number line with the three stops. Mark the two legs as arrows.',
    principle: 'Distance adds the length of every leg. Displacement compares only the final and initial positions.',
    setup: 'Distance = |−6 − 12| + |3 − (−6)|. Displacement = y_final − y_initial. Divide each by the elapsed time.',
    check: 'Average speed can never be smaller than the size of the average velocity. Is that true of your two numbers?',
    explanation: 'The legs are 18 m and 9 m, so the distance is 27 m. The displacement is 3 − 12 = −9 m. Over 9 s the average velocity is −1 m/s (downward overall) and the average speed is 3 m/s. Check: 3 ≥ |−1|.',
    mistake: [[27, 27, 3, 3], 'phys.distance-is-displacement']
  }),
  coached('segment-slopes', 'motion', 'graphs', 'standard', 'Read velocities off a position graph made of straight pieces', [0, 2, -4, -2], {
    prompt: 'A cart’s position–time graph is made of straight segments joining these points: (0 s, 2 m), (2 s, 2 m), (5 s, 8 m), (7 s, 8 m), (9 s, 0 m). Enter [velocity from 0 to 2 s, velocity from 2 to 5 s, velocity from 7 to 9 s, displacement from 0 to 9 s], in m/s and m.',
    picture: 'Sketch the five points and join them. Mark which pieces are flat, which rise and which fall.',
    principle: 'On a position–time graph, velocity is the slope of the line, not its height.',
    setup: 'For each segment, v = Δx / Δt between its endpoints. Displacement is x(9) − x(0).',
    check: 'A flat segment must give zero whatever its height. The steepest segment must give the largest speed.',
    explanation: 'From 0 to 2 s the line is flat at 2 m, so v = 0. From 2 to 5 s, v = (8 − 2)/3 = +2 m/s. From 7 to 9 s, v = (0 − 8)/2 = −4 m/s. The displacement is 0 − 2 = −2 m. Check: the 7–9 s segment is the steepest, and it gives the largest speed.',
    mistake: [[2, 8, 0, -2], 'phys.height-is-speed']
  }),
  coached('braking-car', 'motion', 'acceleration', 'standard', 'Predict a braking distance, then double the speed', [4, 40, 160], {
    prompt: 'A car moving at 20 m/s brakes with a steady deceleration of 5 m/s². Enter [time to stop in s, braking distance in m, braking distance in m if the car had started at 40 m/s with the same deceleration].',
    picture: 'One straight line, forward positive. The velocity falls to zero; the acceleration points backward.',
    principle: 'Constant acceleration, so the kinematic relations hold from the start of braking to the stop.',
    setup: 'v = v₀ + at gives the time. v² = v₀² + 2aΔx with v = 0 gives Δx = v₀² / (2|a|).',
    check: 'Distance depends on v₀². Doubling the speed must multiply the distance by four, not two.',
    explanation: 'Time: 0 = 20 − 5t, so t = 4 s. Distance: 20² / (2 × 5) = 40 m. At 40 m/s: 40² / 10 = 160 m, four times as far. That square is why speed limits near schools matter so much.'
  }),
  coached('cliff-throw', 'motion', 'acceleration', 'two', 'Throw a stone up from a cliff edge', [20, 5, -30, -10], {
    prompt: 'A stone is thrown straight up at 20 m/s from the edge of a cliff 25 m above the sea. Use g = 10 m/s², up positive, and ignore air resistance. Enter [greatest height above the cliff edge in m, time until it hits the sea in s, velocity just before it hits in m/s, acceleration at the highest point in m/s²].',
    picture: 'Put the origin at the cliff edge. The sea is at y = −25 m. Draw the stone rising, stopping and falling past the edge.',
    principle: 'Only gravity acts, so the acceleration is −10 m/s² for the whole flight, including the top. One set of equations covers up and down together.',
    setup: 'Top: 0 = 20² − 2 × 10 × h. Sea: −25 = 20t − 5t². Impact: v = 20 − 10t.',
    check: 'The stone passes the cliff edge going down at 20 m/s, the speed it was thrown with. Is your impact speed larger than that?',
    explanation: 'Greatest height: h = 400 / 20 = 20 m. Sea: 5t² − 20t − 25 = 0, so t² − 4t − 5 = 0 and t = 5 s. Impact velocity: 20 − 50 = −30 m/s. At the top the velocity is zero but the acceleration is still −10 m/s². Check: 30 m/s > 20 m/s, as it must be after falling a further 25 m.',
    mistake: [[20, 5, -30, 0], 'phys.zero-velocity-zero-acceleration']
  }),
  coached('train-log', 'motion', 'samples', 'context', 'Reconstruct a train’s trip from its speed log', [2, -2, 112], {
    prompt: 'A phone on a train logs its speed: 0 m/s at t = 0, rising steadily to 8 m/s at t = 4 s, steady at 8 m/s until t = 14 s, then falling steadily to 0 m/s at t = 18 s. Forward is positive. Enter [acceleration during the first 4 s in m/s², acceleration during the last 4 s in m/s², distance travelled in m].',
    picture: 'Sketch the velocity–time graph: a ramp up, a flat top, a ramp down. A trapezium.',
    principle: 'Acceleration is the slope of the velocity graph. Displacement is the signed area under it.',
    setup: 'Slopes: Δv/Δt for each ramp. Area: two triangles plus one rectangle.',
    check: 'While braking the train still moves forward, yet its acceleration is backward. The area must lie between 8 × 10 and 8 × 18.',
    explanation: 'First ramp: 8/4 = +2 m/s². Last ramp: (0 − 8)/4 = −2 m/s², backward while the train still moves forward. Area: ½ × 4 × 8 + 10 × 8 + ½ × 4 × 8 = 16 + 80 + 16 = 112 m. Check: 80 < 112 < 144.',
    mistake: [[2, 2, 112], 'phys.acceleration-follows-motion']
  }),
  coached('catch-the-truck', 'motion', 'acceleration', 'challenge', 'Find when a starting car catches a passing truck', [10, 100, 20, 5], {
    prompt: 'A car waits at a light. As a truck passes at a steady 10 m/s, the light turns green and the car accelerates at 2 m/s² from rest. Both start level. Enter [time until the car draws level in s, distance travelled by then in m, the car’s speed at that moment in m/s, the time at which the gap between them is largest in s].',
    picture: 'Draw both position–time graphs on one set of axes: a straight line for the truck and an upward-curving parabola for the car.',
    principle: 'Drawing level means equal positions at the same time. The gap stops growing when the two speeds are equal, which is when the two graphs have equal slopes.',
    setup: 'Truck: x = 10t. Car: x = t². Level: t² = 10t. Largest gap: 2t = 10.',
    check: 'The car catches up when its average speed equals the truck’s 10 m/s. With uniform acceleration from rest, that happens when its speed is twice 10 m/s.',
    explanation: 'Level when t² = 10t, so t = 10 s, at x = 100 m. The car is then doing 2 × 10 = 20 m/s, twice the truck’s speed, even though their graphs cross. The gap is largest when speeds match: 2t = 10 gives t = 5 s (gap 50 − 25 = 25 m).',
    mistake: [[10, 100, 10, 5], 'phys.crossing-means-same-speed']
  }),
  coached('sprint-model', 'motion', 'acceleration', 'two', 'Model a 100 m sprint in two phases', [10, 5, 10], {
    prompt: 'Model a sprinter who runs 100 m in 11 s: constant acceleration from rest for the first 2 s, then a constant top speed for the remaining 9 s. Enter [top speed in m/s, acceleration in the first phase in m/s², distance covered in the first phase in m].',
    picture: 'Velocity–time graph: a ramp from 0 to v over 2 s, then flat at v for 9 s.',
    principle: 'Distance is the area under the velocity graph; the two phases share the unknown top speed v.',
    setup: 'Area = ½ × 2 × v + 9 × v = 100. Then a = v / 2 and the first-phase distance is ½ × 2 × v.',
    check: 'Top speed must exceed the average 100/11 ≈ 9.1 m/s, because the runner starts from rest.',
    explanation: 'Area: v + 9v = 10v = 100, so v = 10 m/s. Acceleration: 10/2 = 5 m/s². First-phase distance: ½ × 2 × 10 = 10 m. Check: 10 > 9.1, as it must be. Real sprinters accelerate for longer and less sharply, but this two-phase model already explains why the top speed beats the average.'
  }),
  coached('hike-vectors', 'motion', 'measure', 'warmup', 'Separate a hike’s distance from its displacement', [10, 5, 7], {
    prompt: 'A hiker walks 6 km east, then 8 km north, in 2 h in total. Enter [size of the displacement in km, size of the average velocity in km/h, average speed in km/h].',
    picture: 'Draw the two legs head to tail; the displacement is the arrow from start to finish.',
    principle: 'Perpendicular displacements combine by Pythagoras, not by adding their lengths.',
    setup: '|Δr| = √(6² + 8²). Divide by 2 h for velocity; divide the 14 km path by 2 h for speed.',
    check: 'The displacement must be shorter than the path, and longer than either leg alone.',
    explanation: '|Δr| = √(36 + 64) = 10 km, so the average velocity is 5 km/h, pointing north of east. The path is 14 km, so the average speed is 7 km/h. Check: 8 < 10 < 14.',
    mistake: [[14, 7, 7], 'phys.vectors-add-as-numbers']
  })
]

export const forcesSet = [
  coached('lift-scale', 'forces', 'system', 'warmup', 'Read a bathroom scale in a lift', [720, 600, 480], {
    prompt: 'A 60 kg person stands on a scale in a lift. Use g = 10 m/s², up positive. Enter [scale reading in N while the lift speeds up going upward at 2 m/s², reading while it moves upward at a steady speed, reading while it speeds up going downward at 2 m/s²].',
    picture: 'System: the person. Two forces: Earth’s pull down, the scale’s push up. The scale reads its push.',
    principle: 'Newton’s second law: the net force equals mass times acceleration, and only acceleration needs a net force, not motion.',
    setup: 'N − mg = ma, so N = m(g + a), with a = +2, 0 and −2 m/s².',
    check: 'Steady motion in any direction must read the same as standing still.',
    explanation: 'Speeding up upward: 60 × 12 = 720 N. Steady motion: 600 N, the same as at rest, even though the lift is moving up. Speeding up downward: 60 × 8 = 480 N. Check: only the two accelerating cases differ from 600 N.',
    mistake: [[720, 720, 480], 'phys.motion-needs-force']
  }),
  coached('angled-pull', 'forces', 'components', 'standard', 'Pull a box with a rope tilted upward', [20, 10, 6], {
    prompt: 'A 5 kg box is pulled along a level floor by a rope with tension 50 N, tilted so that its horizontal component is 40 N and its vertical component is 30 N. The coefficient of kinetic friction is 0.5. Use g = 10 m/s². Enter [normal force in N, friction force in N, acceleration in m/s²].',
    picture: 'Draw the box as a dot with four arrows: weight, normal, friction backward, and the tilted rope. Resolve the rope into its two components.',
    principle: 'Newton’s second law separately in each direction. The box stays on the floor, so the vertical acceleration is zero.',
    setup: 'Vertical: N + 30 − 50 = 0. Friction: f = 0.5N. Horizontal: 40 − f = 5a.',
    check: 'The rope lifts part of the weight, so the normal force must be less than 50 N.',
    explanation: 'N = 50 − 30 = 20 N. Friction = 0.5 × 20 = 10 N. Net horizontal force 30 N, so a = 6 m/s². Check: N < mg because the rope carries part of the weight.',
    mistake: [[50, 25, 3], 'phys.contact-equals-weight']
  }),
  coached('ramp-slide', 'forces', 'contact', 'standard', 'Decide whether a block slides down a ramp', [60, 80, 1, 4], {
    prompt: 'A 10 kg block sits on a ramp that rises 3 m for every 5 m along its surface. Use g = 10 m/s², μ_s = 0.5 and μ_k = 0.25. Enter [weight component along the ramp in N, normal force in N, 1 if it slides or 0 if it stays, its acceleration down the ramp in m/s² (0 if it stays)].',
    picture: 'Tilt your axes: one along the ramp, one perpendicular to it. Split the weight into those two directions using the 3-4-5 triangle.',
    principle: 'Perpendicular to the ramp nothing accelerates. Along the ramp, compare the pull down the slope with the largest static friction before choosing a friction model.',
    setup: 'Along: mg × 3/5. Perpendicular: N = mg × 4/5. Static limit μ_sN. If sliding: ma = mg × 3/5 − μ_kN.',
    check: 'On a level surface the along-ramp component would be zero and the normal force would equal the weight. Is your normal force below 100 N?',
    explanation: 'Along the ramp: 100 × 3/5 = 60 N. Normal: 100 × 4/5 = 80 N. Static friction can supply at most 0.5 × 80 = 40 N < 60 N, so it slides. Kinetic friction 0.25 × 80 = 20 N; net 40 N; a = 4 m/s². Check: N = 80 N < 100 N.',
    mistake: [[60, 100, 1, 1], 'phys.contact-equals-weight']
  }),
  coached('table-pulley', 'forces', 'system', 'two', 'Find the tension in a string over a pulley', [4, 12], {
    prompt: 'A 3 kg block on a frictionless table is tied by a light string over a light, frictionless pulley to a hanging 2 kg block. Use g = 10 m/s². Enter [acceleration in m/s², string tension in N].',
    picture: 'Two systems are useful: both blocks together (the string becomes internal) and the table block alone.',
    principle: 'For the pair, only the hanging block’s weight drives the motion. For one block, the string is the only horizontal force.',
    setup: 'Pair: 20 = (3 + 2)a. Table block: T = 3a.',
    check: 'If the string pulled with the hanging block’s full 20 N, the hanging block would have zero net force and could not accelerate.',
    explanation: 'a = 20/5 = 4 m/s². T = 3 × 4 = 12 N, less than the hanging weight of 20 N; that difference of 8 N is what accelerates the 2 kg block downward. Check: 20 − 12 = 2 × 4.',
    mistake: [[4, 20], 'phys.contact-equals-weight']
  }),
  coached('hump-bridge', 'forces', 'circular', 'context', 'Drive over a hump-backed bridge', [2500, 7500, 20], {
    prompt: 'A 1000 kg car drives over a hump-backed bridge whose top is a circular arc of radius 40 m. Use g = 10 m/s². Enter [net force on the car at the top at 10 m/s, in N, the road’s normal force at the top at 10 m/s, in N, the speed in m/s at which the car would just lose contact at the top].',
    picture: 'At the top, the centre of the arc is below the car. Down is toward the centre.',
    principle: 'Moving on a circle needs a net force of mv²/r toward the centre. Here that comes from weight minus the normal force.',
    setup: 'mg − N = mv²/r. Losing contact means N = 0, so v² = gr.',
    check: 'At the top the car should feel lighter, so the normal force must be less than its 10 000 N weight.',
    explanation: 'Net inward force: 1000 × 100/40 = 2500 N downward. Normal: 10 000 − 2500 = 7500 N. Contact is lost when v² = 10 × 40 = 400, so v = 20 m/s. Check: 7500 < 10 000. There is no outward force to add.',
    mistake: [[2500, 12500, 20], 'phys.circular-needs-outward']
  }),
  coached('flat-curve', 'forces', 'circular', 'challenge', 'Find the fastest safe speed round a flat curve', [20, 20, 2000], {
    prompt: 'A car rounds a flat curve of radius 50 m. The tyres’ static friction coefficient is 0.8. Use g = 10 m/s². Enter [greatest speed without skidding for a 1000 kg car in m/s, the same for a 2000 kg van in m/s, the friction force on the 1000 kg car at 10 m/s in N].',
    picture: 'Top view: the car on the arc, friction pointing toward the centre. Side view: weight down, normal up.',
    principle: 'Static friction supplies the inward force. It takes whatever value is needed, up to μ_sN.',
    setup: 'Limit: μ_s mg = mv²/r, so v² = μ_s g r. At 10 m/s, friction = mv²/r.',
    check: 'The mass cancels in the limit, so car and van share one top speed. At half the top speed, friction is a quarter of its limit.',
    explanation: 'v² = 0.8 × 10 × 50 = 400, so 20 m/s for both vehicles. At 10 m/s the car needs 1000 × 100/50 = 2000 N, a quarter of the 8000 N limit. Static friction supplies only what is needed.',
    mistake: [[20, 20, 8000], 'phys.static-friction-max']
  }),
  coached('skater-push', 'forces', 'system', 'standard', 'Two skaters push apart', [140, 140, 4, 2], {
    prompt: 'On frictionless ice a 35 kg skater pushes a 70 kg skater with a steady 140 N. Enter [force on the 70 kg skater in N, size of the force on the 35 kg skater in N, acceleration of the 35 kg skater in m/s², acceleration of the 70 kg skater in m/s²], all as sizes.',
    picture: 'Two separate free-body diagrams. Each skater has one horizontal arrow, from the other skater.',
    principle: 'Newton’s third law: the two pushes are equal in size and opposite in direction. Newton’s second law then gives each acceleration.',
    setup: 'F on 70 kg = F on 35 kg = 140 N. a = F/m for each.',
    check: 'The lighter skater should end up with the larger acceleration, by exactly the ratio of the masses.',
    explanation: 'Both forces are 140 N. The 35 kg skater accelerates at 4 m/s² and the 70 kg skater at 2 m/s². Who pushes makes no difference; the lighter skater moves off faster because the same force acts on less mass.',
    mistake: [[140, 70, 2, 2], 'phys.third-law-unequal']
  }),
  coached('ring-balance', 'forces', 'components', 'warmup', 'Find the force that holds a ring still', [-30, -40, 50], {
    prompt: 'A small ring is pulled by two strings: 30 N east and 40 N north. A third string holds it still. East and north are positive. Enter [east component of the third force in N, north component in N, its size in N].',
    picture: 'Draw the two known arrows from the ring. The third must close the triangle.',
    principle: 'Equilibrium: the forces sum to zero in each direction separately.',
    setup: 'East: 30 + F_x = 0. North: 40 + F_y = 0. Size: √(F_x² + F_y²).',
    check: 'The third force must point opposite to the resultant of the other two, and its size can’t exceed their 70 N sum.',
    explanation: 'F_x = −30 N, F_y = −40 N, size √(900 + 1600) = 50 N, pointing south-west. Check: 50 N < 70 N.',
    mistake: [[-30, -40, 70], 'phys.vectors-add-as-numbers']
  })
]

export const conservationSet = [
  coached('cart-push-work', 'conservation', 'work', 'warmup', 'Push a cart and find its speed from work', [24, 4, 12], {
    prompt: 'A 3 kg cart starts at rest on a level frictionless track. You push it 2 m along the track with a steady 12 N, parallel to the track. Enter [work you do in J, final speed in m/s, work you would do pushing with 12 N at 60° to the track over the same 2 m, in J].',
    picture: 'One horizontal arrow for your push along the displacement; in the second case, tilt the arrow 60° above it.',
    principle: 'Work–energy theorem: net work equals the change in kinetic energy. Only the force component along the motion does work.',
    setup: 'W = Fd cos θ. ½mv² = W.',
    check: 'At 60°, cos 60° = ½, so the work should halve.',
    explanation: 'W = 12 × 2 = 24 J. ½ × 3 × v² = 24 gives v = 4 m/s. At 60°: 12 × 2 × ½ = 12 J; the vertical component of your push does no work.',
    mistake: [[24, 4, 24], 'phys.work-any-direction']
  }),
  coached('skate-ramp', 'conservation', 'energy', 'standard', 'Compare an ideal skate ramp with a measured speed', [10, 1600, 900, 10], {
    prompt: 'A 50 kg skater starts from rest at the top of a ramp 5 m high and is measured at 8 m/s at the bottom. Use g = 10 m/s². Enter [speed at the bottom with no friction in m/s, actual kinetic energy at the bottom in J, energy transferred to internal energy in J, frictionless speed at the bottom for a 25 kg child in m/s].',
    picture: 'Start and end states only: height and speed at the top, height and speed at the bottom.',
    principle: 'With no friction, mechanical energy is conserved. With friction, total energy still is, and the shortfall is internal energy.',
    setup: 'Ideal: mgh = ½mv². Actual: ½mv² with v = 8. Shortfall: mgh − ½mv².',
    check: 'The mass cancels in the ideal speed, so the child’s answer must match the adult’s.',
    explanation: 'Ideal speed: √(2 × 10 × 5) = 10 m/s. Actual kinetic energy: ½ × 50 × 64 = 1600 J, against 2500 J available, so 900 J became internal energy in the wheels, bearings and air. The child’s ideal speed is also 10 m/s.',
    mistake: [[10, 1600, 900, 20], 'phys.mass-sets-fall-speed']
  }),
  coached('wall-bounce', 'conservation', 'impulse', 'standard', 'Find the force of a ball bouncing off a wall', [-7, -700], {
    prompt: 'A 0.5 kg ball hits a wall at 8 m/s and bounces straight back at 6 m/s. Contact lasts 0.01 s. Take the incoming direction as positive. Enter [impulse on the ball in N·s, average force of the wall on the ball in N].',
    picture: 'Before: an arrow toward the wall (+8). After: an arrow away from it (−6).',
    principle: 'Impulse equals change in momentum, and velocity is a vector: the reversal counts.',
    setup: 'J = m(v_after − v_before). Average force = J / Δt.',
    check: 'A bounce must change momentum more than a dead stop would (0.5 × 8 = 4 N·s).',
    explanation: 'J = 0.5 × (−6 − 8) = −7 N·s. F = −7 / 0.01 = −700 N, away from the wall. Check: 7 > 4, so bouncing is harder on the wall than stopping.',
    mistake: [[-1, -100], 'phys.vectors-add-as-numbers']
  }),
  coached('dart-block', 'conservation', 'impulse', 'two', 'Use two conservation laws for a dart and a block', [10, 250, 50, 5], {
    prompt: 'A 0.2 kg dart at 50 m/s sticks into a 0.8 kg block resting on a frictionless track. The block then rolls up a frictionless ramp. Use g = 10 m/s². Enter [speed just after impact in m/s, kinetic energy before impact in J, kinetic energy just after impact in J, height reached in m].',
    picture: 'Two stages: a brief collision, then a smooth climb. Different laws apply to each.',
    principle: 'In the collision, external impulse is negligible, so momentum is conserved but kinetic energy is not. On the ramp, mechanical energy is conserved.',
    setup: '0.2 × 50 = 1.0 × v. Then ½ × 1.0 × v² = 1.0 × 10 × h.',
    check: 'Using energy conservation through the collision would give a much larger height. Momentum must be used first.',
    explanation: 'v = 10/1.0 = 10 m/s. Kinetic energy falls from ½ × 0.2 × 2500 = 250 J to ½ × 1.0 × 100 = 50 J; 200 J goes into deforming the block. Height: 100/20 = 5 m.',
    mistake: [[10, 250, 250, 25], 'phys.momentum-energy-same']
  }),
  coached('braking-energy', 'conservation', 'work', 'context', 'Use work to compare braking distances', [240000, 40, 90], {
    prompt: 'A 1200 kg car brakes with a steady 6000 N friction force. Enter [kinetic energy at 20 m/s in J, braking distance from 20 m/s in m, braking distance from 30 m/s in m].',
    picture: 'The braking force points backward along the whole displacement.',
    principle: 'Work–energy theorem: the brakes’ negative work removes all the kinetic energy.',
    setup: '½mv² = F × d, so d = ½mv² / F.',
    check: 'Going 1.5 times as fast should multiply the distance by 1.5² = 2.25.',
    explanation: 'Kinetic energy: ½ × 1200 × 400 = 240 000 J. Distance: 240 000 / 6000 = 40 m. From 30 m/s: ½ × 1200 × 900 / 6000 = 90 m = 2.25 × 40 m.',
    mistake: [[240000, 40, 60], null]
  }),
  coached('loop-track', 'conservation', 'energy', 'challenge', 'Release a cart for a loop-the-loop', [10, 0, 10], {
    prompt: 'A 1 kg cart runs on a frictionless track into a vertical loop of radius 4 m. Use g = 10 m/s². Enter [least release height in m above the bottom for the cart to just stay on the track at the top of the loop, the track’s normal force at the top in that case in N, the normal force at the top in N if it is released from 12 m].',
    picture: 'At the top of the loop the cart is upside down; the centre is below it, and both weight and the track’s push point down.',
    principle: 'Two principles: at the top, the inward net force must be mv²/r; between release and the top, mechanical energy is conserved.',
    setup: 'Just staying on: N = 0, so mg = mv²/r. Energy: mg h = mg(2r) + ½mv². With h = 12: N = mv²/r − mg.',
    check: 'The cart cannot simply reach the top of the loop at rest: with zero speed there it would fall off before arriving. The answer must exceed 8 m.',
    explanation: 'At the top, v² = gr = 40. Energy: 10h = 80 + 20, so h = 10 m, with N = 0. From 12 m: ½v² = 10 × (12 − 8), so v² = 80, and N = 80/4 − 10 = 10 N.',
    mistake: [[8, 0, 30], null]
  }),
  coached('rough-slide', 'conservation', 'energy', 'standard', 'Follow a sliding block until it stops', [36, 6, 36], {
    prompt: 'A 2 kg block slides at 6 m/s onto a rough level floor with μ_k = 0.3. Use g = 10 m/s². Enter [its kinetic energy in J, the distance it slides before stopping in m, the energy that becomes internal energy in J].',
    picture: 'Friction points backward along the whole slide; nothing else does work.',
    principle: 'Work–energy theorem with friction as the only working force; total energy is conserved, mechanical energy is not.',
    setup: 'f = μ_k mg. f × d = ½mv².',
    check: 'All the kinetic energy has to go somewhere. Here it all becomes internal energy of the block and floor.',
    explanation: 'Kinetic energy: ½ × 2 × 36 = 36 J. Friction: 0.3 × 20 = 6 N, so d = 36/6 = 6 m. All 36 J becomes internal energy; none is destroyed.',
    mistake: [[36, 6, 0], 'phys.energy-destroyed']
  }),
  coached('pendulum-work', 'conservation', 'work', 'two', 'Track the work done on a swinging pendulum', [8, 0, 4], {
    prompt: 'A 1 kg pendulum bob is released from rest 0.8 m above the lowest point of its swing. Use g = 10 m/s². Enter [work done by gravity from release to the lowest point in J, work done by the string’s tension over the same path in J, speed at the lowest point in m/s].',
    picture: 'The bob moves along an arc. Gravity points down; the tension always points along the string, toward the pivot.',
    principle: 'A force perpendicular to the motion at every instant does no work. The tension is always perpendicular to the arc.',
    setup: 'W_g = mgh. W_T = 0. ½mv² = W_g + W_T.',
    check: 'The speed at the bottom should not depend on the string length, only on the drop.',
    explanation: 'Gravity does 1 × 10 × 0.8 = 8 J. Tension does 0 J because it is always perpendicular to the arc. ½ × 1 × v² = 8 gives v = 4 m/s.',
    mistake: [[8, 8, 4], 'phys.work-any-direction']
  })
]

export const equilibriumSet = [
  coached('wrench-torque', 'equilibrium', 'moments', 'warmup', 'Loosen a bolt with a wrench', [10, 20, 5], {
    prompt: 'You pull a 0.25 m wrench with 40 N, perpendicular to the handle. Enter [torque in N·m, force needed in N for the same torque with a 0.5 m handle, torque in N·m if the original 40 N pull is at 30° to the 0.25 m handle].',
    picture: 'Draw the handle from the bolt and the force arrow at its end. In the last case tilt the arrow toward the handle.',
    principle: 'Torque is force times perpendicular arm, or the perpendicular force component times the distance.',
    setup: 'τ = rF sin θ, with θ measured between the handle and the force.',
    check: 'A force along the handle (θ = 0) must give zero torque.',
    explanation: 'Perpendicular: 0.25 × 40 = 10 N·m. Doubling the arm halves the force: 20 N. At 30°: 0.25 × 40 × sin 30° = 5 N·m.',
    mistake: [[10, 20, 10], 'phys.arm-is-distance']
  }),
  coached('painter-plank', 'equilibrium', 'supports', 'standard', 'Find the support forces under a painter', [550, 250], {
    prompt: 'A 4 m plank weighing 200 N rests on supports at its two ends. A 600 N painter stands 1 m from the left end. Enter [left support force in N, right support force in N].',
    picture: 'A horizontal beam: two upward support arrows at the ends, the plank’s weight at the middle, the painter’s weight 1 m from the left.',
    principle: 'Equilibrium needs zero net force and zero net torque. Take torques about one support so its force drops out.',
    setup: 'About the left end: R × 4 = 200 × 2 + 600 × 1. Then L + R = 800.',
    check: 'The painter is nearer the left support, so the left force must be larger.',
    explanation: 'R = (400 + 600)/4 = 250 N. L = 800 − 250 = 550 N. Check about the right end: 550 × 4 = 200 × 2 + 600 × 3 = 2200.',
    mistake: [[400, 400], 'phys.torque-one-factor']
  }),
  coached('seesaw-three', 'equilibrium', 'balance', 'standard', 'Place a third child on a seesaw', [150, 900], {
    prompt: 'A seesaw pivots at its centre. A 400 N child sits 150 cm left of the pivot and a 300 N child sits 100 cm right of it. Where must a 200 N child sit, in cm to the right of the pivot, to balance it, and what is the upward force of the pivot then, in N? Ignore the board’s weight, which acts at the pivot. Enter [position in cm, pivot force in N].',
    picture: 'Three downward arrows at their distances, one upward arrow at the pivot.',
    principle: 'Zero net torque about the pivot places the child; zero net force gives the pivot’s push.',
    setup: '400 × 150 = 300 × 100 + 200 × x. Pivot: P = 400 + 300 + 200.',
    check: 'The left side has more torque to begin with, so the third child must sit on the right.',
    explanation: 'Torques in N·cm: 60 000 = 30 000 + 200x, so x = 150 cm to the right. The pivot pushes up with 400 + 300 + 200 = 900 N. Check: the right side now carries 30 000 + 30 000 = 60 000 N·cm, matching the left.'
  }),
  coached('ladder-wall', 'equilibrium', 'supports', 'two', 'Keep a ladder from slipping', [75, 75, 200], {
    prompt: 'A 5 m ladder weighing 200 N leans against a smooth wall, its top 4 m up the wall and its foot 3 m from the wall. Its weight acts at its midpoint. Enter [push of the wall on the ladder in N, friction force at the floor in N, normal force from the floor in N].',
    picture: 'Four forces: weight at the middle, a horizontal push from the smooth wall at the top, and at the foot a normal force up and friction toward the wall.',
    principle: 'Zero net torque and zero net force. Taking torques about the foot removes the two unknown floor forces.',
    setup: 'About the foot: wall push × 4 (its perpendicular arm is the height) = 200 × 1.5 (the weight’s arm is half the 3 m). Then horizontal and vertical force balance.',
    check: 'The arm for each force is its perpendicular distance from the foot, not the 5 m length of the ladder.',
    explanation: 'Wall push: 200 × 1.5 / 4 = 75 N. Friction must balance it: 75 N toward the wall. Floor normal: 200 N. The ladder needs μ_s ≥ 75/200 = 0.375 to stay put.',
    mistake: [[60, 60, 200], 'phys.arm-is-distance']
  }),
  coached('forearm-lever', 'equilibrium', 'moments', 'context', 'Find the biceps force holding a weight', [210, 180], {
    prompt: 'A forearm is held horizontal with a 30 N weight in the hand, 35 cm from the elbow. The biceps pulls straight up 5 cm from the elbow. Ignore the forearm’s own weight. Enter [biceps force in N, force of the upper arm bone on the forearm at the elbow in N, pointing down].',
    picture: 'A horizontal lever pivoting at the elbow: the biceps pulling up close to it, the weight pulling down far from it.',
    principle: 'Torques about the elbow balance; then the vertical forces balance.',
    setup: 'B × 5 = 30 × 35. Then B − 30 − J = 0.',
    check: 'A short arm for the muscle means a large muscle force: seven times the weight here.',
    explanation: 'B = 30 × 35 / 5 = 210 N. Elbow joint: 210 − 30 = 180 N downward on the forearm. Muscles trade force for range of motion.',
    mistake: [[30, 0], 'phys.torque-one-factor']
  }),
  coached('steering-couple', 'equilibrium', 'couple', 'standard', 'Turn a steering wheel with one hand or two', [0, 8, 40, 8], {
    prompt: 'A steering wheel has diameter 0.4 m. First, both hands push tangentially with 20 N each, in opposite directions on opposite sides of the rim. Then one hand alone pushes tangentially with 40 N. Enter [net force in the two-hand case in N, torque in the two-hand case in N·m, net force on the wheel from the one hand in N, torque in the one-hand case in N·m].',
    picture: 'Two arrows on opposite sides of the rim, pointing opposite ways; then a single arrow on the rim.',
    principle: 'Net force and net torque are separate conditions; a couple has zero net force but a torque.',
    setup: 'Two hands: each 20 N × 0.2 m, same turning sense. One hand: 40 N × 0.2 m.',
    check: 'The one-hand case has the same torque, but the column must supply the 40 N net force.',
    explanation: 'Two hands: forces cancel (0 N), torques add: 2 × 20 × 0.2 = 8 N·m. One hand: 40 N net force and 40 × 0.2 = 8 N·m. Same turning, but the steering column takes the push in the second case.',
    mistake: [[40, 8, 40, 8], 'phys.vectors-add-as-numbers']
  }),
  coached('tip-or-slide', 'equilibrium', 'supports', 'challenge', 'Decide whether a pushed cabinet tips or slides', [100, 200, 1], {
    prompt: 'A cabinet 0.6 m wide and 1.6 m tall weighs 500 N, with its weight acting at its centre. You push horizontally on its side. Enter [push in N needed to start tipping it about its bottom front edge if you push 1.5 m above the floor, the same if you push 0.75 m above the floor, 1 if with μ_s = 0.3 the low push makes it slide before it tips, or 0 if it tips first].',
    picture: 'Side view. On the point of tipping, the floor pushes only at the front edge, so take torques about that edge.',
    principle: 'Tipping starts when your push’s torque about the edge equals the weight’s torque. Sliding starts when the push exceeds μ_sN.',
    setup: 'Push × height = 500 × 0.3. Sliding threshold: 0.3 × 500.',
    check: 'Pushing lower needs more force to tip, so low pushes favour sliding.',
    explanation: 'High push: 500 × 0.3 / 1.5 = 100 N. Low push: 150/0.75 = 200 N. Sliding starts at 0.3 × 500 = 150 N, below 200 N, so the low push slides it first. Push high to tip, low to slide.',
    mistake: [[100, 100, 0], 'phys.torque-one-factor']
  }),
  coached('torque-components', 'equilibrium', 'moments', 'two', 'Compute signed torques from components', [5, -5, 0], {
    prompt: 'A force acts at the point (2 m, 1 m) relative to a pivot at the origin. Right and up are positive; counterclockwise torque is positive. Enter [torque in N·m for the force (3 N, 4 N), for the force (−3 N, −4 N), and for the force (4 N, 2 N)].',
    picture: 'Draw the position arrow from the pivot and each force arrow from its tip.',
    principle: 'In two dimensions τ = r_x F_y − r_y F_x, which keeps only the perpendicular part automatically.',
    setup: 'Substitute r = (2, 1) and each force.',
    check: 'Reversing a force must reverse the torque. A force along the position arrow must give zero.',
    explanation: 'First: 2 × 4 − 1 × 3 = 5 N·m. Reversed: −5 N·m. (4, 2) points along (2, 1), so 2 × 2 − 1 × 4 = 0: no turning, however large |r||F| is.',
    mistake: [[5, 5, 10], 'phys.arm-is-distance']
  })
]

// Python "compute it" problems: one per Mechanics chapter. Each turns a hand calculation from the
// lesson into a function, and the last case in each pushes the model to an edge worth noticing.
export const mechanicsCodeBase = [
  { ...codingTask('physics-code-stopping', 'physics-motion', 'physics-acceleration', 'independent', 'Compute a car’s stopping distance',
    'Finish stopping_distance(speed, reaction, decel). A driver travelling at speed (m/s) reacts after reaction seconds at constant speed, then brakes with constant deceleration decel (m/s², a positive number). Return the total distance in metres from seeing the hazard to stopping. Before running, predict how the result changes when the speed doubles.',
    'def stopping_distance(speed, reaction, decel):\n    thinking = speed * reaction\n    braking = 0  # use v² = 2 a d\n    return thinking + braking',
    'def stopping_distance(speed, reaction, decel):\n    thinking = speed * reaction\n    braking = speed ** 2 / (2 * decel)\n    return thinking + braking',
    [['stopping_distance', [20, 1, 5], 60, 'Town speed', 'Thinking 20 m plus braking 20²/10 = 40 m.'],
     ['stopping_distance', [40, 1, 5], 200, 'Double the speed', 'Thinking distance doubles to 40 m; braking distance quadruples to 160 m.'],
     ['stopping_distance', [0, 1, 5], 0, 'Already stopped', 'At zero speed there is nothing to stop.']],
    ['The braking part comes from v² = v₀² − 2ad with v = 0.', 'Which part grows with the square of the speed?'],
    'Doubling speed more than triples the stopping distance here, because the braking part grows as the square of the speed.'), optional: true, level: 'foundation', rung: 'two' },
  { ...codingTask('physics-code-net-force', 'physics-forces', 'physics-components', 'independent', 'Add force components and find the acceleration',
    'Finish acceleration(mass, forces). forces is a list of [fx, fy] pairs in newtons (right and up positive). Return [ax, ay] in m/s². Add components, never magnitudes.',
    'def acceleration(mass, forces):\n    total = 0\n    for fx, fy in forces:\n        total += (fx ** 2 + fy ** 2) ** 0.5\n    return [total / mass, 0]',
    'def acceleration(mass, forces):\n    sx = sum(fx for fx, fy in forces)\n    sy = sum(fy for fx, fy in forces)\n    return [sx / mass, sy / mass]',
    [['acceleration', [2, [[4, 0], [0, -20], [0, 20]]], [2, 0], 'Weight balanced by the floor', 'Vertical forces cancel; 4 N right gives 2 m/s².'],
     ['acceleration', [5, [[30, 40], [-30, 0], [0, -40]]], [0, 0], 'Three forces in balance', 'Adding magnitudes would give 120 N; the components cancel exactly.'],
     ['acceleration', [4, [[12, 5], [-4, 0], [0, -40], [0, 35]]], [2, 0], 'Pulled crate from the lesson', 'Rope (12, 5), friction, weight and normal force: only 8 N right remains.']],
    ['Keep two running totals, one for each direction.', 'A balanced set of forces must give [0, 0] even though every force is large.'],
    'Vectors add component by component. Adding sizes overestimates the net force whenever forces point different ways.'), optional: true, level: 'foundation', rung: 'standard' },
  { ...codingTask('physics-code-sticky', 'physics-conservation', 'physics-impulse', 'independent', 'Compute a sticking collision',
    'Finish sticky(m1, v1, m2, v2) for two carts on a straight track that collide and stick. Masses in kg, velocities in m/s with sign. Return [v, lost], the common velocity afterwards and the kinetic energy lost in joules.',
    'def sticky(m1, v1, m2, v2):\n    v = (v1 + v2) / 2\n    lost = 0\n    return [v, lost]',
    'def sticky(m1, v1, m2, v2):\n    v = (m1 * v1 + m2 * v2) / (m1 + m2)\n    before = 0.5 * m1 * v1 ** 2 + 0.5 * m2 * v2 ** 2\n    after = 0.5 * (m1 + m2) * v ** 2\n    return [v, before - after]',
    [['sticky', [1, 6, 2, 0], [2, 12], 'Clay on a cart', 'Momentum 6 shared by 3 kg gives 2 m/s; 18 J becomes 6 J.'],
     ['sticky', [2, 2, 2, -2], [0, 8], 'Head-on, equal and opposite', 'Total momentum zero, so all 8 J of kinetic energy is lost.'],
     ['sticky', [1, 10, 4, 0], [2, 40], 'Light on heavy', 'A light object hitting a heavy one loses most of its energy.']],
    ['Momentum fixes v; energy only tells you what was lost.', 'Average the velocities only if the masses are equal.'],
    'Momentum survives a sticky collision; kinetic energy does not. The loss is largest when the momenta nearly cancel.'), optional: true, level: 'foundation', rung: 'two' },
  { ...codingTask('physics-code-supports', 'physics-equilibrium', 'physics-supports', 'independent', 'Compute the forces on two end supports',
    'Finish supports(length, loads) for a horizontal beam resting on supports at x = 0 and x = length. loads is a list of [x, weight] pairs (m and N, weights positive downward). Return [left, right], the upward support forces. Use torques about the left end, then force balance.',
    'def supports(length, loads):\n    total = sum(w for x, w in loads)\n    return [total / 2, total / 2]',
    'def supports(length, loads):\n    total = sum(w for x, w in loads)\n    right = sum(x * w for x, w in loads) / length\n    return [total - right, right]',
    [['supports', [4, [[2, 200], [1, 600]]], [550, 250], 'Painter on a plank', 'Torques about the left end give 250 N on the right.'],
     ['supports', [6, [[3, 40], [6, 30]]], [20, 50], 'Load over one support', 'A load right above a support goes entirely to it.'],
     ['supports', [4, [[6, 100]]], [-50, 150], 'Load beyond the end', 'The left support must pull down. A support that can only push would fail: the beam tips.']],
    ['Take torques about x = 0, so the left force has zero arm.', 'Then the two support forces must add to the total weight.'],
    'A negative support force is the model telling you the beam would lift off that support: real supports only push.'), optional: true, level: 'foundation', rung: 'challenge' }
]

export const rigidBodiesSet = [
  coached('spin-up', 'rigid-bodies', 'rotation', 'warmup', 'Spin up a flywheel from rest', [20, 50, 10], {
    prompt: 'A flywheel starts from rest and speeds up at a steady 4 rad/s² for 5 s. Its radius is 0.5 m. Enter [angular velocity after 5 s in rad/s, angle turned in those 5 s in rad, speed of a point on the rim after 5 s in m/s].',
    picture: 'Draw the wheel with a rim point. Mark the spin direction as positive and note that the wheel starts at rest.',
    principle: 'Constant angular acceleration, so the rotational kinematics mirror the straight-line ones. A rim point moves at v = ωR.',
    setup: 'ω = αt. θ = ½αt². v_rim = ωR.',
    check: 'Average ω is 10 rad/s over 5 s, so θ should be 50 rad. Does your angle agree?',
    explanation: 'ω = 4 × 5 = 20 rad/s. θ = ½ × 4 × 25 = 50 rad. The rim speed is 20 × 0.5 = 10 m/s. Check: the average ω of 10 rad/s times 5 s is 50 rad.',
    mistake: [[20, 100, 20], null]
  }),
  coached('tyre-no-slip', 'rigid-bodies', 'rotation', 'standard', 'Find the speed of the top and bottom of a tyre', [40, 28, 0], {
    prompt: 'A car travels at 14 m/s without skidding. Its tyres have radius 0.35 m. Enter [angular velocity of a tyre in rad/s, speed of the highest point of a tyre relative to the road in m/s, speed of the point touching the road relative to the road in m/s].',
    picture: 'Draw the tyre with the centre moving forward. Mark the spin velocity at the top and at the contact point.',
    principle: 'Every point has the centre’s velocity plus the spin velocity. Not skidding means the contact point is at rest.',
    setup: 'ω = v/R. Top: v + ωR. Bottom: v − ωR.',
    check: 'The top should move faster than the centre and the bottom slower than the centre.',
    explanation: 'ω = 14 / 0.35 = 40 rad/s. The spin speed of a rim point is ωR = 14 m/s. At the top it adds to the centre’s 14 m/s, giving 28 m/s. At the contact point it cancels, giving 0 m/s.',
    mistake: [[40, 14, 14], 'phys.rolling-contact-moves']
  }),
  coached('rod-integral', 'rigid-bodies', 'inertia', 'standard', 'Compare two axes on the same rod', [1, 4, 5], {
    prompt: 'A uniform rod has mass 12 kg and length 1 m. Enter [moment of inertia about an axis through its centre, perpendicular to it, in kg·m², moment of inertia about an axis through one end in kg·m², angular acceleration in rad/s² when a torque of 20 N·m acts about the end axis].',
    picture: 'Draw the rod with the two axes marked, one at the middle and one at an end.',
    principle: 'I = ∫ r² dm for a chosen axis. The end axis is parallel to the centre axis, so I_end = I_cm + Md².',
    setup: 'I_cm = ML²/12. d = L/2, so I_end = I_cm + M(L/2)². α = τ/I.',
    check: 'The end value should be four times the centre value for a uniform rod.',
    explanation: 'I_cm = 12 × 1 / 12 = 1 kg·m². I_end = 1 + 12 × 0.25 = 4 kg·m². The torque 20 N·m gives α = 20 / 4 = 5 rad/s². Check: ML²/3 = 4 as well.',
    mistake: [[4, 4, 5], 'phys.inertia-ignores-axis']
  }),
  coached('disc-rim-axis', 'rigid-bodies', 'inertia', 'two', 'Move the axis of a disc to its rim', [1, 3, 6], {
    prompt: 'A uniform solid disc has mass 8 kg and radius 0.5 m, so its moment of inertia about its centre is ½MR². Enter [moment of inertia about its centre in kg·m², moment of inertia about an axis through a point on the rim, parallel to the first, in kg·m², torque in N·m needed to give it α = 2 rad/s² about the rim axis].',
    picture: 'Sketch the disc and mark two parallel axes: one through the centre and one through the rim.',
    principle: 'The parallel-axis theorem relates the two axes. A larger distance from the centre of mass always gives a larger I.',
    setup: 'I_cm = ½MR². I_rim = I_cm + MR². τ = I_rim α.',
    check: 'For a disc I_rim = 3/2 MR², three times the centre value.',
    explanation: 'I_cm = ½ × 8 × 0.25 = 1 kg·m². I_rim = 1 + 8 × 0.25 = 3 kg·m². τ = 3 × 2 = 6 N·m.',
    mistake: [[1, 1, 2], 'phys.inertia-ignores-axis']
  }),
  coached('skater-pull', 'rigid-bodies', 'angular-momentum', 'standard', 'Pull in the arms', [12, 6, 24], {
    prompt: 'A skater spins at 2 rad/s with moment of inertia 6 kg·m². She pulls her arms in until her moment of inertia is 2 kg·m². No external torque acts. Enter [angular momentum in kg·m²/s, final angular velocity in rad/s, increase in kinetic energy in J].',
    picture: 'Draw the skater from above with arms out, then arms in. Mark the spin axis.',
    principle: 'No external torque, so L = Iω is constant. Energy is a separate quantity and is not conserved here.',
    setup: 'L = I₁ω₁. ω₂ = L/I₂. ΔK = ½I₂ω₂² − ½I₁ω₁².',
    check: 'Her spin rate must rise because her moment of inertia fell by the same factor.',
    explanation: 'L = 6 × 2 = 12 kg·m²/s. ω₂ = 12 / 2 = 6 rad/s. K goes from ½ × 6 × 4 = 12 J to ½ × 2 × 36 = 36 J, an increase of 24 J, supplied by her muscles.',
    mistake: [[12, 2, 0], null]
  }),
  coached('disc-descent', 'rigid-bodies', 'angular-momentum', 'two', 'Roll a disc down a drop', [120, 24, 12], {
    prompt: 'A solid disc of mass 3 kg rolls without slipping from rest and reaches 4 m/s at the bottom of a slope. Use g = 10 m/s² and I = ½MR². Enter [height of the drop in cm, translational kinetic energy at the bottom in J, rotational kinetic energy at the bottom in J].',
    picture: 'Draw the slope, the disc at the top and at the bottom, and mark the height.',
    principle: 'Energy conservation with rolling: the potential energy becomes translational and rotational kinetic energy, and ω = v/R links them.',
    setup: 'K_trans = ½Mv². K_rot = ½Iω² = ¼Mv². Mgh = K_trans + K_rot.',
    check: 'Two thirds of the energy should be translational for a solid disc.',
    explanation: 'K_trans = ½ × 3 × 16 = 24 J. K_rot = ½ × (½ × 3 × R²) × (4/R)² = ¼ × 3 × 16 = 12 J. Total 36 J = 3 × 10 × h, so h = 1.2 m = 120 cm.',
    mistake: [[80, 24, 24], null]
  }),
  coached('flywheel-brake', 'rigid-bodies', 'angular-momentum', 'context', 'Brake a flywheel to a stop', [60, 10, 150], {
    prompt: 'A flywheel with moment of inertia 2 kg·m² spins at 30 rad/s. A brake applies a constant torque of 6 N·m opposing the spin. Enter [initial angular momentum in kg·m²/s, time to stop in s, angle turned while stopping in rad].',
    picture: 'Draw the flywheel with the spin direction and the opposing brake torque.',
    principle: 'τ = dL/dt. A constant torque changes L at a constant rate until it reaches zero.',
    setup: 'L₀ = Iω₀. t = L₀/τ. θ = ½ω₀t for a steady slow-down.',
    check: 'α = τ/I = 3 rad/s², so ω₀²/(2α) should give the same angle.',
    explanation: 'L₀ = 2 × 30 = 60 kg·m²/s. t = 60 / 6 = 10 s. The average ω is 15 rad/s, so θ = 150 rad. Check: 30² / (2 × 3) = 150.',
    mistake: [[60, 5, 150], null]
  }),
  coached('tensor-spin', 'rigid-bodies', 'spin-axes', 'challenge', 'Find L when the spin is off a principal axis', [16, -4, 16], {
    prompt: 'A body has inertia tensor I = [[8, −2, 0], [−2, 8, 0], [0, 0, 4]] kg·m² in a fixed frame. It spins with ω = (2, 0, 0) rad/s. Enter [x-component of L in kg·m²/s, y-component of L in kg·m²/s, kinetic energy ½ ω·L in J].',
    picture: 'Write I as a table and ω as a column. Note that I has a nonzero off-diagonal entry.',
    principle: 'L = Iω with I a matrix. Because ω is not along a principal axis, L will not be parallel to it.',
    setup: 'Multiply row by column to get each component of L. Then take the dot product ω·L.',
    check: 'If L were parallel to ω its y-component would be zero. Is it?',
    explanation: 'L = (8·2 + (−2)·0, (−2)·2 + 8·0, 0) = (16, −4, 0). K = ½(2·16 + 0·(−4) + 0·0) = 16 J. L has a y-component, so L is not parallel to ω.',
    mistake: [[16, 0, 16], 'phys.l-parallel-omega']
  })
].map(task => ({ ...task, level: 'core' }))

export const rigidBodiesCode = [
  { ...codingTask('physics-code-angular-momentum', 'physics-rigid-bodies', 'physics-spin-axes', 'independent', 'Compute L = Iω for a spinning body',
    'Finish angular_momentum(I, w). I is a 3 by 3 inertia tensor as a list of three rows (kg·m²) and w is the angular velocity [wx, wy, wz] in rad/s. Return L = Iω as a list of three numbers. Before running, predict whether L is parallel to w for I = [[8, -2, 0], [-2, 8, 0], [0, 0, 4]] and w = [1, 0, 0].',
    'def angular_momentum(I, w):\n    # one moment of inertia times each component\n    return [I[0][0] * w[0], I[0][0] * w[1], I[0][0] * w[2]]',
    'def angular_momentum(I, w):\n    return [sum(I[i][j] * w[j] for j in range(3)) for i in range(3)]',
    [['angular_momentum', [[[8, -2, 0], [-2, 8, 0], [0, 0, 4]], [1, 0, 0]], [8, -2, 0], 'Off a principal axis', 'The off-diagonal entry tilts L away from ω.'],
     ['angular_momentum', [[[8, -2, 0], [-2, 8, 0], [0, 0, 4]], [1, 1, 0]], [6, 6, 0], 'Along a principal axis', 'L = 6ω, so L is parallel to ω.'],
     ['angular_momentum', [[[2, 0, 0], [0, 5, 0], [0, 0, 9]], [1, 1, 0]], [2, 5, 0], 'Diagonal tensor', 'Each component is scaled by its own moment, so L is not parallel to ω.']],
    ['Each component of L is a row of I dotted with w.', 'Test a diagonal tensor with unequal entries: a single number for I fails.'],
    'The tensor scales each principal direction by its own moment, so L equals Iω in general but is parallel to ω only along an eigenvector.'), optional: true, rung: 'two', level: 'core' }
]

export const mechanicsProblems = [...motionSet, ...forcesSet, ...conservationSet, ...equilibriumSet, ...rigidBodiesSet]

export const mechanicsCode = [...mechanicsCodeBase, ...rigidBodiesCode]
