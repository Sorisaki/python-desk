import { pulseState, pulseViews } from './physics-visuals.mjs'
import { choice } from './studio-defs.mjs'
import { numericProblem, openStaxPhysics, waveform } from './physics-study.mjs'
import { codingTask } from './math-linear.mjs'

const id = 'physics-wave-motion'
const period = 'physics-repeat-motion', spring = 'physics-spring-motion', wave = 'physics-wave-travel'
export const crestTask = numericProblem('physics-wave-crest-arrivals', id, wave, 'Predict a crest’s arrival and the gap to the next one', [4, 6, 3], {
  prompt: 'A periodic wave moves right on the same ideal taut string the entire time. At t = 0 s a marked crest is at x = 1 m. At t = 2 s that same crest is at x = 9 m. Neighboring crests are 12 m apart. A detector is fixed at x = 25 m. Enter [wave speed in m/s, arrival time of the marked crest in s since t = 0, time in s from that arrival to the next crest] as whole numbers.',
  category: 'wave-speed-and-period',
  hints: ['Use the same crest twice to find the speed of the pattern.', 'The next crest trails the marked crest by one whole wavelength.'],
  explanation: 'The marked crest advances 8 m in 2 s, so its speed is 4 m/s. The detector lies 24 m beyond its starting point, so it arrives at 6 s. A 12 m crest spacing gives a 3 s gap at a fixed detector.'
})
export const waveArrivalLab = { ...codingTask('physics-wave-arrival-lab', id, wave, 'lab',
  'Predict when a wavefront reaches each sensor',
  'Implement arrival_times(origin_m, launch_s, speed_mps, sensors_m). The front moves right at the given positive speed. Each sensor is at or to the right of the starting location. All inputs are exact integer quantities, with nonnegative launch time. Return the arrival times in seconds in the original sensor order, with an empty list for no sensors. Keep fractional results and allow repeated positions.',
  'def arrival_times(origin_m, launch_s, speed_mps, sensors_m):\n    times = []\n    for sensor_m in sensors_m:\n        # Measure distance from the front’s starting location.\n        pass\n    return times',
  'def arrival_times(origin_m, launch_s, speed_mps, sensors_m):\n    return [launch_s + (x - origin_m) / speed_mps for x in sensors_m]',
  [['arrival_times', [2, 3, 4, [8, 2, 8]], [4.5, 3, 4.5], 'Shifted start and repeated sensor', 'The two positions at 8 m give 1.5 s travel time; add the 3 s launch time.'],
    ['arrival_times', [-3, 0, 2, [-2, 1]], [0.5, 2], 'Origin left of the coordinate zero', 'Distance uses the motion origin, even when the sensor coordinate is negative.'],
    ['arrival_times', [100, 1, 9, []], [], 'Empty sensor list', 'There are no arrival times.']],
  ['Separate the clock time of launch from the travel time.', 'Try the sensor exactly at origin_m. Its travel time is zero.'],
  'Compute a time for each sensor rather than sorting the positions. A sensor already at the front reads the launch time.'), optional: true }

const springPoints = Array.from({ length: 33 }, (_, i) => [i / 8, 4 * Math.cos(Math.PI * i / 16)])
const pulseChoices = [0, 0.75, 1, 1.25, 2].map(time => {
  const { crest, sensor, displacement } = pulseState(time)
  return { id: String(time), label: time + ' s', ...pulseViews(time),
    explanation: 'At ' + time + ' s the crest is at ' + crest + ' m. The marker stays at x = ' +
      sensor + ' m and reads ' + displacement + ' cm.' }
})
export const waveMotionUnit = {
  id, title: 'Oscillations and travelling waves', requires: ['physics-motion', 'physics-forces'],
  intro: 'Measure repetition, explain a spring’s restoring force, and distinguish the motion of a wave from the motion of a point it passes.',
  before: 'Bring signed coordinates, force and acceleration, and the idea of reading the units on each graph axis.',
  practice: crestTask.id,
  parts: [
    {
      id: period, title: 'Measure a full cycle at one location',
      lesson: [
        'Choose an equilibrium position. Amplitude is the greatest distance from it. A full cycle returns to the same state, including which way the object is moving.',
        'Predict before reading on. You time a swinging pendulum with a stopwatch. Your reaction time can add about 0.2 s of error each time you start or stop the watch. Should you time one swing or twenty, and how should you count them?',
        'One swing lasts about 1.5 s. An error of a few tenths of a second makes that period uncertain by more than 10%. Timing twenty swings, about 30 s, spreads the same error over twenty cycles, so the period is uncertain by roughly 0.02 s. Count intervals, not passes. Start the watch as the bob passes the lowest point moving right and call that zero. Stop it on the twentieth return to the same point moving the same way. Counting the starting pass as “one” is a frequent off-by-one error. With 20 full cycles in 30.0 s, T = 1.50 s and f = 1/1.50 ≈ 0.67 Hz.'
      ],
      prose: [
        'Take a sensor fixed over a spring-mounted cart. It records displacement x in centimetres at clock time t in seconds. The height above the zero line tells you the cart’s current position relative to equilibrium. The highest displacement magnitude is the amplitude A. On a symmetric sinusoidal trace, the peak-to-peak height is 2A.',
        'The period T is seconds per cycle. Frequency f is cycles per second, measured in hertz. Count intervals between equivalent states, rather than the number of marked peaks. For peaks at 1, 5, and 9 seconds there are two full intervals in 8 seconds. Each lasts 4 seconds, so the frequency is 0.25 Hz. At a crossing of equilibrium, include the direction to distinguish the two crossings per cycle.'
      ],
      math: ['T = elapsed time ÷ number of full cycles', 'f = 1/T'],
      prediction: 'A cart begins at +4 cm, crosses zero moving left at 1 s, and repeats its starting state at 4 s. Predict its displacement at 2 and 3 s.',
      graph: { ...waveform('Spring cart displacement at one sensor', 'Starts at +4 cm, crosses zero at 1 s, reaches −4 cm at 2 s, crosses zero at 3 s and returns to +4 cm at 4 s.', 'Time (s)', 'Displacement (cm)', [0, 1, 2, 3, 4], [-4, -2, 0, 2, 4],
        [{ label: 'Cart displacement', points: springPoints }]), dots: [[0, 4], [1, 0], [2, -4], [3, 0], [4, 4]] },
      worked: ['If a sensor records three peaks at 0, 5 and 10 s, what is the frequency?', 'There are two time gaps. The period is 5 s and the frequency is 1/5 = 0.20 Hz.'],
      check: ['A sinusoidal marker crosses equilibrium going right at 1 s and going left at 3 s. When is the next rightward crossing?', ['3 s', '4 s', '5 s'], 2, 'Opposite-direction crossings are half a cycle apart. Add one 4 s period to 1 s.'],
      margin: { title: 'A repeatable swing as a clock', text: 'Huygens’s 1673 Horologium Oscillatorium begins with a pendulum clock and considers how its timing depends on the motion. A clock needs a repeatable period. An ordinary circular pendulum has an approximately repeatable period only at small swings, which is why its motion has to be specified.', source: ['Huygens · Horologium Oscillatorium, 1673, Library of Congress', 'https://www.loc.gov/item/83461961/'] },
      source: openStaxPhysics('16.2 Period and frequency', '16-2-period-and-frequency-in-oscillations')
    },
    {
      id: spring, title: 'Explain why an ideal spring oscillates',
      lesson: [
        'Draw the spring force when the cart is on each side of equilibrium. A spring that follows Hooke’s law pulls it back with a force proportional to displacement.',
        'Predict before reading on. A 0.50 kg cart on a 50 N/m spring is pulled 4 cm from equilibrium and released. In a second trial it is pulled 8 cm. Does the larger pull make each cycle take longer?',
        'Doubling the displacement doubles the restoring force and the acceleration at every matching point, so the cart covers twice the distance in the same time. The period is unchanged: T = 2π√(0.50/50) = 2π × 0.10 ≈ 0.63 s in both trials. What changes is the energy. The energy stored at release is ½kx², which is 0.04 J for 4 cm and 0.16 J for 8 cm, four times as much. When the spring is relaxed, all of it is kinetic, so the top speed doubles from 0.4 m/s to 0.8 m/s. The period stays independent of amplitude only while the spring obeys Hooke’s law. Stretch it too far and the period can change.'
      ],
      prose: [
        'For an ideal horizontal spring, take x = 0 at the unstretched equilibrium and positive x to the right. Hooke’s law F = −kx uses k in N/m and x in m. The minus sign points the force back toward equilibrium. With negligible friction, Newton’s law gives a = −(k/m)x. This proportional restoring acceleration defines simple harmonic motion.',
        'Release the cart from its rightmost point. It starts with zero speed and maximum leftward acceleration. At equilibrium, the spring force and acceleration vanish at that instant. The cart has its greatest speed there because the spring has transferred its energy to the cart’s motion. The cart then compresses the spring and slows to zero. For this ideal model T = 2π√(m/k), so quadrupling the mass doubles the period.',
        'Damping transfers mechanical energy elsewhere and reduces the amplitude. A repeated external drive can sustain the motion. With weak damping, a drive near the natural frequency responds much more strongly than a drive far away. The simple period formula above describes the undamped ideal, with the spring in its linear range.'
      ],
      math: ['F = −kx and a = −(k/m)x', 'T = 2π√(m/k)', 'With no energy loss: ½kx² + ½mv² stays constant'],
      worked: ['A 2 kg cart is attached to a 50 N/m spring. Predict its acceleration at x = +0.10 m.', 'The force is −5 N and the acceleration is −2.5 m/s². At x = −0.10 m its acceleration is +2.5 m/s².'],
      check: ['Where is the speed greatest for the freely oscillating ideal cart?', ['At a turning point', 'At equilibrium', 'Halfway between equilibrium and the turning point'], 1, 'At equilibrium the spring has its minimum stored energy. All of this model’s mechanical energy is kinetic there.'],
      source: openStaxPhysics('16.5 Energy and the simple harmonic oscillator', '16-5-energy-and-the-simple-harmonic-oscillator')
    },
    {
      id: wave, title: 'Follow a travelling pattern past a fixed marker',
      lesson: [
        'A snapshot plots displacement against position. A sensor record plots displacement against time at one fixed position. Look at the horizontal units before using the graph.',
        'Predict before reading on. A light string is tied to a heavier string under the same tension. You shake the free end of the light string at 5 Hz. Waves travel at 20 m/s on the light string and 10 m/s on the heavy one. As the wave crosses the knot, which of frequency, speed and wavelength change?',
        'The knot belongs to both strings, so crests leave it at the same rate they arrive. The frequency stays 5 Hz on both sides. Each string sets its own speed through √(S/μ), so the speed drops from 20 to 10 m/s. The wavelength must adjust: λ = v/f gives 4 m on the light string and 2 m on the heavy one, so crests bunch up as they enter the slower string. Learners often expect the frequency to change because the wave slows down. The source sets the frequency, the medium sets the speed, and the wavelength follows from both. A fixed marker on either string still only moves up and down.'
      ],
      prose: [
        'On an ideal taut string a transverse pulse travels along x while the displacement of each material point is perpendicular to x. Paint a small marker on the string. It moves up and down around its location as the pulse passes. The crest is a feature of the pattern and can pass many such markers. An air pressure wave is longitudinal: particle motion is along the direction the pattern travels.',
        'A periodic wave has a wavelength λ, the distance between neighboring crests in a snapshot, and a period T measured at a fixed sensor. In one period a crest moves one wavelength, so wave speed is λ/T = fλ. For a uniform ideal string under tension S with mass per unit length μ, the speed is √(S/μ). Shaking its end more often shortens the wavelength if the speed stays fixed.',
        'For a wave moving right at constant speed v, the earlier shape g at x − vt gives the current height at x. To see the sign, follow one feature: x − vt stays constant as x increases with t. The symbol g denotes a function describing the original shape, with displacement as its output.'
      ],
      math: ['v = λ/T = fλ', 'Right-going shape: y(x,t) = g(x − vt)'],
      investigation: {
        prompt: 'A pulse starts with its crest at x = 4 m. It moves right at 2 m/s without changing shape. Predict where the crest will be and whether a fixed marker at x = 6 m moves with it.',
        label: 'Elapsed time', action: 'Reveal both views', choices: pulseChoices,
        caption: 'The dot is the same reading in both panels. Compare the crest’s horizontal position with the marker’s fixed position. Both panels use the same height scale.'
      },
      worked: ['At fixed string speed, what happens to the wavelength if the driving frequency doubles from 2 to 4 Hz?', 'The new wavelength is half the old one. A crest travels a shorter distance in each shorter cycle.'],
      check: ['A fixed sensor sees a crest every 3 s. The crest spacing in a snapshot is 9 m. What is the wave speed?', ['27 m/s', '3 m/s', '1/3 m/s'], 1, 'The pattern travels 9 m in 3 s. The period is the interval, whose reciprocal is frequency.'],
      example: { label: 'Run the two-sensor prediction', prediction: 'A front starts at 4 m at time 0 and moves right at 2 m/s. When does it reach sensors at 6 and 11 m?',
        code: 'x0, speed = 4, 2\nfor x in [6, 11]:\n    print(x, (x - x0) / speed)', observed: '6 1.0\n11 3.5' },
      bridge: 'wave-rate',
      source: ['MIT 8.03SC · Georgi, Chapter 8, §8.1 Travelling waves', 'https://www.ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/resources/mit8_03scf16_text_ch8/']
    }
  ],
  quiz: [
    choice('physics-q-cycle', period, 'A marker hits its leftmost position at 1 s, 4 s and 7 s. Which pair counts two complete cycles?', ['1 s to 4 s', '1 s to 7 s', '4 s to 7 s'], 1, 'Count adjacent gaps between equivalent states.'),
    choice('physics-q-restoring', spring, 'At the left turning point of an ideal spring cart, how are its velocity and acceleration directed?', ['Velocity zero, acceleration right', 'Both zero', 'Velocity zero, acceleration left'], 0, 'It is momentarily stationary and the spring accelerates it back toward equilibrium.'),
    choice('physics-q-wavelength', wave, 'A source slows down while the same ideal string keeps the same tension and density. What happens?', ['Speed decreases and wavelength stays the same', 'Wavelength increases at the same speed', 'Wavelength decreases at the same speed'], 1, 'In the ideal model the medium fixes the speed. With lower f, λ = v/f increases.')
  ]
}
