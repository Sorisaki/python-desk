// Physics misconception catalog and chapter diagnostics (Physics rework batch 1, 2026-12-09).
//
// Shape shared with the tutor's aggregator (public/misconceptions.mjs, when it lands):
//   physicsMisconceptions['phys.<kebab-id>'] = { belief, model, sources, confront, prereq, appeal, breaker }
//   belief   what the learner thinks, one sentence
//   appeal   why a sensible person believes it (the feedback starts here, not with "wrong")
//   breaker  one observation or quick calculation that the belief cannot survive
//   model    the expert idea that replaces it
//   confront the lesson block that repairs it; prereq lists earlier blocks it leans on
//   sources  repo-safe catalog IDs only. FCI-derived entries name the belief, never an item number.
//
// Each chapter diagnostic item probes one misconception twice: `pre` opens the chapter before any
// teaching, `post` rechecks the same idea in a new situation after the last block. Misconceptions
// are context-bound (Hestenes, Wells and Swackhamer 1992), so a pass in one setting is not proof.
// Every wrong option is tagged with the misconception it diagnoses; tests/physics-diagnostics.test.mjs
// checks that every tag resolves and every option set has exactly three options.

const fci = 'hestenes-1992-fci'
const image = 'tall-vinner-1981-concept-image'
const waves = 'wittmann-1999-mechanical-waves'
const college = 'openstax-college-physics-2e'
const teal = 'mit-8.02t'

export const physicsMisconceptions = {
  // Measurement and motion
  'phys.height-is-speed': {
    belief: 'The higher a line sits on a position–time graph, the faster the object is moving.',
    appeal: 'On most everyday charts, higher means more, so a high line looks like a lot of speed.',
    breaker: 'A cart parked at x = 10 m draws a flat line high on the graph, yet its speed is zero. A cart driving away from x = 0 at 2 m/s draws a low rising line. Height reports where; steepness reports how fast.',
    model: 'Velocity is the slope of the position–time graph. Height gives position only.',
    confront: 'physics-graphs', prereq: ['physics-measure'], sources: [image, 'carlson-2002-covariation', college]
  },
  'phys.crossing-means-same-speed': {
    belief: 'Where two position–time lines cross, the two objects have the same speed.',
    appeal: 'The lines meet, so something about the objects must be equal there, and speed is what we usually compare.',
    breaker: 'A car overtaking a bus is level with it for one instant, so their lines cross, yet the car is clearly faster. Equal position is not equal speed.',
    model: 'A crossing means equal position at the same time. Equal speed means equal slopes.',
    confront: 'physics-graphs', prereq: ['physics-measure'], sources: [image, college]
  },
  'phys.graph-as-picture': {
    belief: 'A motion graph is a picture of the path, so a curve shaped like a hill means the object went up a hill.',
    appeal: 'Diagrams of roads and ramps look like graphs, and the eye reads shape before it reads axes.',
    breaker: 'A cart on a perfectly level rail that speeds up draws an upward-curving position line. Nothing climbed anything; the curve shows position growing faster as time passes.',
    model: 'Each axis is a measured quantity. Read the slope and its change, not the shape as scenery.',
    confront: 'physics-graphs', prereq: [], sources: [image, college]
  },
  'phys.zero-velocity-zero-acceleration': {
    belief: 'At the instant an object stops, such as the top of a throw, its acceleration is zero.',
    appeal: 'At that instant nothing seems to be happening, and zero speed feels like zero everything.',
    breaker: 'If the ball’s acceleration were zero while its velocity was zero, its velocity would stay zero and it would hang in the air. A tenth of a second later it is falling at about 1 m/s, so its velocity is changing at 10 m/s² right through the top.',
    model: 'Acceleration is the rate of change of velocity. Velocity can pass through zero while changing at a steady rate.',
    confront: 'physics-acceleration', prereq: ['physics-graphs'], sources: [fci, image, college]
  },
  'phys.acceleration-follows-motion': {
    belief: 'Acceleration always points the way the object is moving, and it flips when the motion reverses.',
    appeal: 'When you speed up in a car, the push and the motion are both forward, which is the most common case.',
    breaker: 'A car braking while it rolls forward has a forward velocity and a backward acceleration. A cart rolling up a ramp and back has the same downhill acceleration before, at and after the turnaround.',
    model: 'Acceleration points the way velocity is changing. Same sign as velocity means speeding up; opposite sign means slowing down.',
    confront: 'physics-acceleration', prereq: ['physics-measure'], sources: [fci, college]
  },
  'phys.distance-is-displacement': {
    belief: 'Displacement is the distance you travelled.',
    appeal: 'In everyday speech, how far you went and how far you got are the same question.',
    breaker: 'A runner who finishes a 400 m lap at the start line has run 400 m and has a displacement of zero.',
    model: 'Displacement is the change in position: final minus initial, with a direction. Distance adds every leg of the path.',
    confront: 'physics-measure', prereq: [], sources: [college]
  },
  'phys.average-needs-history': {
    belief: 'You cannot find an average velocity without knowing the motion moment by moment.',
    appeal: 'An average of something that varied seems to need every value that went into it.',
    breaker: 'Average velocity is displacement divided by elapsed time. Two trips with the same start, end and duration have the same average velocity however wildly they wandered.',
    model: 'Average velocity needs only the start position, the end position and the elapsed time.',
    confront: 'physics-measure', prereq: [], sources: [college]
  },
  'phys.vectors-add-as-numbers': {
    belief: 'Two displacements or forces combine by adding or subtracting their sizes.',
    appeal: 'Numbers add, and on a straight line it works. Most arithmetic you have done had no direction attached.',
    breaker: 'Walk 3 m east, then 4 m north. A tape measure from start to finish reads 5 m, not 7 m and not 1 m.',
    model: 'Vectors add component by component. Perpendicular components combine by Pythagoras.',
    confront: 'physics-components', prereq: ['physics-measure'], sources: [college, 'mit-8.01sc']
  },

  // Forces and Newton’s laws
  'phys.motion-needs-force': {
    belief: 'A moving object needs a force in its direction of motion to keep moving.',
    appeal: 'On Earth, a pushed box stops soon after you stop pushing, so motion and pushing seem to go together.',
    breaker: 'A puck on an air table glides almost unchanged. The more friction you remove, the longer things keep going. What stops the box is friction, a backward force, not the absence of a forward one.',
    model: 'Net force changes velocity. Constant velocity, including steady motion, needs zero net force.',
    confront: 'physics-system', prereq: ['physics-acceleration'], sources: [fci, college]
  },
  'phys.impetus': {
    belief: 'A thrown or struck object carries a stored force from the throw, which gradually runs out.',
    appeal: 'The object keeps going after the hand lets go, so it seems something from the hand must still be inside it.',
    breaker: 'Once the ball leaves the hand nothing touches it. The only force left is Earth’s pull, and the measured acceleration is the same 10 m/s² downward at every point of the flight, including just after release.',
    model: 'A force needs an agent acting now. What the object carries is momentum, which persists without any force.',
    confront: 'physics-system', prereq: ['physics-acceleration'], sources: [fci, college]
  },
  'phys.third-law-unequal': {
    belief: 'In a push or a collision, the bigger, faster or more active object exerts the bigger force.',
    appeal: 'The small car is wrecked and the truck is not, so the truck must have pushed harder.',
    breaker: 'Two force sensors pressed together always read equal and opposite values, whichever one is pushed. The different damage comes from different masses: the same force gives the lighter car a much larger acceleration.',
    model: 'The forces in a third-law pair are equal in size and opposite in direction, always, and act on different objects.',
    confront: 'physics-system', prereq: [], sources: [fci, college]
  },
  'phys.passive-objects-no-force': {
    belief: 'Only active things such as people, engines and moving objects exert forces. Tables and walls just get in the way.',
    appeal: 'A wall does not seem to do anything; it has no muscles and no motor.',
    breaker: 'A book on a table squashes the surface very slightly, like a stiff spring, and the surface pushes back. Remove the table and the book falls, so the table must have been pushing up.',
    model: 'Any surface in contact can push, through tiny deformations. The normal force adjusts to whatever is needed, up to breaking.',
    confront: 'physics-system', prereq: [], sources: [fci, college]
  },
  'phys.contact-equals-weight': {
    belief: 'A supporting force, such as a floor’s normal force or a string’s tension, always equals the weight it supports.',
    appeal: 'For an object resting on a level floor with nothing else acting, it does, and that is the first case everyone meets.',
    breaker: 'A bathroom scale in a lift reads more while the lift speeds up going up and less while it speeds up going down. A rope lowering a bucket that is speeding up pulls with less than the bucket’s weight, or the bucket could not accelerate.',
    model: 'Supporting forces take whatever value Newton’s second law requires: N or T follows from the other forces and the acceleration.',
    confront: 'physics-components', prereq: ['physics-system'], sources: [fci, college]
  },
  'phys.static-friction-max': {
    belief: 'Static friction always equals μ_sN.',
    appeal: 'μ_sN is the formula you are given, so it looks like the value of the force.',
    breaker: 'Push a heavy box gently and it does not move. If friction were always its maximum, it would push the box backward toward you.',
    model: 'Static friction matches whatever is needed to prevent slipping, up to the limit μ_sN.',
    confront: 'physics-contact', prereq: ['physics-system'], sources: [college, 'mit-8.01sc']
  },
  'phys.circular-needs-outward': {
    belief: 'An object moving in a circle feels an outward force that must be balanced.',
    appeal: 'In a turning car you feel thrown outward, so an outward force seems real.',
    breaker: 'Cut the string on a whirling ball and it flies off along the tangent, not outward from the centre. What you feel in a car is your body continuing straight while the car turns under you.',
    model: 'Circular motion needs a net inward force of size mv²/r, supplied by a real interaction such as tension, friction or gravity.',
    confront: 'physics-circular', prereq: ['physics-system'], sources: [fci, college, 'mit-8.01sc']
  },
  'phys.constant-speed-no-force': {
    belief: 'If the speed is steady, the net force is zero, even on a curve.',
    appeal: 'Steady speed sounds like nothing is changing, and on a straight road that is true.',
    breaker: 'Velocity is a vector. On a curve its direction changes every instant, and changing velocity is acceleration. Let go of the steering wheel and the car does not follow the curve.',
    model: 'Zero net force means constant velocity, both size and direction. Turning at steady speed needs an inward net force.',
    confront: 'physics-circular', prereq: ['physics-acceleration'], sources: [fci, college]
  },

  // Work, energy, momentum and impulse
  'phys.momentum-energy-same': {
    belief: 'If momentum is conserved in a collision, kinetic energy is conserved too.',
    appeal: 'Both are called conserved quantities, and both depend on mass and speed.',
    breaker: 'Two identical clay balls at equal speed meet head-on and stick. Total momentum is zero before and after, but the kinetic energy has dropped to zero. The clay warms and deforms instead.',
    model: 'Momentum is conserved whenever the external impulse is negligible. Kinetic energy is conserved only in perfectly elastic collisions.',
    confront: 'physics-impulse', prereq: ['physics-energy'], sources: [college, 'mit-8.01sc']
  },
  'phys.energy-destroyed': {
    belief: 'When kinetic energy disappears, the energy no longer exists.',
    appeal: 'Nothing visible is moving afterwards, so the energy seems simply gone.',
    breaker: 'After a crash the metal is hot, bent and has made a sound. Measure those and the total energy is unchanged. Only the mechanical part was lost.',
    model: 'Total energy is always conserved. Mechanical energy can turn into internal energy, sound and deformation.',
    confront: 'physics-energy', prereq: [], sources: [college]
  },
  'phys.work-equals-effort': {
    belief: 'Holding or carrying something does work on it, because it is tiring.',
    appeal: 'Your muscles burn energy, and in everyday language that is hard work.',
    breaker: 'A table holds a book up indefinitely and needs no energy supply. Your muscles tire because their fibres keep contracting and relaxing, which is work inside you, not work on the book.',
    model: 'Work on an object is the force component along its displacement times that displacement. No displacement along the force means no work.',
    confront: 'physics-work', prereq: [], sources: [college]
  },
  'phys.work-any-direction': {
    belief: 'Work is force times distance whatever the directions of the force and the motion.',
    appeal: 'The formula W = Fd is usually learned first, before its angle is mentioned.',
    breaker: 'A satellite in a circular orbit is pulled by gravity all the way round, yet its speed never changes. If gravity did work on it, its kinetic energy would change.',
    model: 'Only the force component along the displacement does work. A force perpendicular to the motion does zero work.',
    confront: 'physics-work', prereq: ['physics-components'], sources: [college, 'mit-8.01sc']
  },
  'phys.mass-sets-fall-speed': {
    belief: 'Mass changes how fast an object falls or slides under gravity alone; heavier objects fall faster.',
    appeal: 'A heavy stone does outrun a feather in air, and gravity really does pull harder on the stone.',
    breaker: 'Double the mass and gravity pulls twice as hard, but there is twice as much to accelerate, so the acceleration is unchanged. Without air, as on the Moon, a hammer and a feather land together.',
    model: 'With gravity alone, acceleration is g for every mass, and a frictionless drop from height h gives speed √(2gh) for every mass.',
    confront: 'physics-energy', prereq: ['physics-system'], sources: [fci, college]
  },

  // Torque and static equilibrium
  'phys.force-balance-enough': {
    belief: 'If the forces on an object cancel, the object is in equilibrium.',
    appeal: 'Balanced forces is the first equilibrium rule you meet, and for a point object it is the whole story.',
    breaker: 'Turn a steering wheel with equal and opposite pushes at opposite sides of the rim. The net force is zero, yet the wheel spins.',
    model: 'An extended object needs zero net force and zero net torque. Either can fail while the other holds.',
    confront: 'physics-couple', prereq: ['physics-moments'], sources: [college, 'mit-8.01sc']
  },
  'phys.rotation-implies-net-force': {
    belief: 'Anything that starts turning must have an unbalanced force on it, so it will also slide.',
    appeal: 'Starting any motion seems to need an unbalanced push.',
    breaker: 'A couple, two equal and opposite forces along different lines, turns a ruler on ice about its centre. The centre does not move, because the net force is zero.',
    model: 'Net force sets the acceleration of the centre of mass. Net torque sets the change in rotation. They are separate conditions.',
    confront: 'physics-couple', prereq: ['physics-system'], sources: [college, 'mit-8.01sc']
  },
  'phys.torque-one-factor': {
    belief: 'Turning effect depends on just one factor: the size of the force or its distance from the pivot.',
    appeal: 'Bigger forces do usually win, and long handles do usually help, so either alone feels sufficient.',
    breaker: 'A 300 N child 2 m from a seesaw pivot balances a 600 N adult 1 m from it. Neither the bigger force nor the bigger distance wins; the products match.',
    model: 'Torque is force times perpendicular arm. Both factors count equally.',
    confront: 'physics-moments', prereq: [], sources: [college, 'mit-8.01sc']
  },
  'phys.arm-is-distance': {
    belief: 'The lever arm is the distance from the pivot to where the force is applied, whatever the angle.',
    appeal: 'The distance is the easiest thing to measure, and when you push at right angles it is the right number.',
    breaker: 'Pull a door handle straight toward the hinge. The handle is 0.8 m from the hinge, yet the door does not turn at all.',
    model: 'The arm is the perpendicular distance from the pivot to the force’s line of action. Equivalently, use only the force component perpendicular to the arm.',
    confront: 'physics-moments', prereq: ['physics-components'], sources: [college, 'mit-8.01sc']
  },
  'phys.cosine-always': {
    belief: 'Multiplying by the cosine of the given angle always gives the component you need.',
    appeal: 'Cosine is the first component rule taught, and it works whenever the angle is measured from the direction you want.',
    breaker: 'A force along a beam (0° from the beam) cannot turn it, yet cos 0° = 1 would predict the largest torque. The perpendicular component is F sin θ when θ is measured from the beam.',
    model: 'Find the component by drawing the right triangle for the direction you want. The cosine goes with the side adjacent to the angle as given.',
    confront: 'physics-moments', prereq: ['physics-components'], sources: [college]
  },

  // Oscillations and travelling waves
  'phys.source-sets-speed': {
    belief: 'How the source moves (a harder, faster flick or a higher note) sets how fast the wave travels.',
    appeal: 'For a thrown ball, a harder throw does mean a faster ball, so a wave seems like a thrown object.',
    breaker: 'On a taut rope, big and small pulses, fast and slow flicks all reach the far end in the same time. In one room, high and low notes from a band reach you together; otherwise music would arrive scrambled.',
    model: 'The medium sets the wave speed (tension and mass per length for a string). The source sets the frequency, and wavelength = speed ÷ frequency adjusts.',
    confront: 'physics-wave-travel', prereq: ['physics-repeat-motion'], sources: [waves, college, 'mit-8.03sc']
  },
  'phys.medium-travels-with-wave': {
    belief: 'The material of the medium travels along with the wave.',
    appeal: 'You can see the bump moving, so it is natural to think the stuff in the bump is moving along.',
    breaker: 'A cork on a pond bobs up and down as ripples pass, staying near one spot. In a stadium wave, the wave goes round the ground and nobody leaves their seat.',
    model: 'A wave carries a pattern and energy. Each bit of the medium oscillates about its own resting place.',
    confront: 'physics-wave-travel', prereq: [], sources: [waves, college]
  },
  'phys.medium-does-not-move': {
    belief: 'Because only energy travels, the medium does not move at all.',
    appeal: 'It is a fair overcorrection of the idea that the medium travels with the wave.',
    breaker: 'The cork does bob. A rope with a pulse on it visibly lifts. Without local motion of the medium there would be no wave to carry energy.',
    model: 'The medium moves locally, back and forth or up and down, while the pattern travels.',
    confront: 'physics-wave-travel', prereq: [], sources: [waves, college]
  },
  'phys.period-depends-amplitude': {
    belief: 'A bigger oscillation takes longer per cycle, because the object travels farther.',
    appeal: 'Farther usually takes longer, and a longer path seems to need more time.',
    breaker: 'Pull an ideal spring twice as far and its restoring force is twice as large, so the object moves faster everywhere along the path. The two effects cancel; a stopwatch shows the same period.',
    model: 'For an ideal spring the period T = 2π√(m/k) depends on mass and stiffness, not on amplitude.',
    confront: 'physics-spring-motion', prereq: ['physics-system'], sources: [college, 'mit-8.03sc']
  },

  // Interference, standing waves and sound
  'phys.cancelled-pulses-gone': {
    belief: 'When two opposite pulses cancel, they have destroyed each other.',
    appeal: 'At that instant the string is flat, so there is nothing left to see.',
    breaker: 'A moment later both pulses re-emerge with their original shapes and directions. At the flat instant the string is moving fast, so the energy is all kinetic.',
    model: 'Overlapping waves add point by point and then pass through each other unchanged.',
    confront: 'physics-wave-superpose', prereq: ['physics-wave-travel'], sources: [waves, college, 'mit-8.03sc']
  },
  'phys.pulses-collide': {
    belief: 'Two pulses meeting on a string bounce off each other like balls.',
    appeal: 'Objects that meet usually collide, and with symmetric pulses passing through looks just like bouncing.',
    breaker: 'Send a tall narrow pulse one way and a short wide one the other. After they meet, the tall narrow one is still heading the way it started.',
    model: 'Pulses on a linear string pass through each other. Only the sum shows during the overlap.',
    confront: 'physics-wave-superpose', prereq: ['physics-wave-travel'], sources: [waves, college]
  },
  'phys.overlap-not-additive': {
    belief: 'Where waves overlap, the bigger one wins, or they block each other.',
    appeal: 'In crowds and traffic, the bigger thing does win, and adding seems too simple.',
    breaker: 'Measure the string’s height at one point during the overlap: it equals the sum of the two pulse heights at that point, signs included.',
    model: 'For a linear medium, the displacement at each point is the signed sum of the separate displacements there.',
    confront: 'physics-wave-superpose', prereq: ['physics-wave-travel'], sources: [waves, college]
  },
  'phys.flat-means-still': {
    belief: 'When a wave’s displacement is zero everywhere, nothing is moving.',
    appeal: 'A photograph of a flat string looks exactly like a string at rest.',
    breaker: 'A pendulum passes its lowest point at its fastest. Every point of a standing wave passes zero displacement at the same instant, also at its fastest.',
    model: 'Displacement and velocity are different. Zero displacement often coincides with maximum speed.',
    confront: 'physics-wave-nodes', prereq: ['physics-spring-motion'], sources: [waves, college, 'mit-8.03sc']
  },
  'phys.node-antinode-swap': {
    belief: 'The middle of a vibrating string is always a node, or nodes are where the string moves most.',
    appeal: 'The fixed ends are still and the middle looks special, so a mix-up of the two words is easy.',
    breaker: 'Pluck a guitar string gently. In its lowest mode only the two fixed ends stay still; the middle swings widest.',
    model: 'Nodes never move. Antinodes swing widest. In the lowest mode of a string fixed at both ends, the only nodes are the ends.',
    confront: 'physics-wave-nodes', prereq: [], sources: [college, 'mit-8.03sc']
  },
  'phys.doppler-keeps-changing': {
    belief: 'An approaching sound keeps rising in pitch as it gets closer.',
    appeal: 'The sound gets louder as it nears, and loudness rising is easy to mistake for pitch rising.',
    breaker: 'At constant speed, each new wavefront is emitted the same distance closer than the last, so the squeezing is the same every second. You hear one steady raised pitch, then a drop as it passes.',
    model: 'The Doppler shift depends on the source’s velocity toward or away from you, not on its distance.',
    confront: 'physics-wave-sound', prereq: ['physics-wave-travel'], sources: [college]
  },
  'phys.doppler-is-loudness': {
    belief: 'A moving source only changes how loud it sounds, not its pitch.',
    appeal: 'Loudness clearly does change with distance, and pitch seems like a fixed property of the siren.',
    breaker: 'A passing siren drops in pitch at the instant it passes, while its loudness hardly changes in that instant.',
    model: 'Motion toward you squeezes the wavefronts and raises the frequency you hear; motion away lowers it.',
    confront: 'physics-wave-sound', prereq: ['physics-wave-travel'], sources: [college]
  },

  // Electric charge, field and potential
  'phys.field-lines-are-paths': {
    belief: 'A charge released in a field moves along the field lines.',
    appeal: 'The lines look like roads, and in a uniform field a charge released from rest does move along one.',
    breaker: 'A proton fired sideways into a uniform downward field curves like a thrown ball, crossing the lines. The field sets the acceleration, not the velocity.',
    model: 'The field line gives the direction of the force on a positive charge, and so of its acceleration; on a negative charge the force points the opposite way. Either way the path also depends on the velocity the charge already has.',
    confront: 'physics-electric-field', prereq: ['physics-acceleration'], sources: [image, teal, college]
  },
  'phys.field-only-on-lines': {
    belief: 'The field exists only on the drawn lines, so a charge between lines feels nothing.',
    appeal: 'The drawing has empty space between lines, and empty space looks like nothing is there.',
    breaker: 'Draw twice as many lines and the field is unchanged; the drawing is a choice. A test charge placed anywhere near the source feels a force.',
    model: 'The field has a value at every point. Line density shows its strength; line direction shows its direction.',
    confront: 'physics-electric-field', prereq: [], sources: [image, teal]
  },
  'phys.fields-add-as-numbers': {
    belief: 'The fields from several charges add as plain numbers, so two sources always mean a stronger field.',
    appeal: 'More charge usually means more effect.',
    breaker: 'At the midpoint between two equal positive charges, a test charge is pushed equally both ways and feels nothing.',
    model: 'Fields are vectors and add component by component; contributions can cancel.',
    confront: 'physics-electric-field', prereq: ['physics-components'], sources: [teal, college]
  },
  'phys.zero-field-zero-potential': {
    belief: 'Where the electric field is zero, the potential is zero too, and the other way round.',
    appeal: 'Both are zero in empty space far away, and both describe the same charges.',
    breaker: 'At the midpoint between two equal positive charges the field is zero, yet bringing a charge there from far away takes work, so the potential is positive.',
    model: 'Field is the downhill slope of potential. Zero slope does not mean zero height, and zero height does not mean zero slope.',
    confront: 'physics-electric-potential', prereq: ['physics-electric-field', 'physics-graphs'], sources: [image, teal, college]
  },
  'phys.potential-is-vector': {
    belief: 'Electric potential has a direction, like the field.',
    appeal: 'Potential comes from the same charges as the field, and the field has a direction.',
    breaker: 'At the midpoint between +q and −q, the two potential contributions are equal and opposite numbers and sum to zero, while the field there is strong and points toward −q.',
    model: 'Potential is a scalar: contributions add as signed numbers. Energy per charge has no direction.',
    confront: 'physics-electric-potential', prereq: ['physics-electric-field'], sources: [teal, college]
  },
  'phys.capacitor-stores-charge': {
    belief: 'A charged capacitor holds extra charge (or stored current) that the battery put into it.',
    appeal: 'We say a capacitor is charged, and it can push current out later, so it seems to hold a supply of charge.',
    breaker: 'The two plates carry +Q and −Q. The battery moved charge from one plate to the other through the circuit; the capacitor’s net charge is zero.',
    model: 'A capacitor stores energy in the electric field between separated equal and opposite charges.',
    confront: 'physics-capacitance', prereq: ['physics-electric-potential'], sources: [college, teal]
  },

  // Current, resistance and DC circuits
  'phys.current-used-up': {
    belief: 'A bulb or resistor uses up current, so less flows out than flows in.',
    appeal: 'The bulb clearly uses something up, and current is what we measure.',
    breaker: 'Ammeters placed just before and just after a bulb read the same. Charge is not created or stored in a resistor; the bulb converts electrical energy into light and heat.',
    model: 'In a steady DC circuit, current is the same all the way round a series loop. Energy per charge (voltage) drops across each resistor.',
    confront: 'physics-current-voltage', prereq: [], sources: [college, teal]
  },
  'phys.battery-constant-current': {
    belief: 'A battery always delivers the same current, whatever is connected to it.',
    appeal: 'A battery is labelled with a fixed number, and supply sounds like a fixed amount.',
    breaker: 'Add a second identical bulb in parallel and the current from the battery doubles. Put it in series instead and the current halves. The label is a voltage.',
    model: 'An ideal battery fixes the voltage. The circuit’s resistance then sets the current, I = V/R.',
    confront: 'physics-resistor-network', prereq: ['physics-current-voltage'], sources: [college, teal]
  },
  'phys.more-resistors-more-resistance': {
    belief: 'Adding a resistor always increases the total resistance.',
    appeal: 'In series it does, and adding parts to a circuit feels like adding obstacles.',
    breaker: 'Opening a second checkout lane lets more customers through per minute. A parallel resistor is a second path, so the total resistance falls and the current rises.',
    model: 'Series resistances add. Parallel paths lower the equivalent resistance below the smallest branch.',
    confront: 'physics-resistor-network', prereq: ['physics-current-voltage'], sources: [college]
  },
  'phys.capacitor-steady-current': {
    belief: 'A capacitor charges with a steady (or growing) current, and fills in a fixed time.',
    appeal: 'Filling a bucket from a tap is steady, and a capacitor fills up too.',
    breaker: 'As charge builds, the capacitor’s own voltage opposes the battery, so less voltage is left across the resistor and the current falls. The current is largest at the instant of connection.',
    model: 'RC charging is exponential: current starts at V/R and decays; each time constant RC closes about 63% of the remaining gap.',
    confront: 'physics-capacitor-time', prereq: ['physics-capacitance', 'physics-current-voltage'], sources: [college, teal]
  },
  'phys.time-constant-is-full': {
    belief: 'After one time constant RC, a charging capacitor is full.',
    appeal: 'A named time sounds like the time the process takes.',
    breaker: 'After one RC the gap to full has shrunk to about 37% of its starting size. After five RCs less than 1% remains, and in principle it never quite closes.',
    model: 'The time constant measures how fast the gap shrinks, not when it closes.',
    confront: 'physics-capacitor-time', prereq: ['physics-capacitance'], sources: [college]
  },

  // Magnetic fields, forces and motion
  'phys.magnetic-force-along-field': {
    belief: 'A magnetic field pushes a charge along the field lines, the way an electric field does.',
    appeal: 'Electric fields work that way, and the two are taught side by side.',
    breaker: 'An electron beam passing a magnet bends sideways, perpendicular to both the beam and the field. A charge moving along the field lines feels no magnetic force at all.',
    model: 'Magnetic force F = qv × B is perpendicular to both the velocity and the field, and zero when they are parallel.',
    confront: 'physics-magnetic-force', prereq: ['physics-electric-field'], sources: [teal, college]
  },
  'phys.magnetic-force-changes-speed': {
    belief: 'A magnetic force can speed up or slow down a moving charge.',
    appeal: 'Forces usually change speed, and the charge clearly responds to the field.',
    breaker: 'The magnetic force is always perpendicular to the velocity, so it does no work and the kinetic energy cannot change. The path bends into a circle at constant speed.',
    model: 'A magnetic force changes only the direction of motion. Its work is zero.',
    confront: 'physics-magnetic-paths', prereq: ['physics-work', 'physics-circular'], sources: [teal, college]
  },
  'phys.magnetism-is-electricity': {
    belief: 'Magnetism works like electricity: poles act as charges, fields point away from sources, and magnets push on charges at rest.',
    appeal: 'North and south look like plus and minus, and like repels like in both.',
    breaker: 'A charged balloon held still near a strong magnet feels no magnetic force. Compass needles around a current-carrying wire line up in circles round the wire, not pointing away from it.',
    model: 'Magnetic fields come from moving charges, act only on moving charges, and form closed loops.',
    confront: 'physics-magnetic-sources', prereq: ['physics-charge-interactions'], sources: [teal, college]
  },

  // Induction and electromagnetic waves
  'phys.big-flux-big-emf': {
    belief: 'A strong field or a large flux through a coil induces a large emf, whether or not it changes.',
    appeal: 'More field seems like more effect, as it is for magnetic force.',
    breaker: 'A strong magnet resting motionless inside a coil gives a meter reading of zero. Move it and the needle swings, harder the faster you move it.',
    model: 'Induced emf equals the rate of change of flux linkage, −N ΔΦ/Δt. Steady flux, however large, induces nothing.',
    confront: 'physics-faraday-lenz', prereq: ['physics-magnetic-flux'], sources: [image, teal, college]
  },
  'phys.flux-orientation': {
    belief: 'Flux is field strength times area regardless of tilt, or the angle in Φ = BA cos θ is measured from the loop’s surface.',
    appeal: 'The loop’s surface is the thing you can see, so measuring from it feels natural.',
    breaker: 'If the field lies in the plane of the loop, no field line passes through it, so the flux must be zero. Only an angle measured from the loop’s normal gives cos 90° = 0 there.',
    model: 'Flux is the field component along the area’s normal times the area: Φ = BA cos θ with θ from the normal.',
    confront: 'physics-magnetic-flux', prereq: ['physics-components'], sources: [image, teal, college]
  },
  'phys.lenz-opposes-field': {
    belief: 'The induced current’s field always points opposite to the magnet’s field.',
    appeal: 'Lenz’s law is often summarised as “opposes”, and when a magnet approaches that is what happens.',
    breaker: 'Pull a magnet away from a coil. The induced field now points the same way as the magnet’s field inside the coil, trying to keep the falling flux up.',
    model: 'The induced current opposes the change in flux, not the flux itself.',
    confront: 'physics-faraday-lenz', prereq: ['physics-magnetic-flux'], sources: [teal, college]
  },
  // Rigid bodies
  'phys.rolling-contact-moves': {
    belief: 'The bottom of a rolling wheel moves forward at the same speed as the wheel’s centre.',
    appeal: 'The whole wheel visibly travels along the road, so every part seems to travel at the wheel’s speed.',
    breaker: 'A wheel rolling at 6 m/s with radius 0.30 m spins at 20 rad/s. The spin gives the bottom point 6 m/s backward, which cancels the 6 m/s forward. The patch touching the road is at rest.',
    model: 'Every point has the centre’s velocity plus the spin velocity ω × r. At the contact point they cancel, so it is momentarily at rest, and at the top they add to twice the centre’s speed.',
    confront: 'physics-rotation', prereq: ['physics-measure'], sources: [college, 'mit-8.01sc']
  },
  'phys.inertia-ignores-axis': {
    belief: 'A body has one moment of inertia, set by its mass alone, whichever axis it turns about.',
    appeal: 'Mass is a single number for a body, and moment of inertia is introduced as the rotational version of mass.',
    breaker: 'A 3 kg, 1.2 m rod has I = 0.36 kg·m² about its centre and 1.44 kg·m² about one end. The same torque gives a spin acceleration four times larger about the centre.',
    model: 'The moment of inertia is ∫ r² dm, with r measured from the chosen axis. It belongs to the body and the axis together.',
    confront: 'physics-inertia', prereq: ['physics-moments'], sources: [college, 'mit-8.01sc']
  },
  'phys.spin-needs-torque': {
    belief: 'A body needs a net torque to keep spinning at a steady rate.',
    appeal: 'Everyday spinning things slow down unless pushed, so a continuing push seems necessary.',
    breaker: 'A flywheel in a frictionless mount keeps its spin indefinitely. The slowing in daily life comes from friction torque.',
    model: 'τ = dL/dt. Zero net torque means constant angular momentum, so a steady spin needs no torque. Torque changes the spin.',
    confront: 'physics-angular-momentum', prereq: ['physics-rotation'], sources: [college, 'mit-8.01sc']
  },
  'phys.l-parallel-omega': {
    belief: 'The angular momentum of a spinning body always points along its angular velocity.',
    appeal: 'For a symmetric body about its axis, L = Iω with a single number I, so L and ω do point the same way.',
    breaker: 'With I = [[8, −2, 0], [−2, 8, 0], [0, 0, 4]] and ω = (1, 0, 0), L = (8, −2, 0), tilted 14° from ω.',
    model: 'L = Iω with I a tensor. L is parallel to ω only when ω lies along a principal axis, an eigenvector of I.',
    confront: 'physics-spin-axes', prereq: ['physics-angular-momentum'], sources: [college, 'mit-8.01sc']
  },
  'phys.period-grows-with-amplitude': {
    belief: 'A mass on a spring takes longer to complete a cycle when it swings through a larger amplitude.',
    appeal: 'A bigger swing means a longer path, and the block seems to cover it at much the same pace.',
    breaker: 'Measure the period of the same 0.5 kg, 200 N/m spring from 1, 2 and 4 cm: it is 0.3142 s every time. The larger swing is faster at each phase, by exactly the factor that cancels the longer path.',
    model: 'The restoring force is proportional to the displacement, so x″ = −ω₀²x, and ω₀ = √(k/m) contains no amplitude. The period 2π/ω₀ is the same at every amplitude.',
    confront: 'physics-shm-ode', prereq: ['physics-spring-motion'], sources: [college, 'mit-8.03sc']
  },
  'phys.more-damping-settles-faster': {
    belief: 'The more strongly an oscillator is damped, the sooner it comes to rest.',
    appeal: 'More resistance feels like more stopping power, so the strongest damper should win.',
    breaker: 'For a 2 kg mass on a 50 N/m spring, c = 20 kg/s settles within 1 % in 1.3 s, but c = 50 kg/s needs 4.5 s: it creeps.',
    model: 'Past the critical value c = 2√(mk) the slower root of the characteristic equation moves toward zero, so the approach to rest slows down. The fastest return is at critical damping.',
    confront: 'physics-damped-motion', prereq: ['physics-spring-motion'], sources: [college, 'mit-8.03sc']
  },
  'phys.driven-uses-natural-frequency': {
    belief: 'An oscillator that is driven for a long time vibrates at its own natural frequency, whatever the driver does.',
    appeal: 'The natural frequency is a built-in property of the spring, and it is what you see when you pluck the system.',
    breaker: 'Drive a 10 rad/s system at 8 rad/s and wait: after the transient has died away the motion is a clean 8 rad/s vibration.',
    model: 'The general solution is the decaying transient at the natural frequency plus the steady response at the driver’s frequency. Damping removes the first and keeps the second.',
    confront: 'physics-driven-resonance', prereq: ['physics-damped-motion'], sources: [college, 'mit-8.03sc']
  },
  'phys.pendulum-period-fixed': {
    belief: 'A pendulum’s period never depends on how far it swings.',
    appeal: 'The small-angle formula 2π√(L/g) has no amplitude in it, and clocks keep good time.',
    breaker: 'Integrate the full equation for a 1.0 m pendulum: the period is 2.007 s at tiny angles, 2.154 s from 60° and 2.756 s from 120°.',
    model: 'sin θ is smaller than θ, so at large angles the restoring force is weaker than the linear one and the period grows. Isochronism is exact only for a linear restoring force.',
    confront: 'physics-pendulum-limits', prereq: ['physics-spring-motion'], sources: [college, 'mit-8.01sc']  },
  'phys.coupled-keeps-own-frequency': {
    belief: 'When coupled oscillators are set going, each keeps oscillating at the frequency it would have alone.',
    appeal: 'A single block on a spring has a frequency printed in its equation, so it seems to carry it everywhere.',
    breaker: 'Two 1 kg blocks on 100 N/m wall springs, joined by a 150 N/m spring, are 10 rad/s alone. Pull one and release: each block moves as a mix of 10 and 20 rad/s, and neither moves at a single block’s frequency.',
    model: 'The coupled equations M x″ = −K x are solved by normal modes, patterns that move at one frequency each. The mode frequencies come from K and M together and differ from the single-block frequency.',
    confront: 'physics-two-masses', prereq: ['physics-shm-ode'], sources: [college, 'mit-8.03sc']
  },
  'phys.mode-plain-dot': {
    belief: 'The share of each normal mode in a starting shape comes from the ordinary dot product, whatever the masses are.',
    appeal: 'Components along perpendicular axes come from dot products, and the modes are independent patterns.',
    breaker: 'Blocks of 1 kg and 2 kg have modes (1, 1) and (2, −1). The plain dot product gives 0.015 and 0.012 m for a 3 cm pull of the light block and rebuilds (0.039, 0.003) m, not (0.03, 0).',
    model: 'The modes are perpendicular in the dot product weighted by the mass matrix, aᵀM b, the product that the kinetic energy defines. Only there does projection onto one mode ignore the others.',
    confront: 'physics-mode-expansion', prereq: ['physics-two-masses'], sources: [college, 'mit-8.03sc']
  },
  'phys.free-body-all-modes-vibrate': {
    belief: 'Every normal mode of a system of masses and springs is a vibration, so a free molecule has no mode of zero frequency.',
    appeal: 'Normal modes were introduced as the vibrations of a system, and zero frequency sounds like no motion.',
    breaker: 'For masses 2, 1 and 2 kg with two 50 N/m springs, K(1, 1, 1) = 0, so (1, 1, 1) is a mode with zero frequency: the whole molecule slides and no spring stretches.',
    model: 'Shifting every mass by the same amount stretches no spring, so K sends that shape to zero. A system with no wall has one zero mode for each direction it can translate.',
    confront: 'physics-molecule-modes', prereq: ['physics-two-masses'], sources: [college, 'mit-8.03sc']
  },
  'phys.chain-harmonics-exact': {
    belief: 'The normal modes of any chain of masses and springs have frequencies in whole-number multiples of the lowest, as a string’s do.',
    appeal: 'Guitar strings and organ pipes have overtones at whole-number multiples, and a chain looks like a string.',
    breaker: 'For five 1 kg masses with 100 N/m springs the modes are 5.18, 10.0, 14.1, 17.3 and 19.3 rad/s. The fifth is 3.7 times the first, not 5, and none can exceed 20 rad/s.',
    model: 'The chain’s frequencies are 2√(k/m) sin(nπ/(2(N + 1))). The sine is below its argument, so the modes lie below equal steps, with a ceiling at 2√(k/m). Equal steps appear only for slow, long-wavelength modes.',
    confront: 'physics-chain-limit', prereq: ['physics-mode-expansion'], sources: [college, 'mit-8.03sc']  },
  'phys.released-shape-moves-one-way': {
    belief: 'A shape on a string that is released from rest travels off in one piece, at its full height.',
    appeal: 'Waves are seen as humps that travel, so a hump on a string should simply set off.',
    breaker: 'Release a 10 mm bump from rest on a string with c = 20 m/s: after 30 ms there are two 5 mm bumps, 60 cm either side of the start, and the string is flat where the bump was.',
    model: 'With no initial velocity the solution is half the shape moving right plus half moving left. A single one-way pulse needs the matching starting velocity.',
    confront: 'physics-string-equation', prereq: ['physics-wave-travel'], sources: [college, 'mit-8.03sc']
  },
  'phys.junction-pulse-cannot-grow': {
    belief: 'A pulse that crosses a junction can never be taller on the far side than it was coming in.',
    appeal: 'Part of the pulse is reflected, so what is left over ought to be smaller.',
    breaker: 'From a 0.2 kg/m string into a 0.05 kg/m string at the same tension, a 10 mm pulse gives 13.3 mm onward and 3.3 mm back.',
    model: 'The knot keeps height and slope continuous, giving t = 2c₂/(c₁ + c₂), which exceeds 1 when c₂ > c₁. Energy goes as height² over speed, so the taller pulse on a lighter string still carries less than all of it.',
    confront: 'physics-reflect-transmit', prereq: ['physics-string-equation'], sources: [college, 'mit-8.03sc']
  },
  'phys.pluck-point-does-not-matter': {
    belief: 'Which harmonics a string sounds does not depend on where it is plucked.',
    appeal: 'The harmonics are fixed by the string’s length and tension, which the pluck does not change.',
    breaker: 'Pluck a string at one fifth of its length and the fifth and tenth harmonics are exactly zero. Pluck it in the middle and every even harmonic vanishes.',
    model: 'The frequencies are set by the string, the amplitudes by the projection of the starting shape. A mode with a node at the pluck point gets none.',
    confront: 'physics-string-fourier', prereq: ['physics-mode-expansion'], sources: [college, 'mit-8.03sc']
  },
  'phys.group-moves-with-crests': {
    belief: 'A group of waves, and the energy in it, travels at the same speed as the crests.',
    appeal: 'The crests are what you watch, and v = fλ gives a single speed for a wave.',
    breaker: 'On deep water the crests of 100 m waves move at 12.5 m/s, but swell from a storm 1000 km away takes 44.5 hours to arrive, which is 6.2 m/s.',
    model: 'The envelope of nearby wavelengths moves at dω/dk, the group velocity. It equals the crest speed ω/k only when ω is proportional to k.',
    confront: 'physics-dispersion', prereq: ['physics-string-equation'], sources: [college, 'mit-8.03sc']
  }
}

const item = (prompt, choices, correct, why, misconceptions) => ({ prompt, choices, correct, why, misconceptions })

export const physicsDiagnostics = {
  'physics-motion': [
    { id: 'physics-diag-slope', misconception: 'phys.height-is-speed',
      pre: item('Two carts are tracked for 3 s. Cart A’s position line is flat at x = 8 m. Cart B’s line rises steadily from x = 0 to x = 6 m. During those 3 s, which cart is faster?',
        ['Cart A, because its line is higher', 'Cart B, because its line is steeper', 'They match where their lines would meet'], 1,
        'Cart A stays at 8 m, so its speed is zero. Cart B moves 6 m in 3 s, 2 m/s. Slope, not height, is velocity.',
        { 0: 'phys.height-is-speed', 2: 'phys.crossing-means-same-speed' }),
      post: item('At t = 0 a tram’s position line starts flat at x = 50 m, then curves upward. A cyclist’s straight line starts at x = 0 and stays below the tram’s. At t = 0, who is faster?',
        ['The tram, because its line is higher', 'The cyclist, because their line has the larger slope at t = 0', 'The tram, because its line bends upward like a ramp'], 1,
        'At t = 0 the tram’s line is flat, so its velocity is zero; it is only starting to accelerate. The cyclist’s line has a positive slope from the start.',
        { 0: 'phys.height-is-speed', 2: 'phys.graph-as-picture' }) },
    { id: 'physics-diag-turnaround', misconception: 'phys.zero-velocity-zero-acceleration',
      pre: item('A ball is thrown straight up. Ignore air resistance. At the very top, where it is stopped for an instant, what is its acceleration?',
        ['Zero, because it has stopped', '10 m/s² downward, the same as everywhere else in the flight', 'Upward, until the throw wears off'], 1,
        'Only Earth’s pull acts after release, so the acceleration is 10 m/s² downward throughout. At the top the velocity is passing through zero while still changing.',
        { 0: 'phys.zero-velocity-zero-acceleration', 2: 'phys.impetus' }),
      post: item('A cart rolls up a ramp, stops for an instant and rolls back. Its velocity–time graph is one straight line that crosses zero at t = 2 s. What is the acceleration at t = 2 s?',
        ['Zero, because the line crosses zero there', 'The slope of the line, the same value as at every other moment', 'It flips sign at that moment, because the motion reverses'], 1,
        'Acceleration is the slope of the velocity graph. A straight line has one slope, so the acceleration is the same before, at and after the turnaround.',
        { 0: 'phys.zero-velocity-zero-acceleration', 2: 'phys.acceleration-follows-motion' }) },
    { id: 'physics-diag-displacement', misconception: 'phys.distance-is-displacement',
      pre: item('A runner does two full laps of a 400 m track in 160 s and stops on the start line. What is the average velocity?',
        ['5 m/s, the distance covered per second', '0 m/s, because the displacement is zero', 'It cannot be found without the speed on each lap'], 1,
        'Average velocity is displacement over elapsed time. Start and finish coincide, so the displacement is zero. The average speed, 5 m/s, is a different quantity.',
        { 0: 'phys.distance-is-displacement', 2: 'phys.average-needs-history' }),
      post: item('A delivery drone flies 300 m east, then 400 m north. How far is it from where it started?',
        ['700 m', '500 m', '100 m'], 1,
        'The legs are perpendicular, so the displacement is √(300² + 400²) = 500 m, pointing north of east. 700 m is the distance flown.',
        { 0: 'phys.distance-is-displacement', 2: 'phys.vectors-add-as-numbers' }) }
  ],
  'physics-forces': [
    { id: 'physics-diag-steady-motion', misconception: 'phys.motion-needs-force',
      pre: item('After the stick leaves it, a hockey puck slides across almost frictionless ice at a steady 4 m/s. Which horizontal forces act on it?',
        ['A forward force from the stick, slowly fading', 'None; nothing is changing its velocity', 'A forward force that balances air resistance'], 1,
        'Steady velocity means zero net force. Nothing pushes the puck forward; the stick’s contact has ended. The tiny backward drag is why it eventually slows.',
        { 0: 'phys.impetus', 2: 'phys.motion-needs-force' }),
      post: item('A spacecraft far from any planet coasts at 3 km/s with its engines off. What happens to its speed over the next hour?',
        ['It slowly drops, because no engine pushes it', 'It stays at 3 km/s', 'It drops to zero once the push from launch runs out'], 1,
        'With no net force there is no acceleration, so the velocity stays the same. Engines are needed to change velocity, not to keep it.',
        { 0: 'phys.motion-needs-force', 2: 'phys.impetus' }) },
    { id: 'physics-diag-third-law', misconception: 'phys.third-law-unequal',
      pre: item('A truck collides head-on with a small car. During the impact, how do the forces they exert on each other compare?',
        ['The truck pushes harder on the car', 'They are equal in size and opposite in direction', 'Only the truck pushes; the car just gets in the way'], 1,
        'The forces form a third-law pair, so they are equal and opposite. The car fares worse because the same force gives its smaller mass a larger acceleration.',
        { 0: 'phys.third-law-unequal', 2: 'phys.passive-objects-no-force' }),
      post: item('You lean on a wall with a 60 N horizontal push. What does the wall do?',
        ['Nothing; walls cannot push', 'It pushes back on you with 60 N', 'It pushes back with less than 60 N, since you are the one pushing'], 1,
        'Your push and the wall’s push form a third-law pair: 60 N each, in opposite directions, on different objects.',
        { 0: 'phys.passive-objects-no-force', 2: 'phys.third-law-unequal' }) },
    { id: 'physics-diag-circle', misconception: 'phys.circular-needs-outward',
      pre: item('A ball on a string whirls in a horizontal circle at steady speed. Setting gravity aside, which way does the net force on the ball point?',
        ['Outward, away from the centre', 'Toward the centre', 'Nowhere; it is zero because the speed is steady'], 1,
        'The velocity keeps changing direction toward the centre, so the net force points inward. The string’s tension supplies it.',
        { 0: 'phys.circular-needs-outward', 2: 'phys.constant-speed-no-force' }),
      post: item('A car rounds a flat curve at a steady 15 m/s without skidding. What supplies the force that turns it?',
        ['Static friction from the road, pointing toward the centre of the curve', 'A centrifugal force pushing the car outward', 'Nothing; at constant speed no force is needed'], 0,
        'The tyres grip without sliding, so static friction from the road points inward and supplies mv²/r.',
        { 1: 'phys.circular-needs-outward', 2: 'phys.constant-speed-no-force' }) }
  ],
  'physics-conservation': [
    { id: 'physics-diag-sticky-collision', misconception: 'phys.momentum-energy-same',
      pre: item('Two identical carts roll toward each other at 2 m/s each, collide and latch together. What happens just afterwards?',
        ['They stop: momentum is conserved, but kinetic energy is not', 'They bounce apart at 2 m/s each, because kinetic energy must be conserved', 'They stop, and the lost energy no longer exists anywhere'], 0,
        'Total momentum is zero before, so the latched pair is at rest. The kinetic energy becomes internal energy and sound; it is not destroyed.',
        { 1: 'phys.momentum-energy-same', 2: 'phys.energy-destroyed' }),
      post: item('A 1 kg lump of clay at 6 m/s hits and sticks to a resting 2 kg cart on a frictionless track. What happens to the kinetic energy?',
        ['It drops from 18 J to 6 J, and they move at 2 m/s', 'It stays 18 J, so they move at about 3.5 m/s', 'It stays 18 J, and they move at 2 m/s'], 0,
        'Momentum gives 6 kg·m/s ÷ 3 kg = 2 m/s. The kinetic energy is then ½ × 3 × 2² = 6 J, down from ½ × 1 × 6² = 18 J. Sticking collisions lose kinetic energy.',
        { 1: 'phys.momentum-energy-same', 2: 'phys.momentum-energy-same' }) },
    { id: 'physics-diag-work', misconception: 'phys.work-any-direction',
      pre: item('You carry a 10 kg box 5 m across a room at steady speed and constant height. How much work does your upward supporting force do on the box?',
        ['500 J: the 100 N support times 5 m', 'Zero, because the support is perpendicular to the motion', 'Positive work, because your arms get tired'], 1,
        'Work uses only the force component along the displacement. Your support is vertical and the motion horizontal, so it does no work on the box.',
        { 0: 'phys.work-any-direction', 2: 'phys.work-equals-effort' }),
      post: item('A ball on a string moves in a horizontal circle at steady speed. Over one full turn, how much work does the string’s tension do on the ball?',
        ['Zero, since tension always points perpendicular to the motion', 'Tension times the circumference', 'Positive work, because tension keeps the ball moving'], 0,
        'Tension points inward while the motion is tangential, so it does no work and the kinetic energy stays constant.',
        { 1: 'phys.work-any-direction', 2: 'phys.motion-needs-force' }) },
    { id: 'physics-diag-fall', misconception: 'phys.mass-sets-fall-speed',
      pre: item('A 1 kg ball and a 4 kg ball are released together from the same height. Air resistance is negligible. Which lands first?',
        ['The 4 kg ball, in about a quarter of the time', 'They land together', 'The 4 kg ball, slightly sooner'], 1,
        'Gravity pulls four times harder on the 4 kg ball, but it has four times the mass to accelerate. Both accelerate at g and land together.',
        { 0: 'phys.mass-sets-fall-speed', 2: 'phys.mass-sets-fall-speed' }),
      post: item('A 60 kg adult and a 20 kg child each slide from rest down the same frictionless water slide, 5 m high. Use g = 10 m/s². Compare their speeds at the bottom.',
        ['Equal: 10 m/s each', 'The adult is faster, because gravity pulls harder', 'The child is faster, because there is less mass to move'], 0,
        'Energy gives mgh = ½mv², and the mass cancels: v = √(2gh) = √100 = 10 m/s for both.',
        { 1: 'phys.mass-sets-fall-speed', 2: 'phys.mass-sets-fall-speed' }) }
  ],
  'physics-equilibrium': [
    { id: 'physics-diag-couple', misconception: 'phys.force-balance-enough',
      pre: item('A ruler lies on smooth ice. One 10 N push acts up the page at its left end and another 10 N push acts down the page at its right end. What does the ruler do?',
        ['Stays still, since the forces cancel', 'Starts to rotate while its centre stays put', 'Rotates and slides, since something unbalanced is acting'], 1,
        'The net force is zero, so the centre does not accelerate. The two forces act along different lines, so their torques add and the ruler starts to spin.',
        { 0: 'phys.force-balance-enough', 2: 'phys.rotation-implies-net-force' }),
      post: item('A T-handle wrench is turned with 30 N forward on one side of the handle and 30 N backward on the other. What is the net force, and does the bolt turn?',
        ['Zero net force, and it turns', 'Zero net force, so it cannot turn', '60 N net force, so it turns'], 0,
        'The forces cancel as vectors, so the net force is zero, but they form a couple whose torque turns the bolt.',
        { 1: 'phys.force-balance-enough', 2: 'phys.rotation-implies-net-force' }) },
    { id: 'physics-diag-seesaw', misconception: 'phys.torque-one-factor',
      pre: item('On a seesaw, a 300 N child sits 2 m from the pivot. Where must a 600 N adult sit on the other side to balance?',
        ['1 m from the pivot', 'Nowhere; the heavier person always wins', '2 m from the pivot, so the seats match'], 0,
        'Balance needs equal torques: 300 N × 2 m = 600 N × 1 m. Force and distance count equally.',
        { 1: 'phys.torque-one-factor', 2: 'phys.torque-one-factor' }),
      post: item('You push a door with 20 N at the handle, 0.8 m from the hinge. A friend pushes the other way with 40 N, 0.3 m from the hinge. Both pushes are perpendicular to the door. Which way does it turn?',
        ['Your way: 16 N·m beats 12 N·m', 'Your friend’s way, because 40 N is the bigger force', 'Neither; opposite pushes always cancel'], 0,
        'Your torque is 20 × 0.8 = 16 N·m; your friend’s is 40 × 0.3 = 12 N·m. The larger torque wins, not the larger force.',
        { 1: 'phys.torque-one-factor', 2: 'phys.force-balance-enough' }) },
    { id: 'physics-diag-arm', misconception: 'phys.arm-is-distance',
      pre: item('You pull a door handle 0.8 m from the hinge with 10 N, aimed straight at the hinge. What torque do you produce about the hinge?',
        ['8 N·m', 'Zero', '10 N·m, because only the force matters'], 1,
        'The force’s line of action passes through the hinge, so its perpendicular arm is zero, and so is the torque.',
        { 0: 'phys.arm-is-distance', 2: 'phys.torque-one-factor' }),
      post: item('A 50 N force acts at one end of a 2 m beam, at 30° to the beam. What torque does it produce about the other end?',
        ['50 N·m, from the perpendicular component 50 sin 30° = 25 N', '100 N·m, from 50 N × 2 m', '87 N·m, from 50 cos 30° × 2 m'], 0,
        'Only the component perpendicular to the beam turns it: 50 sin 30° = 25 N, times 2 m, gives 50 N·m.',
        { 1: 'phys.arm-is-distance', 2: 'phys.cosine-always' }) }
  ],
  'physics-rigid-bodies': [
    { id: 'physics-diag-rolling-contact', misconception: 'phys.rolling-contact-moves',
      pre: item('A wheel rolls along a road without slipping. At one instant its centre moves at 4 m/s. How fast is the part of the tyre touching the road moving, relative to the road?',
        ['4 m/s forward, because the whole wheel travels along the road', '0 m/s', '4 m/s forward, the speed of the axle, because the tyre is rigid'], 1,
        'The spin velocity of the contact point is equal and opposite to the centre’s velocity. They cancel, so the contact patch is momentarily at rest.',
        { 0: 'phys.rolling-contact-moves', 2: 'phys.rolling-contact-moves' }),
      post: item('A wheel rolls without slipping, and the friction between tyre and road is static. Why is it static?',
        ['The patch touching the road moves forward with the wheel, but friction grips it', 'The patch touching the road is momentarily at rest relative to the road', 'The patch moves forward at the centre’s speed, so friction only slows it'], 1,
        'Rolling without slipping means the contact point has zero velocity relative to the road: the spin velocity cancels the centre’s. Nothing slides, so the friction is static.',
        { 0: 'phys.rolling-contact-moves', 2: 'phys.rolling-contact-moves' }) },
    { id: 'physics-diag-axis-inertia', misconception: 'phys.inertia-ignores-axis',
      pre: item('A uniform rod has a mass and a length. What decides its moment of inertia when you turn it?',
        ['The mass and length, so every axis gives the same value', 'The rod alone, so turning it about its end changes nothing', 'The mass, the length and where the axis passes through the rod'], 2,
        'I sums m r² over the mass, and r is measured from the axis. Moving the axis changes every r, so it changes I: about the centre it is smaller than about an end.',
        { 0: 'phys.inertia-ignores-axis', 1: 'phys.inertia-ignores-axis' }),
      post: item('A solid disc has moment of inertia I about its centre. What is its moment about a parallel axis through a point on the rim?',
        ['I + Md², larger, where d is the distance between the axes', 'Also I, since a body has one moment of inertia', 'Also I, since the mass and shape are unchanged'], 0,
        'The parallel-axis theorem adds Md² to the moment about the centre, so any other parallel axis gives a larger value.',
        { 1: 'phys.inertia-ignores-axis', 2: 'phys.inertia-ignores-axis' }) },
    { id: 'physics-diag-spin-torque', misconception: 'phys.spin-needs-torque',
      pre: item('A flywheel spins at a steady 30 rad/s in a mount with no friction. What net torque is needed to keep it at 30 rad/s?',
        ['A steady torque in the direction of the spin', 'Zero', 'A torque equal to Iω'], 1,
        'Constant angular velocity means constant angular momentum, so the net torque is zero.',
        { 0: 'phys.spin-needs-torque', 2: 'phys.spin-needs-torque' }),
      post: item('A frictionless turntable is spinning at 2 rad/s, and you want it to keep spinning at exactly 2 rad/s for the next hour. What must you do?',
        ['Keep pushing it with a steady torque along the spin', 'Nothing: with no net torque its angular momentum, and so its spin rate, stays constant', 'Apply a torque that grows with time to make up for its inertia'], 1,
        'Constant angular velocity means constant angular momentum, so the net torque is zero. A torque would change the spin rate, not keep it.',
        { 0: 'phys.spin-needs-torque', 2: 'phys.spin-needs-torque' }) }
  ],
  'physics-wave-motion': [
    { id: 'physics-diag-wave-speed', misconception: 'phys.source-sets-speed',
      pre: item('You send a pulse along a long taut rope, then send a second pulse by flicking your hand twice as fast. The tension is unchanged. How does the second pulse’s speed compare?',
        ['Faster, because the flick was faster', 'The same; the rope sets the speed', 'Slower, because a quick flick puts less into the rope'], 1,
        'Wave speed on a string depends on its tension and mass per length. The flick changes the pulse’s shape and width, not its speed.',
        { 0: 'phys.source-sets-speed', 2: 'phys.source-sets-speed' }),
      post: item('A speaker plays a 440 Hz note, then an 880 Hz note, in the same room. How does the speed of the sound change?',
        ['It doubles', 'It stays the same, and the wavelength halves', 'It halves'], 1,
        'The air sets the speed. Doubling the frequency at the same speed halves the wavelength, since λ = v/f.',
        { 0: 'phys.source-sets-speed', 2: 'phys.source-sets-speed' }) },
    { id: 'physics-diag-medium', misconception: 'phys.medium-travels-with-wave',
      pre: item('A ripple passes a leaf floating on a pond. What does the leaf mostly do?',
        ['Rides the ripple toward the shore', 'Bobs up and down near the same spot', 'Stays perfectly still, because only energy moves'], 1,
        'The water at each spot moves up and down (and slightly back and forth) as the pattern passes. The pattern travels; the water mostly stays.',
        { 0: 'phys.medium-travels-with-wave', 2: 'phys.medium-does-not-move' }),
      post: item('A transverse wave travels right along a string. A dot is painted on the string. Over one full period, the dot…',
        ['moves one wavelength to the right', 'moves up and down and returns to where it started', 'stays still while the shape passes'], 1,
        'Each point of a transverse wave oscillates perpendicular to the direction of travel and returns after one period.',
        { 0: 'phys.medium-travels-with-wave', 2: 'phys.medium-does-not-move' }) },
    { id: 'physics-diag-period', misconception: 'phys.period-depends-amplitude',
      pre: item('A mass on an ideal spring is pulled 2 cm and released, and each cycle takes 0.5 s. Now it is pulled 4 cm. How long does each cycle take?',
        ['1.0 s, because it travels twice as far', '0.5 s, unchanged', 'Less than 0.5 s, because the spring pulls harder'], 1,
        'Twice the stretch doubles the restoring force and so the speeds; the longer path is covered proportionally faster. For an ideal spring the period depends only on m and k.',
        { 0: 'phys.period-depends-amplitude', 2: 'phys.period-depends-amplitude' }),
      post: item('A spring oscillation slowly dies down from 10 cm to 5 cm. A timer measures each cycle. What do you expect?',
        ['Each cycle takes about the same time', 'The cycles get shorter as the swings get smaller', 'The cycles get longer as the spring tires'], 0,
        'For a near-ideal spring with light damping, the period stays almost constant as the amplitude shrinks. That is why springs keep time.',
        { 1: 'phys.period-depends-amplitude', 2: 'phys.period-depends-amplitude' }) }
  ],
  'physics-oscillators': [
    { id: 'physics-diag-spring-amplitude', misconception: 'phys.period-grows-with-amplitude',
      pre: item('A mass on a spring oscillates with amplitude 2 cm and period 0.5 s. You pull it out to 4 cm instead. What is the new period?',
        ['1.0 s, since it travels twice as far', '0.5 s, unchanged', 'About 0.7 s, since the longer path takes somewhat longer'], 1,
        'For a spring the period is 2π√(m/k), with no amplitude in it. The larger swing is faster at each phase, by the factor that cancels the longer path.',
        { 0: 'phys.period-grows-with-amplitude', 2: 'phys.period-grows-with-amplitude' }),
      post: item('Two identical blocks hang on identical springs and are released from 1 cm and 3 cm. How do their periods compare?',
        ['The 1 cm block has the shorter period, since its path is shorter', 'The 1 cm block has the shorter period, since a gentler start means a gentler cycle', 'They are equal'], 2,
        'The restoring force is proportional to the displacement, so the period is the same at every amplitude.',
        { 0: 'phys.period-grows-with-amplitude', 1: 'phys.period-grows-with-amplitude' }) },
    { id: 'physics-diag-door-damper', misconception: 'phys.more-damping-settles-faster',
      pre: item('A door closer is set to just stop the door from swinging past closed. A technician doubles the damping. How does the closing time change?',
        ['Shorter, since there is more resistance', 'Longer: the door creeps shut', 'Shorter, since the door loses energy faster'], 1,
        'Past critical damping the slower decay rate falls, so the door approaches closed more slowly.',
        { 0: 'phys.more-damping-settles-faster', 2: 'phys.more-damping-settles-faster' }),
      post: item('A mass on a spring can be fitted with a very light damper, a critical damper or a very heavy damper. Which brings it to rest within 1 % soonest?',
        ['The very heavy one, since it removes energy fastest', 'The very heavy one, since it resists the motion most', 'The critical one'], 2,
        'Critical damping has the fastest approach. A very heavy damper makes the mass creep, and a light one makes it ring.',
        { 0: 'phys.more-damping-settles-faster', 1: 'phys.more-damping-settles-faster' }) },
    { id: 'physics-diag-pendulum-swing', misconception: 'phys.pendulum-period-fixed',
      pre: item('A pendulum’s period for tiny swings is 2.0 s. It is released from 90° instead. What is its period?',
        ['2.0 s, since only the length and g matter', '2.0 s, since a pendulum is a clock', 'Longer than 2.0 s'], 2,
        'sin θ is smaller than θ, so the restoring force is weaker than the small-angle one and the swing takes longer.',
        { 0: 'phys.pendulum-period-fixed', 1: 'phys.pendulum-period-fixed' }),
      post: item('A pendulum clock is built to keep time with a 5° swing. A child pushes it so that it swings through 60°. Over the next hour the clock runs',
        ['correctly, since its period does not depend on the swing', 'slow, since the period grows with amplitude', 'correctly, since the length sets the period'], 1,
        'At 60° the period is about 7 % longer than at small angles, so the clock loses time.',
        { 0: 'phys.pendulum-period-fixed', 2: 'phys.pendulum-period-fixed' }) }
  ],
  'physics-coupled-oscillators': [
    { id: 'physics-diag-coupled-pair', misconception: 'phys.coupled-keeps-own-frequency',
      pre: item('Two identical pendulums hang from one slightly flexible beam. One is pulled aside and released while the other starts at rest. What happens over the next minute?',
        ['Both swing at exactly the frequency one pendulum has alone, with steady amplitudes', 'Both swing at exactly the frequency one pendulum has alone, and the beam only passes the first one’s swing to the second', 'The swing passes back and forth between them, because the motion is a sum of two modes with slightly different frequencies'], 2,
        'Coupled pendulums have two normal modes with slightly different frequencies. Their sum beats, and the energy moves from one pendulum to the other.',
        { 0: 'phys.coupled-keeps-own-frequency', 1: 'phys.coupled-keeps-own-frequency' }),
      post: item('Two identical blocks are joined to their own walls and to each other by springs. One block is pulled aside and released. Which frequencies appear in the motion?',
        ['Only the frequency one block would have on its own wall spring, since the coupling spring is not attached to the wall', 'Only the frequency one block would have alone, since the other block does not move until it is pulled', 'Two: the in-phase and the opposed mode frequencies'], 2,
        'The coupling spring acts at once, so both normal modes are excited. The motion contains both mode frequencies.',
        { 0: 'phys.coupled-keeps-own-frequency', 1: 'phys.coupled-keeps-own-frequency' }) },
    { id: 'physics-diag-mode-weights', misconception: 'phys.mode-plain-dot',
      pre: item('Blocks of 1 kg and 2 kg have two normal-mode shapes. To find how much of each mode a starting shape contains, which dot product is correct?',
        ['The ordinary dot product, as with perpendicular axes', 'The ordinary dot product, once each mode is scaled to length 1', 'The dot product with each term weighted by the mass of its block'], 2,
        'The modes are perpendicular only in the mass-weighted product. Scaling the modes to length 1 does not change that.',
        { 0: 'phys.mode-plain-dot', 1: 'phys.mode-plain-dot' }),
      post: item('Why does the ordinary dot product fail to split a start into normal modes for blocks of different mass?',
        ['It does not fail: the ordinary dot product works for any masses', 'It fails only when the start has a velocity, and works for a start from rest', 'The modes are perpendicular in the mass-weighted product, not in the ordinary one'], 2,
        'The kinetic energy defines the mass-weighted product, and the modes are perpendicular there. In the ordinary product they generally are not.',
        { 0: 'phys.mode-plain-dot', 1: 'phys.mode-plain-dot' }) },
    { id: 'physics-diag-free-molecule', misconception: 'phys.free-body-all-modes-vibrate',
      pre: item('Three atoms joined by two springs float in space with no walls. How many of its normal modes along the line have a frequency of zero?',
        ['None, since every normal mode of a spring system is a vibration', 'None, since a zero frequency would mean the system does not move at all', 'One: the whole molecule moving along its line'], 2,
        'Sliding every atom by the same amount stretches no spring, so there is no restoring force. That shape is a mode with zero frequency.',
        { 0: 'phys.free-body-all-modes-vibrate', 1: 'phys.free-body-all-modes-vibrate' }),
      post: item('A normal-mode calculation for a free structure of masses and springs returns one eigenvalue of exactly zero. What follows?',
        ['The stiffness matrix has an error, since every mode of a spring system has a positive eigenvalue', 'The mode is a very slow vibration that the calculation rounds to zero', 'The structure can move as a whole without stretching any spring'], 2,
        'A zero eigenvalue is a shape that K sends to zero: a motion that stretches nothing. For a free structure it is a translation or a rotation.',
        { 0: 'phys.free-body-all-modes-vibrate', 1: 'phys.free-body-all-modes-vibrate' }) }
  ],
  'physics-wave-interference': [
    { id: 'physics-diag-cancel', misconception: 'phys.cancelled-pulses-gone',
      pre: item('Two equal pulses, one up and one down, travel toward each other on a string. When they overlap exactly the string is flat. What happens next?',
        ['The string stays flat; the pulses destroyed each other', 'Both pulses re-emerge and carry on unchanged', 'They bounce back the way they came, like colliding balls'], 1,
        'Displacements add during the overlap, then each pulse continues as if the other were not there. At the flat instant the string is moving, so the energy is kinetic.',
        { 0: 'phys.cancelled-pulses-gone', 2: 'phys.pulses-collide' }),
      post: item('On a long stretched spring lying on a smooth floor, a sideways bump to the left and an equal bump to the right travel toward each other. For an instant, where they overlap, the spring lies straight. What do you see a moment later?',
        ['The two bumps moving apart, each still heading the way it started', 'A straight spring; the bumps cancelled each other for good', 'One bump twice as wide, sitting where they met'], 0,
        'At the straight instant the overlap region is moving sideways, so the energy is still there as kinetic energy. The displacements add during the overlap and then each bump carries on unchanged.',
        { 1: 'phys.cancelled-pulses-gone', 2: 'phys.overlap-not-additive' }) },
    { id: 'physics-diag-flat', misconception: 'phys.flat-means-still',
      pre: item('A string fixed at both ends vibrates in a standing wave. At one instant the whole string is perfectly straight. What is true at that instant?',
        ['Every point is at rest', 'Most points are moving at their fastest; only the nodes are still', 'The wave has stopped and will have to restart'], 1,
        'Straight means zero displacement, which for an oscillation is where speed is greatest. The nodes are the only points that never move.',
        { 0: 'phys.flat-means-still', 2: 'phys.cancelled-pulses-gone' }),
      post: item('A guitar string vibrates in its lowest mode. At the instant it is straight, what is a bead glued to the middle of the string doing?',
        ['Moving at its greatest speed', 'At rest, because the string is straight', 'At rest, because the middle is a node'], 0,
        'In the lowest mode the middle is an antinode, and at zero displacement it moves fastest.',
        { 1: 'phys.flat-means-still', 2: 'phys.node-antinode-swap' }) },
    { id: 'physics-diag-doppler', misconception: 'phys.doppler-keeps-changing',
      pre: item('An ambulance drives toward you at constant speed with its siren on. Before it reaches you, the pitch you hear…',
        ['keeps rising as it gets closer', 'is one steady pitch, higher than the siren’s own', 'matches the siren’s own pitch, only louder'], 1,
        'At constant velocity the wavefronts are squeezed by the same amount every second, so the heard frequency is raised but steady until the ambulance passes.',
        { 0: 'phys.doppler-keeps-changing', 2: 'phys.doppler-is-loudness' }),
      post: item('A hovering drone plays a 500 Hz tone, then flies straight away from you at constant speed. What do you hear while it moves away?',
        ['A steady tone below 500 Hz', 'A tone that keeps falling', '500 Hz, only quieter'], 0,
        'Motion away stretches the wavefronts by a fixed amount each second, so the pitch is lower but steady while the speed stays constant.',
        { 1: 'phys.doppler-keeps-changing', 2: 'phys.doppler-is-loudness' }) }
  ],
  'physics-wave-equation': [
    { id: 'physics-diag-released-shape', misconception: 'phys.released-shape-moves-one-way',
      pre: item('A small bump is raised in the middle of a very long stretched string, held still and then released. What does the string show a moment later?',
        ['The whole bump, at full height, travelling to the right', 'The whole bump, at full height, travelling toward whichever end is farther', 'Two bumps of half the height, moving apart'], 2,
        'A shape released from rest splits into two copies of half the height that travel in opposite directions.',
        { 0: 'phys.released-shape-moves-one-way', 1: 'phys.released-shape-moves-one-way' }),
      post: item('A triangular shape is held on a long string and let go from rest. When the two ends of the string are still far away, the triangle',
        ['slides off to one side unchanged', 'sets off as one full-height pulse, in a direction set by chance', 'splits into two half-height triangles moving in opposite directions'], 2,
        'Nothing in a shape at rest picks a direction, so it divides equally between the two.',
        { 0: 'phys.released-shape-moves-one-way', 1: 'phys.released-shape-moves-one-way' }) },
    { id: 'physics-diag-junction-height', misconception: 'phys.junction-pulse-cannot-grow',
      pre: item('A pulse travels along a heavy string that is tied to a much lighter one under the same tension. How tall is the pulse that continues onto the light string?',
        ['Smaller than the incoming pulse, since some is reflected', 'At most equal to the incoming pulse, since no energy is added', 'Taller than the incoming pulse'], 2,
        'The light string moves more for less energy. The transmitted height is 2c₂/(c₁ + c₂) times the incoming one, more than 1.',
        { 0: 'phys.junction-pulse-cannot-grow', 1: 'phys.junction-pulse-cannot-grow' }),
      post: item('A 6 mm pulse crosses from a string with wave speed 10 m/s into one with wave speed 30 m/s. What is the height of the transmitted pulse?',
        ['Less than 6 mm, because part of it went back', 'Exactly 6 mm, because the knot passes the motion on', '9 mm'], 2,
        't = 2 × 30/(10 + 30) = 1.5, so 9 mm. The energy still adds up because the far string is lighter.',
        { 0: 'phys.junction-pulse-cannot-grow', 1: 'phys.junction-pulse-cannot-grow' }) },
    { id: 'physics-diag-group-speed', misconception: 'phys.group-moves-with-crests',
      pre: item('Ocean waves from a distant storm have crests moving at 16 m/s on deep water. When does their energy reach a coast?',
        ['As if it travels at 16 m/s, with the crests', 'After the distance divided by 16 m/s, since a wave has only one speed', 'Later: it travels at half the crest speed'], 2,
        'On deep water the group velocity is half the phase velocity, so the energy takes twice as long.',
        { 0: 'phys.group-moves-with-crests', 1: 'phys.group-moves-with-crests' }),
      post: item('In a tank of deep water, a short group of waves is sent out. You watch one crest. It',
        ['stays at the same place within the group as both travel', 'stays at the front of the group, leading it', 'moves forward through the group and disappears at its front'], 2,
        'The crest moves at twice the group speed, so it appears at the back, runs through and vanishes at the front.',
        { 0: 'phys.group-moves-with-crests', 1: 'phys.group-moves-with-crests' }) }
  ],
  'physics-electric-fields': [
    { id: 'physics-diag-field-path', misconception: 'phys.field-lines-are-paths',
      pre: item('A proton is fired horizontally into a region where a uniform electric field points straight down. What path does it follow?',
        ['A curve bending downward, like a thrown ball', 'Straight down along a field line', 'Straight ahead until it touches a drawn field line'], 0,
        'The field gives a constant downward force while the proton keeps its horizontal velocity, so the path is a parabola crossing the field lines.',
        { 1: 'phys.field-lines-are-paths', 2: 'phys.field-only-on-lines' }),
      post: item('Curved field lines run from a + charge to a − charge. An electron is released from rest at a point between two of the drawn lines. What happens first?',
        ['It accelerates opposite to the local field direction, then its path drifts off the field line', 'It follows a field line exactly to the + charge', 'Nothing, because no field line passes through that point'], 0,
        'The force on an electron is opposite to the field, so it starts off along the local line backwards. Once moving, its velocity carries it off the curved line.',
        { 1: 'phys.field-lines-are-paths', 2: 'phys.field-only-on-lines' }) },
    { id: 'physics-diag-zero-field', misconception: 'phys.zero-field-zero-potential',
      pre: item('At the midpoint between two equal positive charges, which statement is true?',
        ['E = 0 and V = 0', 'E = 0, but V is positive', 'E is twice one charge’s field, since both contribute'], 1,
        'The two field vectors point in opposite directions and cancel. Potentials are positive numbers that add, so V > 0.',
        { 0: 'phys.zero-field-zero-potential', 2: 'phys.fields-add-as-numbers' }),
      post: item('At the midpoint between charges +q and −q, which statement is true?',
        ['V = 0 and E = 0', 'V = 0, but E is not zero; it points toward −q', 'V and E both point toward −q'], 1,
        'The potentials are equal and opposite numbers, so V = 0. Both field contributions point toward −q, so they add.',
        { 0: 'phys.zero-field-zero-potential', 2: 'phys.potential-is-vector' }) },
    { id: 'physics-diag-capacitor', misconception: 'phys.capacitor-stores-charge',
      pre: item('A capacitor is charged by a 9 V battery, and one plate now holds +30 μC. What is the net charge on the whole capacitor?',
        ['+30 μC', 'Zero; the other plate holds −30 μC', '+60 μC, counting both plates'], 1,
        'Charging moves charge from one plate to the other through the circuit, leaving +Q and −Q. The net charge stays zero.',
        { 0: 'phys.capacitor-stores-charge', 2: 'phys.capacitor-stores-charge' }),
      post: item('What does a charged capacitor actually store, ready to release?',
        ['Energy, in the electric field between its plates', 'Extra charge that the battery created', 'Current, which flows out later'], 0,
        'The separated +Q and −Q set up a field between the plates, and that field holds energy ½CV².',
        { 1: 'phys.capacitor-stores-charge', 2: 'phys.capacitor-stores-charge' }) }
  ],
  'physics-circuits': [
    { id: 'physics-diag-current', misconception: 'phys.current-used-up',
      pre: item('An ammeter reads 0.3 A in the wire going into a bulb. What does an ammeter read in the wire leaving it?',
        ['0.3 A', 'Less than 0.3 A, since the bulb used some', '0 A, since the bulb used it all'], 0,
        'Charge is neither stored nor destroyed in the bulb, so the same current flows in and out. The bulb converts energy, not charge.',
        { 1: 'phys.current-used-up', 2: 'phys.current-used-up' }),
      post: item('Two identical bulbs are in series with a battery. How do their brightnesses compare?',
        ['Equal, because the same current passes through each', 'The first is brighter, because it gets the current first', 'Each is as bright as one bulb alone, because the battery supplies a fixed current'], 0,
        'In a series loop the current is the same everywhere. Together the bulbs have twice the resistance, so each is dimmer than a single bulb, and equally so.',
        { 1: 'phys.current-used-up', 2: 'phys.battery-constant-current' }) },
    { id: 'physics-diag-parallel', misconception: 'phys.battery-constant-current',
      pre: item('One bulb is connected to an ideal battery. A second identical bulb is added in parallel. What happens to the current from the battery?',
        ['It doubles', 'It stays the same and splits between the bulbs', 'It halves, because there is more resistance'], 0,
        'Each bulb has the full battery voltage across it and draws the same current as before. The battery now supplies both.',
        { 1: 'phys.battery-constant-current', 2: 'phys.more-resistors-more-resistance' }),
      post: item('Three identical resistors are connected to a 12 V ideal battery, first all in parallel (A), then all in series (B). Which draws more current from the battery?',
        ['A, nine times as much as B', 'Neither; the battery decides the current', 'B, because parallel resistors add up to more resistance'], 0,
        'A has resistance R/3 and B has 3R, so A draws (12 ÷ R/3) ÷ (12 ÷ 3R) = 9 times as much.',
        { 1: 'phys.battery-constant-current', 2: 'phys.more-resistors-more-resistance' }) },
    { id: 'physics-diag-rc', misconception: 'phys.capacitor-steady-current',
      pre: item('An uncharged capacitor is connected through a resistor to a battery. When is the current largest?',
        ['At the instant of connection', 'When the capacitor is half charged', 'It stays the same until the capacitor is full'], 0,
        'At first the empty capacitor opposes nothing, so the whole battery voltage drives current through the resistor. As charge builds, its opposing voltage grows and the current falls.',
        { 1: 'phys.capacitor-steady-current', 2: 'phys.capacitor-steady-current' }),
      post: item('A capacitor charges from 0 V through a resistor toward a 10 V battery. RC = 1 s. What is its voltage after 1 s?',
        ['About 6.3 V', '10 V, because one time constant has passed', '5 V, halfway to full'], 0,
        'After one time constant the remaining gap shrinks to about 37%, so the voltage is about 10 × (1 − 0.37) = 6.3 V.',
        { 1: 'phys.time-constant-is-full', 2: 'phys.capacitor-steady-current' }) }
  ],
  'physics-magnetic-fields': [
    { id: 'physics-diag-magnetic-direction', misconception: 'phys.magnetic-force-along-field',
      pre: item('A proton moves right through a magnetic field pointing into the page. Which way is the magnetic force on it?',
        ['Up the page', 'Into the page, along the field', 'To the right, along its motion'], 0,
        'F = qv × B. Right × into the page = up the page, and the proton’s charge is positive, so the force is up.',
        { 1: 'phys.magnetic-force-along-field', 2: 'phys.motion-needs-force' }),
      post: item('A charge moves exactly parallel to a uniform magnetic field. What is the magnetic force on it?',
        ['Zero', 'Along the field direction', 'At its largest, because the motion lines up with the field'], 0,
        'Only the velocity component perpendicular to B produces a magnetic force. Parallel motion gives none.',
        { 1: 'phys.magnetic-force-along-field', 2: 'phys.magnetic-force-along-field' }) },
    { id: 'physics-diag-magnetic-speed', misconception: 'phys.magnetic-force-changes-speed',
      pre: item('An electron enters a uniform magnetic field moving perpendicular to it. While it is inside the field, its speed…',
        ['stays the same while its direction changes', 'increases, because the field pushes it', 'decreases, because the field resists it'], 0,
        'The magnetic force is always perpendicular to the velocity, so it does no work. The electron moves in a circle at constant speed.',
        { 1: 'phys.magnetic-force-changes-speed', 2: 'phys.magnetic-force-changes-speed' }),
      post: item('A proton circles in a uniform magnetic field. Over half a circle, how much work does the magnetic force do on it?',
        ['Zero', 'The force times half the circumference', 'Negative work, slowing the proton'], 0,
        'At every instant the force is perpendicular to the motion, so no work is done, just as for a string’s tension in circular motion.',
        { 1: 'phys.work-any-direction', 2: 'phys.magnetic-force-changes-speed' }) },
    { id: 'physics-diag-magnet-charge', misconception: 'phys.magnetism-is-electricity',
      pre: item('A charged ball hangs at rest near the north pole of a strong magnet. What magnetic force does the magnet exert on the ball?',
        ['None, because the ball is not moving', 'An attraction, if the ball is negative', 'A repulsion, if the ball is positive'], 0,
        'Magnetic forces act on moving charges. A charge at rest feels none, whatever its sign.',
        { 1: 'phys.magnetism-is-electricity', 2: 'phys.magnetism-is-electricity' }),
      post: item('A long straight wire carries a current upward. What shape are the magnetic field lines around it?',
        ['Circles around the wire', 'Straight lines pointing away from the wire', 'Lines running parallel to the wire'], 0,
        'Compass needles near the wire line up in circles round it. Magnetic field lines form closed loops and do not start or end on the wire.',
        { 1: 'phys.magnetism-is-electricity', 2: 'phys.magnetism-is-electricity' }) }
  ],
  'physics-induction': [
    { id: 'physics-diag-steady-flux', misconception: 'phys.big-flux-big-emf',
      pre: item('A strong magnet rests motionless inside a coil connected to a meter. What does the meter read?',
        ['Zero', 'A large steady voltage', 'A small steady voltage that slowly fades'], 0,
        'Induced emf needs the flux to change. A magnet at rest gives a large but steady flux, so the emf is zero.',
        { 1: 'phys.big-flux-big-emf', 2: 'phys.big-flux-big-emf' }),
      post: item('A transformer’s primary coil is connected to a 12 V car battery (DC). What does the secondary coil give?',
        ['Only a brief pulse at switch-on and switch-off', 'A steady voltage set by the turns ratio', 'The same steady 12 V'], 0,
        'Steady current makes steady flux, which induces nothing. Only the changes at switch-on and switch-off give a brief emf. Transformers need alternating current.',
        { 1: 'phys.big-flux-big-emf', 2: 'phys.big-flux-big-emf' }) },
    { id: 'physics-diag-flux-angle', misconception: 'phys.flux-orientation',
      pre: item('A uniform 0.2 T magnetic field lies exactly in the plane of a 0.5 m² loop. What is the flux through the loop?',
        ['0 Wb', '0.1 Wb, because the field covers the whole loop', '0.1 Wb, using cos 0° for the angle between field and loop'], 0,
        'No field line passes through the loop, so the flux is zero. The angle in BA cos θ is measured from the loop’s normal: here θ = 90°.',
        { 1: 'phys.flux-orientation', 2: 'phys.flux-orientation' }),
      post: item('A 0.5 m² loop’s normal makes 60° with a uniform 0.4 T field. What is the flux through it?',
        ['0.10 Wb', '0.17 Wb', '0.20 Wb'], 0,
        'Φ = BA cos θ with θ from the normal: 0.4 × 0.5 × cos 60° = 0.10 Wb. 0.17 Wb uses the angle from the loop’s surface; 0.20 Wb ignores the tilt.',
        { 1: 'phys.flux-orientation', 2: 'phys.flux-orientation' }) },
    { id: 'physics-diag-lenz', misconception: 'phys.lenz-opposes-field',
      pre: item('A magnet’s north pole, facing a coil, is pulled away from it. Inside the coil, which way does the induced current’s field point?',
        ['The same way as the magnet’s field, slowing the drop in flux', 'Opposite to the magnet’s field, as induced fields always do', 'Nowhere; the flux still points the same way, so nothing is induced'], 0,
        'The flux through the coil is falling. The induced current opposes that change, so its field points the same way as the magnet’s and props the flux up.',
        { 1: 'phys.lenz-opposes-field', 2: 'phys.big-flux-big-emf' }),
      post: item('A loop lies in the page in a magnetic field pointing out of the page. The field is weakening. Viewed from the front, which way does the induced current flow?',
        ['Counterclockwise, making a field out of the page', 'Clockwise, opposing the field out of the page', 'No current, because the field still points out of the page'], 0,
        'Flux out of the page is falling, so the induced current makes its own field out of the page to resist the drop. By the right-hand rule, that current is counterclockwise as seen from the front.',
        { 1: 'phys.lenz-opposes-field', 2: 'phys.big-flux-big-emf' }) }
  ]
}

// Existing checkpoints (part id + '-check') and quiz items whose distractors diagnose a catalogued
// misconception. physics-course.mjs merges these into the items so a misconception has several chances to show.
export const physicsCheckTags = {
  'physics-q-circle': { 0: 'phys.constant-speed-no-force' },
  'physics-acceleration-check': { 0: 'phys.zero-velocity-zero-acceleration', 2: 'phys.impetus' },
  'physics-components-check': { 1: 'phys.contact-equals-weight' },
  'physics-contact-check': { 1: 'phys.static-friction-max' },
  'physics-q-friction': { 1: 'phys.static-friction-max' },
  'physics-q-torque-through': { 0: 'phys.arm-is-distance', 2: 'phys.torque-one-factor' },
  // Tag coverage (2026-12-09): one belief per distractor, only where the distractor is that belief.
  'physics-graphs-check': { 0: 'phys.height-is-speed' },
  'physics-circular-check': { 0: 'phys.acceleration-follows-motion', 1: 'phys.circular-needs-outward' },
  'physics-work-check': { 0: 'phys.work-any-direction' },
  'physics-energy-check': { 2: 'phys.mass-sets-fall-speed' },
  'physics-impulse-check': { 2: 'phys.momentum-energy-same' },
  'physics-moments-check': { 1: 'phys.arm-is-distance' },
  'physics-couple-check': { 0: 'phys.rotation-implies-net-force' },
  'physics-wave-superpose-check': { 0: 'phys.cancelled-pulses-gone' },
  'physics-wave-nodes-check': { 0: 'phys.flat-means-still', 2: 'phys.node-antinode-swap' },
  'physics-wave-sound-check': { 0: 'phys.source-sets-speed' },
  'physics-electric-field-check': { 2: 'phys.fields-add-as-numbers' },
  'physics-electric-potential-check': { 1: 'phys.zero-field-zero-potential' },
  'physics-current-voltage-check': { 0: 'phys.current-used-up' },
  'physics-resistor-network-check': { 0: 'phys.more-resistors-more-resistance', 2: 'phys.battery-constant-current' },
  'physics-capacitor-time-check': { 1: 'phys.capacitor-steady-current' },
  'physics-magnetic-force-check': { 2: 'phys.magnetic-force-along-field' },
  'physics-faraday-lenz-check': { 0: 'phys.big-flux-big-emf' },
  'physics-generator-transformer-check': { 0: 'phys.big-flux-big-emf' },
  'physics-q-motion-components': { 1: 'phys.acceleration-follows-motion', 2: 'phys.zero-velocity-zero-acceleration' },
  'physics-q-motion-area': { 0: 'phys.distance-is-displacement' },
  'physics-q-work-sign': { 2: 'phys.work-any-direction' },
  'physics-q-couple': { 0: 'phys.force-balance-enough' },
  'physics-q-restoring': { 1: 'phys.zero-velocity-zero-acceleration', 2: 'phys.acceleration-follows-motion' },
  'physics-q-wavelength': { 0: 'phys.source-sets-speed' },
  'physics-q-magnetic-work': { 1: 'phys.magnetic-force-changes-speed' },
  'physics-q-flux-angle': { 1: 'phys.flux-orientation' },
  'physics-q-lenz': { 1: 'phys.lenz-opposes-field' },
  'physics-rotation-check': { 0: 'phys.rolling-contact-moves' },
  'physics-inertia-check': { 0: 'phys.inertia-ignores-axis' },
  'physics-spin-axes-check': { 0: 'phys.l-parallel-omega' },
  'physics-q-rolling-top': { 0: 'phys.rolling-contact-moves' },
  'physics-q-inertia-axis': { 0: 'phys.inertia-ignores-axis' },
  'physics-q-spin-continues': { 2: 'phys.spin-needs-torque' },
  'physics-shm-ode-check': { 0: 'phys.period-grows-with-amplitude' },
  'physics-damped-motion-check': { 0: 'phys.more-damping-settles-faster' },
  'physics-driven-resonance-check': { 0: 'phys.driven-uses-natural-frequency' },
  'physics-pendulum-limits-check': { 0: 'phys.pendulum-period-fixed' },
  'physics-q-spring-amplitude': { 0: 'phys.period-grows-with-amplitude' },
  'physics-q-door-damper': { 0: 'phys.more-damping-settles-faster' },
  'physics-q-driven-frequency': { 0: 'phys.driven-uses-natural-frequency' },
  'physics-two-masses-check': { 2: 'phys.coupled-keeps-own-frequency' },
  'physics-mode-expansion-check': { 0: 'phys.mode-plain-dot' },
  'physics-molecule-modes-check': { 0: 'phys.free-body-all-modes-vibrate' },
  'physics-chain-limit-check': { 0: 'phys.chain-harmonics-exact' },
  'physics-string-equation-check': { 0: 'phys.released-shape-moves-one-way' },
  'physics-string-fourier-check': { 0: 'phys.pluck-point-does-not-matter' },
  'physics-dispersion-check': { 0: 'phys.group-moves-with-crests' },
  'physics-q-release-bump': { 0: 'phys.released-shape-moves-one-way' },
  'physics-q-light-end': { 1: 'phys.junction-pulse-cannot-grow' },
  'physics-q-group-crest': { 0: 'phys.group-moves-with-crests' },
  'physics-q-pull-one-block': { 1: 'phys.coupled-keeps-own-frequency' },
  'physics-q-mode-projection': { 0: 'phys.mode-plain-dot' },
  'physics-q-chain-ceiling': { 0: 'phys.chain-harmonics-exact' }
}
