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

export const coupledSet = [
  coached('pair-frequencies', 'coupled-oscillators', 'two-masses', 'warmup', 'Find both mode frequencies of a coupled pair', [10, 20, 314], {
    prompt: 'Two 2 kg blocks are each held by a 200 N/m wall spring and joined by a 300 N/m spring. Enter [angular frequency of the mode in which they move together in rad/s, angular frequency of the mode in which they move in opposition in rad/s, period of the opposed mode in ms rounded to a whole number].',
    picture: 'Sketch the blocks between the walls. In the first pattern both arrows point the same way, in the second they point opposite ways.',
    principle: 'Moving together leaves the coupling spring unstretched. Moving in opposition stretches it by twice a block’s displacement, so it acts with twice its stiffness on each block.',
    setup: 'ω₁² = k/m. ω₂² = (k + 2κ)/m. Period = 2π/ω.',
    check: 'The opposed mode must be the faster one, since the coupling spring adds a restoring force.',
    explanation: 'ω₁ = √(200/2) = 10 rad/s. ω₂ = √((200 + 600)/2) = 20 rad/s. The opposed period is 2π/20 = 0.314 s = 314 ms.',
    mistake: [[10, 10, 628], 'phys.coupled-keeps-own-frequency']
  }),
  coached('in-phase-release', 'coupled-oscillators', 'two-masses', 'standard', 'Pull both blocks the same way', [10, 0, 10], {
    prompt: 'Two 1 kg blocks on 100 N/m wall springs are joined by a 50 N/m spring. Both are pulled 1 cm to the right and released from rest. Enter [angular frequency of the motion in rad/s, force on each block from the coupling spring at the moment of release in mN as a whole number, amplitude of the right block in mm].',
    picture: 'Both blocks sit 1 cm to the right of their rest positions, with the coupling spring at its natural length.',
    principle: 'The start is the in-phase pattern alone, so only the in-phase mode is excited. It never stretches the coupling spring.',
    setup: 'ω = √(k/m) for the in-phase mode. The coupling spring’s length is x₂ − x₁ + natural length.',
    check: 'A single frequency means the blocks keep their pattern. The coupling spring does nothing in this pattern, so the answer should not contain κ.',
    explanation: 'The blocks move together, so the coupling spring is never stretched and exerts no force: 0 mN. Each block behaves like a 1 kg mass on a 100 N/m spring: ω = 10 rad/s, amplitude 10 mm.',
    mistake: [[14, 0, 10], null]
  }),
  coached('beat-clock', 'coupled-oscillators', 'two-masses', 'two', 'Time the energy transfer between two coupled blocks', [12, 1571, 3142], {
    prompt: 'Two 1 kg blocks on 100 N/m wall springs are joined by a 22 N/m spring, and only the left block is pulled and released. Enter [angular frequency of the faster mode in rad/s, time in ms for the energy to pass from the left block to the right block, rounded to a whole number, time in ms for it to return to the left block, rounded to a whole number].',
    picture: 'Sketch the two blocks’ swing sizes against time: one shrinks while the other grows, then they swap back.',
    principle: 'The motion is a sum of modes at ω₁ and ω₂. The swing sizes follow the slow envelope with angular frequency Δω = ω₂ − ω₁. Energy passes across after π/Δω and returns after 2π/Δω.',
    setup: 'ω₂ = √((k + 2κ)/m) = √144. Δω = ω₂ − ω₁. t = π/Δω.',
    check: 'A larger coupling should shorten the transfer time. If κ → 0, Δω → 0 and the time becomes very long.',
    explanation: 'ω₁ = 10 and ω₂ = √(100 + 44) = 12 rad/s, so Δω = 2 rad/s. The energy passes across after π/2 = 1.571 s = 1571 ms and is back after 2π/2 = 3.142 s = 3142 ms.',
    mistake: [[12, 3142, 6283], null]
  }),
  coached('heavy-pulled', 'coupled-oscillators', 'mode-expansion', 'standard', 'Split a pull of the heavy block into modes', [20, -10, 180], {
    prompt: 'Blocks of 1 kg and 2 kg have M = diag(1, 2) kg and K = [[300, −200], [−200, 400]] N/m, with modes φ₁ = (1, 1) and φ₂ = (2, −1). The 2 kg block is pulled 3 cm and the 1 kg block stays at rest. Both are released from rest. Enter [amplitude of mode 1 in mm, amplitude of mode 2 in mm (a negative number if reversed), total energy in mJ].',
    picture: 'Write the start as the column (0, 0.03) and the modes as columns. Check by eye that no multiple of one mode gives the start.',
    principle: 'The amplitudes are cᵢ = ⟨φᵢ, x₀⟩/⟨φᵢ, φᵢ⟩ with ⟨a, b⟩ = aᵀM b. The energy is ½ x₀ᵀK x₀, and also Σ ½ ωᵢ² cᵢ² ⟨φᵢ, φᵢ⟩.',
    setup: '⟨φ₁, x₀⟩ = 2 × 1 × 0.03 and ⟨φ₁, φ₁⟩ = 3. ⟨φ₂, x₀⟩ = 2 × (−1) × 0.03 and ⟨φ₂, φ₂⟩ = 6. Energy = ½ × 400 × 0.03².',
    check: 'Rebuild: 0.02 (1, 1) − 0.01 (2, −1) = (0, 0.03). The mode energies 60 mJ and 120 mJ add to the total.',
    explanation: 'c₁ = 0.06/3 = 0.02 m = 20 mm. c₂ = −0.06/6 = −0.01 m = −10 mm. The energy is ½ × 400 × 0.0009 = 0.18 J = 180 mJ. In modes: ½ × 100 × 0.02² × 3 = 60 mJ and ½ × 400 × 0.01² × 6 = 120 mJ, which add to 180 mJ.',
    mistake: [[15, -6, 180], 'phys.mode-plain-dot']
  }),
  coached('struck-block', 'coupled-oscillators', 'mode-expansion', 'challenge', 'Strike the light block and find the mode amplitudes', [20, 10, 180], {
    prompt: 'The same system (M = diag(1, 2) kg, modes (1, 1) at 10 rad/s and (2, −1) at 20 rad/s) is at rest at equilibrium when the 1 kg block is struck, giving it a velocity of 0.6 m/s. Enter [displacement amplitude of mode 1 in mm, displacement amplitude of mode 2 in mm, total kinetic energy just after the strike in mJ].',
    picture: 'The start has no displacement and one nonzero velocity. Each mode is then a sine, not a cosine.',
    principle: 'Each mode oscillates as sᵢ sin ωᵢt, with sᵢ = ⟨φᵢ, v₀⟩/(ωᵢ ⟨φᵢ, φᵢ⟩). The total kinetic energy at the strike is ½ v₀ᵀM v₀.',
    setup: '⟨φ₁, v₀⟩ = 1 × 1 × 0.6. ⟨φ₂, v₀⟩ = 1 × 2 × 0.6. Divide by ωᵢ ⟨φᵢ, φᵢ⟩ with ⟨φ₁, φ₁⟩ = 3 and ⟨φ₂, φ₂⟩ = 6.',
    check: 'The mode energies ½ ωᵢ² sᵢ² ⟨φᵢ, φᵢ⟩ are 60 mJ and 120 mJ, which add to the kinetic energy at the strike.',
    explanation: 's₁ = 0.6/(10 × 3) = 0.02 m = 20 mm. s₂ = 1.2/(20 × 6) = 0.01 m = 10 mm. The kinetic energy is ½ × 1 × 0.36 = 0.18 J = 180 mJ, and the modes hold ½ × 100 × 0.02² × 3 = 60 mJ and ½ × 400 × 0.01² × 6 = 120 mJ.',
    mistake: [[30, 12, 180], 'phys.mode-plain-dot']
  }),
  coached('struck-middle', 'coupled-oscillators', 'molecule-modes', 'context', 'Strike the middle atom of a free molecule', [20, 20, 0], {
    prompt: 'A linear molecule has end atoms of 2 kg, a middle atom of 1 kg and two 50 N/m springs, with modes (1, 0, −1), (1, −4, 1) and (1, 1, 1). The middle atom is struck, so it moves at 1 m/s and the end atoms start at rest. Enter [speed of the centre of mass in cm/s, percentage of the kinetic energy that goes into the translation mode, percentage that goes into the symmetric stretch (1, 0, −1)].',
    picture: 'Draw the three atoms with one arrow on the middle atom. Ask which of the three mode shapes the arrow has any share of.',
    principle: 'The centre-of-mass velocity is Σ mᵢvᵢ/Σ mᵢ, and the translation mode carries ½ (Σ mᵢ) v_cm². The symmetric stretch needs the end atoms to move, and by symmetry the middle atom does not couple to it.',
    setup: 'v_cm = 1 × 1/(2 + 1 + 2). The total kinetic energy is ½ × 1 × 1². ⟨φ₁, v₀⟩ = 2 × 1 × 0 + 1 × 0 × 1 + 2 × (−1) × 0.',
    check: 'The three shares must add to 100 %. The asymmetric stretch gets what is left: 80 %.',
    explanation: 'v_cm = 1/5 = 0.2 m/s = 20 cm/s. The translation mode holds ½ × 5 × 0.04 = 0.1 J out of 0.5 J, which is 20 %. The translation mode has zero frequency, so it moves steadily as φ(c + bt) with b = ⟨φ, v₀⟩/⟨φ, φ⟩ = 1/5 = 0.2 m/s, with no sine to fit. The symmetric stretch has ⟨φ₁, v₀⟩ = 0, so it gets 0 %. The remaining 80 % goes into the asymmetric stretch.',
    mistake: [[0, 0, 0], 'phys.free-body-all-modes-vibrate']
  }),
  coached('five-bead-chain', 'coupled-oscillators', 'chain-limit', 'context', 'Compare a five-bead chain with the string model', [20, 40, 36], {
    prompt: 'Five equal beads sit between two walls, joined by six identical springs, with k/m = 400 s⁻². Enter [angular frequency of mode 2 in rad/s, the highest frequency any mode of any longer chain could have in rad/s, percentage by which the string formula nπ√(k/m)/(N + 1) overestimates mode 5, rounded to a whole number].',
    picture: 'Mode 2 has one node in the middle. Mode 5 has neighbouring beads moving in opposition, almost the fastest pattern a chain can have.',
    principle: 'ωₙ = 2√(k/m) sin(nπ/(2(N + 1))). The string law replaces the sine by its argument, which is exact only for small arguments.',
    setup: '√(k/m) = 20. Mode 2: 40 sin 30°. Ceiling: 40. Mode 5: chain 40 sin 75°, string 5π × 20/6.',
    check: 'The string value for mode 5 (52.4 rad/s) is above the ceiling of 40, which no real chain mode can reach.',
    explanation: 'Mode 2: 2 × 20 × sin 30° = 20 rad/s. The ceiling is 2√(k/m) = 40 rad/s. Mode 5 is 40 sin 75° = 38.6 rad/s in the chain and 5π × 20/6 = 52.4 rad/s in the string formula, which is 35.5 %, or 36 % to a whole number, too high.',
    mistake: [[20, 40, 0], 'phys.chain-harmonics-exact']
  }),
  coached('crystal-row', 'coupled-oscillators', 'chain-limit', 'challenge', 'Read a crystal’s sound speed and cutoff from a chain model', [4, 5000, 5], {
    prompt: 'A row of atoms of mass 4.0 × 10⁻²⁶ kg is spaced 0.25 nm apart and joined by springs of stiffness 16 N/m. Enter [the highest frequency a vibration can have, in units of 10¹³ rad/s, the speed of long-wavelength waves in m/s, the shortest wavelength a vibration can have in tenths of a nanometre].',
    picture: 'The fastest vibration has neighbouring atoms moving in opposition, so one wavelength spans two atoms.',
    principle: 'The ceiling is 2√(k/m). Long waves travel at v = a√(k/m), the string law with the spacing a. The shortest wavelength is 2a.',
    setup: 'k/m = 16/(4 × 10⁻²⁶) = 4 × 10²⁶ s⁻², so √(k/m) = 2 × 10¹³ s⁻¹. Then the ceiling is 2 × that and v = 0.25 × 10⁻⁹ × 2 × 10¹³.',
    check: 'A speed of 5 km/s is typical of sound in a solid metal, a useful sanity check on the model.',
    explanation: '√(k/m) = 2 × 10¹³ s⁻¹. The ceiling is 2 × 2 × 10¹³ = 4 × 10¹³ rad/s. The sound speed is 0.25 × 10⁻⁹ × 2 × 10¹³ = 5000 m/s. The shortest wavelength is 2 × 0.25 = 0.5 nm = 5 tenths of a nanometre.',
    mistake: [[2, 5000, 5], null]
  })
]

export const coupledCode = [
  { ...codingTask('physics-code-mode-amplitudes', 'physics-coupled-oscillators', 'physics-mode-expansion', 'independent', 'Project a start onto normal modes',
    'Finish mode_amplitudes(masses, modes, x0). masses lists the mass of each block, modes is a list of mode shapes (each a list with one entry per block) and x0 is the starting displacement of each block. Return the list of amplitudes c, one per mode, from the mass-weighted projection. If a mode shape is all zeros, return None.',
    'def mode_amplitudes(masses, modes, x0):\n    result = []\n    for phi in modes:\n        top = sum(p * x for p, x in zip(phi, x0))\n        bottom = sum(p * p for p in phi)\n        result.append(top / bottom)\n    return result',
    'def mode_amplitudes(masses, modes, x0):\n    result = []\n    for phi in modes:\n        bottom = sum(m * p * p for m, p in zip(masses, phi))\n        if bottom == 0:\n            return None\n        top = sum(m * p * x for m, p, x in zip(masses, phi, x0))\n        result.append(top / bottom)\n    return result',
    [['mode_amplitudes', [[1, 2], [[1, 1], [2, -1]], [0.03, 0]], [0.01, 0.01], 'Unequal masses', 'The modes are perpendicular only in the mass-weighted product: 0.03/3 and 0.06/6.'],
     ['mode_amplitudes', [[2, 1, 2], [[1, 0, -1], [1, -4, 1], [1, 1, 1]], [0.01, 0, 0]], [0.005, 0.001, 0.004], 'A free molecule', 'The three amplitudes 0.02/4, 0.02/20 and 0.02/5 rebuild the pull on one end atom.'],
     ['mode_amplitudes', [[1, 1], [[1, 1], [1, -1]], [0.02, 0]], [0.01, 0.01], 'Equal masses', 'With equal masses the weighting changes nothing and the ordinary dot product also works.'],
     ['mode_amplitudes', [[1, 2], [[0, 0], [2, -1]], [0.03, 0]], null, 'A zero shape', 'An all-zero shape is not a mode, and dividing by its zero norm must not be attempted.']],
    ['Weight every product by the mass of the block it belongs to, both in the numerator and in the squared length.', 'Check for a zero squared length before dividing.'],
    'The mass matrix belongs in the projection because the kinetic energy defines the product in which the modes are perpendicular.'), optional: true, rung: 'two', level: 'core' }
]

export const waveEquationSet = [
  coached('wave-speed-tune', 'wave-equation', 'string-equation', 'warmup', 'Find a wave speed, a crossing time and a new tension', [60, 50, 720], {
    prompt: 'A string of 0.05 kg/m is stretched with a tension of 180 N. Enter [wave speed in m/s, time in ms for a pulse to cross 3 m of it, tension in N that would double the wave speed].',
    picture: 'One pulse moving along a stretched string, with its speed set by the string alone.',
    principle: 'c = √(T/μ). Time is distance over speed. Speed grows as the square root of tension.',
    setup: 'c = √(180/0.05). t = 3/c. To double √T, multiply T by 4.',
    check: 'Doubling the speed needs four times the tension, not twice.',
    explanation: 'c = √3600 = 60 m/s. A 3 m crossing takes 0.05 s = 50 ms. Twice the speed needs four times the tension: 720 N.',
    mistake: [[60, 50, 360], null]
  }),
  coached('split-release', 'wave-equation', 'string-equation', 'standard', 'Follow a bump released from rest', [4, 7, 4], {
    prompt: 'A bump 8 mm high is centred at x = 5 m on a very long string with c = 40 m/s, held still and released. Enter [height in mm of each pulse after they separate, position in m of the right-moving pulse at t = 0.05 s, distance in m between the two pulses at that time].',
    picture: 'Draw the string at t = 0 and at 0.05 s.',
    principle: 'From rest, y = [h(x − ct) + h(x + ct)]/2.',
    setup: 'Each pulse is half as high and moves c t from x = 5 m, in opposite directions.',
    check: 'The pulses move apart at twice the wave speed.',
    explanation: 'Each pulse is 4 mm. In 0.05 s each moves 2 m, so the right one is at 7 m and the left at 3 m: 4 m apart.',
    mistake: [[8, 7, 4], 'phys.released-shape-moves-one-way']
  }),
  coached('knot-echo', 'wave-equation', 'reflect-transmit', 'standard', 'Find the echo from a heavier string', [-6, 6, 75], {
    prompt: 'A 12 mm pulse travels along a string with c₁ = 30 m/s into one with c₂ = 10 m/s at the same tension. Enter [reflected height in mm (negative if inverted), transmitted height in mm, percentage of the energy that goes onward].',
    picture: 'Sketch the knot with the incoming pulse on the left, and ask whether the second string moves easily.',
    principle: 'r = (c₂ − c₁)/(c₂ + c₁), t = 2c₂/(c₁ + c₂), and the energy onward is (c₁/c₂) t².',
    setup: 'r = (10 − 30)/40 and t = 20/40.',
    check: 'A slower second string is heavier, so the echo is inverted. The energy fractions r² and (c₁/c₂)t² add to 1.',
    explanation: 'r = −0.5 gives −6 mm and t = 0.5 gives 6 mm. The energy onward is 3 × 0.25 = 0.75 = 75 %, and 25 % is reflected.',
    mistake: [[-6, 6, 25], null]
  }),
  coached('light-string-energy', 'wave-equation', 'reflect-transmit', 'two', 'Send a pulse from a heavy string to a light one', [4, 12, 75], {
    prompt: 'A string of 0.9 kg/m is tied to one of 0.1 kg/m under the same tension. An 8 mm pulse travels along the heavy string to the knot. Enter [reflected height in mm (negative if inverted), transmitted height in mm, percentage of the energy that goes onward].',
    picture: 'The light string is easy to move. Predict whether the pulse on it is taller or shorter than 8 mm.',
    principle: 'c = √(T/μ) gives the speed ratio. Then r, t and the energy onward (c₁/c₂) t².',
    setup: 'c₂/c₁ = √(0.9/0.1) = 3. r = (3 − 1)/(3 + 1) and t = 2 × 3/(1 + 3).',
    check: 'The energy reflected, r² = 25 %, and the energy onward must add to 100 %.',
    explanation: 'c₂ = 3c₁, so r = 1/2 (4 mm, same way up) and t = 3/2 (12 mm). The energy onward is (1/3)(9/4) = 0.75 = 75 %.',
    mistake: [[-4, 4, 25], 'phys.junction-pulse-cannot-grow']
  }),
  coached('pluck-silence', 'wave-equation', 'string-fourier', 'context', 'Find the missing harmonic of a plucked string', [5, 220, 1100], {
    prompt: 'A string 0.65 m long with wave speed 286 m/s is plucked 13 cm from one end. Enter [number of the lowest harmonic that is absent, frequency of the fundamental in Hz, frequency that the absent harmonic would have had in Hz].',
    picture: 'Mark the pluck point at one fifth of the length and ask which standing wave has a node there.',
    principle: 'Frequencies are n c/(2L). A mode with a node at the pluck point receives no share.',
    setup: 'p/L = 13/65 = 1/5. f₁ = 286/(2 × 0.65).',
    check: 'The absent harmonic’s frequency is n times the fundamental.',
    explanation: 'p = L/5, so sin(nπ/5) = 0 first for n = 5. f₁ = 286/1.3 = 220 Hz, and the absent fifth would be 1100 Hz.',
    mistake: [[0, 220, 0], 'phys.pluck-point-does-not-matter']
  }),
  coached('quarter-pluck', 'wave-equation', 'string-fourier', 'two', 'Compare the harmonics of a pluck at a quarter of the length', [35, 0, 50], {
    prompt: 'A string is plucked at one quarter of its length. Enter [amplitude of harmonic 2 as a percentage of harmonic 1, amplitude of harmonic 4 as a percentage of harmonic 1, energy of harmonic 2 as a percentage of the energy of harmonic 1], each rounded to a whole number.',
    picture: 'Sketch sin(2πx/L) and sin(4πx/L) and mark x = L/4 on each.',
    principle: 'bₙ is proportional to sin(nπp/L)/n². The energy of a mode is proportional to n² bₙ².',
    setup: 'b₂/b₁ = sin(π/2)/(4 sin(π/4)). E₂/E₁ = 4 (b₂/b₁)².',
    check: 'Harmonic 4 has a node at the pluck point.',
    explanation: 'b₂/b₁ = 1/(4 × 0.707) = 0.354, or 35 %. b₄ = 0. The energy ratio is 4 × 0.354² = 0.5, or 50 %.',
    mistake: [[35, 0, 13], null]
  }),
  coached('swell-forecast', 'wave-equation', 'dispersion', 'challenge', 'Forecast when swell arrives from its period', [306, 11, 38], {
    prompt: 'A buoy records deep-water swell with a period of 14 s from a storm 1500 km away. Take g = 9.8 m/s². Enter [wavelength in m, speed at which the energy travels in m/s, travel time in hours], each rounded to a whole number.',
    picture: 'One storm, many wavelengths, each arriving at its own time.',
    principle: 'For deep water ω² = gk, so λ = gT²/(2π), and the energy moves at half of λ/T.',
    setup: 'λ = 9.8 × 14²/(2π). v_g = λ/(2T). Time = distance/v_g.',
    check: 'About a day and a half for a distant storm is typical of swell.',
    explanation: 'λ = 9.8 × 196/(2π) = 306 m. The crests move at λ/T = 21.8 m/s and the energy at 10.9 m/s. 1500 km takes 38 hours.',
    mistake: [[306, 22, 19], 'phys.group-moves-with-crests']
  }),
  coached('chain-group', 'wave-equation', 'dispersion', 'challenge', 'Find how fast energy moves along a chain of masses', [200, 141, 0], {
    prompt: 'A long chain of masses spaced 2 cm apart has k/m = 10 000 s⁻². Enter [group speed of long waves in cm/s, group speed at a wavelength of four spacings in cm/s, group speed at a wavelength of two spacings in cm/s], whole numbers.',
    picture: 'At four spacings neighbouring masses are a quarter cycle apart; at two spacings they move in opposition.',
    principle: 'ω = 2√(k/m) sin(Ka/2), so v_g = a√(k/m) cos(Ka/2), with K = 2π/λ.',
    setup: 'a√(k/m) = 0.02 × 100 = 2 m/s. Ka = 2πa/λ is π/2 for four spacings and π for two.',
    check: 'The energy of the shortest wave cannot travel at all.',
    explanation: 'Long waves move at a√(k/m) = 200 cm/s. At four spacings Ka/2 = π/4, so v_g = 200 cos 45° = 141 cm/s. At two spacings cos(π/2) = 0.',
    mistake: [[200, 180, 127], 'phys.group-moves-with-crests']
  })
]

export const waveEquationCode = [
  { ...codingTask('physics-code-sine-coefficient', 'physics-wave-equation', 'physics-string-fourier', 'independent', 'Project a sampled shape onto a sine mode',
    'Finish sine_coefficient(samples, n). samples holds the heights y at N + 1 equally spaced points from one fixed end of a string to the other, so N = len(samples) − 1 and both ends are zero. Return bₙ = (2/N) Σ yᵢ sin(nπi/N). If n is not between 1 and N − 1, return None.',
    'import math\n\ndef sine_coefficient(samples, n):\n    total = sum(y * math.sin(n * math.pi * i / len(samples)) for i, y in enumerate(samples))\n    return 2 * total / len(samples)',
    'import math\n\ndef sine_coefficient(samples, n):\n    N = len(samples) - 1\n    if n < 1 or n > N - 1:\n        return None\n    total = sum(y * math.sin(n * math.pi * i / N) for i, y in enumerate(samples))\n    return 2 * total / N',
    [['sine_coefficient', [[0, 3, 0], 1], 3, 'One interior point', 'With N = 2 the only mode is sin(πi/2), and its coefficient is the middle height.'],
     ['sine_coefficient', [[0, 1, 2, 1, 0], 1], 1.7071067811865475, 'A triangle', 'The first mode carries most of a symmetric triangle: (1 + 4 + 1)/2 weighted by the sines.'],
     ['sine_coefficient', [[0, 1, 2, 1, 0], 3], -0.2928932188134524, 'A higher mode comes out reversed', 'Mode 3 is negative at the middle, where the triangle is highest, so its coefficient is negative.'],
     ['sine_coefficient', [[0, 1, 2, 1, 0], 4], null, 'No such mode', 'With N = 4 the samples can only hold modes 1 to 3.']],
    ['The number of intervals is one less than the number of samples.', 'Reject n outside 1 to N − 1 before adding.'],
    'On a grid the sine modes are perpendicular under the ordinary sum, so projecting recovers each amplitude exactly.'), optional: true, rung: 'two', level: 'core' }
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

export const wavesCode = [...wavesCodeBase, ...oscillatorsCode, ...coupledCode, ...waveEquationCode]
export const wavesProblems = [...waveMotionSet, ...oscillatorsSet.map(task => ({ ...task, level: 'core' })), ...coupledSet.map(task => ({ ...task, level: 'core' })), ...interferenceSet, ...waveEquationSet.map(task => ({ ...task, level: 'core' }))]
