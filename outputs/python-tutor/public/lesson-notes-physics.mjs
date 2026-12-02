// Physics lesson notes, keyed by block ID. See lesson-notes.mjs for the fields.
export const physicsNotes = {
  // Measurement and motion
  'physics-measure': {
    key: 'Fix an **origin**, a **positive direction** and **units** before comparing readings. Displacement depends on the chosen direction; distance travelled does not.',
    terms: [['displacement', 'final position minus initial position, with a sign'], ['distance', 'total path length, never negative'], ['resolution', 'the smallest step an instrument displays, not its accuracy']],
    pitfall: 'Mixing units in one calculation, such as centimetres with metres. Convert everything to SI units first (1 m = 100 cm) and keep the unit on every number.'
  },
  'physics-graphs': {
    key: 'On a position–time graph, **height** gives position and **slope** gives velocity: v = Δx / Δt, later minus earlier.',
    terms: [['velocity', 'rate of change of position, with direction'], ['speed', 'the size of the velocity']],
    pitfall: 'Reading the higher line as the faster object. Height compares positions; steepness compares velocities.'
  },
  'physics-acceleration': {
    key: 'v = v₀ + at, x = x₀ + v₀t + ½at² and v² = v₀² + 2a(x − x₀) hold **only while a is constant**. A projectile has a = −g vertically and 0 horizontally, on one shared clock.',
    terms: [['acceleration', 'rate of change of velocity'], ['projectile', 'an object moving under gravity alone']],
    pitfall: 'Using different times for the horizontal and vertical motion. Both components share one clock: find the flight time from the vertical motion, then use it for the horizontal distance.'
  },
  'physics-samples': {
    key: 'Displacement between velocity samples is the **signed area** under your chosen model of v(t). A straight segment gives Δt × average of the two velocities.',
    pitfall: 'Taking absolute values of negative velocities. Area below the axis is backward displacement and must count as negative.'
  },

  // Forces
  'physics-system': {
    key: 'Choose one system and draw **only forces exerted on it** by outside objects. Newton\'s second law uses their vector sum: ΣF = ma.',
    terms: [['free-body diagram', 'a sketch of one system with every external force on it'], ['Newton\'s third law', 'A pushes B exactly as hard as B pushes A, in the opposite direction, on a different object']],
    pitfall: 'Adding a "force of motion" because the object is moving. Every force needs an outside object that exerts it; if you cannot name one, the arrow does not belong.'
  },
  'physics-components': {
    key: 'Split every force into components along your axes, then write **one equation per axis**: ΣFₓ = maₓ and ΣF_y = ma_y.',
    terms: [['component', 'the part of a vector along one axis'], ['normal force', 'the perpendicular push of a surface']],
    pitfall: 'Putting the whole rope tension into the horizontal equation. Only its horizontal component pulls the crate along; the vertical component belongs in the other equation.'
  },
  'physics-contact': {
    key: 'Static friction takes **whatever value** (up to μₛN) stops slipping; kinetic friction on a sliding contact is μₖN. Decide which case you are in before computing.',
    terms: [['static friction', 'friction between surfaces not sliding relative to each other'], ['kinetic friction', 'friction on a sliding contact']],
    pitfall: 'Using μₖ for an object that has not started sliding, or μₛ for one that already slides. Decide first whether the contact is slipping.'
  },
  'physics-circular': {
    key: 'Moving in a circle at steady speed still means accelerating, because the direction changes. The acceleration points to the **centre**, with size v²/r.',
    terms: [['centripetal acceleration', 'the centre-pointing acceleration of circular motion, v²/r']],
    pitfall: 'Adding a "centrifugal force" to the free-body diagram. No outside object exerts it. The real forces (tension, friction, gravity) supply the net inward force.'
  },

  // Work, energy and momentum
  'physics-work': {
    key: 'Work by a constant force is W = F d cos θ: only the component **along the displacement** does work. The net work equals the change in kinetic energy.',
    terms: [['work', 'energy transferred by a force acting through a displacement'], ['kinetic energy', '½mv²']],
    pitfall: 'Forgetting that work can be negative. A force opposing the motion, such as friction, does negative work and lowers the kinetic energy.'
  },
  'physics-energy': {
    key: 'Mechanical energy (kinetic + potential) stays constant **only** when no dissipative forces such as friction or drag do work on the system.',
    terms: [['gravitational potential energy', 'mgh relative to a chosen reference height'], ['dissipative force', 'a force that converts mechanical energy into heat or sound']],
    pitfall: 'Mixing reference heights. Potential energy depends on the chosen zero, so pick one level and use it for every position in the calculation.'
  },
  'physics-impulse': {
    key: 'Momentum p = mv is a vector. The system\'s total momentum changes only by the **net external impulse**; internal forces between parts cancel in pairs.',
    terms: [['momentum', 'mass × velocity'], ['impulse', 'force × time, equal to the change in momentum']],
    pitfall: 'Adding momentum magnitudes and ignoring direction. Choose a positive direction; a cart moving left has negative momentum.'
  },

  // Torque and equilibrium
  'physics-moments': {
    key: 'Torque = force × **perpendicular** distance from the pivot to the force\'s line of action. Sign it by the turn it causes; here counterclockwise is positive.',
    terms: [['torque (moment)', 'the turning effect of a force about a pivot'], ['lever arm', 'the perpendicular distance from pivot to the line of action']],
    pitfall: 'Multiplying the force by the straight-line distance to its point of application. Only the perpendicular distance counts; a force pointing straight at the pivot has zero torque.'
  },
  'physics-couple': {
    key: 'Static equilibrium needs **both** ΣF = 0 and Στ = 0. Satisfying one says nothing about the other.',
    terms: [['couple', 'two equal, opposite, parallel forces acting along different lines']],
    pitfall: 'Taking moments about only one convenient point. In equilibrium the net torque is zero about **every** point, so a second pivot is a free check of your answer.'
  },
  'physics-supports': {
    key: 'Take moments about a point where an **unknown force acts**, so it drops out of the equation. Then check your answer with a second pivot or the force balance.',
    pitfall: 'Placing a beam\'s weight at the end. A uniform beam\'s weight acts at its centre.'
  },
  'physics-balance': {
    key: 'Predict the sign of the net moment before adding a balancing load: the new load must supply an equal and opposite moment. Then check the support force with ΣF = 0.',
    pitfall: 'Stopping once the moments balance. The pivot still has to carry the total weight, so the vertical forces must balance too.'
  },

  // Oscillations and waves
  'physics-repeat-motion': {
    key: 'The period T is the time to return to the **same state**, same position and same direction of motion. Frequency f = 1/T.',
    terms: [['amplitude', 'the greatest distance from equilibrium'], ['period', 'time for one full cycle'], ['frequency', 'cycles per second, in hertz (Hz)']],
    pitfall: 'Measuring amplitude from one extreme to the other. That distance is twice the amplitude; amplitude is measured from equilibrium.'
  },
  'physics-spring-motion': {
    key: 'Hooke\'s law F = −kx always pulls back towards equilibrium, so the cart overshoots and oscillates with period T = 2π√(m/k), whatever the amplitude.',
    terms: [['restoring force', 'a force pointing back towards equilibrium'], ['spring constant k', 'force per unit stretch, in N/m']],
    pitfall: 'Expecting a bigger swing to take longer. For an ideal spring the period depends only on m and k: a larger amplitude covers more distance at higher speeds in the same time.'
  },
  'physics-wave-travel': {
    key: 'A wave moves a **pattern**, not the medium: v = fλ. A snapshot shows wavelength along position; a sensor record shows period along time.',
    terms: [['wavelength λ', 'distance between neighbouring crests'], ['wave speed', 'how fast the pattern travels']],
    pitfall: 'Reading a time spacing on a sensor graph as the wavelength. Check the horizontal axis: metres give λ, seconds give T.'
  },
  'physics-wave-superpose': {
    key: '**Superposition:** where waves overlap in a linear medium, the displacement is the sum of the separate signed displacements. Each wave then continues unchanged.',
    terms: [['constructive interference', 'displacements add to a larger size'], ['destructive interference', 'displacements cancel at least in part']],
    pitfall: 'Adding sizes and ignoring signs. A crest of +2 cm meeting a trough of −3 cm gives −1 cm, not 5 cm.'
  },
  'physics-wave-nodes': {
    key: 'Fixed ends must be **nodes**, so a whole number of half-wavelengths fits the length: L = nλ/2, giving fₙ = n v / (2L).',
    terms: [['node', 'a point that never moves'], ['antinode', 'a point with the largest oscillation'], ['harmonic', 'the standing wave with n half-wavelengths']],
    pitfall: 'Counting nodes as half-wavelengths. The nth harmonic has n half-wavelengths and n + 1 nodes, including both fixed ends.'
  },
  'physics-wave-sound': {
    key: 'Pitch follows **frequency**, loudness follows **amplitude**, and the speed is set by the medium. Beats occur at |f₁ − f₂|; a moving source changes the frequency heard, not the speed of sound.',
    terms: [['beat frequency', 'the rate the loudness rises and falls, |f₁ − f₂|'], ['Doppler shift', 'a frequency change caused by the motion of source or listener']],
    pitfall: 'Confusing beats with a Doppler shift. Beats come from two sources of slightly different frequency heard together; a Doppler shift comes from motion and needs only one source.'
  },

  // Electric charge and field
  'physics-charge-interactions': {
    key: 'Like charges repel, unlike attract, along the line joining them. **Coulomb\'s law** F = k|q₁q₂|/r² falls off as the inverse square of distance.',
    terms: [['inverse-square law', 'double the distance, a quarter of the force'], ['coulomb (C)', 'the SI unit of charge']],
    pitfall: 'Scaling force linearly with distance. Because of the r², halving the distance multiplies the force by 4, not 2.'
  },
  'physics-electric-field': {
    key: 'The field **E** is the force per unit positive charge, a vector. Add the field vectors from every source first, then F = qE gives the force on any charge.',
    terms: [['electric field', 'force per coulomb on a small positive test charge, in N/C']],
    pitfall: 'Forgetting that a negative charge feels a force **opposite** to E. The field direction is defined for a positive test charge.'
  },
  'physics-electric-potential': {
    key: 'Potential V is energy per unit charge, a **scalar**: add the signed values from each source as plain numbers. Field is a vector and can cancel where potential does not.',
    terms: [['electric potential', 'potential energy per coulomb, in volts'], ['potential difference', 'the change in V between two points, which is what a voltmeter reads']],
    pitfall: 'Mixing up the units. Field is in N/C (the same as V/m) and points somewhere; potential is in volts and has no direction. A voltmeter reads a potential **difference**, never a field.'
  },
  'physics-capacitance': {
    key: 'A capacitor stores separated charge, +Q and −Q, and energy in its field. **C = Q/V**: capacitance is charge per volt.',
    terms: [['capacitance', 'charge stored per volt, in farads (F)']],
    pitfall: 'Thinking a capacitor stores net charge. Its two plates hold equal and opposite charge; the total is zero, and what is stored is the separation (and its energy).'
  },

  // Circuits
  'physics-current-voltage': {
    key: 'Current I is charge per second through a point; voltage V is energy per coulomb between two points; power P = IV. A resistor obeys **V = IR**.',
    terms: [['ampere (A)', 'one coulomb per second'], ['volt (V)', 'one joule per coulomb'], ['resistance', 'V/I, in ohms (Ω)']],
    pitfall: 'Saying a voltage flows through a component. Voltage is measured **across** two points; current flows **through** a point.'
  },
  'physics-resistor-network': {
    key: '**Series:** same current, resistances add. **Parallel:** same voltage, conductances add: 1/R = 1/R₁ + 1/R₂. Identify the nodes before calculating.',
    terms: [['series', 'one path, so the same current flows through each part'], ['parallel', 'both ends connected to the same two nodes']],
    pitfall: 'Calling two resistors parallel because they look side by side. They are parallel only if both of their ends share the same two nodes.'
  },
  'physics-kirchhoff': {
    key: '**Junction rule:** current in equals current out. **Loop rule:** the signed voltage changes around any closed loop add to zero.',
    terms: [['junction', 'a point where three or more wires meet'], ['conventional current', 'the direction positive charge would move']],
    pitfall: 'Mixing sign conventions within one loop. Pick a direction to walk the loop and keep it: crossing a resistor in the direction of the current is a drop of IR, against it a rise.'
  },
  'physics-capacitor-time': {
    key: 'Through a resistor a capacitor\'s voltage changes **exponentially** with time constant τ = RC; after about 5τ it has essentially finished.',
    terms: [['time constant τ', 'the time to cover about 63% of the remaining change']],
    pitfall: 'Expecting the capacitor voltage to jump when the switch closes. The charge on the plates cannot change instantly, so the voltage starts where it was.'
  },

  // Magnetism
  'physics-magnetic-sources': {
    key: 'Currents make magnetic fields. Around a straight wire the field circles the current (**right-hand grip**: thumb along I, fingers along B).',
    terms: [['magnetic field B', 'measured in teslas (T)'], ['right-hand grip rule', 'thumb along current, curled fingers give the field direction']],
    pitfall: 'Using your left hand, or following electron flow. The rule uses the right hand with **conventional** current.'
  },
  'physics-magnetic-force': {
    key: 'F = q(**v** × **B**): perpendicular to both v and B, of size |q|vB sin θ. Find the direction for a positive charge, then reverse it for a negative one.',
    terms: [['cross product', 'a vector perpendicular to both factors, direction by the right-hand rule']],
    pitfall: 'Forgetting the charge sign. An electron moving the same way as a proton feels the opposite magnetic force.'
  },
  'physics-magnetic-paths': {
    key: 'A magnetic force is always perpendicular to velocity, so it **does no work**: it bends a path (radius r = mv/(|q|B)) without changing speed. On a current loop the forces on opposite sides can also turn the loop, which is how a motor works.',
    pitfall: 'Thinking a magnetic field can speed up a charged particle. It changes only the direction of motion; an electric field is needed to change the speed.'
  },

  // Induction
  'physics-magnetic-flux': {
    key: 'Flux Φ = BA cos θ, where θ is the angle between **B** and the loop\'s **normal**. It is largest when the field passes straight through the loop.',
    terms: [['magnetic flux', 'how much field passes through a loop, in webers (Wb)'], ['normal', 'an arrow perpendicular to the loop\'s surface']],
    pitfall: 'Measuring θ from the plane of the loop instead of its normal. That swaps cos for sin and gives zero flux where it should be largest.'
  },
  'physics-faraday-lenz': {
    key: '**Faraday:** emf = −N ΔΦ/Δt, so only a **changing** flux induces an emf. **Lenz:** the induced current opposes the change that causes it.',
    pitfall: 'Thinking the induced current always opposes the field. It opposes the **change** in flux: when the flux is falling, the induced field points the same way as the original field.'
  },
  'physics-generator-transformer': {
    key: 'A generator changes flux by **motion** and turns mechanical work into electrical energy. A transformer changes flux with an alternating current: V_s/V_p = N_s/N_p, and an ideal one conserves power.',
    pitfall: 'Thinking a step-up transformer creates energy. Raising the voltage lowers the current in the same ratio, so power in equals power out at best.'
  },
  'physics-electromagnetic-waves': {
    key: 'Light and radio are electromagnetic waves: perpendicular E and B fields regenerating each other, travelling at c ≈ 3.00 × 10⁸ m/s in vacuum, with c = fλ.',
    terms: [['electromagnetic spectrum', 'radio, microwave, infrared, visible, ultraviolet, X-ray and gamma, in order of rising frequency']],
    pitfall: 'Thinking electromagnetic waves need a medium, like sound does. They cross the vacuum of space; a medium such as glass only slows them.'
  }
}
