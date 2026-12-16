// Original transfer problems. Keep each run reproducible and every data set independently reviewable.
// Minutes budget model selection, calculation and checking separately for a prepared first attempt.
const fmt = x => Number(x.toPrecision(5))
const part = (label, unit, value, cue, work) => ({ label, unit, value, cue, work })
const model = (question, right, wrong, other) => ({ question, choices: [right, wrong, other] })

const applications = [
  {
    id: 'flyby', title: 'The last message before a stellar flyby', setting: 'Future spaceflight',
    topics: ['Special relativity', 'Motion', 'Waves'], level: 'Advanced', minutes: [8, 20, 7], lesson: 'physics-measure',
    data: [[0.6, 0.8, 30, 20], [0.8, 0.42, 30, 30], [0.9, 0.25, 10, 5]],
    build([beta, distance, wait, processing]) {
      const year = 365.25, gamma = 1 / Math.sqrt(1 - beta ** 2)
      const receipt = distance / beta + distance
      const send = receipt + wait / year
      const intercept = send / (1 - beta), flyby = 4.2 / beta
      const lead = (flyby - intercept) * year / gamma
      const margin = lead - processing
      const latest = (1 - beta) * (flyby * year - gamma * processing) - receipt * year
      const verdict = latest < 0 ? 'Even an immediate reply would be too late. The probe must choose for itself.' :
        margin < 0 ? 'The reply arrives before the flyby, but processing ends too late. A faster Earth decision could save the shot.' :
          'The new camera plan is ready in time. The probe can use Earth’s choice.'
      return {
        story: `A future probe gets one chance to photograph a planet as it races past a nearby star. At a distance of ${distance} light-years from Earth it spots an unexpected second planet and beams an alert home. Earth takes ${wait} days after receiving the alert to send a new camera plan. The probe needs ${processing} days on its own clock to prepare the shot. Processing starts immediately on receipt and must finish by the flyby. Can Earth still choose the target?`,
        assumptions: `In the Earth frame, the probe passes Earth at t = 0 and coasts in a straight line at ${beta}c, continuing past the flyby point 4.2 light-years away. Earth and that point are at rest in this frame. Treat both messages as instantaneous pulses travelling at c in vacuum. Ignore gravity. Use c = 1 light-year per year, 365.25 days per year and γ = 1/√(1 − β²), where β = v/c. Keep full precision until the end.`,
        model: model('Which interval should you compare directly with the time needed to prepare the shot?',
          ['Time on the probe between receiving the reply and passing the flyby point', 'Both events happen at the probe. Its clock measures the time available to its computer.'],
          ['Earth-frame time between transmitting the reply and the flyby', 'Part of that interval is spent waiting for the pulse to catch the probe.'],
          ['Earth-frame time between the reply reaching the probe and the flyby', 'These are the right events, but the Earth frame assigns them a longer time interval than the probe records.']),
        hints: [
          'Sketch distance from Earth against Earth time. Draw the probe as one straight line and the two light pulses as lines with opposite slopes.',
          'Find the time the alert leaves the probe, then add its travel time home. For the outward pulse, solve for the intersection of two position functions.',
          'In light-years and years, x_probe = βt and x_reply = t − t_send. At their intersection the probe gets the new plan. Divide the signed Earth-frame interval from there to the flyby by γ.',
          'Work backwards from the flyby. Processing takes γ times as long in the Earth frame. Find the latest reception time aboard, then use the same intersection equation to find the latest transmission from Earth.'
        ],
        parts: [
          part('Earth receives the alert, measured from t = 0', 'yr', receipt, 'Include both the outward flight and the return of the alert.',
            `It takes the probe ${distance}/${beta} years to reach the alert position. The pulse then crosses ${distance} light-years back to stationary Earth in ${distance} years. Add these intervals on the same clock system.`),
          part('Earth-frame time when the reply reaches the probe, measured from t = 0', 'yr', intercept, 'The probe moves while the reply is in flight.',
            `Earth transmits at tₛ = ${distance}/${beta} + ${distance} + ${wait}/365.25 years. At time t the reply has travelled t − tₛ light-years and the probe is ${beta}t light-years away. Equating positions gives t = tₛ/(1 − ${beta}). This works even if the pulse arrives beyond the star.`),
          part('Probe clock at flyby minus probe clock at reply reception', 'days', lead, 'Subtract Earth-frame times first, then convert to proper time.',
            `The flyby occurs at 4.2/${beta} years in the Earth frame. Both events lie on the same inertial trajectory, so the moving clock records the Earth interval divided by γ = ${fmt(gamma)}. Compute (4.2/${beta} − t) × 365.25/γ. A negative result means the planet is already behind the probe.`),
          part('Time margin on the probe after processing, positive if early', 'days', margin, 'Processing is already measured on the probe.',
            `Subtract ${processing} days from the signed interval on the probe clock. Processing can start only at reception. ${verdict}`),
          part('Latest possible Earth transmission minus Earth receipt of the alert, negative if an advance decision was necessary', 'days', latest, 'Work backwards from the latest permissible reception on board.',
            `In Earth days the last possible reception is 365.25 × 4.2/${beta} − γ × ${processing}. Multiply by (1 − ${beta}) to find when that pulse must leave Earth. Subtract 365.25 × (${distance}/${beta} + ${distance}) to measure the deadline relative to receipt of the alert. A negative deadline rules out any response based on the alert.`)
        ],
        check: `Each extra day Earth spends deciding costs the probe 1/[γ(1 − β)] = ${fmt(1 / (gamma * (1 - beta)))} days of preparation time. The later pulse must travel farther. As β approaches zero this penalty approaches one day.`,
        context: 'Voyager controllers already have to plan around hours of signal travel. This hypothetical mission adds a relativistic effect. The probe moves so far during the exchange that even a small delay on Earth can decide whether the camera must act autonomously.'
      }
    }
  },
  {
    id: 'hall', title: 'How draughty is the town hall?', setting: 'Building physics',
    topics: ['Heat', 'Energy', 'Exponential change'], level: 'Advanced', minutes: [9, 19, 5], lesson: 'physics-damped-motion',
    data: [[30, 15, 6, 1420, 920, 30, 16, 20], [24, 12, 5, 1620, 820, 45, 20, 10], [36, 18, 7, 1220, 720, 40, 15, 40]],
    build([l, w, h, start, end, dt, delta, heater]) {
      const volume = l * w * h
      const rate = background => 60 / dt * Math.log((start - background) / (end - background))
      const power = (v, background) => 1.2 * v * rate(background) * delta / 3600
      const p = power(volume, 420), low = power(0.9 * volume, 400), high = power(1.1 * volume, 440)
      return {
        story: `“Half the heat goes out the door,” says a caretaker. After a concert, everyone leaves. The CO₂ meter reads ${start} ppm just after the hall empties and ${end} ppm another ${dt} minutes later. A rough floor plan shows ${l} m by ${w} m and the caretaker guesses ${h} m average ceiling height. Can a ${heater} kW heater cover the fresh-air load alone?`,
        assumptions: `Use a well-mixed box. There are no internal CO₂ sources after the concert. Equal steady volumes of air enter and leave per second, measured at room conditions. Use 420 ppm outdoors and an indoor–outdoor temperature difference of ${delta} K. Each cubic metre of replacement air needs 1.20 kJ per kelvin. Ignore heat recovery, walls and moisture. For bounds, allow the volume to vary by ±10% and outdoor CO₂ to range independently from 400 to 440 ppm. Treat the other measurements as exact.`,
        model: model('What conclusion can a CO₂ decay measurement support under these assumptions?',
          ['It estimates the total outdoor air exchange, regardless of which openings carry it', 'A single concentration balance only sees the sum of all inflows from outside.'],
          ['It identifies the fraction of heat lost through the door', 'Windows or vents can produce the same decay. The measurement also misses heat conducted through walls.'],
          ['It gives the total energy needed to heat the building', 'Even perfect air-exchange data omit heat flow through the structure.']),
        hints: [
          'Think of the excess above outdoor CO₂ as a tracer. Does replacing a fixed volume each minute remove the same amount of tracer each time?',
          'Balance inflow and outflow to write V dC/dt = Q(B − C) for outdoor level B and flow Q. Separate variables or recognise exponential decay.',
          'Q/V = ln[(C₀ − B)/(C₁ − B)]/Δt. Choose time units carefully. Multiply Q in m³/s by 1.20 and the temperature difference for kW. Rewrite the log argument as 1 + (C₀ − C₁)/(C₁ − B) to locate the extremes.'
        ],
        parts: [
          part('Nominal number of room volumes replaced per hour', 'h⁻¹', rate(420), 'Subtract outdoor CO₂ from both readings before taking a ratio.',
            `Let V be room volume, Q the volume flow per hour, C the reading and B the outdoor value. In dt hours the net tracer input is Q(B − C)dt in ppm·m³. Thus V dC/dt = Q(B − C). With C initially above B, integrating gives C − B = (C₀ − B) exp(−Qt/V). The rate Q/V is ln(${start - 420}/${end - 420}) × 60/${dt} per hour.`),
          part('Nominal incoming airflow', 'm³/s', volume * rate(420) / 3600, 'The floor area needs a height. Convert hours to seconds.',
            `Replace the irregular hall by a box of volume ${l} × ${w} × ${h} = ${volume} m³. Multiply by ${fmt(rate(420))} per hour and divide by 3600. The rate describes exchanged volume. Some fresh air leaves again before all the original air has gone.`),
          part('Nominal ventilation heat loss rate', 'kW', p, 'Multiply the flow by energy per cubic metre.',
            `Each incoming cubic metre costs 1.20 × ${delta} kJ to warm. Multiply by ${fmt(volume * rate(420) / 3600)} m³/s. A kilojoule per second is a kilowatt.`),
          part('Lowest possible load within the bounds', 'kW', low, 'Find the outdoor value that gives the slowest inferred exchange.',
            `Rewrite the ratio as 1 + (${start} − ${end})/(${end} − B). It increases with B. The minimum therefore uses B = 400 and V = ${fmt(0.9 * volume)} m³. Repeating the log calculation gives ${fmt(rate(400))} per hour.`),
          part('Highest possible load within the bounds', 'kW', high, 'Use both upper bounds together.',
            `At B = 440 and V = ${fmt(1.1 * volume)} m³ the exchange rate rises to ${fmt(rate(440))} per hour. Compare the resulting range with ${heater} kW. ${heater >= high ? 'The heater covers ventilation throughout the range.' : heater < low ? 'Even the lowest estimate exceeds the heater rating.' : 'The rating lies inside the range, so the measurements cannot settle the question.'}`)
        ],
        check: 'If the air near the sensor mixes poorly, even the calculated bounds can fail. Repeat with sensors at different heights. Different decay rates would challenge the single-box assumption.',
        context: 'Tracer decay is used to estimate ventilation in occupied buildings after a source stops. One complete air change in a well-mixed room leaves about 37% of the initial excess tracer.'
      }
    }
  },
  {
    id: 'landing', title: 'How hard was the landing?', setting: 'Biomechanics',
    topics: ['Motion', 'Momentum', 'Forces'], level: 'Foundations', minutes: [4, 9, 3], lesson: 'physics-impulse',
    data: [[62, 0.45, 180], [74, 0.32, 145], [55, 0.6, 215]],
    build([m, h, ms]) {
      const v = Math.sqrt(2 * 9.81 * h), t = ms / 1000, avg = m * (9.81 + v / t)
      return {
        story: `A coach says the force plate “only has to cancel the fall”. A ${m} kg dancer steps off a box. Video shows the centre of mass dropping ${h} m from rest in free fall before the feet touch. Over the next ${ms} ms the centre of mass stops descending. There is no bounce.`,
        assumptions: 'Take up as positive. Use g = 9.81 m/s² and neglect drag. The total upward plate force starts at zero, rises linearly to one peak, then falls linearly to body weight at the stop. The peak is halfway through this stopping interval.',
        model: model('What does the area under the plate force versus time curve represent during stopping?',
          ['The change in vertical momentum plus the weight impulse magnitude', 'Gravity acts throughout contact, so the plate must also offset its downward impulse.'],
          ['Just the change in vertical momentum', 'That would be the area under the net force curve. The plate measures only one force.'],
          ['The weight impulse magnitude alone', 'Equal upward and downward impulses would leave the dancer moving down.']),
        hints: [
          'Sketch a force–time graph during stopping. The plate force is only one of the forces acting on the dancer.',
          'Find the incoming speed from v² = 2gh. Integrate the net upward force over the stopping interval to get the change in vertical momentum.',
          'For incoming speed v and stopping time t, the plate impulse is mv + mgt. Equate this to the areas of two trapezoids of width t/2, with endpoint forces (0, P) and (P, mg). Solve for P before dividing by mg.'
        ],
        parts: [
          part('Speed at first contact', 'm/s', v, 'Use the drop before the feet touch.',
            `The free fall ends at contact. Equating lost gravitational energy to kinetic energy gives mgh = mv²/2. Mass cancels, so v = √(2 × 9.81 × ${h}) = ${fmt(v)} m/s.`),
          part('Mean upward force of the plate on the dancer during stopping', 'N', avg, 'Separate the contact force from net force.',
            `Take up as positive. Momentum goes from −mv to zero in ${t} s. Thus (F̄ − mg)t = mv and F̄ = ${m} × (9.81 + ${fmt(v)}/${t}) = ${fmt(avg)} N. The plate feels the opposite force of equal magnitude.`),
          part('Peak reading in multiples of body weight', '× weight', 2 * avg / (m * 9.81) - 0.5, 'Check the area of the second trapezoid.',
            'Average each linear half by its endpoints. Their equal durations give F̄ = (0 + P)/4 + (P + mg)/4. Solve for P/(mg) = 2F̄/(mg) − 1/2.')
        ],
        check: 'Doubling the stopping time halves the excess mean force above weight. It leaves the incoming momentum unchanged. A force plate alone cannot tell you the peak load inside a knee.',
        context: 'Force platforms let sports scientists reconstruct changes in centre-of-mass velocity by integrating the measured force after subtracting body weight.'
      }
    }
  },
  {
    id: 'echo', title: 'A missing layer beneath the ice', setting: 'Oceanography',
    topics: ['Waves', 'Motion'], level: 'Foundations', minutes: [3, 6, 3], lesson: 'physics-wave-travel',
    data: [[16, 108, 2, 1450], [22, 148, 4, 1470], [12, 85, 1, 1440]],
    build([first, last, lag, c]) {
      const ice = 3800 * (first - lag) / 2000, water = c * (last - first) / 2000
      const naive = c * (last - lag) / 2000
      return {
        story: `A survey team on a stationary ice shelf sends a vertical sound pulse from its top. The ice–water echo is logged at ${first} ms and the seabed echo at ${last} ms after the trigger. Both timestamps include the same ${lag} ms electronics delay. A technician reports the entire depth as if it were water. How far off is that map?`,
        assumptions: `Take parallel, horizontal boundaries and direct round trips. Sound speeds are 3800 m/s in ice and ${c} m/s in water. Ignore reflection delays.`,
        model: model('Which interval isolates travel in the water?',
          ['The difference between the echo times', 'The two paths share the same ice crossings and electronics delay.'],
          ['The seabed timestamp minus the electronics delay', 'The deeper echo also crossed the ice twice.'],
          ['The difference between echo times, less one electronics delay', 'Subtracting the timestamps already removed the delay.']),
        hints: [
          'Trace each echo from the transmitter all the way back. Which sections of the two paths coincide?',
          'Convert milliseconds to seconds. Each layer contributes 2d/v to a round trip. Write the two timestamps as sums of travel times and a common delay.',
          'Subtract the delay from the first timestamp for the ice round trip. Subtract the first timestamp from the last for the water round trip. For the biased estimate, use the entire corrected final time with the slower speed, then compare depths from the same origin.'
        ],
        parts: [
          part('Ice thickness', 'm', ice, 'Correct the first timestamp before halving it.',
            `Remove the fixed delay. The ice round trip takes ${first - lag} ms. One crossing covers 3800 × ${first - lag}/2000 = ${fmt(ice)} m. The factor 2000 handles both milliseconds and the return trip.`),
          part('Water column thickness', 'm', water, 'Use only the extra time for the deeper echo.',
            `Subtract the clocks first. The extra ${last - first} ms buys two water crossings, giving ${c} × ${last - first}/2000 = ${fmt(water)} m.`),
          part('Signed depth error, delay-corrected all-water estimate minus true top-to-bed depth', 'm', naive - ice - water, 'Compare both distances from the top of the ice.',
            `The technician obtains ${c} × ${last - lag}/2000 = ${fmt(naive)} m. Subtract the true total ${fmt(ice + water)} m. The error is negative because the faster ice covers more distance in the same time.`)
        ],
        check: 'Set the two sound speeds equal. The interfaces still split the travel time, but the depth error vanishes.',
        context: 'Echo sounding turned shipboard time measurements into maps of the ocean floor. Modern surveys measure how sound speed changes with depth because even a perfectly timed echo can yield a biased map.'
      }
    }
  },
  {
    id: 'elbow', title: 'The cost of a long reach', setting: 'Biomechanics',
    topics: ['Forces', 'Torque', 'Vectors'], level: 'Foundations', minutes: [5, 11, 4], lesson: 'physics-moments',
    data: [[42, 34, 65], [30, 32, 55], [55, 36, 70]],
    build([w, d, angle]) {
      const moment = 18 * 0.15 + w * d / 100, y = moment / 0.04, pull = y / Math.sin(angle * Math.PI / 180)
      return {
        story: `A climber holds a ${w} N training weight still. Model the forearm and hand as a horizontal bar extending right from the elbow. Their combined weight of 18 N acts 15 cm from the joint. The load acts ${d} cm from it. A tendon attaches 4 cm from the elbow and pulls up and left at ${angle}° above the leftward horizontal.`,
        assumptions: 'Treat the elbow as a frictionless pin. Include only gravity on the arm and load, one tendon and the pin reaction. Use up as positive.',
        model: model('If the climber holds the same weight closer to the elbow with the forearm still horizontal and tendon angle unchanged, what must change?',
          ['Tendon tension falls because the load has less leverage', 'The tendon angle and attachment stay fixed while the required opposing moment falls.'],
          ['Tension is unchanged because the weights are unchanged', 'The pin also carries force. Force balance alone does not determine the tension.'],
          ['Tension increases to compensate for the shorter arm of the load', 'It is the load’s arm that shortens. The tendon keeps its original arm.']),
        hints: [
          'Choose a pivot that makes the unknown joint force disappear from the torque equation.',
          'Use τ = rF sin φ. The tendon makes angle φ = 180° − θ with the rightward arm, so sin φ = sin θ. Set the net torque about the elbow to zero, then use vertical force balance.',
          'Let W be the external load and d its distance in metres. Solve 0.04 T sin θ = 18 × 0.15 + Wd. For the pin force Rᵧ on the arm, use Rᵧ + T sin θ = 18 + W.'
        ],
        parts: [
          part('Combined clockwise moment of the weights about the elbow, magnitude', 'N·m', moment, 'Use metres for both lever arms.',
            `The weights act perpendicular to the bar. Their clockwise moments add to 18 × 0.15 + ${w} × ${d / 100} = ${fmt(moment)} N·m. The pin has zero arm about itself.`),
          part('Tendon tension', 'N', pull, 'Only the upward component produces a moment.',
            `The horizontal pull passes through the pivot. Torque balance requires 0.04 T sin(${angle}°) = ${fmt(moment)}, so the upward component is ${fmt(y)} N. Divide by sin(${angle}°) to recover the full tension.`),
          part('Vertical component of the pin force on the arm', 'N', 18 + w - y, 'Check which body receives the pin force.',
            `Vertical balance gives Rᵧ + ${fmt(y)} − 18 − ${w} = 0. The tendon lifts harder than the combined weights, so the elbow must push down. The horizontal reaction separately cancels the leftward pull.`)
        ],
        check: 'As the tendon becomes nearly parallel to the bar, the tension grows without bound in this model. At exactly zero angle the tendon cannot balance the weights.',
        context: 'In the 17th century Giovanni Alfonso Borelli applied lever mechanics to animal movement. Short internal lever arms explain how light external loads can demand large muscle forces.'
      }
    }
  },
  {
    id: 'snow', title: 'Can the batteries melt enough snow?', setting: 'Polar science',
    topics: ['Energy', 'Heat', 'Circuits'], level: 'Foundations', minutes: [4, 8, 3], lesson: 'physics-current-voltage',
    data: [[24, 3, 12, 75, 45], [18, 2, 20, 80, 50], [36, 6, 15, 70, 50]],
    build([v, r, cold, efficiency, duration]) {
      const power = v ** 2 / r, cost = 2.1 * cold + 334 + 4.18 * 5, mass = power * duration * 60 * efficiency / 100000 / cost
      return {
        story: `A field team wants one kilogram of water at 5 °C. Its insulated melter runs for ${duration} minutes on a regulated ${v} V supply across a ${r} Ω heater. Snow starts at −${cold} °C. Lab trials put ${efficiency}% of electrical energy into the contents. How much water could a carefully sized batch yield?`,
        assumptions: 'Use pure ice at normal pressure. Specific heats of ice and water are 2.10 and 4.18 kJ/(kg·K) respectively. Melting costs 334 kJ/kg at 0 °C. The measured efficiency includes all losses. Assume uniform final temperature and no evaporation.',
        model: model('What happens to heat entering the contents while ice and water coexist in equilibrium?',
          ['It changes the liquid fraction at fixed temperature', 'The energy goes into the phase change until all the ice melts.'],
          ['It warms both phases at the average specific heat', 'This would skip the energy needed to change phase.'],
          ['It warms the liquid while leaving the ice at zero', 'Two equilibrium phases in thermal contact have the same temperature.']),
        hints: [
          'Sketch the temperature of one kilogram against heat added. What happens to the temperature during melting?',
          'Use P = VI with I = V/R. For the contents add mcΔT for each warming interval and mL for the phase change.',
          'Write the energy per kilogram as cᵢ(0 − Tᵢ) + L + 4.18(5 − 0). Divide the useful energy ηPt by that cost. Use seconds and convert joules to kilojoules.'
        ],
        parts: [
          part('Electrical input power', 'W', power, 'Start with input before thermal losses.',
            `The current is V/R = ${fmt(v / r)} A. Each coulomb delivers ${v} J, so the power VI is ${power} W.`),
          part('Heat needed per kilogram of finished water', 'kJ/kg', cost, 'Account for warming on both sides of melting.',
            `Warm the ice to zero, melt it, then warm the liquid. For each kilogram that costs 2.10 × ${cold} + 334 + 4.18 × 5 = ${fmt(cost)} kJ. Efficiency changes the supply side only.`),
          part('Maximum batch mass at 5 °C', 'kg', mass, 'Convert watt-seconds to kJ.',
            `In ${duration * 60} s the contents receive ${power} × ${duration * 60} × ${efficiency / 100}/1000 = ${fmt(mass * cost)} kJ. Dividing by the heat per kilogram gives ${fmt(mass)} kg. The team ${mass >= 1 ? 'can' : 'cannot'} meet its target.`)
        ],
        check: 'Melting dominates the budget. Even snow already at zero would need most of the energy. Doubling the run time doubles the yield at fixed efficiency.',
        context: 'Joseph Black’s experiments on latent heat helped separate the amount of heat transferred from the change in thermometer reading.'
      }
    }
  },
  {
    id: 'binary', title: 'Weigh two stars from one spectrum series', setting: 'Astrophysics',
    topics: ['Gravity', 'Motion', 'Momentum', 'Waves'], level: 'Intermediate', minutes: [6, 15, 5], lesson: 'physics-circular',
    data: [[4, 0.12, 0.18, 60], [6, 0.09, 0.15, 70], [3, 0.14, 0.21, 55]],
    build([days, a, b, i]) {
      const t = days * 86400, speed = 3e5 * (a + b) / 500 / Math.sin(i * Math.PI / 180)
      const r = speed * t / (2 * Math.PI), total = speed ** 2 * r / 1.327e11
      return {
        story: `Two stars are too close to resolve in a telescope. Both show the same 500 nm absorption line, splitting and rejoining as the stars orbit. Relative to the system’s rest frame, the maximum absolute shifts are ${a} nm for A and ${b} nm for B. Each star’s signed velocity repeats every ${days} days. Which star is heavier, and by how much?`,
        assumptions: `Use an isolated Newtonian circular binary. The orbit normal is ${i}° from the line of sight. For small speeds use |Δλ|/λ = |v along the line of sight|/c, with c = 300000 km/s. Use GM☉ = 1.327 × 10¹¹ km³/s² and 86400 s per day.`,
        model: model('What do the two shifts at maximum line separation tell us about the masses?',
          ['A is heavier because it moves more slowly about the same centre of mass', 'The two momenta sum to zero in the centre-of-mass frame, and both speeds have the same projection factor.'],
          ['B is heavier because its line moves farther', 'A larger shift signals a higher speed. Equal and opposite momenta then require a smaller mass.'],
          ['The masses are equal because the period is shared', 'Different orbital radii allow different speeds at the same angular rate.']),
        hints: [
          'Sketch two circles about the common centre of mass. Both stars complete one turn together, but their speeds differ.',
          'Convert Doppler shifts to line-of-sight speeds. At maximum splitting each is its true speed times sin i. Divide each projected speed by sin i, then add the two true speed magnitudes to obtain the relative speed v.',
          'The separation vector turns once in period P, so r = vP/(2π). Subtract the acceleration vectors to get v²/r = G(Mₐ + Mᵦ)/r². To split the total, use Mₐvₐ = Mᵦvᵦ in the centre-of-mass frame.'
        ],
        parts: [
          part('True relative orbital speed', 'km/s', speed, 'Undo the viewing angle and account for opposite directions.',
            `An edge-on orbit (i = 90°) shows the full speeds. At maximum splitting each contributes v sin i, with opposite signs. The projected difference is 300000 × (${a} + ${b})/500 km/s. Divide by sin(${i}°) to get ${fmt(speed)} km/s.`),
          part('Distance between the stars', 'million km', r / 1e6, 'Track the separation vector through one full turn.',
            `The relative velocity is perpendicular to the separation. In ${t} s the tip of the separation vector traces a circle of circumference 2πr = v × ${t}. Thus r = ${fmt(r / 1e6)} million km, the sum of the two radii.`),
          part('Combined mass', 'solar masses', total, 'Add the inward accelerations to obtain the relative acceleration.',
            `A accelerates toward B at GMᵦ/r² and B toward A at GMₐ/r². The relative acceleration is their sum, v²/r. Thus (Mₐ + Mᵦ)/M☉ = v²r/(GM☉) = ${fmt(total)} with r in km.`),
          part('Mass of A', 'solar masses', total * b / (a + b), 'The mass ratio is the inverse speed ratio.',
            `In the barycentric frame Mₐvₐ = Mᵦvᵦ in magnitude. Thus A takes the fraction ${b}/(${a} + ${b}) of the total. It outweighs B by a factor of ${fmt(b / a)}.`)
        ],
        check: 'The inferred mass scales with the cube of the corrected speed. Assuming an edge-on view always gives the minimum mass compatible with these shifts.',
        context: 'In the late 1880s the Harvard College Observatory team identified periodically doubled lines in Mizar A. Spectroscopic binaries made it possible to study orbits even when telescopes could not separate the stars.'
      }
    }
  },
  {
    id: 'cup', title: 'The thermometer missed the peak', setting: 'Chemistry',
    topics: ['Heat', 'Energy', 'Exponential change'], level: 'Intermediate', minutes: [6, 14, 5], lesson: 'physics-damped-motion',
    data: [[8, 5, 120, 75, 0.102], [9, 6, 150, 80, 0.136], [6, 4.8, 100, 65, 0.057]],
    build([a, b, m, cup, n]) {
      const k = Math.log(a / b) / 120, rise = a * Math.exp(60 * k), capacity = 4.18 * m + cup
      const dh = -rise * capacity / (1000 * n)
      return {
        story: `At t = 0 a rapid neutralisation finishes in a cup. Both solutions and the cup began at room temperature, 20 °C. A logger reads ${fmt(20 + a)} °C after 60 s and ${fmt(20 + b)} °C after 180 s. A student takes the first reading as the peak. Recover the missing heat and assess the bias.`,
        assumptions: `Treat mixing and reaction as instantaneous at constant pressure. The final ${m} g solution has specific heat 4.18 J/(g·K), the cup adds ${cup} J/K, and ${n} mol of water forms. Neglect other heat effects. After mixing, heat leaks out at a rate proportional to temperature excess above a constant 20 °C. Assume a single uniform temperature.`,
        model: model('What should halve in equal successive intervals of one half-life?',
          ['The temperature above room temperature', 'Heat flow vanishes at room temperature, so that is the origin of the decaying quantity.'],
          ['The reading in degrees Celsius', 'This predicts cooling below room temperature even without refrigeration.'],
          ['The heat capacity of the filled cup', 'The contents and their specific heats stay fixed. It is the stored excess energy that falls.']),
        hints: [
          'The thermometer approaches room temperature. Choose a temperature variable that tends to zero.',
          'Let θ be temperature above ambient. Then dθ/dt = −kθ. Take the logarithm of the ratio of the two excess temperatures to find k.',
          'With time in minutes, k = ln[θ(1)/θ(3)]/2. Extrapolate θ(0) = θ(1) exp(k × 1 min). Multiply by the combined heat capacity and reverse the sign for the reaction. Divide by moles of water and convert J to kJ. For the percentage error the heat capacity cancels.'
        ],
        parts: [
          part('Positive decay constant of the temperature excess', 'min⁻¹', 60 * k, 'Use the two-minute gap and a natural logarithm.',
            `Write θ = T − 20 and C for combined heat capacity. The loss law C dθ/dt = −Hθ makes the fractional rate −H/C constant. Here θ stays positive. Integrating dθ/θ = −k dt gives θ(t) = θ₀ exp(−kt). Thus k = ln(${a}/${b})/2 per minute.`),
          part('Temperature rise immediately after mixing', 'K', rise, 'Run the cooling law back by one minute.',
            `At one minute θ = ${a} K. Undo the decay by multiplying by exp(k × 1 min), giving ${fmt(rise)} K. Forward substitution at three minutes recovers ${b} K.`),
          part('Reaction enthalpy per mole of water formed, signed', 'kJ/mol', dh, 'Include the cup and use the reaction’s sign convention.',
            `The heat capacity is 4.18 × ${m} + ${cup} = ${fmt(capacity)} J/K. The surroundings absorb Cθ₀, so the reaction releases that energy. Divide −Cθ₀ by 1000 and by ${n} mol for ${fmt(dh)} kJ/mol.`),
          part('Underestimate of the magnitude using the first reading, as a percentage of the corrected magnitude', '%', 100 * (1 - a / rise), 'Use the corrected heat as the denominator.',
            `Both estimates use the same heat capacity and mole count. These cancel in the ratio, leaving 100 × (1 − ${a}/${fmt(rise)}).`)
        ],
        check: 'When the readings coincide above room temperature, k is zero and no correction is needed. A reaction still releasing heat during logging would invalidate this extrapolation.',
        context: 'This is Newton’s cooling law used in reverse. Calorimetry often depends as much on the thermal behaviour of the container as on the reaction inside it.'
      }
    }
  },
  {
    id: 'isotopes', title: 'Two marks on a mass spectrum', setting: 'Particle physics',
    topics: ['Forces', 'Motion', 'Magnetism', 'Energy'], level: 'Intermediate', minutes: [6, 13, 5], lesson: 'physics-magnetic-paths',
    data: [[3000, 0.4, 176.33, 184.94], [2500, 0.35, 201.5, 209.72], [4000, 0.5, 215.43, 221.49]],
    build([v, b, x, y]) {
      const q = 1.602e-19, u = 1.661e-27
      const mass = d => q * b ** 2 * (d / 2000) ** 2 / (2 * v * u)
      return {
        story: `A lab accelerates singly positive ions from rest through ${v} V. Each enters a uniform ${b} T magnetic field perpendicular to its velocity. After half a circle it strikes a detector on the entry boundary, ${x} mm or ${y} mm from the slit. A colleague says the ratio of these distances gives the mass ratio. Test the claim, then retune the instrument.`,
        assumptions: 'Use nonrelativistic motion in vacuum, negligible slit width and no electric field in the bending region. The incident beam is normal to the detector line. Use e = 1.602 × 10⁻¹⁹ C and 1 u = 1.661 × 10⁻²⁷ kg.',
        model: model('What is equal for the two species just before bending?',
          ['Kinetic energy, because each crosses the same voltage with the same charge', 'Electric work is qV, independent of mass.'],
          ['Speed, because the voltage is shared', 'At fixed energy the heavier ion moves more slowly.'],
          ['Momentum magnitude, because the charge is shared', 'Equal momenta would give identical radii in this field.']),
        hints: [
          'Mark the centre of each semicircle. Think about what the voltage fixes before the ions enter the field.',
          'Combine eV = mv²/2 with evB = mv²/r. Eliminate v to find how mass depends on radius.',
          'Use half the slit-to-mark distance in metres for r. Squaring mv = eBr gives 2meV = e²B²r². For speed divide mv² by mv. For retuning, keep the heavier mass fixed and compare the two values of r²/V.'
        ],
        parts: [
          part('Mass at the nearer mark', 'u', mass(x), 'The observed displacement spans a diameter.',
            `Electric work gives mv²/2 = eV. The sideways force e v B = mv²/r gives mv = eBr. Square this and divide by 2eV to get m = eB²r²/(2V). Use r = ${Number((x / 2000).toFixed(6))} m and divide the mass in kg by 1.661 × 10⁻²⁷ kg/u.`),
          part('Heavier mass minus lighter mass', 'u', mass(y) - mass(x), 'Subtract squared distances before rounding.',
            `At fixed voltage and field, m scales as the square of the mark distance. Multiply the first mass by [(${y}/${x})² − 1]. A linear ratio would apply to ions selected for equal speeds instead.`),
          part('Speed of the heavier ion on entry', 'km/s', 2 * v / (b * y / 2000) / 1000, 'Combine work and momentum without rounding the mass.',
            `Use mv² = 2eV and mv = eBr. Dividing gives v = 2V/(Br), with r = ${Number((y / 2000).toFixed(6))} m. Divide by 1000 to express the result in km/s. The magnetic force does no work.`),
          part('Voltage needed to move the heavier mark to the old nearer position at fixed field', 'V', v * (x / y) ** 2, 'For one species the radius scales with the square root of voltage.',
            `Keeping m, e and B fixed makes r² proportional to V. Shrink the voltage to ${v} × (${x}/${y})² V. Both marks will shift.`)
        ],
        check: 'The speed is far below 300000 km/s, consistent with the energy law used here. A doubly charged ion could mimic a singly charged ion of half its mass.',
        context: 'Francis Aston used a mass spectrograph to identify isotopes of many elements. This simplified magnetic sector illustrates why an instrument sorts by mass per charge.'
      }
    }
  },
  {
    id: 'dock', title: 'A tumbling supply pod', setting: 'Spaceflight',
    topics: ['Momentum', 'Rotation', 'Energy'], level: 'Advanced', minutes: [8, 21, 7], lesson: 'physics-impulse',
    data: [[800, 100, 2, 0.45], [600, 120, 1.8, 0.35], [900, 150, 2.4, 0.6]],
    build([m, p, r, v]) {
      const reduced = m * p / (m + p), inertia = (m / 2 + reduced) * r ** 2
      const omega = -reduced * r * v / inertia, speed = p * v / (m + p)
      const lost = 0.5 * (reduced * v ** 2 - inertia * omega ** 2)
      return {
        story: `A ${p} kg supply pod glides right at ${v} m/s and sticks to the topmost point on the rim (in the overhead view) of a stationary, nonspinning circular platform in space. Viewed from above the platform is a uniform disk of mass ${m} kg and radius ${r} m. The pod’s straight path is tangent to the rim. Can a capture that conserves momentum still heat the latch?`,
        assumptions: 'Model the pod as a point at the rim and the joined system as rigid after impact. Ignore external forces and torques. Use the original inertial frame, rightward positive and counterclockwise positive. Disk inertia about its central normal is MR²/2.',
        model: model('About the shared centre of mass, which angular momentum is conserved across capture?',
          ['The total about the shared centre of mass, using that centre before and after', 'The system centre moves uniformly and internal impulses exert no net torque on the pair.'],
          ['The pod’s alone, since its distance to the disk centre stays fixed during capture', 'The latch impulse changes the pod’s own angular momentum.'],
          ['Only the disk’s spin because the approaching pod is a point', 'A point mass moving along an offset line carries orbital angular momentum.']),
        hints: [
          'Even before impact, the pod carries angular momentum about the pair’s centre of mass. Mark that centre on the line between the disk centre and the pod.',
          'Use linear momentum for the motion of the centre. For rotation, apply the parallel-axis theorem to the disk and include the point mass in the inertia.',
          'Write d = mR/(M + m), where m is the pod mass. Then I = MR²/2 + Md² + m(R − d)². Use Iω = −mv(R − d). In the energy balance subtract both (M + m)V²/2 and Iω²/2 from the initial kinetic energy.'
        ],
        parts: [
          part('Distance from disk centre to combined centre of mass at capture', 'm', p * r / (m + p), 'The centre lies toward the pod.',
            `Put the disk centre at y = 0 and the pod at y = ${r}. Weight the two positions by mass. The shared centre lies at d = ${p} × ${r}/${m + p} m, leaving the pod an arm R − d.`),
          part('Rightward speed of the combined centre', 'm/s', speed, 'Use linear momentum before accounting for spin.',
            `Only the pod initially has momentum. Afterward, motion around the shared centre contributes zero net linear momentum. Thus V = ${p} × ${v}/${m + p} = ${fmt(speed)} m/s.`),
          part('Signed angular velocity immediately after capture', 'rad/s', omega, 'Use the same origin for angular momentum and inertia.',
            `With M for disk mass and m for pod mass, the incoming angular momentum is −(R − d)mv, clockwise. Shift the disk axis by d and add the pod to get I = MR²/2 + Md² + m(R − d)² = ${fmt(inertia)} kg·m². Divide the signed angular momentum by I.`),
          part('Mechanical energy converted into internal energy', 'J', lost, 'Retain both translation and rotation in the final kinetic energy.',
            `Start with mv²/2 = ${fmt(p * v ** 2 / 2)} J. Subtract (M + m)V²/2 = ${fmt((m + p) * speed ** 2 / 2)} J and Iω²/2 = ${fmt(inertia * omega ** 2 / 2)} J. The remainder can heat or deform the latch.`)
        ],
        check: 'A central approach with capture on the near rim would give zero angular momentum about the shared centre. Translation would be unchanged and more kinetic energy would disappear.',
        context: 'Gemini 8 completed the first docking of two spacecraft in orbit in 1966. Its subsequent spin came from a thruster malfunction. This hypothetical capture isolates spin created by the approach geometry alone.'
      }
    }
  },
  {
    id: 'muons', title: 'A clock inside a cosmic ray shower', setting: 'Particle physics',
    topics: ['Special relativity', 'Motion', 'Exponential change', 'Energy'], level: 'Advanced', minutes: [8, 20, 6], lesson: 'physics-measure',
    data: [[1800, 12000, 8640, 0.9], [2100, 15000, 11400, 0.95], [1500, 10000, 6750, 0.9]],
    build([h, n, count, eff]) {
      const f = count / (eff * n), proper = -2.197 * Math.log(f), bg = h / (299.8 * proper)
      const gamma = Math.hypot(1, bg), beta = bg / gamma
      return {
        story: `A mountain station tags ${n} downward muons. A valley counter ${h} m directly below records ${count} of them. Its efficiency for surviving muons is ${eff * 100}%. A colleague argues that nearly all the muons should have decayed because even light takes several muon lifetimes to cross that gap. Infer their energy from the counts.`,
        assumptions: 'Treat counts as expected values. All tagged muons move vertically at one constant speed, with no energy loss or geometric loss. In the muon frame survival after proper time τ is exp(−τ/τ₀), with mean lifetime τ₀ = 2.197 μs. Use c = 299.8 m/μs, rest energy 105.7 MeV and γ = 1/√(1 − β²), where β = v/c. Lab time equals γτ and total energy equals γmc².',
        model: model('Which elapsed time goes directly into the muon survival law?',
          ['A muon crossing the upper and lower stations, timed in its rest frame', 'The crossings occur at one place in that frame. The muon carries the decay clock.'],
          ['The two crossings timed by synchronised station clocks', 'Those clocks give laboratory time. A moving muon accumulates less proper time.'],
          ['Two simultaneous recordings of the stations’ positions in the muon frame', 'These give the contracted distance, but no elapsed time.']),
        hints: [
          'Separate decays in flight from losses in the detector. Which clock travels with the muon?',
          'Correct the final count by dividing by efficiency. Invert the survival law with a natural logarithm. The lab travel time h/(βc) equals γ times the proper time τ.',
          'Set u = h/(cτ) = γβ. From γ² − (γβ)² = 1 find γ without solving for β first. Remove rest energy from total energy. The distance in the muon frame is βcτ.'
        ],
        parts: [
          part('Fraction surviving to the valley, before detection', 'fraction', f, 'Compute the count that perfect detection would have produced.',
            `Each survivor is counted with probability ${eff}. Thus ${count} = ${n} × f × ${eff}. Solving gives f = ${fmt(f)}. Treating every missed count as a decay would make the beam look slower.`),
          part('Elapsed time on a surviving muon’s clock', 'μs', proper, 'The lifetime is a mean, not a half-life.',
            `Take a natural logarithm of f = exp(−τ/τ₀). Then τ = −2.197 ln(${fmt(f)}) = ${fmt(proper)} μs. The sign is positive because survival is below one.`),
          part('Lorentz factor', 'γ', gamma, 'The product γβ is known. Use γ² − (γβ)² = 1.',
            `In the lab the trip takes h/(βc). Divide that time by γ to get τ, so γβ = h/(cτ) = ${fmt(bg)}. Rearranging the definition of γ gives γ = √(1 + (γβ)²) = ${fmt(gamma)}. This implies β = ${fmt(beta)}.`),
          part('Kinetic energy per muon', 'MeV', (gamma - 1) * 105.7, 'Separate total and rest energy.',
            'The time dilation factor also multiplies rest energy to give total energy. Subtract the rest contribution to get K = (γ − 1) × 105.7 MeV.'),
          part('Station separation measured simultaneously in the muon frame', 'm', h / gamma, 'Length contraction acts on the lab separation.',
            `The stations move past the muon. In τ they travel βcτ = ${fmt(beta)} × 299.8 × ${fmt(proper)} m. This agrees with h/γ. Each frame predicts the same survival fraction.`)
        ],
        check: `Without time dilation even a speed approaching c would give at most ${fmt(100 * Math.exp(-h / (299.8 * 2.197)))}% survival. The measured fraction exceeds that ceiling. At fixed survival fraction a longer trip requires greater energy but leaves the elapsed proper time unchanged. A broad energy spectrum would require averaging survival probabilities.`,
        context: 'In 1963 Frisch and Smith published a comparison of muon counts on Mount Washington and near sea level. Their real experiment had to select an energy range and account for energy loss. These are synthetic counts.'
      }
    }
  },
  {
    id: 'transfer', title: 'When should the probe leave?', setting: 'Astrophysics',
    topics: ['Gravity', 'Motion', 'Energy', 'Momentum'], level: 'Advanced', minutes: [9, 23, 7], lesson: 'physics-energy',
    data: [[1, 1.524], [0.723, 1], [1, 2.2]],
    build([a, b]) {
      const mu = 1.327e11, au = 1.496e8, r = a * au, s = b * au
      const v = Math.sqrt(mu / r), w = Math.sqrt(mu / s), u = v * Math.sqrt(2 * s / (r + s))
      const t = Math.PI * Math.sqrt(((r + s) / 2) ** 3 / mu)
      return {
        story: `A probe starts alongside a planet in a circular orbit at ${a} AU from the Sun. Its target follows another circular orbit at ${b} AU. A planner suggests launching when the two planets line up on the same side. Design the two tangential burns and find the actual launch alignment.`,
        assumptions: 'Use prograde coplanar orbits and an elliptical coast tangent to both circles, from perihelion to aphelion. Burns are instantaneous. Ignore planetary gravity and all other bodies. Use μ = GM☉ = 1.327 × 10¹¹ km³/s², 1 AU = 1.496 × 10⁸ km and 86400 s per day. You may use Kepler’s period law. Derive the two coast speeds from energy and angular momentum.',
        model: model('Which way should the probe thrust at the outer tangent to circularise?',
          ['Forward, since it arrives slower than the local circular speed', 'The coast orbit would fall back inward. Extra tangential speed keeps the radius constant.'],
          ['Backward, because it has gained potential energy', 'Braking would lower the opposite end of the orbit even further.'],
          ['Radially outward, to cancel an inward velocity', 'At aphelion the radial velocity is already zero.']),
        hints: [
          'Sketch the two circular orbits and the tangent ellipse. Where does the target have to be when the probe finishes its half-turn?',
          'At radii r and s the velocities u and w are purely tangential. Use ru = sw and u²/2 − μ/r = w²/2 − μ/s. Compare with √(μ/r) at departure and √(μ/s) at arrival.',
          'Substitute w = ru/s in the energy equation and factor the difference of squares. Use A = (r + s)/2 for the semimajor axis. During the coast time π√(A³/μ), the target advances at √(μ/s³) rad/s. Subtract its angular travel from π before converting to degrees.'
        ],
        parts: [
          part('Heliocentric speed just after departure burn', 'km/s', u, 'Keep the solar potential negative at both ends.',
            `Let r and s be the inner and outer radii, u and w the coast speeds. Solar gravity exerts no torque about the Sun, so ru = sw. Energy gives (u² − w²)/2 = μ(1/r − 1/s). Substitute w = ru/s and cancel the common factor s − r to obtain u² = 2μs/[r(r + s)]. Use r = ${fmt(r)} km and s = ${fmt(s)} km.`),
          part('Departure speed increment', 'km/s', u - v, 'Subtract the initial circular speed.',
            `Circular motion needs v²/r = μ/r². The probe already has √(μ/r) = ${fmt(v)} km/s. Both velocities are tangential in the same direction, so subtract this from ${fmt(u)} km/s.`),
          part('Arrival speed increment', 'km/s', w - u * r / s, 'Compare the coast endpoint with the outer circle.',
            `Conservation of angular momentum gives w = ru/s = ${fmt(u * r / s)} km/s. The destination needs √(μ/s) = ${fmt(w)} km/s. The forward burn supplies the difference.`),
          part('Coast duration', 'days', t / 86400, 'The orbit’s major axis is the sum of the turning radii.',
            `The semimajor axis is A = (r + s)/2. Kepler’s law gives period 2π√(A³/μ). Only half a turn is needed, so the coast takes π√(A³/μ) = ${fmt(t)} s. Divide by 86400.`),
          part('Initial angle by which the target leads the departure planet, between 0° and 180°', 'degrees', 180 - t * w / s * 180 / Math.PI, 'Both must reach the opposite side at the same time.',
            `The target moves at angular rate √(μ/s³) rad/s. Multiply by the coast time and convert radians to degrees. It travels ${fmt(t * w / s * 180 / Math.PI)}°, so it must start that much short of 180°. Initial alignment would miss the encounter.`)
        ],
        check: 'As the radii approach equality both increments tend to zero. In the same limit the target covers the entire half-turn during the coast, so the required lead tends to zero too.',
        context: 'Walter Hohmann described this transfer in 1925. The timing constraint explains why interplanetary launches have windows, even when a vehicle is ready early.'
      }
    }
  },
  {
    id: 'ascent', title: 'A sounding rocket’s altitude shortfall', setting: 'Rocket physics',
    topics: ['Gravity', 'Momentum', 'Motion', 'Calculus', 'Energy'], level: 'Expert', minutes: [10, 28, 8], lesson: 'physics-impulse',
    data: [[1200, 720, 40, 2100], [900, 585, 35, 1900], [1500, 975, 45, 2200]],
    build([m, dry, t, u]) {
      const g = 9.81, rate = (m - dry) / t, log = Math.log(m / dry), v = u * log - g * t
      const h = u * (t - dry * log / rate) - g * t ** 2 / 2, top = h + v ** 2 / (2 * g)
      const t2 = 1.2 * t, v2 = u * log - g * t2
      const top2 = u * (t2 - dry * log * 1.2 / rate) - g * t2 ** 2 / 2 + v2 ** 2 / (2 * g)
      return {
        story: `A vertical research flight starts from rest at ground level. The rocket’s mass falls from ${m} kg to ${dry} kg over a ${t} s burn, ejecting gas straight down at ${u} m/s relative to itself. A team proposes stretching the burn by 20% to reduce peak acceleration, keeping the same propellant and exhaust speed. Would the experiment reach the same altitude?`,
        assumptions: 'Use constant mass flow during each burn, constant g = 9.81 m/s², no air or pressure thrust, and a free coast after burnout. Take up as positive. Derive the velocity law from a short momentum balance and integrate it for height. Check that both flights lift off immediately.',
        model: model('What stays fixed when the burn is stretched?',
          ['The integral of thrust acceleration over the burn', 'Each bit of lost mass contributes the same speed increment at the same remaining mass, independent of the clock.'],
          ['The time integral of thrust minus weight over the burn', 'Gravity acts longer, and its impulse depends on the mass history.'],
          ['Height at burnout because the fuel load is unchanged', 'The time spent climbing changes even at the same mass ratio.']),
        hints: [
          'Follow the rocket and the tiny parcel it expels over one short interval. The quoted exhaust speed is relative to the rocket.',
          'Let q be positive mass lost per second. Momentum balance gives m dv/dt = uq − mg with m = M − qt. Substitute dm = −q dt when integrating.',
          'From rest, v(t) = u ln[M/(M − qt)] − gt. For the height integral use the antiderivative m[ln(M/m) + 1] of ln(M/m) with respect to m. The coast adds v²/(2g) using burnout speed.',
          'Stretch T by 1.2 and divide q by 1.2. The ideal logarithmic speed gain is unchanged. Recompute both the powered height and coast height before subtracting the original total.'
        ],
        parts: [
          part('Initial net acceleration for the original burn', 'm/s²', u * rate / m - g, 'Use the initial mass and subtract gravity.',
            `Write q = (${m} − ${dry})/${t} = ${fmt(rate)} kg/s. Over dt the parcel q dt leaves at v − u in the ground frame. The momentum change of rocket plus parcel is m dv − uq dt to first order. Gravity supplies −mg dt, so dv/dt = uq/m − g. At launch m = ${m}. Even with q divided by 1.2 the initial acceleration is ${fmt(u * rate / (1.2 * m) - g)} m/s², positive and increasing as mass falls.`),
          part('Original speed at burnout', 'm/s', v, 'Integrate as the current mass decreases.',
            `At time t the mass is M − qt, where M is launch mass. Integrate from rest using dm = −q dt to get v(t) = u ln[M/(M − qt)] − gt. At burnout the ideal gain is ${fmt(u * log)} m/s and gravity takes ${fmt(g * t)} m/s.`),
          part('Original height at burnout', 'km', h / 1000, 'The velocity is curved. Integrate it instead of averaging endpoints.',
            `For duration T and final mass D, the thrust part of the displacement is (u/q) times the integral of ln(M/m) from D to M. An antiderivative is m[ln(M/m) + 1]. Subtract the gravitational term to get h = u[T − (D/q) ln(M/D)] − gT²/2 = ${fmt(h)} m.`),
          part('Original maximum height above launch', 'km', top / 1000, 'The coast starts at burnout height.',
            `Mass is now fixed. Converting kinetic energy to potential adds v²/(2g) = ${fmt(v ** 2 / (2 * g))} m. Add ${fmt(h)} m before converting to kilometres.`),
          part('Change in maximum height, stretched minus original', 'km', (top2 - top) / 1000, 'Change both duration and mass flow. Recompute the coast as well.',
            `Use T′ = ${fmt(t2)} s, q′ = ${fmt(rate / 1.2)} kg/s. The log stays fixed, but the speed falls to ${fmt(v2)} m/s. The new burnout height is ${fmt(top2 - v2 ** 2 / (2 * g))} m. Adding its shorter coast gives ${fmt(top2)} m. Subtract the original maximum before converting units.`)
        ],
        check: 'Expand h + v²/(2g). The terms in T² cancel. At fixed mass ratio the peak height varies linearly with duration, with slope u[1 − M ln(M/D)/(M − D)] < 0. This assumes the rocket can lift off throughout the comparison.',
        context: 'The ideal rocket equation associated with Konstantin Tsiolkovsky predicts a velocity gain from the mass ratio. Real trajectories also pay a gravity loss that depends on how long the engines run.'
      }
    }
  },
  {
    id: 'modes', title: 'A vibration hiding in the sensors', setting: 'Seismology',
    topics: ['Oscillations', 'Vectors', 'Energy', 'Forces', 'Calculus'], level: 'Expert', minutes: [12, 30, 9], lesson: 'physics-shm-ode',
    data: [[2, 2, 3, 6, 2], [3, 3, 5, 8, -2], [1.5, 4, 6, 9, 3]],
    build([m, f, h, a, b]) {
      const w = 2 * Math.PI * f, z = 2 * Math.PI * h
      const k = m * w ** 2, coupling = m * (z ** 2 - w ** 2) / 2
      const plus = (a + b) / 2, minus = (a - b) / 2, time = 1 / (4 * f)
      const x = -minus * Math.cos(z * time)
      const energy = 0.5 * k * (a ** 2 + b ** 2) + 0.5 * coupling * (a - b) ** 2
      return {
        story: `A seismometer prototype has two identical ${m} kg sliding masses. Each is tied to the fixed frame by its own spring of stiffness k. A third spring of stiffness K links the masses. A tap reveals peaks in the individual recordings at ${f} and ${h} Hz. A technician proposes averaging the two displacement signals to recover every vibration. Reconstruct what that average hides.`,
        assumptions: `Use one horizontal axis, right positive, ideal linear springs, positive stiffnesses and no damping. Displacements from equilibrium start at x₁ = ${a} mm and x₂ = ${b} mm, both released from rest. Derive the two normal modes, then predict the individual motion and energy. The frame remains at rest.`,
        model: model('Which motion is invisible in the average?',
          ['Equal and opposite displacements, even when the link stores energy', 'Averaging projects onto the common direction. The difference direction is perpendicular to it.'],
          ['Motion in phase with equal amplitudes', 'Identical signals survive averaging unchanged.'],
          ['Any motion at the lower peak', 'The low mode does not stretch the link, so both masses move together.']),
        hints: [
          'Imagine displacing the two masses equally in the same direction, then equally in opposite directions. When does the link stretch?',
          'Start with m x₁″ = −kx₁ + K(x₂ − x₁) and its partner with indices exchanged. Add and subtract the equations to find two independent oscillators.',
          'Let s = (x₁ + x₂)/2 and d = (x₁ − x₂)/2. Their squared angular frequencies are k/m and (k + 2K)/m. Use ω = 2πf. Both modes start from rest, so use cosines and recover x₂ = s − d.',
          'At release the spring energy is k(x₁² + x₂²)/2 + K(x₁ − x₂)²/2. Substitute x₁ = s + d and x₂ = s − d. The mixed terms cancel. Find the share belonging to the coordinate absent from the average.'
        ],
        parts: [
          part('Stiffness k of each frame spring', 'N/m', k, 'Find the mode for which the link exerts no force.',
            `Newton’s law gives m x₁″ = −kx₁ + K(x₂ − x₁) and m x₂″ = −kx₂ + K(x₁ − x₂). Add them and divide by two. The mean s obeys s″ = −(k/m)s, the (1, 1) mode. The link adds no stiffness here, so k = m(2π × ${f})².`),
          part('Link stiffness K', 'N/m', coupling, 'Subtract the force equations before comparing squared frequencies.',
            `The half-difference d = (x₁ − x₂)/2 obeys m d″ = −(k + 2K)d. Opposite movements stretch the link twice as far. The (1, −1) mode therefore gives K = m[(2π × ${h})² − (2π × ${f})²]/2.`),
          part('Initial amplitude of the half-difference mode', 'mm', minus, 'Project the initial displacement onto the difference direction.',
            `Write (x₁, x₂) = s(1, 1) + d(1, −1). Solving gives s₀ = ${plus} mm and d₀ = ${minus} mm. Both modal velocities start at zero, so the independent solutions are s₀ cos(2π × ${f}t) and d₀ cos(2π × ${h}t), with time in seconds.`),
          part('Signed x₂ after one quarter of the slower period', 'mm', x, 'The mean first crosses zero here. Reconstruct x₂ from both modes.',
            `At t = 1/(4 × ${f}) s the slow cosine vanishes. The fast phase is π × ${h}/(2 × ${f}) radians, so x₂ = s − d = −${minus} cos(π × ${h}/(2 × ${f})) mm. A zero mean can conceal real motion.`),
          part('Total conserved mechanical energy', 'μJ', energy, 'Count the connecting spring only once.',
            `At release the kinetic energy is zero. The two outer springs store k(x₁² + x₂²)/2 and the link stores K(x₁ − x₂)²/2. With mm squared and N/m, each unit is 10⁻⁶ J. The two terms contribute ${fmt(k * (a ** 2 + b ** 2) / 2)} and ${fmt(coupling * (a - b) ** 2 / 2)} μJ.`),
          part('Fraction of total energy invisible to the average', 'fraction', m * z ** 2 * minus ** 2 / energy, 'Transform energy into the sum and difference coordinates.',
            `Substitute x₁ = s + d and x₂ = s − d. The cross terms cancel, leaving ks₀² + (k + 2K)d₀² at release. Each independent mode conserves its own energy. The hidden share is the second term, ${fmt(m * z ** 2 * minus ** 2)} μJ, divided by the total.`)
        ],
        check: 'For equal nonzero initial displacements and release from rest, the link stays relaxed and the hidden fraction vanishes. If the masses differ, the simple average and difference cease to diagonalise the dynamics.',
        context: 'After the great Chilean earthquake of 1960, researchers measured free oscillations of the whole Earth. A sensor can miss a mode at a node, just as the average here cancels a pattern with opposite signs.'
      }
    }
  }
]

// Textbook exercises isolate the mathematical structure before applying it in a setting.
const traditional = [
  {
    id: 'incline', title: 'A block on a rough incline',
    topics: ['Forces', 'Motion', 'Energy'], level: 'Foundations', minutes: [4, 9, 4], lesson: 'physics-contact',
    data: [[30, 0.2, 6], [40, 0.25, 8], [25, 0.15, 5]],
    build([angle, mu, speed]) {
      const theta = angle * Math.PI / 180
      const slope = 9.81 * Math.sin(theta), drag = mu * 9.81 * Math.cos(theta)
      const distance = speed ** 2 / (2 * (slope + drag)), back = slope - drag
      return {
        story: `A block slides up a fixed plane inclined at ${angle}° above horizontal. Its initial speed is ${speed} m/s. The coefficients of kinetic and static friction are ${mu} and 0.35 respectively. Determine the motion up the plane and back to the starting point.`,
        assumptions: 'Take uphill as positive. Use g = 9.81 m/s². The plane is long enough for the entire motion. Neglect air resistance.',
        model: model('What determines whether the block starts sliding back at the highest point?',
          ['Compare the downslope component of weight with the maximum static friction', 'At the instant of rest, static friction can hold only up to its limiting value.'],
          ['Compare the full weight with kinetic friction', 'Only the parallel component drives the slide. Kinetic friction applies once the block is moving.'],
          ['Zero velocity requires zero acceleration from then on', 'A turning point can have zero speed even when a net force prevents rest.']),
        hints: [
          'Draw a separate force diagram for each direction of travel. Which force along the plane reverses?',
          'Resolve the weight into mg sin θ and mg cos θ. At rest, test tan θ against the static coefficient. While sliding, use v² = u² + 2aΔx.',
          'Write S = g sin θ and F = μₖg cos θ for the frictional acceleration magnitude. On ascent a = −S − F. Use the stopping distance d as the magnitude of the return displacement, with a = −S + F on descent. Compare squared speeds for the energy loss.'
        ],
        parts: [
          part('Signed acceleration while moving uphill', 'm/s²', -slope - drag, 'Both forces along the plane oppose ascent.',
            `The plane supports mg cos θ. Kinetic friction therefore contributes ${fmt(drag)} m/s² downhill, in addition to gravity’s ${fmt(slope)} m/s². Their sum has a negative sign on our axis.`),
          part('Distance along the slope before stopping', 'm', distance, 'At the turn the final speed is zero.',
            `Constant acceleration gives 0 = ${speed}² − 2 × ${fmt(slope + drag)} × d. Divide the initial squared speed by twice the deceleration magnitude.`),
          part('Speed on returning to the starting point', 'm/s', Math.sqrt(2 * back * distance), 'Friction now points uphill.',
            `Since tan(${angle}°) = ${fmt(Math.tan(theta))} exceeds 0.35, the block cannot stay put. The descent acceleration is −${fmt(back)} m/s². Starting from rest with displacement −d gives speed √(2 × ${fmt(back)} × ${fmt(distance)}).`),
          part('Fraction of initial kinetic energy dissipated over the round trip', 'fraction', 2 * drag / (slope + drag), 'Compare kinetic energies at the same height.',
            'The mass and factor of one half cancel in the ratio. Subtract the squared return speed divided by the squared initial speed from one. Gravity does zero net work on the closed path.')
        ],
        check: 'With no friction, the return speed equals the initial speed. If the static coefficient reaches tan θ, the block can stay at the top and the return calculation no longer applies.',
        context: 'A slowly tilted plane gives a way to measure static friction. The critical angle tests the onset of sliding, whereas timing a moving block tests kinetic friction.'
      }
    }
  },
  {
    id: 'string', title: 'Adjacent harmonics of a stretched string',
    topics: ['Waves', 'Oscillations', 'Forces'], level: 'Foundations', minutes: [4, 10, 4], lesson: 'physics-wave-nodes',
    data: [[1.2, 5, 120, 160], [0.9, 4, 250, 300], [1.5, 3, 160, 200]],
    build([length, density, a, b]) {
      const f = b - a, speed = 2 * length * f, tension = density / 1000 * speed ** 2
      return {
        story: `An ideal string of length ${length} m and linear density ${density} g/m is fixed at both ends. Two consecutive normal modes have frequencies ${a} Hz and ${b} Hz. Determine the initial tension, then retune the lower of these two modes to the original higher frequency.`,
        assumptions: 'Assume small transverse oscillations, uniform tension and negligible bending stiffness. Length and linear density remain fixed during retuning.',
        model: model('What stays fixed for the mode being retuned?',
          ['Its number of half-wavelengths along the string', 'The fixed ends constrain the wavelength at a given mode index. Wave speed can change.'],
          ['The wave speed because the length is unchanged', 'Speed depends on tension and linear density. Length enters the boundary condition.'],
          ['The frequency difference between neighbours', 'That spacing changes with the wave speed, just like the fundamental.']),
        hints: [
          'Sketch successive standing waves with a node at each end. How many extra loops appear in the second sketch?',
          'Use L = nλ/2 and v = fλ. Write the two frequencies for n and n + 1, then subtract to eliminate n.',
          'Use the spacing as the fundamental f₁. Then v = 2Lf₁ and T = μv² with μ in kg/m. At fixed mode index, tension scales as frequency squared.'
        ],
        parts: [
          part('Harmonic number of the lower observed mode', 'integer', a / f, 'Divide by the frequency spacing.',
            `Nodes at the ends fit n half-wavelengths into L. Thus fₙ = nv/(2L). Taking the difference between adjacent modes gives f₁ = ${b} − ${a} = ${f} Hz. Divide ${a} by this fundamental.`),
          part('Initial wave speed', 'm/s', speed, 'The fundamental wavelength is twice the length.',
            `At n = 1 the end nodes span half a wavelength. Hence v = 2 × ${length} × ${f} m/s. The same speed must reproduce both measured frequencies.`),
          part('Initial tension', 'N', tension, 'Convert grams per metre to kilograms per metre.',
            `A taut string has speed √(T/μ), so the required tension is ${density / 1000} × ${fmt(speed)}² N.`),
          part('New tension', 'N', tension * (b / a) ** 2, 'The wavelength stays fixed during this change.',
            `Raise the wave speed by the factor ${b}/${a} to reach the new frequency at the original wavelength. This requires multiplying the initial tension by (${b}/${a})².`)
        ],
        check: 'If one resonance had been skipped, the observed gap would be twice the fundamental and this method would overestimate the tension by a factor of four.',
        context: 'The same distinction separates two ways to tune a musical string. A tuning peg changes tension, while stopping a string with a finger changes its vibrating length.'
      }
    }
  },
  {
    id: 'divider', title: 'A capacitor across a potential divider',
    topics: ['Circuits', 'Energy', 'Exponential change'], level: 'Intermediate', minutes: [6, 14, 5], lesson: 'physics-capacitor-time',
    data: [[12, 3, 6, 100], [9, 2, 4, 150], [15, 6, 4, 50]],
    build([supply, r, s, c]) {
      const final = supply * s / (r + s), resistance = r * s / (r + s), tau = c * resistance
      return {
        story: `A resistor R₁ = ${r} kΩ connects the positive terminal of a ${supply} V ideal source to node A through a switch. R₂ = ${s} kΩ and C = ${c} μF each connect A to the negative terminal. At t = 0 the switch closes with the capacitor uncharged.`,
        assumptions: 'Take the negative terminal as zero potential. Find V(t) at A using current balance, then determine the first time it reaches 75% of its final value and the energy stored at that instant.',
        model: model('Why does the capacitor charge to less than the source voltage?',
          ['R₂ continues to conduct at steady state, so R₁ still has a voltage drop', 'The capacitor stops drawing current but the resistor path stays closed.'],
          ['R₂ blocks all current at steady state', 'A resistor conducts at any nonzero voltage across it.'],
          ['The capacitance fixes the final voltage independently of the resistors', 'Capacitance sets the charge required for a given voltage and changes the transient.']),
        hints: [
          'Draw the two paths from A to ground. At late times, which path still carries current?',
          'Use C dV/dt = (Vₛ − V)/R₁ − V/R₂. Set the derivative to zero for the final voltage, then subtract that equilibrium.',
          'The difference V∞ − V decays exponentially with τ = C/(1/R₁ + 1/R₂). Solve exp(−t/τ) = 1 − 0.75 by taking a logarithm. Use the instantaneous voltage in CV²/2.'
        ],
        parts: [
          part('Final potential of A', 'V', final, 'Use both resistors at steady state.',
            `At steady state the capacitor current vanishes. The common resistor current is ${supply}/(${r} + ${s}) mA. Multiply by ${s} kΩ for the drop from A to ground.`),
          part('Time constant', 'ms', tau, 'Collect both terms proportional to V.',
            `Balance currents at A to get C V′ = (Vₛ − V)/R₁ − V/R₂. Subtract the steady solution. The deviation obeys (V − V∞)′ = −(1/R₁ + 1/R₂)(V − V∞)/C. The effective resistance is ${fmt(resistance)} kΩ. Multiplying by ${c} μF gives milliseconds.`),
          part('Time to reach 75% of the final voltage', 'ms', tau * Math.log(4), 'The unfilled fraction follows the exponential.',
            `The initial deviation is −${fmt(final)} V. Thus V(t) = ${fmt(final)}[1 − exp(−t/${fmt(tau)})] V with t in ms. One quarter of the initial gap remains, so t = τ ln 4.`),
          part('Energy stored at that time', 'μJ', c * (0.75 * final) ** 2 / 2, 'Square the actual capacitor voltage.',
            `The capacitor stores energy ∫₀ᑫ(q′/C)dq′ = CV²/2. At this instant V = ${fmt(0.75 * final)} V. Using μF directly gives μJ.`)
        ],
        check: 'At t = 0, the voltage slope must be Vₛ/(R₁C) because R₂ carries no current yet. Differentiating the solution gives V∞/τ, exactly the same value.',
        context: 'This is an example of Thévenin’s theorem. The capacitor sees a single equivalent voltage source and resistance even though current takes two paths.'
      }
    }
  },
  {
    id: 'pulley', title: 'Atwood’s machine with a massive pulley',
    topics: ['Forces', 'Rotation', 'Motion', 'Energy'], level: 'Intermediate', minutes: [6, 16, 5], lesson: 'physics-angular-momentum',
    data: [[2, 5, 2, 1.2], [3, 4, 4, 0.8], [1.5, 3, 3, 1]],
    build([m, n, disk, h]) {
      const a = 9.81 * (n - m) / (n + m + disk / 2)
      return {
        story: `Two hanging masses A (${m} kg) and B (${n} kg) are joined by a light inextensible string passing over a uniform solid disk of mass ${disk} kg and radius 0.20 m. The system is released from rest. B descends ${h} m before reaching the floor.`,
        assumptions: 'The string stays taut and does not slip. The axle is fixed and frictionless. Both masses move vertically without obstruction. Use g = 9.81 m/s² and neglect drag.',
        model: model('Why can a massless string have different tensions on the two sides?',
          ['Contact with the rim transfers a torque to the disk', 'The tensions on the two free spans differ because the wrapped part experiences a tangential contact force.'],
          ['The heavier body stretches its end more', 'An inextensible string cannot explain the difference by stretching.'],
          ['Equal tensions rotate the disk because the forces point down on both sides', 'Downward forces on opposite sides have opposite moments. Equal tensions would give no angular acceleration.']),
        hints: [
          'Draw three free-body diagrams. A and B share an acceleration magnitude, but the disk needs its own equation.',
          'Use Tₐ − mg = ma, ng − Tᵦ = na for masses m and n. For the disk use net torque Iα with α = a/R.',
          'Substituting I = MR²/2 gives Tᵦ − Tₐ = Ma/2. Add the two mass equations and substitute this tension difference. Then use v² = 2ah and ω = v/R.'
        ],
        parts: [
          part('Downward acceleration of B', 'm/s²', a, 'Include the rotational inertia.',
            `Write Tₐ − mg = ma and ng − Tᵦ = na. The rim torque gives (Tᵦ − Tₐ)R = (MR²/2)(a/R). Adding the force equations now gives a = (${n} − ${m}) × 9.81/(${n} + ${m} + ${disk}/2).`),
          part('Tension on side A', 'N', m * (9.81 + a), 'A accelerates upward.',
            `The upward pull on A exceeds its weight by ma. Its tension is ${m} × (9.81 + ${fmt(a)}) N.`),
          part('Tension on side B', 'N', n * (9.81 - a), 'B accelerates downward.',
            `The weight of B exceeds its upward tension by na. Its tension is ${n} × (9.81 − ${fmt(a)}) N. The difference between the two tensions must equal ${fmt(disk * a / 2)} N.`),
          part('Angular speed just before B reaches the floor', 'rad/s', Math.sqrt(2 * a * h) / 0.2, 'Convert the rim speed to angular speed.',
            `Constant acceleration over ${h} m gives v = √(2a × ${h}). With no slip, the string moves at the rim speed. Divide by 0.20 m.`),
          part('Kinetic energy of the disk at that instant', 'J', disk * a * h / 2, 'Use the disk’s moment of inertia.',
            `The rotational energy Iω²/2 is Mv²/4. With v² = 2ah this becomes ${disk} × ${fmt(a)} × ${h}/2 J.`)
        ],
        check: 'The net loss of potential energy is (n − m)gh. It must equal (m + n)v²/2 + Mv²/4. The radius cancels in this balance even though it affects angular speed.',
        context: 'George Atwood’s eighteenth-century apparatus made gravitational acceleration easier to measure by letting two nearly equal weights oppose each other.'
      }
    }
  },
  {
    id: 'hoop', title: 'Equilibria on a rotating hoop',
    topics: ['Rotation', 'Forces', 'Oscillations', 'Calculus'], level: 'Advanced', minutes: [10, 21, 6], lesson: 'physics-shm-ode',
    data: [[0.5, 6, 0.2], [0.8, 5, 0.15], [0.3, 8, 0.25]],
    build([r, w, m]) {
      const critical = Math.sqrt(9.81 / r), c = (critical / w) ** 2, omega = w * Math.sqrt(1 - c ** 2)
      return {
        story: `A bead of mass ${m} kg slides without friction on a vertical circular hoop of radius ${r} m. A motor rotates the hoop steadily about its vertical diameter at Ω = ${w} rad/s. Let θ be signed angular displacement along the hoop from its lowest point. Find the positive equilibrium below the horizontal diameter and analyse small oscillations about it.`,
        assumptions: 'Work in the rotating frame. Use g = 9.81 m/s². The centrifugal force is mΩ²ρ outward from the axis at distance ρ. The Coriolis force has no component along the hoop. Derive the tangential equation and linearise in radians.',
        model: model('What happens to the bottom equilibrium as Ω passes upward through the critical value?',
          ['It remains an equilibrium but becomes unstable', 'Both tangential forces vanish at the bottom. Their slopes determine the response to a displacement.'],
          ['It moves continuously up one side and ceases to exist at the bottom', 'The bottom is on the rotation axis for every speed. There is no preferred side.'],
          ['It remains stable because gravitational potential is lowest there', 'In the rotating frame the centrifugal term also contributes to the response.']),
        hints: [
          'Sketch the unit tangent at positive θ. The bead’s horizontal distance to the axis changes as it moves along the hoop.',
          'Project gravity and centrifugal force onto the tangent. For θ″ = F(θ), test stability at a root θ₀ using the sign of F′(θ₀).',
          'Use F(θ) = sin θ (Ω² cos θ − g/R). Keep the sin θ = 0 branch when finding the threshold. At the other root, the bracket vanishes and the squared oscillation frequency is −F′(θ₀).'
        ],
        parts: [
          part('Critical rotation rate for loss of linear stability at the bottom', 'rad/s', critical, 'Keep the bottom solution before dividing by sin θ.',
            `At positive θ the axis distance is R sin θ. Project onto the tangent to get mRθ″ = −mg sin θ + mΩ²R sin θ cos θ. Near zero this gives θ″ ≈ (Ω² − g/R)θ. The restoring coefficient vanishes at Ω = √(9.81/${r}).`),
          part('Positive equilibrium angle at the given rate', 'rad', Math.acos(c), 'At a nonzero equilibrium the two tangential forces balance.',
            `Since Ω exceeds the critical rate, cos θ₀ = g/(RΩ²) = ${fmt(c)} lies between zero and one. Take the positive inverse cosine. Symmetry gives another equilibrium at −θ₀.`),
          part('Magnitude of the centrifugal force there', 'N', m * w ** 2 * r * Math.sqrt(1 - c ** 2), 'The radius of the horizontal circle is smaller than R.',
            `Insert ρ = ${r} sin θ₀ into mΩ²ρ. This force is horizontal. Only its component along the tangent balances the tangential part of gravity.`),
          part('Angular frequency of small oscillations about the positive equilibrium', 'rad/s', omega, 'Differentiate the entire right side of the angular equation.',
            'Write θ = θ₀ + δ. The derivative of sin θ (Ω² cos θ − g/R) at θ₀ is −Ω² sin² θ₀ because the bracket itself vanishes. Thus δ″ + Ω² sin² θ₀ δ ≈ 0. The negative slope restores the bead, giving frequency Ω sin θ₀.'),
          part('Small oscillation period', 's', 2 * Math.PI / omega, 'Distinguish the motor rate from the oscillation rate.',
            `A full cycle spans 2π radians of oscillation phase. Divide 2π by ${fmt(omega)} rad/s. The motor completes more than one turn in this time.`)
        ],
        check: 'As the rotation rate approaches the critical value from above, θ₀ tends to zero and the small oscillation period diverges. Exactly at the threshold, a linear approximation alone cannot classify stability.',
        context: 'This is a pitchfork bifurcation. A symmetric stable state gives way to two equivalent stable states, and a tiny displacement from rest can confine oscillations to one side.'
      }
    }
  },
  {
    id: 'rod', title: 'Magnetic damping of a spring oscillator',
    topics: ['Magnetism', 'Circuits', 'Oscillations', 'Energy', 'Calculus'], level: 'Expert', minutes: [11, 26, 8], lesson: 'physics-damped-motion',
    data: [[0.2, 5, 0.5, 2, 1, 8], [0.1, 10, 0.4, 2.5, 2, 6], [0.25, 4, 0.6, 2, 1.2, 10]],
    build([m, k, l, b, r, cm]) {
      const drag = (b * l) ** 2 / r, rate = drag / (2 * m), omega = Math.sqrt(k / m - rate ** 2)
      const turn = Math.PI / omega, factor = Math.exp(-rate * turn)
      return {
        story: `A conducting rod of mass ${m} kg spans two parallel horizontal rails ${l} m apart. The rod slides along the rails, perpendicular to its length. A spring of stiffness ${k} N/m pulls it toward x = 0. A resistor closes the circuit at one end of the rails. Total resistance is ${r} Ω. A uniform ${b} T field is perpendicular to the rail plane.`,
        assumptions: `Release the rod from rest at x = +${cm} cm. The rails extend far enough in both directions. Neglect friction, self-inductance and radiation. Use Faraday’s law and the magnetic force on a current to derive x(t). Find the first turning point after release and the Joule heat produced up to that time.`,
        model: model('What fixes the sign of the magnetic force as the rod oscillates?',
          ['It opposes velocity on both halves of the cycle', 'Reversing the velocity reverses the induced current, and therefore the magnetic force.'],
          ['It always points toward x = 0', 'The spring responds to position. The emf responds to changing area.'],
          ['It always points away from the resistor', 'The sign of the flux change reverses with the rod’s motion.']),
        hints: [
          'A displacement dx sweeps out a strip of area. Relate the rate at which flux changes to the current and then to the force.',
          'With rod length ℓ, the emf magnitude is Bℓ|x′|. Use I = emf/R and force magnitude Bℓ|I|. Write the resulting equation as x″ + 2αx′ + ω₀²x = 0.',
          'For α < ω₀, write x = exp(−αt)[A cos(ωt) + D sin(ωt)] with ω² = ω₀² − α². Rest at release gives Dω = αA. Differentiate the product before finding the next zero of velocity.',
          'At the first later turning point ωt = π. Compare spring energies there and at release. With negligible inductance there is no stored circuit energy to subtract.'
        ],
        parts: [
          part('Damping coefficient b in the force −bx′', 'kg/s', drag, 'Use both the induced current and the magnetic force it causes.',
            `The flux changes at rate Bℓx′ up to orientation. The induced current magnitude is Bℓ|x′|/R. Multiplying by Bℓ again and applying Lenz’s law gives −(Bℓ)²x′/R. Thus b = (${b} × ${l})²/${r}.`),
          part('Positive exponential decay rate of the displacement envelope', 's⁻¹', rate, 'The coefficient of x′ after division by mass is twice the decay rate.',
            `Newton’s law gives mx″ + bx′ + kx = 0. Substitution of exp(st) gives ms² + bs + k = 0. The roots have real part −b/(2m), so α = ${fmt(drag)}/(2 × ${m}).`),
          part('Damped angular frequency', 'rad/s', omega, 'Find the imaginary part of the characteristic roots.',
            `Completing the square gives (s + α)² = α² − k/m. Here k/m = ${fmt(k / m)} s⁻² exceeds α² = ${fmt(rate ** 2)} s⁻². The two complex roots give ω = √(k/m − α²).`),
          part('First positive time when the rod is at rest again', 's', turn, 'The derivative of the exponential contributes to the initial velocity.',
            `For x₀ = ${cm} cm, x(0) = x₀ and x′(0) = 0 give x(t) = x₀ exp(−αt)[cos(ωt) + (α/ω)sin(ωt)]. Differentiate. The cosine terms cancel, leaving x′ = −x₀ exp(−αt)[k/(mω)] sin(ωt). The first later zero occurs at π/ω.`),
          part('Signed displacement at that instant', 'cm', -cm * factor, 'Evaluate both trigonometric factors at π.',
            `The sine vanishes and the cosine equals −1. Thus x = −${cm} exp(−απ/ω) cm. The rod has crossed equilibrium and retains ${fmt(100 * factor)}% of its original displacement magnitude.`),
          part('Total heat released in the circuit by then', 'mJ', k * (cm / 100) ** 2 / 2 * (1 - factor ** 2) * 1000, 'Use the mechanical energy difference at two instants of zero speed.',
            `The power lost to damping is b(x′)² = I²R. The missing mechanical energy all becomes heat. The initial spring energy is ${fmt(0.5 * k * (cm / 100) ** 2 * 1000)} mJ. Multiply by 1 − exp(−2απ/ω) because energy is quadratic in displacement.`)
        ],
        check: 'With no magnetic field from the outset, b vanishes and the rod reaches the opposite displacement with no heat loss. Strong enough damping eliminates the second turning point altogether.',
        context: 'Eddy-current dampers also turn motion into heat without sliding friction. Here a single conducting loop makes the energy balance explicit.'
      }
    }
  }
]

export const studies = [
  ...applications.map(s => ({ ...s, format: 'Real-world' })),
  ...traditional.map(s => ({ ...s, format: 'Traditional' }))
]
export const duration = study => study.minutes.reduce((sum, n) => sum + n, 0)
export const levels = ['Foundations', 'Intermediate', 'Advanced', 'Expert']
export const catalogue = [...studies].sort((a, b) => duration(a) - duration(b))

export function matchingStudies({ level, format, setting, topics = [], match } = {}) {
  return catalogue.filter(study => (!format || study.format === format) && (!level || study.level === level) && (!setting || study.setting === setting) &&
    (!topics.length || topics[match === 'any' ? 'some' : 'every'](topic => study.topics.includes(topic))))
}

export const keys = study => study.data.map((_, i) => study.id + '/' + (i + 1))

// Give each scenario a turn before revisiting a previous one. Keep drafts accessible.
export function generate(pool, records, shuffle = false) {
  const candidates = pool.flatMap(keys)
  const unseen = candidates.filter(key => !records[key])
  const unfinished = candidates.filter(key => !records[key]?.submitted)
  const available = unseen.length ? unseen : unfinished.length ? unfinished : candidates
  const freshStudy = pool.find(s => keys(s).every(key => !records[key]))
  const first = freshStudy ?? pool.find(s => keys(s).some(key => available.includes(key)))
  const options = shuffle || !first ? available : keys(first).filter(key => available.includes(key))
  return options[Math.floor(Math.random() * options.length)]
}

export function parseQuantity(input) {
  const text = String(input).trim().replaceAll('−', '-')
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return null
  return Number.isFinite(Number(text)) ? Number(text) : null
}

export function gradeFieldwork(problem, response) {
  const results = problem.parts.map(({ value, cue, unit }, i) => {
    const answer = parseQuantity(response['p' + i])
    if (answer === null) return { correct: false, feedback: 'Enter a finite number.' }
    if (unit === 'integer' && !Number.isInteger(answer)) return { correct: false, feedback: 'The harmonic number must be an integer.' }
    const ratio = answer / value
    if (Math.abs(ratio - 1) <= 0.005 + Number.EPSILON) return { correct: true }
    const feedback = Math.abs(ratio + 1) < 0.005 ? 'The magnitude fits. Check the sign.' :
      [0.001, 0.01, 100, 1000].some(f => Math.abs(ratio / f - 1) < 0.005) ? 'Check the unit conversion.' :
        [0.5, 2].some(f => Math.abs(ratio / f - 1) < 0.005) ? 'Look for a factor of two.' : ''
    return { correct: false, feedback: (feedback + ' ' + cue).trim() }
  })
  const modelCorrect = response.model === '0'
  return { modelCorrect, results, score: Number(modelCorrect) + results.filter(item => item.correct).length, total: results.length + 1 }
}
