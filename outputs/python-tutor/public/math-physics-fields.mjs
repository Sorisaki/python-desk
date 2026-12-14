import { transferFor } from './math-book-physics-transfer.mjs'
import { expandChapter } from './math-physics-cases.mjs'
import { fieldCases } from './math-physics-cases-fields.mjs'
import { codingTask, mathBlock } from './math-linear.mjs'
import { fieldFigures } from './math-figures-fields.mjs'
import { fieldProblems } from './math-field-problems.mjs'

// Original investigations. Notation follows openstax-calculus vol. 3.
// Prediction before measurement follows crouch-2004-demonstrations.
const calculus = (section, slug) => ['OpenStax Calculus, Volume 3 · ' + section, 'https://openstax.org/books/calculus-volume-3/pages/' + slug]
const history = (title, text, name, url) => ({ title, text, source: [name, url] })
const lessons = [
  {
    slug: 'rings', title: 'Build a double integral from rings',
    before: 'Recall the midpoint sum for impulse. This time the weight of a sample is an area.',
    scene: 'A painter runs a brush around a turntable, moving one brush width inward after each lap. The paint goes on uniformly.',
    opening: 'Which lap empties the most paint from the pot?',
    model: 'Cut a ring at radius r into wedges. A wedge of angle Δθ radians spans an arc r Δθ. Its area to first order in the width is r Δθ Δr. The outer lap wins because the brush travels farther. In polar coordinates x = r cos θ and y = r sin θ, so an area element is dA = r dr dθ.',
    key: 'For a disk of radius R and continuous surface density σ, mass is ∫₀²π ∫₀ᴿ σ(r, θ) r dr dθ. Integrate in r while holding θ fixed, then add the directions. For a radial coating each direction gives the same result.',
    worked: 'With σ = 2 kg/m² and R = 3 m, one radian contributes ∫₀³ 2r dr = 9 kg. All directions give 18π kg. Omitting r would leave a mass per length. A units check can catch a missing dimension even before integration.',
    terms: [['Jacobian', 'the local area multiplier r for polar coordinates'], ['surface density', 'mass per unit area'], ['annulus', 'the band between concentric circles']],
    predict: 'Before running, predict the three band areas in units of π. Do their coefficients add to 9?',
    code: `total = 0
for k in range(1, 4):
    band = k**2 - (k-1)**2
    total += band
    print(k, band, total)`,
    observed: '1 1 1\n2 3 4\n3 5 9',
    columns: ['Outer radius', 'Area / π', 'Running area / π'],
    checkpoint: ['A disk has σ proportional to r. Double its radius while keeping the same density law. By what factor does mass grow?', ['4', '8', '2'], 1, 'One power comes from density and two from area. Integrating r² gives R³/3.'],
    mistakes: { 0: 'Four is the area ratio. The new material also has greater density. Include σ in the integrand.', 2: 'Two describes the rim density alone. Compare the number of square metres too.' },
    contrast: { bad: 'mass += sigma * dr', fixed: 'mass += sigma * 2 * pi * r_mid * dr', why: 'For a full radial band, multiply width by the circumference at its middle. A strip of fixed width covers more area farther out.' },
    challenge: 'How much of a uniform disk lies outside half its radius?',
    answer: 'The inner disk has (1/2)² = 1/4 of the area. The remaining 3/4 is in the outer half by radius.',
    labTitle: 'Why the midpoint gets one case exactly right',
    insight: 'Subtract πu² from πv² and factor the difference. You get 2π × (u + v)/2 × (v − u). A midpoint circumference gives the exact area of every circular band. Multiplying that area by a varying density sampled at one point introduces a new approximation.',
    experiment: [`for n in (1, 2, 4, 8):
    h = 1/n
    mass = sum(2*((i+0.5)*h)**2*h for i in range(n))
    print(n, round(mass, 5))`, '1 0.5\n2 0.625\n4 0.65625\n8 0.66406', 'Refine a disk with σ = r and R = 1', 'The sum estimates mass divided by π. The error from 2/3 falls by a factor of four on doubling n.'],
    check: ['Which integral gives the mass of a uniform quarter disk of radius 2 with σ = 1?', ['∫₀² 2πr dr', '∫₀² (π/2) dr', '∫₀² (π/2)r dr'], 2, 'The angle spans π/2 and the radial weight is r.', ['That sweeps all four quadrants. Reduce the angular span.', 'Your angle is right. Compare the lengths swept at radii 1 and 2.']],
    questions: [
      ['A uniform half washer spans radii 2 to 4 cm. Find its area.', 'Half the difference of the disks gives π(16 − 4)/2 = 6π cm².'],
      ['For σ = cr, find the mass fraction outside R/2.', 'The mass inside radius s scales as s³, so the outer band carries 1 − 1/8 = 7/8.'],
      ['Can you replace the angle integral by 2π times the sample at θ = 0 for σ = 2 + cos θ?', 'No. That sample is 3 while the angular average is 2. Pair opposite directions to cancel the cosines.']
    ],
    margin: history('Archimedes and two fences', 'Archimedes bounded π using polygons inside and outside a circle, reaching 96 sides. Try his strategy with rings. For increasing density, the two edge densities times the exact band area bracket its mass.', 'MacTutor · Archimedes and numerical analysis', 'https://mathshistory.st-andrews.ac.uk/HistTopics/Archimedes_num_an/'),
    source: calculus('5.3 · Polar coordinates', '5-3-double-integrals-in-polar-coordinates')
  },
  {
    slug: 'gate', title: 'Project a field through a surface',
    before: 'Recall the dot product and the disk area element. Decide which direction counts as positive.',
    scene: 'Hold a wire hoop in a river. Turn it until the water runs along its plane.',
    opening: 'Can the current meter still read 2 m/s while no water crosses the opening?',
    model: 'In a short time Δt, the water that crosses a flat patch fills a slanted prism. Its perpendicular height is the magnitude of v · n times Δt, where n is a chosen unit normal. A sideways flow gives zero height. Keep the sign of the dot product to distinguish the two directions.',
    key: 'Signed flux is ∬ₛ F · n dS. On a parametrised surface, the cross product of the two tangent vectors gives a normal whose length already includes area scaling. Choose their order to match n.',
    worked: 'At 60° between flow and normal, a 2 m/s flow contributes 1 m/s. Through 3 m² that gives 3 m³/s. Reversing n gives −3 m³/s. The water keeps moving exactly as before.',
    terms: [['normal', 'a vector perpendicular to the surface'], ['flux', 'signed total crossing a surface'], ['area vector', 'unit normal multiplied by patch area']],
    predict: 'Which normal gives zero crossing? Read each pair as (nx, ny) for flow (2, 0) and area 3.',
    code: `for nx, ny in [(1, 0), (0, 1), (-1, 0)]:
    speed = 2*nx + 0*ny
    print(nx, ny, 3*speed)`,
    observed: '1 0 6\n0 1 0\n-1 0 -6',
    columns: ['nx', 'ny', 'Flux (m³/s)'],
    checkpoint: ['A plane has area vector (0, 3, 4) m². Velocity is (7, 2, −1) m/s. What is the flux in m³/s?', ['2', '10', '0.4'], 0, 'Take the signed dot product 0 + 6 − 4 = 2.'],
    mistakes: { 1: 'The z contribution opposes the normal. Keeping both magnitudes positive loses cancellation.', 2: 'You found the normal speed. The supplied vector already includes the area of 5 m².' },
    contrast: { bad: 'flux = speed * area', fixed: 'flux = speed * cos(theta) * area', why: 'Measure θ from the normal in radians. A current parallel to the patch has θ = π/2.' },
    challenge: 'If equal patches pass 4 and −4 m³/s, does zero net flux imply still water?',
    answer: 'No. Eight cubic metres per second cross in total if you count both directions positively. The signed contributions cancel.',
    labTitle: 'Reconstruct a tilted roof',
    insight: 'A roof z = sx has tangents (1, 0, s) and (0, 1, 0). Their cross product is (−s, 0, 1). For vertical rain the z component stays 1 no matter how steep the roof. More roof area exactly offsets the smaller projected speed.',
    experiment: [`for s in (0, 1, 2):
    area_vector = (-s, 0, 1)
    print(s, -3*area_vector[2], 3*area_vector[0])`, '0 -3 0\n1 -3 -3\n2 -3 -6', 'Compare falling rain with horizontal wind', 'Per square metre of footprint, rain (0, 0, −3) gives fixed negative flux. Wind (3, 0, 0) sees a growing face.'],
    check: ['A fixed loop has normal along +z. A uniform magnetic field doubles along +x. How does magnetic flux change?', ['It doubles from a positive value', 'It stays zero', 'It becomes negative'], 1, 'The field has no normal component.', ['Magnitude alone misses the projection. Draw x in the loop plane.', '', 'A negative flux would require a component along −z.']],
    questions: [
      ['A 0.2 T field meets a 0.5 m² loop at 30° to its plane. Find the positive flux.', 'The angle to the chosen normal is 60°. The flux is 0.2 × 0.5 × 0.5 = 0.05 Wb.'],
      ['For a unit square footprint with s = 2, what extra factor after the cross product would double-count area?', 'The sloping area is √5. Multiplying the cross product by √5 again counts that stretch twice.'],
      ['Choose coordinates for pipe speed v = V(1 − r²/R²) along the positive axis. Find the mean speed.', 'Use rings. Integrate 2πrV(1 − r²/R²) from 0 to R for πR²V/2. Divide by area to get V/2.']
    ],
    margin: history('A brief signal in a second coil', 'On 29 August 1831 Michael Faraday used two coils on an iron ring. Switching current in one produced a passing current in the other. A modern way to explain its brevity is to ask when the magnetic flux through the second winding was changing.', 'Royal Institution · Faraday’s ring-coil apparatus', 'https://www.rigb.org/explore-science/explore/collection/michael-faradays-ring-coil-apparatus'),
    source: calculus('6.6 · Surface integrals', '6-6-surface-integrals')
  },
  {
    slug: 'source', title: 'Recover a source from outward flux',
    before: 'Use the gate calculation on opposite faces of a box. Each outward normal points a different way.',
    scene: 'Dye spirals out of a porous cylinder. You can measure the velocity at the wall, but the interior is hidden.',
    opening: 'Can faster spinning alone make more dye leave each second?',
    model: 'Start with a box of width h. The two x faces give a net flux [Fₓ(x + h) − Fₓ(x)] times the face area for a field depending only on x. Divide by volume and shrink h to get ∂Fₓ/∂x. Adding the other face pairs gives divergence, the local outward flux per volume.',
    key: 'For a continuously differentiable field on and around a solid V with piecewise smooth closed boundary, the divergence theorem gives ∯ F · n dS = ∭ᵥ div F dV with n outward. Here div F = ∂Fₓ/∂x + ∂Fᵧ/∂y + ∂F_z/∂z. Interior faces cancel because neighbours use opposite normals.',
    worked: 'Take F = (ax − by, bx + ay, 0), with a and b in s⁻¹. Its divergence is a + a = 2a. On the wall of a radius R cylinder, the radial speed is aR. Multiply by 2πRH to get 2aπR²H. Both caps contribute zero. The same result follows from 2a times volume, for any spin b.',
    terms: [['divergence', 'outward flux per volume in the small-volume limit'], ['closed surface', 'a boundary enclosing a volume without gaps'], ['source', 'a region of positive divergence for the flux field']],
    predict: 'For F = (x³, 0, 0) on the unit cube, compare face flux with a midpoint sum for 3x². Which one changes with n?',
    code: `for n in (1, 2, 4):
    h = 1/n
    inside = sum(3*((i+0.5)*h)**2*h for i in range(n))
    faces = 1**3 - 0**3
    print(n, faces, inside)`,
    observed: '1 1 0.75\n2 1 0.9375\n4 1 0.984375',
    columns: ['Slices', 'Wall flux', 'Volume estimate'],
    checkpoint: ['For F = (3x − 2y, 2x + 3y, −z), what is the outward flux of a box of volume 4?', ['24', '16', '20'], 2, 'The diagonal derivatives sum to 3 + 3 − 1 = 5. Multiply by 4.'],
    mistakes: { 0: 'The horizontal components give 24. Include the inward contribution from −z.', 1: 'Dividing 16 by volume gives 4, the z component of curl here. For divergence, differentiate each component along its own axis.' },
    contrast: { bad: 'net = right + left', fixed: 'net = right - left', why: 'When right and left are x components times face area, the left normal points toward −x. Uniform translation must give zero net flux.' },
    challenge: 'Can a field have positive divergence at the origin and zero net flux around a larger volume?',
    answer: 'Yes. For F = (x − x³, 0, 0), divergence is 1 − 3x². It is positive at zero, yet both end values at x = ±1 vanish. A box spanning those ends has zero flux.',
    labTitle: 'Account for the missing lid',
    insight: 'A surface integral on an open container can be easier after adding a lid. Compute the flux of the closed box, then subtract the signed contribution you introduced. Try a downward field first so that subtraction of a negative number has a physical meaning.',
    experiment: [`for z in (0, 1, 2):
    top = -z
    bottom = z
    print(z, top, bottom, top+bottom)`, '0 0 0 0\n1 -1 1 0\n2 -2 2 0', 'Send uniform downward flow through two unit faces', 'Here z denotes downward speed. The bottom face points down and contributes positively.'],
    check: ['A closed tank has net outward flow 5. Its lid contributes −2. What do the remaining faces contribute?', ['7', '3', '5'], 0, 'Remaining + (−2) = 5.', ['', 'The lid already enters the total with its sign. Undo that addition.', 'The lid would be invisible only with zero normal speed.']],
    questions: [
      ['Why does a shared face disappear when two adjacent boxes merge?', 'Each point carries the same field and opposite outward normals. Their two dot products sum to zero.'],
      ['A ball of radius R has F = (x, y, z). Check the theorem both ways.', 'Surface speed R times 4πR² gives 4πR³. Divergence 3 times volume 4πR³/3 gives the same.'],
      ['Heat flux is −k∇T with constant k > 0. If T = 10 − x² − y² − z², find net heat flow out of volume V.', 'The field is 2k(x, y, z). Its divergence is 6k, giving outward power 6kV regardless of shape.']
    ],
    margin: history('A theorem from heat flow', 'Mikhail Ostrogradsky published a form of the divergence theorem in 1831 after working on heat. A thermometer inside a body and measurements of heat escaping its skin offer two ways to investigate the same balance.', 'MacTutor · Divergence theorem', 'https://mathshistory.st-andrews.ac.uk/Miller/mathword/d/'),
    source: calculus('6.8 · Divergence theorem', '6-8-the-divergence-theorem')
  },
  {
    slug: 'spin', title: 'Connect circulation to curl with Stokes’ theorem',
    before: 'Recall line integrals of force along a path. Here the path closes and its orientation matters.',
    scene: 'Set a tiny paddle wheel in the spiral current. It can turn even when no water leaves a circular tank.',
    opening: 'Which part of the velocity did the wall measurement miss?',
    model: 'Walk counterclockwise around a small rectangle in the xy plane. Right minus left samples the change of Fᵧ across x. Bottom minus top samples the negative change of Fₓ across y. Divide the summed tangential work by area and shrink the rectangle. This gives (curl F)z = ∂Fᵧ/∂x − ∂Fₓ/∂y. Cycle x, y, z for the other components.',
    key: 'Stokes’ theorem gives ∮ F · dr = ∬ₛ (curl F) · n dS for a continuously differentiable field near a piecewise smooth oriented surface S with piecewise smooth boundary. Point your right thumb along n. Your fingers give positive traversal of the outer edge. Internal edges cancel in pairs.',
    worked: 'In F = (ax − by, bx + ay, 0), the z component of curl is b − (−b) = 2b. At radius R the tangential speed is bR, so circulation is 2πbR². For solid rotation b is angular speed. Curl is twice that speed because both pairs of opposite edges contribute.',
    terms: [['circulation', 'line integral of the tangential component around a closed path'], ['curl', 'vector giving oriented circulation per unit area in the small-loop limit'], ['orientation', 'a consistent choice of surface normal and boundary direction']],
    predict: 'For F = (0, x³, 0) on the unit square, which side contributes to circulation? Compare with midpoint integration of curl.',
    code: `for n in (1, 2, 4):
    edge = 1**3 - 0**3
    curl_sum = sum(3*((i+0.5)/n)**2 for i in range(n))/n
    print(n, edge, curl_sum)`,
    observed: '1 1 0.75\n2 1 0.9375\n4 1 0.984375',
    columns: ['Strips', 'Rim integral', 'Curl estimate'],
    checkpoint: ['F = (−2y, 2x, 0). Traverse a square of area 3 clockwise as viewed from +z. Find the circulation.', ['12', '−12', '−6'], 1, 'The z curl is 2 − (−2) = 4. A clockwise path pairs with −z, giving −4 × 3.'],
    mistakes: { 0: 'You have the magnitude. Point your thumb down to match clockwise travel.', 2: 'Your sign fits the path. Include the change of the x component across y as well.' },
    contrast: { bad: 'curl_z = dFy_dx + dFx_dy', fixed: 'curl_z = dFy_dx - dFx_dy', why: 'On the top edge you walk left. A plus sign would incorrectly give zero for solid rotation.' },
    challenge: 'A unit square has F = (y, 0, 0). Which edge alone accounts for the circulation?',
    answer: 'Using [0, 1]² counterclockwise, the top edge contributes −1. The bottom has y = 0 and the vertical sides are perpendicular to F. The z curl is −1.',
    labTitle: 'Trade an awkward surface for a flat one',
    insight: 'A dome and its flat base share a rim. Choose normals giving the same traversal. If the field is smooth near both surfaces, their curl fluxes agree because each equals the same line integral. This gives you freedom to choose the easier surface.',
    experiment: [`for a, b in [(1, 0), (0, 1), (3, -2)]:
    right = b + a/2
    left = -a/2
    top = b - a/2
    bottom = a/2
    print(a, b, right+left+top+bottom)`, '1 0 0.0\n0 1 2.0\n3 -2 -4.0', 'Sum four oriented edges of a unit square', 'Each linear component integrates exactly at the midpoint. All four terms involving a cancel.'],
    check: ['For F = (−y, x, 0), compare upward curl flux on a unit upper hemisphere and on its disk.', ['The dome gives twice as much', 'Both give zero', 'Both give 2π'], 2, 'Both boundaries run counterclockwise. The disk integral is 2 times π.', ['The dome has twice the area, but its normals tilt. Compare their projections.', 'Zero divergence concerns outward field flux. Here you integrate curl.']],
    questions: [
      ['Find curl F for F = (z, x, y).', 'The components are ∂y/∂y − ∂x/∂z, ∂z/∂z − ∂y/∂x and ∂x/∂x − ∂z/∂y, all 1.'],
      ['Is (x, −y, 0) a still field if both divergence and curl vanish?', 'No. It stretches along x and compresses along y. Try a point at (1, 0). Neither measurement detects this deformation.'],
      ['Flux through a stationary loop increases at 0.3 Wb/s along +z. Find counterclockwise electric circulation viewed from above.', 'Faraday’s law gives −dΦ/dt = −0.3 V. Stokes relates that circulation to the flux of curl E, while Faraday supplies the physical law.']
    ],
    margin: history('The exam question Maxwell remembered', 'William Thomson described the result in an 1850 letter to Stokes. Stokes set it as question eight on the 1854 Smith’s Prize exam. Maxwell was a candidate and later credited that exam in his treatise on electricity and magnetism.', 'MacTutor · Stokes’s theorem', 'https://mathshistory.st-andrews.ac.uk/Miller/mathword/s/'),
    source: calculus('6.7 · Stokes’ theorem', '6-7-stokes-theorem')
  },
  {
    slug: 'hole', title: 'Test a theorem at a missing point',
    before: 'Recall the orientation rule for Stokes’ theorem and the difference of two disk areas.',
    scene: 'Outside a very thin straight wire the magnetic field circles the wire and weakens with distance. A larger loop samples a weaker field.',
    opening: 'Does it also give a smaller circulation?',
    model: 'Model a steady field around the z axis by F = (−y, x, 0)/(x² + y²). At radius r its tangential strength is 1/r. A counterclockwise trip of length 2πr gives 2π, independent of radius. Yet ∂Fᵧ/∂x and ∂Fₓ/∂y both equal (y² − x²)/(x² + y²)² away from the axis. Their difference vanishes.',
    key: 'The field is undefined along the axis. Stokes’ theorem cannot use the entire disk. Excise a smaller disk and orient the annulus upward. The outer boundary runs counterclockwise, the inner clockwise. Their sum is zero, exactly the curl flux on the annulus.',
    worked: 'Take radii 3 and 1. The outer integral gives (1/3) × 6π = 2π. The inner one gives −1 × 2π. Shrinking the hole does not shrink this second contribution because its speed grows as its circumference shrinks.',
    terms: [['singularity', 'a point where the field fails to be regular'], ['simply connected', 'path connected with every closed loop contractible within the region'], ['conservative field', 'a field whose line integrals depend only on endpoints']],
    predict: 'As the inner radius shrinks, which clockwise integral tends to zero, solid rotation or inverse-radius flow? Values are divided by π.',
    code: `for r in (1.0, 0.5, 0.25):
    solid = -2*r*r
    vortex = -2*r*(1/r)
    print(r, solid, vortex)`,
    observed: '1.0 -2.0 -2.0\n0.5 -0.5 -2.0\n0.25 -0.125 -2.0',
    columns: ['Radius', 'Solid / π', 'Vortex / π'],
    checkpoint: ['A smooth curl-free field is defined only on an annulus. What must be true of its two rims when both are traversed counterclockwise?', ['Their circulations agree', 'Each integral vanishes', 'The integrals have opposite signs and equal magnitudes'], 0, 'Stokes gives outer counterclockwise minus inner counterclockwise equal to zero.'],
    mistakes: { 1: 'Try the inverse-radius law. Zero curl constrains the difference. A spanning disk would need values inside the hole.', 2: 'Opposite signs apply when using induced boundary directions. The question traverses both the same way.' },
    contrast: { bad: 'net = outer_ccw + inner_ccw', fixed: 'net = outer_ccw - inner_ccw', why: 'Walk with the material on your left. You must turn clockwise around the hole.' },
    challenge: 'Can a single-valued potential generate this vortex everywhere off the axis?',
    answer: 'No. Integrating a gradient round a closed path must give final minus initial potential, zero. One circle with integral 2π refutes the claim.',
    labTitle: 'Repair the centre, then shrink the repair',
    insight: 'Replace 1/r by r/(r² + ε²) for positive ε. Now F = (−y, x, 0)/(r² + ε²) is smooth, with z curl 2ε²/(r² + ε²)². Integrate against 2πr dr from zero to R using u = r² + ε². You recover 2πR²/(R² + ε²), exactly the rim integral. The curl concentrates near the axis as ε shrinks.',
    experiment: [`for e in (1, 0.5, 0.25):
    centre = 2/e**2
    rim = 2/(1+e**2)
    print(e, centre, round(rim, 4))`, '1 2.0 1.0\n0.5 8.0 1.6\n0.25 32.0 1.8824', 'Shrink a smooth core inside a unit loop', 'The centre curl quadruples each time. The circulation divided by π approaches 2. Setting ε to zero first would erase the core.'],
    check: ['With ε positive, shrink R to zero first. What happens to the circulation?', ['It tends to 2π', 'It tends to zero', 'It diverges'], 1, 'The denominator tends to ε² while the numerator vanishes.', ['That limit shrinks ε first at fixed R. Hold the core width still.', '', 'At fixed ε the speed near zero behaves like r/ε².']],
    questions: [
      ['A small circle centred at (3, 0) has radius 1. Find its circulation in the original vortex.', 'Its disk misses the axis. The field is smooth there with zero curl, so the answer is zero.'],
      ['Give a curl-free field on the punctured plane that does have a potential.', 'F = (2x, 2y) has potential x² + y². A hole removes a guarantee, but need not prevent a potential.'],
      ['For the smooth core, what radius encloses half the limiting large-loop circulation?', 'Solve R²/(R² + ε²) = 1/2. The answer is R = ε. A mesh much wider than ε may miss most of the curl.']
    ],
    margin: history('From a mill to potential theory', 'George Green studied mathematics while working in a Nottingham mill. His 1828 essay on electricity and magnetism had 51 subscribers. The question of when one scalar potential can describe a whole field still matters here. A single trip around the wire can rule one out.', 'MacTutor · George Green', 'https://mathshistory.st-andrews.ac.uk/Biographies/Green/'),
    source: calculus('6.3 · Conservative vector fields', '6-3-conservative-vector-fields')
  }
]

// Each variation deliberately breaks a shortcut that works in the first run.
const variations = {
  rings: {
    label: 'Move the heavy paint to the rim',
    code: `for density in ([4, 1, 1], [1, 1, 4]):
    naive = sum(density)
    weighted = sum(rho*(2*i+1) for i, rho in enumerate(density))
    print(naive, weighted)`,
    observed: '6 12\n6 24',
    explanation: 'With three metre-wide bands the outer band covers five times the area of the central disk. Swapping densities doubles the mass without changing the plain sum.'
  },
  gate: {
    label: 'Fold the intake back on itself',
    code: `for normal_x in ([1, 1], [1, -1], [-1, -1]):
    flows = [2*nx for nx in normal_x]
    print(sum(flows), sum(abs(q) for q in flows))`,
    observed: '4 4\n0 4\n-4 4',
    explanation: 'Two unit gates in the same stream can report zero net flow even when both transmit water. Only the first column responds to the choice of normals.'
  },
  source: {
    label: 'Put a singularity inside a sphere',
    code: `for r in (1, 2, 4):
    speed = 1/r**2
    flux_over_pi = 4*r**2*speed
    print(r, speed, flux_over_pi)`,
    observed: '1 1.0 4.0\n2 0.25 4.0\n4 0.0625 4.0',
    explanation: 'For the radial field (x,y,z)/r³, divergence is zero away from the origin. The sphere still has flux 4π because the field fails at its centre. Apply the theorem to a shell and the inner face cancels the outer one.'
  },
  spin: {
    label: 'Turn the same sensor from normal to tangent',
    code: `for a, b in [(1, 0), (0, 1), (-1, 2)]:
    # At (2,0) the velocity is (2a,2b).
    normal, tangent = 2*a, 2*b
    print(4*normal, 4*tangent)`,
    observed: '8 0\n0 8\n-8 16',
    explanation: 'At radius 2 the circumference is 4π. The columns give outward flux per unit height and circulation, both divided by π. The same field can enter through the wall while driving counterclockwise rotation.'
  },
  hole: {
    label: 'Try to contract a loop through the wire',
    code: `for r in (1, 0.1, 0):
    if r == 0:
        print("outside domain")
    else:
        print(2*r*(1/r))`,
    observed: '2.0\n2.0\noutside domain',
    explanation: 'Cancelling r is valid at every positive radius. The constant limit of the integral cannot supply the missing field value. Assigning zero there would still leave a discontinuity.'
  }
}

export const fieldPart = { blocks: [], notes: {}, reading: {}, guides: {}, starts: [], figures: fieldFigures }
export const fieldBook = { chapters: [], practice: [] }

for (const lesson of lessons) {
  const { slug, title, scene, model, key, worked, before, source, margin, predict, code, observed, columns,
    checkpoint, mistakes, contrast, challenge, answer, labTitle, insight, questions } = lesson
  const id = 'mp-field-' + slug
  const guide = 'python-field-' + slug
  const [script, output, label, explanation] = lesson.experiment
  const [prompt, choices, correct, explain, mistakesByChoice] = lesson.check
  const rows = observed.split('\n').map(row => row.split(' '))
  const { fn, signature, name, task, solution, cases, hints, takeaway } = fieldProblems[slug]
  const def = 'def ' + fn + '(' + signature + '):\n    '
  const practice = codingTask('math-book-' + id, 'math-physics', id, 'independent', name,
    task, def + 'pass', def + solution, cases.map(row => [fn, ...row]), hints, takeaway)
  fieldBook.practice.push({ ...practice, optional: true })
  fieldPart.blocks.push(mathBlock(id, title, [scene, 'Predict before reading on. ' + lesson.opening, model, key, worked], code, observed, checkpoint, {
    predict, columns, rows, mistakes, reflection: { question: challenge, answer },
    experiment: {
      prompt: fieldProblems[slug].prediction + ' For the second run, predict which quantities stay fixed and which change.',
      inputs: [
        { id: slug + '-model', label, code: script, observed: output, explanation },
        { id: slug + '-variation', ...variations[slug] }
      ]
    },
    subgoals: [
      { lines: [1, 2], label: 'Choose the samples', note: predict },
      { lines: [3, code.split('\n').length], label: 'Compare the measurements', note: fieldProblems[slug].trace }
    ]
  }))
  fieldPart.notes[id] = { key, terms: lesson.terms, contrast, pitfall: fieldProblems[slug].takeaway,
    sources: ['`openstax-calculus` · ' + source[0], '`crouch-2004-demonstrations` · predict before measuring'] }
  fieldPart.reading[id] = { heading: title, prose: [insight, margin.text], prompt: challenge, answer, source }
  fieldPart.starts.push([before, guide])
  fieldPart.guides[guide] = {
    heading: name, label: 'Trace the Python calculation', lesson: 'loops-range', objective: id,
    goal: predict, prose: [fieldProblems[slug].python, takeaway], example: { code, observed },
    prompt: predict, answer: fieldProblems[slug].trace, trace: { columns, rows }, practice: practice.id
  }
  fieldBook.chapters.push(expandChapter({
    id, title, lesson: id, transition: scene + ' ' + lesson.opening, before, practice: practice.id,
    parts: [
      { id: 'field-' + slug, title: labTitle, prose: [model, key], worked: [challenge, answer],
        check: { prompt, choices, correct, explain, mistakes: mistakesByChoice }, margin, source },
      { id: 'field-' + slug + '-transfer', title: label, prose: [insight],
        example: { code: script, observed: output, label, prediction: fieldProblems[slug].prediction },
        questions: [['Explain the output', explanation], ...questions], source }
    ]
  }, fieldCases[id], transferFor(id)))
}
