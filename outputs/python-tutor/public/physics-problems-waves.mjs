import { coached } from './physics-problems-mechanics.mjs'
import { codingTask } from './math-linear.mjs'

// Physics rework batch 2b (2026-12-09): graded Waves problem sets with the same expert coaching
// sequence as Mechanics (Picture, Principle, Set up, Check). See physics-problems-mechanics.mjs.

export const waveMotionSet = [
  coached('count-cycles', 'wave-motion', 'repeat-motion', 'warmup', 'Time a vibration by counting cycles', [200, 5, 6], {
    prompt: 'A tuning-fork prong is filmed in slow motion: it completes 50 full cycles in 10 s, and its tip moves between two marks 12 cm apart. Enter [period in ms, frequency in Hz, amplitude in cm].',
    picture: 'One cycle runs from one extreme, through the middle, to the other extreme and back.',
    principle: 'Period is time per cycle and frequency is cycles per second, so each is the reciprocal of the other. Amplitude is measured from the middle, not from extreme to extreme.',
    setup: 'T = 10 s / 50. f = 1/T. A = 12 cm / 2.',
    check: 'Timing many cycles and dividing is more accurate than timing one: the reaction-time error is shared out.',
    explanation: 'T = 0.2 s = 200 ms, f = 5 Hz, and the amplitude is half the 12 cm swing: 6 cm. Counting 50 cycles divides the stopwatch error by 50.',
    mistake: [[200, 5, 12], null]
  }),
  coached('period-ratios', 'wave-motion', 'spring-motion', 'standard', 'Predict a spring’s period from ratios', [1200, 600, 300], {
    prompt: 'A 1 kg mass on an ideal spring oscillates with period 600 ms. Enter [period in ms with a 4 kg mass on the same spring, period with the 1 kg mass pulled out twice as far, period with the 1 kg mass on a spring four times as stiff].',
    picture: 'Keep the same spring and change one thing at a time.',
    principle: 'For an ideal spring T = 2π√(m/k). Amplitude does not appear.',
    setup: 'Scale √(m/k): mass × 4 gives √4; stiffness × 4 gives 1/√4.',
    check: 'A heavier mass is sluggish, a stiffer spring is snappier, and a bigger swing is just faster, not slower.',
    explanation: 'Four times the mass doubles the period: 1200 ms. Twice the amplitude leaves it at 600 ms; the larger force makes up for the longer path. Four times the stiffness halves it: 300 ms.',
    mistake: [[1200, 1200, 300], 'phys.period-depends-amplitude']
  }),
  coached('spring-extremes', 'wave-motion', 'spring-motion', 'standard', 'Find force, acceleration and speed in one oscillation', [20, 10, 1, 1], {
    prompt: 'A 2 kg cart on a frictionless track is attached to a spring with k = 200 N/m. It is pulled 0.1 m from equilibrium and released. Enter [force on the cart at release in N (size), acceleration at release in m/s² (size), energy stored at release in J, greatest speed in m/s].',
    picture: 'Mark three places: the release point (stopped, most stretched), equilibrium (fastest) and the far turning point.',
    principle: 'Hooke’s law gives the force at any displacement. With no friction, spring energy at the extreme equals kinetic energy at the middle.',
    setup: 'F = kx. a = F/m. E = ½kx². ½mv² = E.',
    check: 'At release the cart is momentarily still, yet its acceleration is the largest anywhere in the cycle.',
    explanation: 'F = 200 × 0.1 = 20 N, so a = 10 m/s² while the speed is zero. Stored energy: ½ × 200 × 0.01 = 1 J. At equilibrium ½ × 2 × v² = 1, so v = 1 m/s.',
    mistake: [[20, 0, 1, 1], 'phys.zero-velocity-zero-acceleration']
  }),
  coached('string-wavelength', 'wave-motion', 'wave-travel', 'standard', 'Change the frequency of a wave on a string', [4, 20, 2], {
    prompt: 'Waves travel along a taut string at 20 m/s while the end is shaken at 5 Hz. Enter [wavelength in m, wave speed in m/s if the shaking is changed to 10 Hz (tension unchanged), wavelength at 10 Hz in m].',
    picture: 'One wavelength passes a marker every period.',
    principle: 'The string sets the speed. The hand sets the frequency. The wavelength adjusts: λ = v/f.',
    setup: 'λ = 20/5. At 10 Hz, v stays 20 m/s and λ = 20/10.',
    check: 'Faster shaking packs the crests closer together; it does not make them travel faster.',
    explanation: 'λ = 20/5 = 4 m at 5 Hz. At 10 Hz the string, and so the speed, is unchanged at 20 m/s, so λ = 20/10 = 2 m. Check: v = fλ gives 20 m/s both times.',
    mistake: [[4, 40, 4], 'phys.source-sets-speed']
  }),
  coached('tension-speed', 'wave-motion', 'wave-travel', 'two', 'Tighten a string and follow the wave speed', [100, 200, 2, 4], {
    prompt: 'A string with mass per length 0.01 kg/m is under 100 N of tension and is driven at 50 Hz. Enter [wave speed in m/s, wave speed in m/s if the tension is quadrupled, wavelength in m at the original tension, wavelength in m at the quadrupled tension].',
    picture: 'Same string, same driver, different tension.',
    principle: 'Wave speed on a string is v = √(T/μ): a restoring effect over an inertia. The source still fixes the frequency.',
    setup: 'v = √(100/0.01). With 4T, v doubles. λ = v/f in each case.',
    check: 'Units: √(N ÷ kg/m) = √(m²/s²) = m/s.',
    explanation: 'v = √10 000 = 100 m/s. Quadrupling the tension doubles the speed: 200 m/s. Wavelengths: 100/50 = 2 m and 200/50 = 4 m.',
    mistake: [[100, 400, 2, 8], null]
  }),
  coached('thunder-echo', 'wave-motion', 'wave-travel', 'context', 'Use sound delays to measure distance', [1020, 340], {
    prompt: 'Sound travels at 340 m/s in the air today. Enter [distance in m to a lightning strike whose thunder arrives 3 s after the flash, distance in m to a canyon wall whose echo returns 2 s after you shout].',
    picture: 'Lightning: light arrives almost at once, then sound crosses the distance once. Echo: sound crosses the distance twice.',
    principle: 'Constant speed, so distance = speed × time. Light’s 0.000 01 s delay is negligible.',
    setup: 'Thunder: 340 × 3. Echo: 2d = 340 × 2.',
    check: 'An echo time must be halved; forgetting the round trip doubles the distance.',
    explanation: 'Thunder: 1020 m, about a kilometre per 3 seconds. Echo: the sound goes out and back, so d = 340 × 2 / 2 = 340 m.',
    mistake: [[1020, 680], null]
  }),
  coached('quake-delay', 'wave-motion', 'wave-travel', 'context', 'Locate an earthquake from two wave arrivals', [120, 20, 30], {
    prompt: 'An earthquake sends out P waves at 6 km/s and S waves at 4 km/s through the same rock. A seismometer records the S waves 10 s after the P waves. Enter [distance to the earthquake in km, P-wave travel time in s, S-wave travel time in s].',
    picture: 'Two runners leave the same start together at different speeds; the gap at the finish line is 10 s.',
    principle: 'The rock sets each wave’s speed. Both cover the same distance, so the delay fixes that distance.',
    setup: 'd/4 − d/6 = 10.',
    check: 'The S-wave time minus the P-wave time must be exactly 10 s.',
    explanation: 'd(1/4 − 1/6) = d/12 = 10, so d = 120 km. P waves take 20 s and S waves 30 s; 30 − 20 = 10 s. Three stations together locate the epicentre.'
  }),
  coached('added-mass', 'wave-motion', 'spring-motion', 'challenge', 'Infer an unknown mass from two periods', [1, 4, 500], {
    prompt: 'A mass on an ideal spring has period 0.5 s. Adding 3 kg makes the period 1.0 s. Enter [original mass in kg, factor by which the stiffness must increase to bring the heavier system back to 0.5 s, period in ms of the original system pulled out twice as far].',
    picture: 'Same spring, two masses, two periods.',
    principle: 'T ∝ √(m/k). Ratios avoid needing k or π.',
    setup: '(1.0/0.5)² = (m + 3)/m. For the stiffness: T unchanged needs k to grow by the same factor as m.',
    check: 'Doubling the period needs four times the mass, so m + 3 = 4m.',
    explanation: 'Period doubles, so mass quadruples: m + 3 = 4m gives m = 1 kg. The mass went up by a factor 4, so k must also rise by 4. Amplitude does not change the period: 500 ms.',
    mistake: [[1, 4, 1000], 'phys.period-depends-amplitude']
  })
]

export const interferenceSet = [
  coached('pulse-sum', 'wave-interference', 'wave-superpose', 'warmup', 'Add two pulses point by point', [0, 1, 0], {
    prompt: 'Two pulses overlap on a string. At x = 1, 2 and 3 cm, pulse A has displacements 1, 2 and 1 mm, and pulse B has −1, −1 and −1 mm. Enter [the string’s displacement in mm at x = 1, 2 and 3 cm].',
    picture: 'Line up the two lists by position.',
    principle: 'Superposition: at each point, the displacement is the signed sum of the separate displacements.',
    setup: 'Add position by position: 1 + (−1), 2 + (−1), 1 + (−1).',
    check: 'Where B cancels A exactly the string is flat; the result can be smaller than either pulse.',
    explanation: 'The sums are 0, 1 and 0 mm. Neither pulse “wins”: they add, signs included, and afterwards both continue unchanged.',
    mistake: [[1, 2, 1], 'phys.overlap-not-additive']
  }),
  coached('guitar-modes', 'wave-interference', 'wave-nodes', 'standard', 'Find a guitar string’s harmonics', [200, 400, 2], {
    prompt: 'A guitar string 0.6 m long, fixed at both ends, carries waves at 240 m/s. Enter [fundamental frequency in Hz, second-harmonic frequency in Hz, number of nodes between the ends in the third harmonic].',
    picture: 'Sketch the first three modes: one, two and three loops between the fixed ends.',
    principle: 'Fixed ends must be nodes, so a whole number of half-wavelengths fits: L = nλ/2.',
    setup: 'λ₁ = 2L, f₁ = v/λ₁, fₙ = nf₁. Nodes between the ends in mode n: n − 1.',
    check: 'Count loops and nodes on your sketch: three loops need two interior nodes.',
    explanation: 'λ₁ = 1.2 m, f₁ = 240/1.2 = 200 Hz. f₂ = 400 Hz. The third harmonic has three loops and two nodes between the ends (plus the ends themselves).',
    mistake: [[200, 400, 3], 'phys.node-antinode-swap']
  }),
  coached('tune-string', 'wave-interference', 'wave-nodes', 'standard', 'Change a string’s tension and length', [330, 220, 165], {
    prompt: 'A string’s fundamental is 110 Hz. Enter [frequency of its third harmonic in Hz, its fundamental in Hz if the tension is quadrupled, its fundamental in Hz if a finger shortens the vibrating length to 2/3 of the original].',
    picture: 'Same string; change one thing at a time.',
    principle: 'f₁ = v/(2L), and v = √(T/μ).',
    setup: 'Third harmonic: 3f₁. Tension × 4: v × 2. Length × 2/3: f × 3/2.',
    check: 'Frequency goes as the square root of tension, so four times the tension only doubles the pitch.',
    explanation: 'Third harmonic: 330 Hz. Quadrupled tension doubles v and f₁: 220 Hz. A shorter length raises the pitch: 110 × 3/2 = 165 Hz.',
    mistake: [[330, 440, 165], null]
  }),
  coached('fork-beats', 'wave-interference', 'wave-sound', 'warmup', 'Hear beats between two forks', [4, 442], {
    prompt: 'Tuning forks of 440 Hz and 444 Hz sound together. Enter [beat frequency in Hz, the pitch you hear in Hz].',
    picture: 'Two waves drift in and out of step, like two runners at slightly different paces.',
    principle: 'The loudness swells each time the waves come back into step: the beat frequency is the difference of the two frequencies.',
    setup: 'f_beat = |444 − 440|. Pitch ≈ (440 + 444)/2.',
    check: 'Tuning by ear means turning until the beats slow to zero.',
    explanation: 'The beat frequency is 4 Hz, and the heard tone sits at the average, 442 Hz, swelling and fading four times a second.'
  }),
  coached('siren-doppler', 'wave-interference', 'wave-sound', 'two', 'Compute the Doppler shift of a siren', [1100, 900, 1100], {
    prompt: 'A siren emits 990 Hz and moves at 34 m/s. Sound travels at 340 m/s in still air, and you stand still. Enter [frequency in Hz you hear while it approaches, frequency while it moves away, frequency 2 s later while it is still approaching at the same speed].',
    picture: 'Draw wavefronts bunched up in front of the source and spread out behind it.',
    principle: 'A moving source shortens the wavelength ahead of it: f′ = f v/(v − v_s) approaching, f v/(v + v_s) receding.',
    setup: 'Approach: 990 × 340/306. Away: 990 × 340/374.',
    check: 'The shift depends on velocity, not distance, so at constant speed it doesn’t change as the siren gets closer.',
    explanation: 'Approaching: 990 × 340/306 = 1100 Hz. Receding: 990 × 340/374 = 900 Hz. Two seconds later, still approaching at 34 m/s, it is still 1100 Hz; the drop comes only as it passes.',
    mistake: [[1100, 900, 1200], 'phys.doppler-keeps-changing']
  }),
  coached('speaker-paths', 'wave-interference', 'wave-superpose', 'context', 'Find loud and quiet spots between two speakers', [250, 0, 1], {
    prompt: 'Two speakers play the same tone in step, with wavelength 0.5 m. You stand 3.00 m from one and 3.25 m from the other, then move to a spot 3.00 m from one and 3.50 m from the other. Enter [path difference at the first spot in mm, 1 for loud or 0 for quiet at the first spot, 1 or 0 at the second spot].',
    picture: 'Two paths from two sources to you; what matters is how much longer one path is.',
    principle: 'Waves that left in step arrive in step if the path difference is a whole number of wavelengths, and opposite if it is an odd number of half-wavelengths.',
    setup: 'Difference ÷ λ: 0.25/0.5 and 0.5/0.5.',
    check: 'The tone is the same at both spots; only its loudness differs.',
    explanation: 'First spot: 250 mm = half a wavelength, so the waves arrive opposite and cancel: quiet. Second spot: 500 mm = one wavelength, so they reinforce: loud.'
  }),
  coached('node-spacing', 'wave-interference', 'wave-nodes', 'context', 'Measure a wave speed from node spacing', [60, 60], {
    prompt: 'A string driven at 100 Hz shows a standing wave whose nodes are 30 cm apart. Enter [wavelength in cm, wave speed in m/s].',
    picture: 'Sketch the loops; each loop spans from one node to the next.',
    principle: 'Adjacent nodes are half a wavelength apart. Then v = fλ.',
    setup: 'λ = 2 × 30 cm. v = 100 × 0.6.',
    check: 'If you used 30 cm as the wavelength, the speed would come out half as large.',
    explanation: 'Two adjacent nodes bound one loop, which is half a wavelength, so λ = 60 cm and v = 100 × 0.6 = 60 m/s. Check: the period 0.01 s times 60 m/s is one wavelength.',
    mistake: [[30, 30], null]
  }),
  coached('beat-tuning', 'wave-interference', 'wave-sound', 'challenge', 'Decide which way a string is out of tune', [224, 2], {
    prompt: 'A guitar string beats 4 times per second against a 220 Hz tuning fork. Tightening the string slightly makes the beats faster. Enter [the string’s frequency in Hz before tightening, the beat frequency in Hz if the string were instead tuned to 222 Hz].',
    picture: 'Two candidate frequencies give 4 beats: 216 Hz and 224 Hz.',
    principle: 'Tightening raises the frequency. Beats speed up only if the string moves further from 220 Hz.',
    setup: 'Raising 216 Hz would slow the beats; raising 224 Hz would speed them up.',
    check: 'To tune it you must loosen it, and the beats should slow as you go.',
    explanation: 'Faster beats on tightening mean the string was already above 220 Hz: 224 Hz. At 222 Hz the beats would be 2 per second.',
    mistake: [[216, 2], null]
  })
]

export const oscillatorsSet = [
  coached('spring-period', 'oscillators', 'shm-ode', 'warmup', 'Read a spring’s frequency, period and top speed', [20, 314, 50], {
    prompt: 'A block of mass 0.5 kg hangs on a spring of stiffness 200 N/m and oscillates with amplitude 2.5 cm. Enter [angular frequency in rad/s, period in ms rounded to a whole number, maximum speed in cm/s].',
    picture: 'Sketch the block at its two extremes and at the middle. The speed is greatest at the middle.',
    principle: 'x″ = −(k/m)x, so ω₀ = √(k/m). The period is 2π/ω₀, and the maximum speed is Aω₀.',
    setup: 'ω₀ = √(200/0.5). T = 2π/ω₀. v_max = Aω₀ with A = 0.025 m.',
    check: 'ω₀ = 20 rad/s means the period is a little over 0.3 s. The speed is amplitude times ω₀.',
    explanation: 'ω₀ = √400 = 20 rad/s. T = 2π/20 = 0.314 s = 314 ms. v_max = 0.025 × 20 = 0.5 m/s = 50 cm/s.',
    mistake: [[20, 50, 50], null]
  }),
  coached('start-conditions', 'oscillators', 'shm-ode', 'standard', 'Find the amplitude from a start that is not at rest', [50, 50, 5], {
    prompt: 'A 1 kg block on a 100 N/m spring is displaced 3 cm from its rest position and pushed along the spring at 0.4 m/s. Enter [amplitude in mm, maximum speed in cm/s, maximum acceleration in m/s²].',
    picture: 'Draw the (x, v/ω₀) plane. The starting point is one corner of a right triangle, and the amplitude is its hypotenuse.',
    principle: 'The motion is x = A cos(ω₀t + φ). Position and velocity at t = 0 fix A = √(x₀² + (v₀/ω₀)²).',
    setup: 'ω₀ = √(100/1) = 10 rad/s. A = √(0.03² + 0.04²). v_max = Aω₀ and a_max = Aω₀².',
    check: 'The energy ½mv₀² + ½kx₀² = 0.08 + 0.045 = 0.125 J should equal ½kA². Does it?',
    explanation: 'ω₀ = 10 rad/s. A = √(0.0009 + 0.0016) = 0.05 m = 50 mm. v_max = 0.05 × 10 = 0.5 m/s = 50 cm/s. a_max = 0.05 × 100 = 5 m/s². Check: ½ × 100 × 0.0025 = 0.125 J.',
    mistake: [[30, 30, 3], null]
  }),
  coached('turning-points', 'oscillators', 'shm-ode', 'standard', 'Use energy to find the speed part-way through a swing', [1000, 60, 4], {
    prompt: 'A 2 kg mass on a 50 N/m spring oscillates with amplitude 0.20 m. Enter [total energy in mJ, speed in cm/s when it is 0.16 m from the rest position, magnitude of its acceleration in m/s² at that point].',
    picture: 'Mark the rest position, the turning point at 0.20 m and the point at 0.16 m between them.',
    principle: 'The energy ½mv² + ½kx² is constant and equals ½kA². Acceleration is (k/m)x in size.',
    setup: 'E = ½kA². v = ω₀√(A² − x²) with ω₀ = √(k/m) = 5 rad/s. a = ω₀²x.',
    check: 'At x = A the speed should be zero and at x = 0 it should be Aω₀. Does your v lie between?',
    explanation: 'E = ½ × 50 × 0.04 = 1 J = 1000 mJ. ω₀ = 5 rad/s, so v = 5√(0.04 − 0.0256) = 5 × 0.12 = 0.6 m/s = 60 cm/s. a = 25 × 0.16 = 4 m/s².',
    mistake: [[1000, 100, 4], null]
  }),
  coached('scale-the-spring', 'oscillators', 'shm-ode', 'two', 'Change the mass and the amplitude together', [628, 30, 90], {
    prompt: 'A 0.5 kg block on a 200 N/m spring oscillates with amplitude 1 cm. The block is replaced by a 2 kg one and the amplitude is made 3 cm. Enter [new period in ms rounded to a whole number, new maximum speed in cm/s, new total energy in mJ].',
    picture: 'List the old and new values of m and A side by side. The spring does not change.',
    principle: 'The period depends on m and k only. The speed depends on A and ω₀. The energy depends on k and A only.',
    setup: 'ω₀ = √(200/2) = 10 rad/s. T = 2π/ω₀. v_max = Aω₀ with A = 0.03 m. E = ½kA².',
    check: 'The period should have grown by √4 = 2 compared with the old 314 ms, and not by any factor from the amplitude.',
    explanation: 'ω₀ = 10 rad/s, so T = 0.628 s = 628 ms. v_max = 0.03 × 10 = 0.3 m/s = 30 cm/s. E = ½ × 200 × 0.0009 = 0.09 J = 90 mJ.',
    mistake: [[942, 30, 90], 'phys.period-grows-with-amplitude']
  }),
  coached('suspension', 'oscillators', 'damped-motion', 'context', 'Size a shock absorber', [10, 2000, 2], {
    prompt: 'A car body of effective mass 100 kg rides on a spring of stiffness 10 000 N/m with a shock absorber of coefficient c. Enter [undamped angular frequency in rad/s, damping coefficient in kg/s for critical damping, quality factor Q when c = 500 kg/s].',
    picture: 'Draw the displacement against time for a bump. Critical damping returns to rest fastest without overshooting.',
    principle: 'Critical damping is c² = 4mk. The quality factor is Q = mω₀/c.',
    setup: 'ω₀ = √(k/m). c_crit = 2√(mk). Q = mω₀/c with c = 500.',
    check: 'A damper below the critical value overshoots. At c = 500 the quality factor should come out above 1/2.',
    explanation: 'ω₀ = √(10000/100) = 10 rad/s. c_crit = 2√(100 × 10000) = 2000 kg/s. Q = 100 × 10 / 500 = 2, so the car body overshoots and rings a little.',
    mistake: [[10, 1000, 2], 'phys.more-damping-settles-faster']
  }),
  coached('motor-on-bench', 'oscillators', 'driven-resonance', 'context', 'Predict the vibration of a driven machine', [20, 53, 12], {
    prompt: 'A 1 kg machine on springs of total stiffness 100 N/m has a damper with c = 6 kg/s. A motor applies a 12 N force oscillating at 8 rad/s. Enter [steady vibration amplitude in cm, phase lag of the motion behind the force in degrees rounded to a whole number, static deflection F/k in cm].',
    picture: 'Draw the resonance curve with the natural frequency at 10 rad/s and mark the drive at 8 rad/s.',
    principle: 'The steady response is A = F/√((k − mω²)² + (cω)²), with tan δ = cω/(k − mω²).',
    setup: 'k − mω² = 100 − 64 = 36. cω = 6 × 8 = 48. Then A = 12/√(36² + 48²).',
    check: 'The amplitude should exceed the static deflection F/k because the drive is close to resonance.',
    explanation: '√(36² + 48²) = 60, so A = 12/60 = 0.2 m = 20 cm. δ = atan(48/36) = 53°. The static deflection is 12/100 = 0.12 m = 12 cm, so the motion is amplified by 20/12 = 1.7.',
    mistake: [[33, 53, 12], 'phys.driven-uses-natural-frequency']
  }),
  coached('over-the-top', 'oscillators', 'pendulum-limits', 'challenge', 'Find the launch speed that sends a pendulum over the top', [4, 10, 5], {
    prompt: 'A pendulum has a light rod of length 2.5 m and g = 10 m/s². Starting at the bottom, how fast must the bob move to just reach the top? Enter [minimum angular speed at the bottom in rad/s, minimum bob speed at the bottom in m/s, height gained in m].',
    picture: 'Mark the bottom and the top of the circle and the height between them.',
    principle: 'Energy is conserved. Reaching the top needs ½v² = g × (2L), so the bob rises 2L and the separatrix launch speed is 2√(gL).',
    setup: 'Height gained = 2L. v = √(4gL). The angular speed is v/L, which equals 2√(g/L).',
    check: 'The angular speed should equal 2√(g/L) = 2√4 = 4 rad/s.',
    explanation: 'The height gained is 2 × 2.5 = 5 m. v = √(4 × 10 × 2.5) = 10 m/s. The angular speed is 10/2.5 = 4 rad/s, matching 2√(g/L).',
    mistake: [[4, 7, 5], null]
  }),
  coached('big-swing-period', 'oscillators', 'pendulum-limits', 'challenge', 'Estimate how much longer a big swing takes', [3142, 3357, 215], {
    prompt: 'A pendulum of length 2.5 m on a planet with g = 10 m/s² is released from rest at 60° (1.0472 rad). Use the first correction T ≈ T₀(1 + θ₀²/16). Enter [small-angle period T₀ in ms rounded to a whole number, corrected period in ms rounded to a whole number, extra time in ms].',
    picture: 'Sketch the potential well. Mark where it flattens compared with a parabola.',
    principle: 'sin θ < θ at large angles, so the restoring force is weaker than a spring’s and the period grows by about θ₀²/16.',
    setup: 'T₀ = 2π√(L/g). The factor is 1 + 1.0472²/16 = 1.0685. The extra is T − T₀.',
    check: 'The corrected period must exceed T₀, and the series factor at 60° agrees with the full integration to about 0.5 %.',
    explanation: 'T₀ = 2π√(0.25) = π = 3.1416 s = 3142 ms. The factor is 1 + 1.0966/16 = 1.0685, so T = 3357 ms, which is 215 ms longer.',
    mistake: [[3142, 3142, 0], 'phys.pendulum-period-fixed']
  })
]

export const oscillatorsCode = [
  { ...codingTask('physics-code-driven-amplitude', 'physics-oscillators', 'physics-driven-resonance', 'independent', 'Compute the steady amplitude of a driven oscillator',
    'Finish driven_amplitude(m, k, c, F, w). A mass m (kg) on a spring k (N/m) with damping c (kg/s) is driven by a force F cos(wt), with F in newtons and w in rad/s. Return the steady vibration amplitude in metres. If there is no damping and the drive is exactly at the natural frequency, the amplitude is not finite: return None.',
    'def driven_amplitude(m, k, c, F, w):\n    return F / abs(k - m * w * w)',
    'import math\n\ndef driven_amplitude(m, k, c, F, w):\n    denominator = math.sqrt((k - m * w * w) ** 2 + (c * w) ** 2)\n    if denominator == 0:\n        return None\n    return F / denominator',
    [['driven_amplitude', [1, 100, 6, 12, 8], 0.2, 'Near resonance with damping', 'The two terms are 36 and 48, so the square root is 60 and 12/60 = 0.2 m.'],
     ['driven_amplitude', [1, 100, 2, 1, 10], 0.05, 'Exactly at resonance', 'The spring term vanishes and the damper alone limits the motion: F/(cω) = 1/20.'],
     ['driven_amplitude', [2, 50, 0, 10, 0], 0.2, 'A steady push', 'With w = 0 the amplitude is the static deflection F/k.'],
     ['driven_amplitude', [1, 100, 0, 1, 10], null, 'No damping at resonance', 'The amplitude is not finite, so the function returns None rather than dividing by zero.']],
    ['The amplitude is F divided by the square root of two squares added together: one from the spring and mass, one from the damper.', 'Test the case where the denominator is zero before you divide.'],
    'The two terms under the root add as squares because the spring-and-mass force and the damper force are a quarter cycle apart. The damper is what keeps the resonant peak finite.'), optional: true, rung: 'two', level: 'core' }
]

const wavesCodeBase = [
  { ...codingTask('physics-code-epicentre', 'physics-wave-motion', 'physics-wave-travel', 'independent', 'Locate an earthquake from a wave delay',
    'Finish distance(vp, vs, delay). P waves travel at vp and S waves at vs (km/s, with vp > vs) through the same rock, and the S waves arrive delay seconds after the P waves. Return the distance in km. If the two speeds are equal, the delay cannot locate anything: return None.',
    'def distance(vp, vs, delay):\n    return delay * (vp - vs)',
    'def distance(vp, vs, delay):\n    if vp == vs:\n        return None\n    return delay * vp * vs / (vp - vs)',
    [['distance', [6, 4, 10], 120, 'Typical crust', 'd/4 − d/6 = 10 gives 120 km.'],
     ['distance', [8, 4, 5], 40, 'Faster P waves', 'd/4 − d/8 = 5 gives 40 km.'],
     ['distance', [4, 4, 3], null, 'Equal speeds', 'With equal speeds the waves arrive together for every distance, so a delay is impossible to use.']],
    ['Write each travel time as distance over speed, then subtract.', 'Solve d/vs − d/vp = delay for d.'],
    'Two waves with different speeds act as a ruler. If their speeds matched, the ruler would have no markings.'), optional: true, level: 'foundation', rung: 'two' },
  { ...codingTask('physics-code-superpose', 'physics-wave-interference', 'physics-wave-superpose', 'independent', 'Add two sampled pulses',
    'Finish superpose(a, b, shift). a and b list displacements (mm) at equally spaced points; b starts shift points to the right of a’s first point. Return the combined displacements from a’s first point to the last point either pulse reaches. Add signed values point by point.',
    'def superpose(a, b, shift):\n    result = a[:]\n    for i, value in enumerate(b):\n        j = i + shift\n        if j < len(result):\n            result[j] = max(result[j], value)\n    return result',
    'def superpose(a, b, shift):\n    result = [0] * max(len(a), shift + len(b))\n    for i, value in enumerate(a):\n        result[i] += value\n    for i, value in enumerate(b):\n        result[i + shift] += value\n    return result',
    [['superpose', [[1, 2, 1], [-1, -2, -1], 0], [0, 0, 0], 'Exact cancellation', 'Opposite pulses fully overlapping give a flat string for that instant.'],
     ['superpose', [[1, 2, 1], [1, 1], 1], [1, 3, 2], 'Partial overlap', 'Only the overlapping points add; the bigger value does not simply win.'],
     ['superpose', [[0, 3], [2], 3], [0, 3, 0, 2], 'No overlap yet', 'The combined list must reach the far edge of the second pulse.']],
    ['Make the result list long enough for both pulses first.', 'Add, with signs, rather than keeping the larger value.'],
    'Superposition is addition point by point. A flat result does not mean the pulses are gone.'), optional: true, level: 'foundation', rung: 'standard' }
]

export const wavesCode = [...wavesCodeBase, ...oscillatorsCode]
export const wavesProblems = [...waveMotionSet, ...oscillatorsSet.map(task => ({ ...task, level: 'core' })), ...interferenceSet]
