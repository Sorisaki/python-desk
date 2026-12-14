import { curve, predict, university } from './math-physics-cases.mjs'

export const fieldCases = {
  'mp-field-rings': {
    aside: ['An experimental check', 'Compare two slits of the same width at different radii under uniform illumination. Which one would you use to calibrate a power meter per square metre?'],
    topic: 'Area elements and radial distributions',
    intro: 'A circular detector sees a bright centre and a dim rim. Which part of the beam carries most of the power?',
    opening: ['The brightest pixel and the busiest ring',
      'Project a round spot of light onto a screen. Near its centre a square millimetre gets more light than a square millimetre anywhere else. Now replace the square detector by a narrow circular slit of adjustable radius. Would you still expect the largest reading at the centre?',
      'Imagine tiling the slit with tiny identical detectors. Sliding the slit outward does two things at once. Each detector grows dimmer, but more detectors fit around the circle. You have to keep both changes in view to interpret the reading.',
      'The irradiance, power per unit area, is $I(r) = I₀(1 − r²/R²)$ inside radius R and zero beyond it. Hold the slit width fixed and small compared with R. The screen is perpendicular to the beam.'],
    check: predict('Where should the narrow slit give its largest total signal?', 1,
      ['At the centre', 'A bright point has no area. Compare the number of pixels intercepted in bands near and far from the centre.'],
      ['Somewhere between centre and rim', 'The available circumference vanishes at the centre. The intensity vanishes at the rim. A band in between gets both area and light.'],
      ['At the rim', 'Count the pixels, then check what each receives as r approaches R.']),
    source: university(2, '6-1-electric-flux', 'Example 6.4, integrating a varying field'),
    model: 'Build a density per unit radius',
    reasoning: [
      'On graph paper a pixel carries power I times its area. Polar coordinates simply rearrange these pixels into arcs. At distance r the arc subtending a small angle dθ has length r dθ, so a strip of width dr has area $r dθ dr$. The full band carries $dP = 2πr I(r) dr$ because the beam looks the same in every direction.',
      'Plot dP/dr instead of I. The vertical axis now reads watts per metre. The area under this new curve is power. Differentiating its shape $r − r³/R²$ gives a maximum at $R/√3$. A detector that reports brightness alone would miss this radius entirely.',
      'Try the fraction of area s inside a circle of radius r as the new variable. Then $s = r²/R²$ and $2πr dr = πR² ds$. Equal intervals of s contain equal numbers of pixels. In these coordinates the intensity graph is a straight line falling from I₀ to zero.',
      'The total power is the area of the disk times the mean height of that line, $πR²I₀/2$. Within an area fraction s the fraction of power is $2s − s²$. It starts at zero, reaches one at the edge and increases throughout. A straight average along one radius would overweight the bright centre.',
      'This is also a calibration method. Measure total power and beam radius independently to infer I₀. If a profile changes with angle, the same ring construction works with the angular mean intensity at each radius. Sampling a single radial line then needs justification.'
    ],
    prediction: 'Draw the brightness of a pixel and the signal of a thin ring on the same axes. Where can each vanish?',
    graph: {
      caption: 'How circumference competes with brightness',
      description: 'Relative irradiance falls from one to zero. The band signal starts at zero, peaks near 0.577 of the beam radius, then returns to zero.',
      xLabel: 'Radius divided by R', yLabel: 'Fraction of own maximum', x: [0, 0.25, 0.5, 0.75, 1], y: [0, 0.25, 0.5, 0.75, 1],
      curves: [curve('Pixel', 1, r => 1 - r * r), curve('Band per unit width', 1, r => 1.5 * Math.sqrt(3) * r * (1 - r * r))]
    },
    worked: ['What radius admits half the total power? Is it the brightest band?', 'Set 2s − s² = 1/2. The admissible root is 1 − 1/√2. Taking its square root gives r ≈ 0.541R. The brightest band lies at 0.577R. A cumulative halfway point and a peak answer different questions.'],
    problem: 'Problems · An aperture test',
    setting: ['An adjustable circular aperture is centred on the beam. An engineer sets its radius to R/2 and records the transmitted power.'],
    questions: [
      ['Predict the fraction transmitted and compare with a uniform beam of the same total power and radius.', 'Here s = 1/4. The graded beam passes 7/16 of its power. A uniform beam passes just 1/4.'],
      ['Double R at fixed total power, leaving the physical aperture unchanged. What changes?', 'I₀ falls by a factor of four. Now s = 1/16, so the transmitted fraction is 31/256. The fraction changes because the aperture covers a different part of the profile.'],
      ['A different beam gives a measured cumulative power P(a) through radius a. How could you recover the intensity? What cannot be recovered?', 'For a positive radius divide P′(a) by 2πa. At the centre take the limit of P(a)/(πa²) for a continuous profile. Circular apertures alone cannot distinguish different angular patterns with the same ring averages.']
    ]
  },

  'mp-field-gate': {
    aside: ['A drawing to try', 'Draw the same four parallel streamlines crossing a short vertical line and a longer oblique line. Mark the normal on each cut.'],
    topic: 'Surface flux and orientation',
    intro: 'A sensor tilted in a duct reports less flow per square metre. Decide whether the duct is leaking.',
    opening: ['Cut a pipe on the slant',
      'Imagine a bundle of straight drinking straws filling a pipe. Slice the bundle squarely, then make an oblique cut. The second cut exposes long ellipses. Count the straws in each slice. Every straw crosses each complete cut exactly once.',
      'Replace the straws with thin streams of water flowing parallel to the pipe. A tilted sensor sees the water moving more nearly along its face. It also has to cover a larger area to span the duct. Which change wins?',
      'A straight pipe of cross section 0.12 m² carries uniform flow at 3 m/s. An oblique screen covers the entire section. The angle between its downstream unit normal and the flow is 60°. The screen is stationary and does not disturb the flow.'],
    check: predict('How much water crosses the whole tilted screen each second?', 0,
      ['0.36 m³', 'The perpendicular velocity halves and the area doubles. Every stream still crosses once.'],
      ['0.18 m³', 'That would describe a tilted patch of unchanged area. Does such a patch span the entire pipe?'],
      ['0.72 m³', 'The larger screen includes more area, but only the velocity perpendicular to it carries water through.']),
    source: university(2, '6-1-electric-flux', 'Examples 6.1–6.3'),
    model: 'Put the tilt in exactly once',
    reasoning: [
      'Paint a tiny patch on the screen. In a short time the water that crosses it occupies a prism. The slant length is the speed times the time interval. The height normal to the patch is smaller by cos θ. Multiplying height by patch area gives the volume, so the signed rate is $v · n dA$.',
      'For the tilted cut the area is 0.24 m² and the normal speed is 1.5 m/s. Alternatively, use the projected area of 0.12 m² and the full axial speed. Applying a cosine to that projected area a second time would count the tilt twice.',
      'A nonuniform flow calls for a local version of the same argument. Let the pipe have radius R and the axial speed be $v₀(1 − r²/R²)$. Take an ordinary cross section first. Every ring of area $2πr dr$ contributes its local speed times that area. Integrating gives $Q = πR²v₀/2$. The mean speed is half the centre speed.',
      'On an oblique cut each small projected patch still has the same axial speed as its partner upstream if the profile is fully developed. The cancellation works patch by patch. More generally, steady incompressible flow and impermeable walls guarantee equal net throughputs by volume balance, even if the velocity vectors bend.',
      'Reverse the chosen normal and every term reverses. Signed flux detects net transport. It can vanish at a doorway with a strong draught in both directions.'
    ],
    worked: ['A 0.02 m² probe rotates through 60° in the uniform stream, starting face-on. Does its reading stay fixed?', 'This time the same physical patch rotates. Its projected area halves, and the rate falls from 0.06 to 0.03 m³/s. Nothing requires this probe to intercept every stream.'],
    problem: 'Problems · A doorway in winter',
    setting: ['Air flows into a room at 0.4 m/s through the lower 1.2 m² of a doorway and out at 0.6 m/s through the upper 0.8 m². Use an outward normal. Velocities are perpendicular to the door.'],
    questions: [
      ['Find the net volume flux and the total volume crossing in either direction each second.', 'The contributions are −0.48 and +0.48 m³/s. Net flow is zero. Counting both directions positively gives 0.96 m³/s.'],
      ['The densities below and above are 1.3 and 1.2 kg/m³. Is the air mass in the room steady if there are no other openings?', 'Outward mass flux is 0.48(1.2 − 1.3) = −0.048 kg/s. Mass is accumulating. Equal volume rates need not balance unequal densities.'],
      ['A door-sized measuring surface moves outward at 0.1 m/s at this instant. Find its signed volume flux relative to itself.', 'Subtract the surface velocity from each air velocity. The net drops by 0.1 times 2.0 m² to −0.20 m³/s. The moving surface sweeps up air even when the original net flux is zero.']
    ]
  },

  'mp-field-source': {
    aside: ['A useful control', 'Imagine adding charge outside your measuring surface. Distinguish the reading of one probe on the surface from a measurement of total flux.'],
    topic: 'Divergence and enclosed sources',
    intro: 'Two electric fields agree outside a charged sphere. Use an imaginary surface inside to distinguish the charge distributions.',
    opening: ['What can you learn from outside?',
      'Stand outside a spherical cloud of charge and map the electric field. A colleague quietly moves all the charge onto a thin spherical shell of the same radius. The arrangements are spherically symmetric and the total charge has stayed fixed. Can your instrument tell?',
      'Imagine nesting transparent spheres around their common centre. On every sphere count the outward field passing through the entire surface. A field can get weaker as you walk away simply because it spreads over more area. A change in the total is stronger evidence.',
      'Take a nonconducting solid sphere of radius R carrying positive charge Q uniformly in vacuum. Compare the outward flux at radii R/2 and 2R.'],
    check: predict('What fraction of the outer flux does the smaller sphere intercept?', 2,
      ['One quarter', 'This is the area ratio relative to radius R. The charge is spread through a volume.'],
      ['All of it', 'The smaller sphere leaves out the charge between R/2 and R.'],
      ['One eighth', 'The enclosed volume and hence enclosed charge scale with the cube of the radius.']),
    source: university(2, '6-3-applying-gausss-law', 'Examples 6.6–6.7'),
    model: 'Separate the law from the symmetry',
    reasoning: [
      'Gauss’s law ties the outward electric flux of any closed surface to the charge it encloses divided by ε₀, the vacuum permittivity. That gives a total. Turning that total into the field at a point requires a further argument about the source.',
      'Here every rotation about the centre leaves the charge distribution unchanged. With no external field, the electric field must be radial and have the same magnitude at every point of a concentric sphere. Only now may we write the flux as $4πr²E(r)$, with E positive outward.',
      'Outside the cloud the enclosed charge is Q. Dividing by the area gives $E = Q/(4πε₀r²)$. Inside, the charge is $Q(r/R)³$. Two powers of r disappear on division, leaving $E = Qr/(4πε₀R³)$. The field vanishes at the centre and the two formulas agree at the edge.',
      'A thin uniform shell gives exactly the same exterior result. Every concentric surface entirely inside it encloses zero charge, and symmetry makes the interior field zero. The sudden change across the shell records the ideal surface charge. The solid cloud changes the slope instead.',
      'To see what divergence measures, subtract the flux at r from that at a slightly larger radius. Divide by the volume of the thin shell between them. For a smooth radial field the limit is the derivative of $r²E$ divided by r². Outside, r²E is constant. The field is changing rapidly there even though its divergence is zero.'
    ],
    worked: ['An external charge is brought near the cloud without disturbing it. Which part of the calculation survives?', 'The total flux through each sphere still counts the same enclosed charge as long as the newcomer stays outside it. The field can vary around the sphere. Dividing by area gives the mean normal component only.'],
    problem: 'Problems · Find the hidden distribution',
    setting: ['Inside a different spherically symmetric cloud the measured radial field is $E = ar²$ with positive a. It ends at radius R with no surface charge. Assume vacuum permittivity everywhere.'],
    questions: [
      ['Reconstruct the enclosed charge and the fraction inside half the radius.', 'Multiply the field by 4πε₀r². The result is 4πε₀ar⁴. The fraction is 1/16.'],
      ['Find the local charge density. Why is dividing by the whole ball volume misleading?', 'Differentiate the enclosed charge and divide by 4πr² to obtain 4ε₀ar. Dividing by ball volume gives 3ε₀ar, an average over smaller radii where the density was lower.'],
      ['Find the exterior field. Could the same readings outside establish this density profile uniquely?', 'The total is 4πε₀aR⁴, giving aR⁴/r² outside. Every spherical distribution of that total confined within R fits the same exterior data.']
    ]
  },

  'mp-field-spin': {
    aside: ['Choose a viewing side', 'Hold a transparent sheet up to the light and draw a circular arrow. Look through the other side. Which other sign must change with the direction you see?'],
    topic: 'Circulation, curl and induction',
    intro: 'A changing magnetic field is confined to a small region. Predict the electric field along two larger wire loops.',
    opening: ['A wire where the magnetic field is zero',
      'Picture a long cylindrical coil viewed end on. Its magnetic field points out of the page and is increasing. Draw a circle around the coil, large enough that the magnetic field is negligible everywhere on the circle. Could a charge still be urged around that path?',
      'A stationary wire gives us a way of sampling a tangential electric field. The magnetic field on the wire is a different measurement. To predict the work per unit charge around the loop, first ask how much magnetic flux threads the opening.',
      'Use an ideal long coil of radius a. Its axial field increases uniformly inside at rate b tesla per second and vanishes outside. Take counterclockwise around the loop as positive, paired with the outward direction from the page. Neglect the response of the measuring wire.'],
    check: predict('A concentric stationary loop grows in radius from 2a to 4a between trials. What happens to the magnitude of the induced emf at the same b?', 1,
      ['It quadruples', 'The loop area quadruples. How much of the added annulus contains changing magnetic field?'],
      ['It stays fixed', 'Both loops enclose the entire changing region. Their different circumferences affect the local electric field.'],
      ['It halves', 'That describes the mean tangential field. An emf adds its effect over the whole path.']),
    source: university(2, '13-1-faradays-law', 'Example 13.1'),
    model: 'Walk the boundary, then fill in the surface',
    reasoning: [
      'Freeze the electric field at one instant and follow a fixed loop. On each short step multiply the tangential field by distance. A real charge travelling the loop over time could encounter a changing field. The sum is the circulation of E, measured in volts. Faraday’s law makes it the negative time derivative of the signed magnetic flux.',
      'For a loop of radius r inside the coil the changing area is πr². The circulation is $−πr²b$. Outside it is $−πa²b$. The minus sign means clockwise drive as seen by us. A positive current in that clockwise direction would produce a field into the page, opposing the increase.',
      'Assume cylindrical symmetry with no other electric sources breaking it. Divide by the circumference to find the tangential field. Inside it is $−br/2$. Outside it is $−ba²/(2r)$. The formulas agree at the edge. Volts divided by metres gives the right unit for a field.',
      'Now tile the disk with tiny oriented loops. Along a shared edge the two neighbouring walks run in opposite directions, so their contributions cancel. Only the outside rim survives. The circulation per area of a shrinking tile is the normal component of curl for a smooth field. This cancellation is the content of Stokes’ theorem.',
      'In the ideal coil the derivative switches at the edge. Apply the smooth calculation separately on either side, matching the tangential fields there. The exterior curl is zero locally, yet a loop encircling the coil samples a disk that includes the changing interior. This is why a local measurement at the wire is insufficient.'
    ],
    worked: ['With a = 0.10 m and b = 2 T/s, compare the fields at 0.05 m and 0.20 m.', 'Both tangential components are −0.050 V/m. The larger circle has four times the circumference, so its emf is four times as large in magnitude. Equality of point readings did not imply equality of circulations.'],
    problem: 'Problems · Change the shape of the circuit',
    setting: ['Replace the outer circular path with a fixed rectangular loop in the same plane. Its orientation remains counterclockwise and it surrounds the full circular cross section.'],
    questions: [
      ['Does the emf change? Can you divide by the perimeter to get the electric field at a corner?', 'The flux rate is still πa²b. Division gives only the mean tangential component. Points on the rectangle have different radii and the field need not point along its sides.'],
      ['Slide the rectangle between trials until exactly half the changing disk lies inside. Predict the new signed emf.', 'It becomes −πa²b/2. Only the overlap with the changing region contributes. The loop is stationary during each measurement.'],
      ['Now suppose the loop moves during a trial in a static magnetic field. Which step needs repair?', 'The path itself changes. Charges carried by the wire feel a magnetic force per charge u × B as well as E. Include its tangential contribution to the moving circuit emf. A static field can then give a changing flux.']
    ]
  },

  'mp-field-hole': {
    aside: ['Where does the model apply?', 'Shade the actual wire on your drawing. Mark separately the points at which the ideal line model fails. Keep both pictures for the limiting argument.'],
    topic: 'Singularities and the limits of Stokes’ theorem',
    intro: 'A field has zero curl at every accessible point, yet a closed trip gives a finite circulation. Locate the missing contribution.',
    opening: ['Shrink the wire before shrinking the loop',
      'A current runs steadily upward through a cylindrical wire. Outside the wire a small compass turns as you walk around it. Imagine replacing the wire by a thinner one carrying the same current. From far away, what could you measure to distinguish them?',
      'The usual thin-wire model leaves the axis out of space. It is tempting to forget that deletion because a line occupies no volume. Try doing the calculation while the wire still has a finite radius. The order in which you shrink the wire and the path will matter.',
      'Let the wire be straight and effectively infinite. Its radius is a and its current I is uniform over the cross section. Look down from above. Positive circulation is counterclockwise. Use vacuum permeability μ₀.'],
    check: predict('At fixed a, shrink a concentric circular path well inside the wire to a point. What happens to the magnetic circulation?', 0,
      ['It tends to zero', 'With finite current density, enclosed current falls with the area of the path.'],
      ['It stays at μ₀I', 'That value counts the whole current. Draw the cross section that actually lies inside the path.'],
      ['It diverges', 'The inverse-radius field law applies outside. Inside, ever less current contributes as the radius shrinks.']),
    source: university(2, '12-5-amperes-law', 'Examples 12.6–12.8'),
    model: 'Keep the core until the end',
    reasoning: [
      'For steady currents Ampère’s law gives magnetic circulation equal to μ₀ times the current through the loop. Symmetry makes the field tangential and constant in magnitude on a concentric circle. For r greater than a, $2πrB = μ₀I$. A larger walk has a proportionally weaker field.',
      'Inside, the current density is $I/(πa²)$ and the enclosed fraction is $r²/a²$. Therefore $B = μ₀Ir/(2πa²)$. The field starts at zero, rises linearly, then joins the exterior inverse-radius curve continuously. The circulation inside is proportional to area.',
      'Fix a positive loop radius and squeeze the wire to zero first. Eventually the loop surrounds all the current. Its circulation remains μ₀I even as you subsequently make the loop as small as you like. Reverse the order and the first limit is zero for every finite wire. These two experiments take different paths to the same pair of zero radii.',
      'In the ideal line model, remove a small central disk from the spanning surface. The remaining annulus is smooth territory. Its boundary has two circles. Viewed from above, walk anticlockwise outside and clockwise inside so the surface stays on your left. Their contributions cancel exactly.',
      'Zero curl on the annulus predicts this cancellation. To claim zero circulation on the outer circle alone you would need a spanning surface entirely in the allowed domain with only that boundary. A loop linked once with the infinite excluded axis has no such surface. Always draw the surface on which you propose to use the theorem.'
    ],
    prediction: 'Sketch field strength and circulation against loop radius. At the wire surface does either graph jump?',
    graph: {
      caption: 'A finite core keeps the field bounded',
      description: 'Inside, the field grows linearly while circulation grows quadratically. Both reach one in surface units at the wire radius. Outside, circulation stays at one and field strength drops inversely with radius.',
      xLabel: 'Loop radius divided by a', yLabel: 'Fraction of surface value', x: [0, 1, 2, 3], y: [0, 0.25, 0.5, 0.75, 1],
      curves: [curve('Field', 3, r => r <= 1 ? r : 1 / r), curve('Circulation', 3, r => Math.min(1, r * r))]
    },
    worked: ['As both radii shrink together keep r = a/2. Which answer do you get?', 'The loop always encloses one quarter of the current, so the circulation stays μ₀I/4. The field on that shrinking path grows as 1/a. Its product with circumference remains finite.'],
    problem: 'Problems · Two wires and a winding path',
    setting: ['Two ideal lines pierce the page. One carries 3 A out of the page and the other 2 A into it. Stay away from both axes. Sketch each oriented walk and record its circulation divided by μ₀.'],
    questions: [
      ['Walk once counterclockwise around both. Does the answer determine the field at a particular point?', 'The signed total is 3 − 2 = 1 A. The two wires break circular symmetry. The circulation does not determine a local magnitude.'],
      ['Make a figure eight, counterclockwise round the first wire and clockwise round the second. What does the return segment contribute if exactly retraced?', 'The retraced segment cancels. Reversing the second lobe changes its sign, giving 3 + 2 = 5 A. Add oriented loops before interpreting the result.'],
      ['Find a walk that surrounds each wire a nonzero number of times yet has zero circulation. Does a single-valued potential now exist throughout the punctured plane?', 'Two counterclockwise turns around the first and three around the second give 6 − 6 = 0 A. The first loop alone still gives 3 A. A global potential would require zero circulation on every closed walk.']
    ]
  }
}
