// Each case isolates a change from the public sample, including signs and limiting cases.
export const fieldProblems = {
  rings: {
    fn: 'paint', signature: 'density, h', name: 'Weigh a layered coating',
    task: 'A disk has concentric bands of equal width h metres, starting at the centre. The list density gives one constant kg/m² value per band, inside first. Implement paint(density, h) to return the total mass in kilograms divided by π. An empty list means no paint.',
    solution: `total = 0
    for i, rho in enumerate(density):
        total += rho * (2*i + 1) * h**2
    return total`,
    cases: [
      [[[1, 1, 1], 1], 9, 'Uniform disk', 'The band weights 1, 3, 5 sum to the square of the outer radius.'],
      [[[0, 3], 1], 9, 'Bare centre', 'An empty band still takes up space. The next band has area 3π.'],
      [[[2, 1], 2], 20, 'Wide brush', 'Doubling width scales every area by four. Multiply both radii by h before squaring.'],
      [[[4, 1, 0], 0.5], 1.75, 'Thin coating', 'Use weights 1/4, 3/4 and 5/4 in the original order.'],
      [[[], 1], 0, 'No bands', 'Initialise mass before the loop so an empty disk returns zero.']
    ],
    hints: ['The first band is a disk of radius h. What does the next one add?', 'Band i starts at i*h and ends at (i+1)*h. Subtract squared radii.'],
    takeaway: 'Density weights area. Keeping each density paired with its radius matters even when the total number of bands stays fixed.',
    python: 'range(1, 4) visits outer radii 1, 2 and 3. The previous radius is always k−1. Update total after taking the difference.',
    trace: 'The band column gives 1, 3, 5. The last column rebuilds the squares 1, 4, 9.',
    prediction: 'Does one midpoint overestimate or underestimate mass divided by π for σ = r?'
  },
  gate: {
    fn: 'flow', signature: 'velocity, patches', name: 'Audit a folded intake',
    task: 'A uniform velocity [vx, vy, vz] in m/s crosses a folded intake. Each entry of patches is an oriented area vector [Ax, Ay, Az] in m². Implement flow(velocity, patches) to return [net signed flow, total absolute flow] in m³/s. Count each patch once.',
    solution: `net = gross = 0
    for patch in patches:
        q = sum(velocity[i]*patch[i] for i in range(3))
        net += q
        gross += abs(q)
    return [net, gross]`,
    cases: [
      [[[2, 0, 0], [[3, 0, 0]]], [6, 6], 'Flat gate', 'The vector has length 3 already. Normalising it removes the area.'],
      [[[2, 0, 0], [[1, 0, 0], [-1, 0, 0]]], [0, 4], 'Opposite folds', 'Take absolute values patch by patch before adding to the gross total.'],
      [[[1, 1, 0], [[1, -1, 4]]], [0, 0], 'Grazing current', 'The two nonzero products cancel within the patch. Take the absolute value only after the dot product.'],
      [[[0, 2, -3], [[0, 1, 2], [0, 2, 1]]], [-3, 5], 'Unequal folds', 'The signed contributions are −4 and +1. Include the z term.'],
      [[[1, 2, 3], []], [0, 0], 'Closed intake', 'Even with a nonzero velocity there are no patches to cross.']
    ],
    hints: ['Find the signed contribution of one patch using three matching indices.', 'Use two accumulators. One receives q, the other abs(q).'],
    takeaway: 'Distinguish cancellation within a dot product from cancellation between patches.',
    python: 'The loop unpacks each normal into two components. The constant 3 belongs outside the dot product because these normals have length one.',
    trace: 'The middle normal is vertical. Only its x component could contribute, and that component is zero.',
    prediction: 'When the slope doubles, which flux stays fixed per unit footprint?'
  },
  source: {
    fn: 'box_flux', signature: 'sides, faces', name: 'Infer divergence from six sensors',
    task: 'An axis-aligned box has positive lengths [dx, dy, dz] in metres. faces lists three [low, high] pairs. They are face averages of vx on the x faces, vy on y and vz on z, all measured along positive axes in m/s. Implement box_flux(sides, faces) to return [net outward flux in m³/s, volume-average divergence in 1/s].',
    solution: `x, y, z = sides
    net = 0
    for (low, high), area in zip(faces, [y*z, x*z, x*y]):
        net += (high - low)*area
    return [net, net/(x*y*z)]`,
    cases: [
      [[[2, 3, 4], [[1, 3], [0, 0], [0, 0]]], [24, 1], 'One active pair', 'The x faces span y and z. Their area is 12 and the volume is 24.'],
      [[[1, 2, 4], [[2, 2], [-1, -1], [3, 3]]], [0, 0], 'Uniform stream', 'Opposite normals turn identical readings into cancelling fluxes.'],
      [[[2, 2, 2], [[1, -1], [2, 0], [0, -2]]], [-24, -3], 'Sink', 'Each high reading is smaller by 2. Preserve the negative sign.'],
      [[[1, 2, 4], [[0, 2], [1, -1], [0, -4]]], [0, 0], 'Balanced stretch', 'The three face contributions are 16, −8 and −8. Weight before adding.'],
      [[[2, 4, 1], [[0, 0], [1, 2], [0, 1]]], [10, 1.25], 'Two contributing axes', 'The y area is 2 and the z area is 8. Divide the sum by volume only once.']
    ],
    hints: ['A low face points against the measurement axis.', 'For the x pair use (high − low) × dy × dz. Cycle the labels twice.'],
    takeaway: 'The divergence theorem gives the volume average from exact face averages. A centre sample need not equal that average.',
    python: 'Each loop uses a new h. The generator samples one midpoint per strip, while the end faces stay fixed.',
    trace: 'The wall value stays at 1. The sum rises from 0.75 toward 1 as it resolves the quadratic.',
    prediction: 'Should the top and bottom readings reinforce or cancel in a uniform current?'
  },
  spin: {
    fn: 'loop_work', signature: 'w, h, readings, clockwise', name: 'Reconstruct work around a rectangular track',
    task: 'A sensor reports average force components [Fx_bottom, Fy_right, Fx_top, Fy_left] in N along positive axes on a rectangle of width w and height h metres. Implement loop_work(w, h, readings, clockwise) to return signed work in joules for one traversal in the specified direction.',
    solution: `bottom, right, top, left = readings
    work = w*(bottom - top) + h*(right - left)
    return -work if clockwise else work`,
    cases: [
      [[3, 2, [1, 2, 0, 1], false], 5, 'Rectangular track', 'Bottom minus top contributes 3. Right minus left contributes 2.'],
      [[3, 2, [1, 2, 0, 1], true], -5, 'Reverse the path', 'The field readings stay fixed. Reverse every directed edge.'],
      [[2, 5, [3, -1, 3, -1], false], 0, 'Constant force', 'The two horizontal trips cancel, as do the vertical trips.'],
      [[4, 1, [0, 0, 2, 0], false], -8, 'Shear', 'The top edge is walked left over the full width.'],
      [[1, 3, [0, 1, 0, -1], true], -6, 'Opposing vertical forces', 'The negative left reading assists a downward trip. Reverse the resulting 6 J for clockwise travel.']
    ],
    hints: ['For a counterclockwise trip start at the bottom left and write four displacement vectors.', 'Group horizontal edges with width and vertical edges with height. Reverse the whole sum for clockwise.'],
    takeaway: 'Tangential components contribute to work, normal components to flow. Reversing traversal reverses work.',
    python: 'Only the vertical edges can contribute for (0, x³, 0). In the generator, division by n weights each midpoint by strip width.',
    trace: 'The right edge alone gives 1. Moving x³ from the x component to the y component changed the physical measurement from flux to circulation.',
    prediction: 'Can a large expansion a hide a negative circulation?'
  },
  hole: {
    fn: 'rims', signature: 'inner, outer, core', name: 'Measure a vortex with a finite core',
    task: 'A counterclockwise current has speed r/(r² + core²), with core ≥ 0. For 0 < inner < outer, implement rims(inner, outer, core). Return [outer circulation, oriented sum around the annulus], both divided by π, using the upward normal.',
    solution: `def ccw(r):
        return 2*r*r/(r*r + core*core)
    return [ccw(outer), ccw(outer) - ccw(inner)]`,
    cases: [
      [[1, 2, 0], [2, 0], 'Ideal vortex', 'Speed and circumference cancel their radius factors. Opposite orientations cancel the two equal magnitudes.'],
      [[1, 2, 1], [1.6, 0.6], 'Resolved core', 'The outer contribution is 8/5 and the inner contribution is −1.'],
      [[2, 4, 2], [1.6, 0.6], 'Scale all lengths', 'The result is dimensionless in this model. Square core as well as radius.'],
      [[1, 3, 2], [18/13, 18/13 - 0.4], 'Inside the core', 'Even at radius 1 the inner path contributes −2/5.'],
      [[0.25, 1, 0.5], [1.6, 1.2], 'Fractional radii', 'Use real division throughout. The two counterclockwise values are 1.6 and 0.4.']
    ],
    hints: ['Multiply speed by 2r to work in units of π.', 'Build a helper for a positive loop. A hole reverses the sign of one contribution.'],
    takeaway: 'Taking the inner radius to zero is safe for fixed positive core. The ideal law retains a finite inner integral however small the hole.',
    python: 'The negative sign represents clockwise travel around the inner rim. Parentheses separate speed from path length.',
    trace: 'Halving r quarters the solid contribution. The inverse-radius result stays at −2.',
    prediction: 'Does quadrupling centre curl quadruple the circulation of a fixed loop?'
  }
}
