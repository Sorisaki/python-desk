import { predict, university } from './math-physics-cases.mjs'

// The history in each margin motivates a modelling decision. Numerical examples
// are our own experiments, not measurements attributed to the original authors.
export const dynamics = [
  {
    slug: 'stability', title: 'Equilibria, stability and the time to return',
    intro: 'An inlet delivers the same flow all afternoon. Will a small spill leave a permanent mark on the water level?',
    before: 'Recall the signed gap in the coasting boat problem and the tangent approximation. Draw height on a line with positive direction upward.',
    source: ['MIT 18.03SC · Phase Lines, examples 1 and 2', 'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/e56d0d4835f94e96d61d5182e4efc8d9_MIT18_03SCF11_s10_2text.pdf'],
    history: {
      title: 'When a better regulator made matters worse',
      text: 'In 1868 James Clerk Maxwell described a disconcerting possibility for a machine fitted with a speed governor. Adjust it to correct disturbances more vigorously and the machine could begin to jerk with growing oscillations. He classified disturbances by what happened after the machine was nudged. Try his question here. Could this tank, with height as its only state and an instantaneous outlet law, oscillate all by itself?',
      source: ['James Clerk Maxwell, On Governors (1868)', 'https://webhomes.maths.ed.ac.uk/~v1ranick/papers/maxwell1']
    },
    opening: ['A ruler and two buckets',
      'A transparent tank has straight sides. Mark a line on it, pour in two litres and the surface rises one centimetre. A tap delivers 4 litres per minute. A hole in the bottom lets water out faster when the tank is full. There is room above the highest level we will consider.',
      'Calibrate the outlet with a bucket. At depths of 1, 4 and 9 cm it delivers 2, 4 and 6 litres per minute. Assume the resulting square-root law holds while there is water. At which mark could you leave the tank unattended?',
      'Now picture the level at 4 cm. Dip out a little water and walk away. The inlet has no way to detect your intervention. Decide which of the two flows carries the information about the missing water.'],
    check: predict('After a small scoop, what does this model predict?', 1,
      ['The new level stays fixed', 'Measure the outflow at the shallower depth. Does it still match the tap?'],
      ['The level rises toward 4 cm from below', 'The shallower water drains more slowly. The surplus diminishes continuously as the level recovers.'],
      ['The level swings repeatedly through 4 cm', 'What would carry the level past balance? The outlet here responds immediately to the current depth.']),
    model: 'Draw the arrows before solving for time',
    reasoning: [
      'Balance volume over one short interval. Incoming volume minus outgoing volume must equal the volume of the new layer. If C is the number of litres per centimetre, then $C Δh ≈ (Q − k√h) Δt$. Shrink the interval while the flow varies continuously. This gives $C h′ = Q − k√h$. Every term now has units of litres per minute. The outlet coefficient k has units of litres per minute per square root of a centimetre.',
      'Before dividing by the right side, save the solution that would disappear in the division. At $hₑ = (Q/k)²$ the surface stays still. Here C = 2, Q = 4 and k = 2 in the stated units. At 1 cm the surplus of 2 litres per minute raises the surface at 1 cm/min. At 9 cm the same calculation gives −1 cm/min.',
      'Place a dot at 4 on the height line. Below it the arrows point up, above it they point down. This is a phase line. There is no time axis. Each arrow tells what a short piece of film would show if started at that mark. Both sides approach the dot, so the equilibrium attracts nearby starts.',
      'Could a rising solution overshoot? Near 4 the rate is smooth and each starting level admits a unique local trajectory, forward and backward in time. A trajectory arriving at 4 in finite time would have to coincide there with the one that had always been at 4. A valve with a delay or water with appreciable inertia would require more information than height alone.'
    ],
    worked: ['Double the storage per centimetre by fitting a wider tank with the same outlet. What moves on the phase line?', 'The balance point and all arrow directions stay fixed. The speed along each arrow halves. The time to travel between any two attainable levels doubles.'],
    sections: [
      {
        id: 'local-clock', title: 'Read the clock from the slope',
        prose: [
          'The arrows tell us where the level goes. To decide when to take the next reading, measure the slope of the rate curve. Let u be the signed excess above equilibrium. The large terms cancel before we approximate anything.',
          'For $h′ = f(h)$ the tangent at balance gives $u′ ≈ f′(hₑ)u$. In our tank $f′(hₑ) = −k/(2C√hₑ)$, or −0.25 per minute. A level 0.20 cm too high initially drops at about 0.05 cm/min. The negative slope is a restoring effect. Its reciprocal magnitude, four minutes, sets the local clock.',
          'The boat solution applies to the small gap. After four minutes about 37% of the original error remains. A bucketful tipped into an almost empty tank need not follow that law. At 1 cm the tangent predicts a rise of 0.75 cm/min while the outlet data give 1 cm/min. A sound local prediction can be a poor global model.'
        ],
        questions: [['If the inlet doubles, how do the equilibrium depth and local time constant change?', 'Depth grows by four to 16 cm. The outlet curve is flatter there, so the return takes twice as long locally. The time constant becomes 8 min, assuming the tank is tall enough.']]
      },
      {
        id: 'flat-rate', title: 'What survives when the slope vanishes?',
        prose: [
          'Imagine two controllers for a signed temperature error u, in scaled units. One gives $u′ = −u³$, the other $u′ = u³$. Both tangents at zero are flat. Draw the arrows anyway. The first law repairs errors of either sign and the second amplifies them.',
          'For the restoring case, differentiating $1/u²$ along a nonzero solution gives 2. Thus $u = u₀/√(1 + 2u₀²t)$. The sign stays fixed. Halving an already tiny error takes longer than halving a large one. There is no single exponential time constant.',
          'Back at the tank, shut off the tap. In our numerical units $h′ = −√h$. Until the tank empties, √h falls at half a unit per minute. A depth of 4 cm reaches zero in four minutes. Keep it there. Squaring the continuation of a negative square root would conjure water from an empty tank. The rate lacks a finite derivative at zero, so the earlier smoothness argument about arrival no longer applies.'
        ],
        questions: [['Does a zero slope by itself imply slow attraction?', 'No. The positive cubic pushes both signs away. For u′ = u², negative starts approach zero and positive starts leave it. Check both sides.']]
      }
    ],
    problem: 'Problems · Diagnose a drifting temperature',
    setting: ['A well mixed bath stores 600 J per kelvin. A 90 W heater runs continuously. The room stays at 20 °C. The bath loses 3 W for each kelvin above room temperature.'],
    questions: [
      ['What would you plot to distinguish constant power from a failing heater using temperature data alone, assuming the stated loss law?', 'Plot inferred heater power 600T′ + 3(T − 20) against time and look for departures from 90 W. Also plot the measured rate against temperature. The balance gives 600T′ = 90 − 3(T − 20). The expected slope is −0.005 per second and the zero is 50 °C. Different rates on repeated visits to one temperature suggest another changing input.'],
      ['At 40 °C, predict the initial rate and the time to reach 45 °C.', 'Heat arrives at a net 30 W, giving 0.05 K/s. The gap to 50 °C halves in 200 ln 2 seconds, about 139 s. The initial tangent alone would predict 100 s.'],
      ['A simulation alternates above and below 50 °C every 300 s. What experiment would separate a numerical error from an actual cycling heater?', 'Euler steps multiply the gap by 1 − 300/200 = −0.5. Repeat at 100 s and the multiplier becomes +0.5. Compare both with a thermometer sampled faster than the alleged cycle. A real delay can survive refinement, whereas the smooth one-state model cannot oscillate.']
    ]
  },

  {
    slug: 'damping', title: 'Damping and the evidence in a free decay',
    intro: 'A recording keeps oscillating after the ground goes quiet. Use a calibration trace to tell what belongs to the instrument.',
    before: 'Recall how displacement and velocity fix the cosine and sine coefficients. Time starts when the support stops moving.',
    source: university(1, '15-5-damped-oscillations', '§15.5, damped oscillations'),
    history: {
      title: 'A walkway above the seismographs',
      text: 'The Wiechert seismographs used air damping to restrain their own oscillations. A photograph of the seismograph room from around 1905 shows a suspended walkway so an observer could avoid stepping on the floor. The walkway and the damping solved different problems. One reduced an unwanted input. The other changed the instrument’s response to any input.',
      source: ['Steffen and colleagues, 111 years of earthquake recording in Göttingen, fig. 6', 'https://hgss.copernicus.org/articles/5/1/2014/hgss-5-1-2014.pdf']
    },
    opening: ['A trace after the disturbance',
      'Imagine an instrument with a mass suspended on a spring. The pen records displacement relative to the case. Bolt the case to a quiet bench, pull the mass 4 mm to the right and release it from rest. The next right-hand maximum is 2 mm at 2 s. The next is 1 mm at 4 s.',
      'Put a finger on the first crest and another on the second. The horizontal separation measures how long a cycle lasts. The vertical readings tell what fraction of the motion survives it. Each comparison eliminates something unknown. Subtract the times and you can forget the clock origin. Divide the heights and you can forget the pen magnification, provided its zero is correct.',
      'Assume a linear spring and a resistive force proportional to velocity. The ground stays still during this calibration.'],
    check: predict('How much mechanical energy remains at the second right-hand crest compared with the first?', 2,
      ['One half', 'Half the displacement remains. At a turning point use the dependence of spring energy on extension.'],
      ['None', 'The speed is zero at both crests. Where is the energy stored there?'],
      ['One quarter', 'At each crest the energy is entirely elastic. Squaring the height ratio removes the unknown stiffness.']),
    model: 'Extract two rates from the paper',
    reasoning: [
      'Let positive x point right from equilibrium. The spring contributes −kx and the damper −cv, so $mx″ + cx′ + kx = 0$. A position and a velocity fix the state. At the instant of release the damper exerts no force. A large damping coefficient can still matter a moment later, once the spring has built up some speed.',
      'Try an exponential because derivatives of it reproduce the same time dependence. Dividing by the common exponential and by mass gives $r² + 2γr + ω₀² = 0$, where $γ = c/(2m)$ and $ω₀² = k/m$. Completing the square gives $(r + γ)² = γ² − ω₀²$. To see what the shift buys, put $x = exp(−γt)y$. Two differentiations produce a term −2γy′ inside the common exponential. It cancels the +2γy′ from the damper and leaves $y″ + (ω₀² − γ²)y = 0$.',
      'For γ below ω₀ the roots are $−γ ± iω_d$ with $ω_d = √(ω₀² − γ²)$. The real part −γ sets a constant decay rate. The imaginary part sets the phase rate. After one period T_d the phase has advanced by 2π, so the oscillating factor repeats and $x(t + T_d) = exp(−γT_d)x(t)$. This cancels the unknown starting phase when we take the ratio of two positive crests. Adjacent positive crests are one full damped period apart even though the first crest need not coincide with the maximum of the cosine factor.',
      'Our two seconds give $ω_d = π$ rad/s. The heights give $exp(−2γ) = 1/2$, with time in seconds, hence γ ≈ 0.347 per second. Undo the shift to find $ω₀ = √(π² + γ²)$, about 3.16 rad/s. It is slightly faster than the observed ringing.',
      'The trace fixes c/m and k/m. It cannot tell you m alone. Multiplying all three coefficients by seven leaves every point of this free motion unchanged. A known static force and its measured displacement would determine k and remove that ambiguity.'
    ],
    worked: ['A technician uses two successive turns of opposite sign, +4 mm and about −2.83 mm, one second apart. Can those data describe the same experiment?', 'Yes. They span half a cycle. The magnitude ratio should be exp(−γ × 1 s) = 1/√2. Use the absolute heights for decay and double the time interval to recover the period.'],
    sections: [
      {
        id: 'fit-release', title: 'Fit the launch as well as the decay',
        prose: [
          'A tempting fit is $4 exp(−γt) cos(πt)$ in millimetres. It hits the listed heights but fails the release test. The multiplier is already shrinking at t = 0, so the fitted pen is travelling left at 4γ millimetres per second.',
          'Allow $x = exp(−γt)(a cos(ω_d t) + b sin(ω_d t))$. The initial slope is $−γa + ω_d b$. The two data fix $a = x₀$ and $b = (v₀ + γx₀)/ω_d$. For release from rest the sine term supplies exactly the upward slope that the exponential takes away.',
          'Differentiate the total energy and substitute the equation of motion. You get $E′ = v(mx″ + kx) = −cv²$. This tells you more than the crest ratio. Energy loss pauses at each turning point. A smooth exponential joining the crest energies misses those pauses.'
        ],
        questions: [['What would a flat energy trace midway between successive turns suggest?', 'For positive c and a moving mass, the predicted loss rate is strictly negative. Check whether the instrument is still driven, whether the signal resolves the loss, and whether the plotted energy includes both kinetic and elastic terms.']]
      },
      {
        id: 'critical-launch', title: 'A single crossing need not mean ringing',
        prose: [
          'At γ = ω₀ the roots coincide. Put $x = exp(−γt)y$ into the equation. The remaining equation is y″ = 0, so y can be a straight line. This recovers the second independent solution that two copies of the same exponential would miss.',
          'Take γ = 2 per second and x₀ = 3 mm. Then $x = (3 + (v₀ + 6)t) exp(−2t)$ with numerical values in mm and seconds. Release from rest and the bracket stays positive. Launch at −9 mm/s and it vanishes at one second. A straight line can cross once but cannot cross repeatedly.',
          'Above critical damping the two rates are real and negative. The slow rate is $−ω₀²/(γ + √(γ² − ω₀²))$. When γ is large its magnitude approaches k/c. A very strong damper makes a long, slow return. This is the first-order balance $cx′ ≈ −kx$ left after the rapid initial adjustment.'
        ],
        questions: [['Does a single crossing after an unknown push identify the damping regime?', 'No. Even an overdamped sum such as 2 exp(−3t) − exp(−t) starts positive and ends on the negative side. Repeated crossings in a free trace are much stronger evidence for complex roots.']]
      }
    ],
    problem: 'Problems · A sealed instrument',
    setting: ['A different sensor has successive positive turning heights of 9, 3 and 1 mm at times 0, 0.5 and 1 s. A static test displaces its mass by 2 mm under 0.40 N.'],
    questions: [
      ['Which readings would you keep to identify the three coefficients? Recover them.', 'The static test gives k = 200 N/m. Two crests give γ = 2 ln 3 per second and ω_d = 4π rad/s. Thus m = 200/((4π)² + (2 ln 3)²) ≈ 1.23 kg and c = 2mγ ≈ 5.40 kg/s. The third crest checks the ratio.'],
      ['Predict the energy dissipated between the first two crests without using the damping coefficient.', 'The change in stored energy is 100(0.009² − 0.003²) J = 0.0072 J. Both velocities vanish at the chosen endpoints.'],
      ['Another record gives 9, 5 and 1 mm at the same intervals. Why hesitate before fitting the same law?', 'The ratios 5/9 and 1/5 disagree, yet each drop is 4 mm. Check the displacement zero and consider sliding friction, which can remove a roughly fixed amplitude per cycle. Three peaks alone do not establish the cause.']
    ]
  },
  {
    slug: 'resonance', title: 'Forced motion, phase and resonance',
    intro: 'Two experimenters sweep the same driving frequency. One watches a ruler and the other watches a wattmeter. They disagree about the best setting.',
    before: 'Bring the free-decay model and the observation that a force transfers energy only through motion along its line of action.',
    source: university(1, '15-6-forced-oscillations', '§15.6, forced oscillations'),
    history: {
      title: 'Picking one note out of a sound',
      text: 'Hermann von Helmholtz could listen for one component of a complex sound by holding the small opening of a hollow resonator to his ear. Different resonators picked out different frequencies. When using resonance as a measuring tool, specify what responds. A pressure fluctuation at an ear, a displacement on a ruler and the energy taken from a source are different observations.',
      source: ['Whipple Museum, Cambridge · Helmholtz resonators as tools of analysis', 'https://www.whipplemuseum.cam.ac.uk/explore-whipple-collections/acoustics/hermann-von-helmholtz/helmholtz-resonators-tools-analysis']
    },
    opening: ['Who has found resonance?',
      'Move a spring balance very slowly to and fro, keeping the force within the same two marks. Its pointer travels a respectable distance, yet hardly any power is needed to overcome a viscous resistance. You can make the speed as small as you wish by taking longer over each stroke.',
      'Now imagine applying a sinusoidal force of fixed amplitude to a cart on a horizontal spring, with a viscous damper alongside. At each frequency wait for the free motion to die away. A ruler records the amplitude of the cart. An ideal meter measures the mean mechanical power supplied by the drive.',
      'At one setting the applied force is largest just as the cart passes through the middle going right. Half a cycle later both force and velocity point left. Sketch force and velocity for that cycle. Compare the work with a cycle in which the force is largest at the rightmost turn.'],
    check: predict('Compare three hypothetical sinusoidal records with identical velocity and force amplitudes and frequency. Which gives the greatest work per cycle?', 0,
      ['Force and velocity reach their positive maxima together', 'Then the force helps on both strokes. The product is positive except at the turns.'],
      ['Force and displacement peak together', 'On a return stroke this force takes back the work it did on the way out.'],
      ['Force peaks when velocity is most negative', 'The drive would absorb energy on both strokes.']),
    model: 'Account for the part of the force spent on each job',
    reasoning: [
      'Let $θ = ωt − δ$ and write the settled motion as $x = A cos θ$, with A positive. The drive is $F₀ cos(ωt)$. Why can we leave out the two launch data here? Subtract any two motions under this same drive and the forcing cancels. Their difference obeys the free equation and fades for positive damping. The launch determines that transient. A positive δ means the cart reaches its crest later than the drive. This convention makes δ a lag.',
      'Insert the motion in $mx″ + cx′ + kx = F₀ cos(ωt)$. Spring and inertia contribute $(k − mω²)A cos θ$. Viscous resistance requires $−cωA sin θ$, in phase with velocity. On the right, expand $cos(θ + δ)$. Matching the two coefficients gives',
      '$F₀ cos δ = (k − mω²)A$ and $F₀ sin δ = cωA$.',
      'Picture a right triangle with a horizontal leg that can point left. Squaring and adding gives $A = F₀/√((k − mω²)² + c²ω²)$. The leg signs give $δ = atan2(cω, k − mω²)$. For positive c and ω the lag grows from near zero to nearly half a cycle as the drive goes from very slow to very fast.',
      'Try the extremes. At rest the spring takes the entire force and A approaches F₀/k. At high frequency the mass barely travels, with A approaching F₀/(mω²). Acceleration then follows the drive and displacement points almost the opposite way. A plain inverse tangent can hide that reversal.'
    ],
    worked: ['Use m = 1 kg, k = 25 N/m, c = 6 kg/s and F₀ = 12 N. What happens at 5 rad/s?', 'The horizontal leg vanishes. All 12 N of force amplitude go into balancing resistance. Velocity amplitude is 12/6 = 2 m/s, so A = 2/5 = 0.40 m. The displacement lags by π/2. It crosses zero moving right at the force maximum.'],
    sections: [
      {
        id: 'power-peak', searchTerms: 'power peak', title: 'A wattmeter and a ruler',
        prose: [
          'Over a settled cycle the cart finishes with the same energy it had at the start. The mean power supplied must therefore be the mean loss $c⟨v²⟩ = cω²A²/2$. The half comes from averaging a squared sinusoid. In particular the mean of a product can be large even when both factors separately average to zero.',
          'For the velocity amplitude ωA, divide the denominator of A by ω to obtain $ωA = F₀/√((k/ω − mω)² + c²)$ for ω positive. The square can vanish. That proves speed and mean power peak at $ω₀ = √(k/m)$. At that frequency power is $F₀²/(2c)$.',
          'For displacement, minimise the original squared denominator. Write y = ω². Its derivative with respect to y is $2m(my − k) + c²$. The minimum occurs at $y = ω₀² − 2γ²$ if this is positive, with γ = c/(2m). Otherwise the greatest amplitude is the static deflection.',
          'Take the 1 kg cart with k = 25 N/m, c = 6 kg/s and a 12 N drive amplitude. The wattmeter peaks at 5 rad/s and reads 12 W. Here γ = 3 per second. The ruler peaks at √7 rad/s, where A = 0.50 m and power is only 5.25 W. Release the cart instead and it rings at 4 rad/s. All three readings are correct. Each belongs to a different experiment.'
        ],
        questions: [['Increase c to 8 kg/s. Which peak disappears?', 'The displacement maximum moves to zero frequency since 25 − 32 is negative. The power peak stays at 5 rad/s. A free release still rings at 3 rad/s.']]
      },
      {
        id: 'bandwidth', title: 'How finely should you turn the dial?',
        prose: [
          'Half the maximum power means the squared speed is halved. In the speed formula that requires $|k/ω − mω| = c$. Solve the two quadratics for positive frequency. The edges are $√(ω₀² + γ²) ± γ$. Their separation is 2γ and their product is ω₀². A decay trace predicts the width of a power scan.',
          'This gives a second way to measure the quality factor Q from Physics. Divide the frequency of maximum power by the full width between the half-power readings. In our model $Q = ω₀/(2γ)$. You can even predict that width without measuring a force. In the earlier pen record, the positive crests halved in 2 s. If that instrument is driven in the same configuration, its power peak should have a width of ln 2 rad/s.',
          'Small damping makes a narrow peak and a long wait. Step the dial too soon and the surviving free motion interferes with the new response. For zero damping the waiting procedure itself breaks down. At exact resonance a particular solution is $F₀t sin(ω₀t)/(2mω₀)$. Successive pushes keep adding amplitude.'
        ],
        questions: [['How much of an underdamped transient envelope survives after a wait of 3/γ?', 'The fraction is exp(−3), about 5%. Compare that residual with the signal you are trying to resolve.']]
      }
    ],
    problem: 'Problems · An unreadable spring label',
    setting: ['A sinusoidal drive of fixed amplitude 6 N gives half-power readings at 3 and 12 rad/s. The highest mean power is 3 W. Assume the same linear model.'],
    questions: [
      ['Recover c, m and k from these measurements.', 'The peak gives c = 36/6 = 6 kg/s. The width gives c/m = 9 per second, so m = 2/3 kg. The product gives k/m = 36 per second squared and k = 24 N/m.'],
      ['A colleague averages the edge frequencies to predict a peak at 7.5 rad/s. Where should the meter peak?', 'At the geometric mean, 6 rad/s. The two edges are symmetric in the logarithm of frequency.'],
      ['Will a ruler show a peak away from zero? Will a free release ring?', 'Here γ = 4.5 per second and ω₀² − 2γ² = −4.5 per second squared. There is no interior displacement peak. Yet ω₀² − γ² = 15.75 per second squared is positive, so a release rings.']
    ]
  },
  {
    slug: 'modes', title: 'Coupled motion and normal modes',
    intro: 'A spring can throw one cart backwards even as the pair continues steadily forward. Which coordinate would a camera have to follow to see a pure oscillation?',
    before: 'Bring conservation of momentum, the oscillator with a specified launch and the idea of an eigenvector as a pattern preserved by an operation.',
    source: ['Howard Georgi, The Physics of Waves · chapter 3, normal modes', 'https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/29afe7e96aadefce1bd80486771aeae9_MIT8_03SCF16_Text_Ch3.pdf'],
    history: {
      title: 'Two clocks on a common support',
      text: 'In 1665 Christiaan Huygens described two pendulum clocks hanging side by side. Their pendulums kept time in opposite phases. When he disturbed the arrangement, the clocks recovered their coordination within half an hour. He traced the interaction to tiny motions of the support. Our carts can sustain a pattern of opposite motion. Can they also forget how they were started, as the clocks seemed to do?',
      source: ['Bennett, Schatz, Rockwood & Wiesenfeld, Huygens’s clocks (2002)', 'https://cdanfort.w3.uvm.edu/courses/266/huygens.pdf']
    },
    opening: ['Two cameras on a track',
      'Join a light cart on the left to a heavier cart on the right with a light Hookean spring. There are no springs to the walls. Mark the starting positions when the connecting spring is relaxed. A short tap sends the left cart to the right. The right cart starts at rest. Ignore friction and assume the carts never touch.',
      'Stand at the track and imagine the next few seconds. The moving cart compresses the spring, which starts the heavy cart moving. Eventually the spring is relaxed again. Is that where both carts travel at the same speed?',
      'A second camera rides at constant speed beside the track. Can we choose that speed so that the carts appear to come to rest together, turn round and retrace their paths? Decide first what the spring can change.'],
    check: predict('When is compression greatest on the first stroke?', 2,
      ['When the heavy cart is fastest', 'While the spring remains compressed it continues pushing the heavy cart forward.'],
      ['When the light cart first stops in the lab', 'By then the heavy cart is moving away from it. The separation is already growing.'],
      ['When the two velocities first agree', 'At that instant the gap stops closing. The common velocity can be nonzero.']),
    model: 'Give the spring its own coordinate',
    reasoning: [
      'Let x₁ and x₂ be displacements from the marks, both positive rightward. Write $r = x₁ − x₂$ so positive r measures compression. This reverses the sign of the extension used in the wall-mounted pair. There are four starting data, a position and velocity for each cart. The forces have opposite signs. Thus $m₁ x₁″ = −kr$ and $m₂ x₂″ = kr$.',
      'Add the equations before dividing by either mass. The forces disappear. With $M = m₁ + m₂$ the centre displacement $X = (m₁x₁ + m₂x₂)/M$ has $X″ = 0$. No internal force changes the speed of this camera.',
      'Now divide each force by its own mass and subtract the accelerations. The spring closes the equation for its compression alone. We get $r″ = −k(1/m₁ + 1/m₂)r$. Both carts give way under the same force, so their contributions to the relative acceleration add.',
      'The effective inertia is the reduced mass $μ = m₁m₂/M$. Fix one end by taking m₂ very large and μ tends to m₁. For equal masses μ is half of either one. Allowing both ends to move makes the spring cycle faster.',
      'Recover what the camera at the track sees by solving the two definitions. The displacements are $x₁ = X + m₂r/M$ and $x₂ = X − m₁r/M$. The lighter cart moves farther relative to the travelling camera. Its larger excursion balances the smaller motion of the heavy cart.'
    ],
    worked: ['Take masses 1 and 3 kg, stiffness 3 N/m and initial speeds 4 and 0 cm/s. Find both motions, using seconds.', 'The centre travels at 1 cm/s. The reduced mass is 0.75 kg, so ω = 2 rad/s. Initially r = 0 and r′ = 4 cm/s. Hence r = 2 sin(2t) cm. In centimetres x₁ = t + 1.5 sin(2t) and x₂ = t − 0.5 sin(2t). Differentiating at zero recovers 4 and 0.'],
    sections: [
      {
        id: 'free-centre', title: 'The missing frequency is a real motion',
        prose: [
          'With 1 and 3 kg joined by a 3 N/m spring and launched from relaxed length at 4 and 0 cm/s, the lab velocities are $v₁ = 1 + 3 cos(2t)$ and $v₂ = 1 − cos(2t)$ in cm/s. At π/4 s both read 1. The entire kinetic energy visible from the moving camera has become spring energy. In the lab a residual kinetic energy remains.',
          'Substitute the two velocities in the sum of the kinetic energies. Cross terms cancel because the mass weighted relative velocities sum to zero. The result is $MV²/2 + μ(r′)²/2$, where V = X′. Only the second term exchanges energy with the spring.',
          'At π/2 s the spring is relaxed and the relative velocity has reversed. The light cart travels at −2 cm/s, the heavy one at +2 cm/s. Momentum is still 4 kg cm/s. Dropping the common drift would lose all of that momentum.'
        ],
        questions: [['What energy was available for compression?', 'Initially μ(r′)²/2 = 0.0006 J using metres. At peak compression k(0.02)²/2 gives the same value. The centre keeps 0.0002 J.']]
      },
      {
        id: 'mass-weight', title: 'Why the mode arrows look oblique',
        prose: [
          'A normal mode keeps one displacement pattern p while a single scalar coordinate changes. Here the stiffness matrix K sends (x₁, x₂) to (kr, −kr). Let D be the diagonal matrix of the two masses. The earlier eigenvector chapter called it M, a letter we have used here for total mass. Substitute a pattern times a sinusoid into the force equations to obtain $Kp = ω² Dp$.',
          'For (1, 1) the spring is untouched. The eigenvalue is zero. Its time equation is X″ = 0, so keep both a constant and a term proportional to time. An oscillating mode must leave the centre fixed, so its components satisfy p₁ + 3p₂ = 0 for these masses. Choose p₂ = −1. For (3, −1) the two sides are (12, −12) and ω²(3, −3) in SI units. This gives the other frequency, 2 rad/s.',
          'Their ordinary dot product is 2. Weight each term by the mass it moves and the result is 1 × 3 + 3 × (−1) = 0. That is precisely the cancellation in the kinetic energy. Scaling each displacement by its square root of mass restores the familiar perpendicular axes.',
          'Both motions retain their initial energy. The model cannot explain an attraction to one pattern after a disturbance. To pursue Huygens’s puzzle one must include the support, losses and the mechanism that keeps each clock going.'
        ],
        questions: [['Tie one cart to a wall with another spring. Which argument fails first?', 'A common translation now stretches the wall spring. The sum of forces on the pair need no longer vanish, so the centre is no longer free.']]
      }
    ],
    problem: 'Problems · Read the film backwards',
    setting: ['In another free pair, the connecting spring is relaxed at t = 0. In cm/s the film gives v₁ = 2 + 2 cos(3t) and v₂ = 2 − 4 cos(3t). Their combined mass is 6 kg.'],
    questions: [
      ['Can you recover the separate masses?', 'Constant momentum requires 2m₁ − 4m₂ = 0. Hence m₁ = 4 kg and m₂ = 2 kg. The smaller velocity excursion belongs to the heavier cart.'],
      ['Find the stiffness and the largest compression.', 'The reduced mass is 4/3 kg. The frequency gives k = 9μ = 12 N/m. Integrate r′ = 6 cos(3t) cm/s with zero starting compression to get r = 2 sin(3t) cm.'],
      ['Give the pair a common extra 5 cm/s at launch. Predict what an instrument attached across the spring will record.', 'An identical trace. Only the translation changes, from 2 to 7 cm/s. A sensor that measures separation alone cannot recover the total momentum.']
    ]
  }
]

// The supplement deliberately gives no chapter or method in the prompt.
export const dynamicsApplied = [
  {
    id: 'dyn-thermal-pair', title: 'A thermometer in a small sample',
    prose: [
      'A probe at 20 °C goes into a well mixed sample at 60 °C. The probe needs 10 J to warm by one kelvin, the sample 30 J. Both are insulated from the room. For each kelvin of temperature difference, 1.5 W passes from the warmer body to the cooler one.',
      'A technician proposes waiting longer to make the probe read 60 °C. Decide whether that will work. Sketch both temperature traces and mark their common limit.'
    ],
    check: predict('Which quantity stays fixed while the readings change? Write P for the probe temperature and S for the sample temperature.', 1,
      ['P + S', 'Equal and opposite heat transfers produce different temperature changes. Which object changes faster?'],
      ['10P + 30S', 'Adding the two energy balances cancels the heat exchanged. The choice of Celsius zero adds only a constant.'],
      ['S − P', 'Heat flows while this difference is positive, shrinking it.']),
    questions: [
      ['Where will the two readings settle?', 'The weighted sum starts at 10 × 20 + 30 × 60 = 2000 in joules relative to 0 °C. At equal temperatures this is 40 times the final reading. The probe settles at 50 °C. Waiting cannot undo the heat it absorbed.'],
      ['At what time does the probe first read 40 °C?', 'The balances are 10P′ = 1.5(S − P) and 30S′ = −1.5(S − P). Subtract to obtain a decay rate of 0.2 per second for S − P. Combining the difference with the constant weighted sum gives P = 50 − 30 exp(−t/5) and S = 50 + 10 exp(−t/5). The probe reaches 40 °C at 5 ln 3 s, about 5.49 s.'],
      ['Design a probe that disturbs the sample by at most 1 °C at equilibrium. Can faster heat transfer help?', 'At the limiting final temperature of 59 °C the sample loses 30 J and the probe gains 39C joules for heat capacity C in J/K. So C must be at most 30/39 ≈ 0.77 J/K. A larger conductance only shortens the wait in this insulated model.'],
      ['Which part of the free-cart calculation survives, and which part changes?', 'Both pairs have a common state that leaves the coupling inactive. Heat capacities replace masses in the weighted mean. Here energy balance fixes the first derivatives, so the mean stays fixed and the difference decays. In the carts, force balance fixes accelerations, so the centre can drift and the difference can oscillate.']
    ]
  },
  {
    id: 'dyn-radio', title: 'Two meters on a tuning bench',
    prose: [
      'A series circuit contains an inductor of 0.5 H, a resistor of 3 Ω and a capacitor of 0.02 F. A source supplies a sinusoidal voltage of amplitude 6 V. Sweep the angular frequency slowly, waiting for the readings to settle at each setting.',
      'One meter records the amplitude of current. A second records voltage amplitude across the capacitor. The technician expects both meters to peak together. Use the voltage drops L I′, R I and q/C along the circuit, with I = q′.'
    ],
    check: predict('Which mechanical variable corresponds to the charge q?', 0,
      ['Displacement', 'The capacitor voltage is proportional to q and the resistor drop to q′. This matches a spring and a damper.'],
      ['Velocity', 'Velocity corresponds to the rate at which charge passes the meter.'],
      ['Mechanical energy', 'Doubling charge doubles the capacitor voltage but quadruples the energy stored.']),
    questions: [
      ['Find the angular frequency of the current maximum. What is the mean resistor heating there?', 'Adding the drops gives 0.5q″ + 3q′ + 50q = 6 cos(ωt) in SI units. The inductor and capacitor drops cancel when 0.5ω² = 50, so ω = 10 rad/s. Current amplitude is 2 A. Mean heating is 3 × 2²/2 = 6 W.'],
      ['Find the setting that maximises capacitor voltage.', 'Capacitor voltage follows charge. The squared denominator of its response is proportional to (50 − 0.5y)² + 9y with y = ω². Differentiating gives −50 + 0.5y + 9, so y = 82. That meter peaks at about 9.06 rad/s.'],
      ['Disconnect the source and close the same three components into a loop. What frequency could a scope report?', 'The decay rate is R/(2L) = 3 per second. A nonzero free trace rings at √(100 − 9) ≈ 9.54 rad/s. To predict the phase, use both the capacitor voltage and the inductor current at switching. They fix the initial charge and its derivative.']
    ]
  }
]
