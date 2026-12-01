import { circuit, electricProbe, intervalSlopes, intoPageForce, latchState, slopeGraph } from './physics-visuals.mjs'

function arrow(x, y, dx, dy, className = 'physics-vector') {
  const length = Math.hypot(dx, dy)
  const ux = dx / length, uy = dy / length
  const endX = x + dx, endY = y + dy
  const baseX = endX - 9 * ux, baseY = endY - 9 * uy
  return '<path class="' + className + '" d="M' + x + ',' + y + 'L' + endX + ',' + endY +
    ' M' + (baseX - 4 * uy) + ',' + (baseY + 4 * ux) + 'L' + endX + ',' + endY +
    'L' + (baseX + 4 * uy) + ',' + (baseY - 4 * ux) + '"/>'
}

export function createPhysicsVisuals({ escape, graph, table, diagram }) {
  const label = (x, y, value, anchor = 'start') => '<text x="' + x + '" y="' + y + '" text-anchor="' + anchor + '">' + escape(value) + '</text>'
  const dot = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="4"/>'
  const caption = text => '<p class="small physics-caption">' + escape(text) + '</p>'
  const pair = (left, right) => '<div class="physics-visual-pair">' + left + right + '</div>'
  const disclose = (title, content) => '<details class="study-disclosure"><summary>' + escape(title) + '</summary>' + content + '</details>'
  const drawing = (title, description, body, height = 180, name = title) =>
    '<figure class="math-book-graph physics-diagram physics-visual"><figcaption>' + escape(title) + '</figcaption>' +
    '<svg viewBox="0 0 360 ' + height + '" role="img" aria-label="' + escape(name) + '">' +
    body + '</svg>' + caption(description) + '</figure>'

  function circuitDrawing(state, revealed) {
    const { source, series, left, right } = circuit
    const connected = state.connections[2][0] === 'A'
    const switchPath = connected ? 'M302 63V100' : 'M302 63l18 28'
    return drawing(connected ? 'Closed switch' : 'Open switch',
      connected ? 'Both resistors span the same two nodes A and B. The upper wire after the 2 Ω resistor is node A. The bottom return wire is node B.' :
        'The 6 Ω resistor connects A to B. The 3 Ω resistor reaches B, but the open gap breaks its path to A.',
      '<path d="M42 91V34H91l7-7 10 14 10-14 10 14 10-14 7 7H302V63 M23 91H61 M31 112H53 M42 112V190H302V158' +
      ' M181 34V99l-7 9 14 10-14 10 14 10-7 9V190 M302 100V110l-7 9 14 10-14 10 14 10-7 9"/>' +
      '<path data-switch="' + (connected ? 'closed' : 'open') + '" d="' + switchPath + '"/>' +
      dot(181, 34) + dot(181, 190) + dot(302, 63) + dot(302, 100) +
      label(71, 107, source + ' V') + label(18, 80, '+') + label(18, 121, '−') + label(100, 19, series + ' Ω') + label(160, 24, 'A') + label(160, 211, 'B') +
      label(195, 123, left + ' Ω') + label(316, 130, right + ' Ω') +
      (revealed ? arrow(155, 69, 0, 33) + (connected ? arrow(278, 112, 0, 37) : label(278, 85, 'Gap', 'end')) : ''), 223,
      'Circuit with ' + (connected ? 'a closed' : 'an open') + ' right branch switch')
  }

  function pairedGraphs(part) {
    if (part.id !== 'physics-graphs') return undefined
    const intervals = intervalSlopes(part.graph.dots)
    const velocity = slopeGraph(intervals, { caption: 'Velocity from each position slope',
      description: 'The velocity is +2, 0, then −3 metres per second on the successive two-second intervals.',
      xLabel: 'Time (s)', yLabel: 'Velocity (m/s)', quantity: 'Constant within each interval' }, [-4, -2, 0, 2, 4])
    return disclose('Compare position with velocity',
      pair(graph(part.graph), graph(velocity)) + caption('Match the time axes. The flat section at 6 m lines up with zero velocity. The jumps separate the model’s segments. Its velocity has no single value at the sharp corners.') + table(part.table))
  }

  function crate(part) {
    const scene = drawing('Choose the crate as the system',
      'The rope and floor lie outside the dashed boundary. The free-body diagram keeps only the forces they and Earth exert on the crate.',
      '<path d="M40 136H324 M95 136V77H166V136Z M166 90L294 37"/>' +
      '<path class="physics-dimension" stroke-dasharray="6 4" d="M83 144V66H178V144Z"/>' +
      label(130, 110, 'Crate', 'middle') + label(294, 29, 'Rope', 'end') + label(323, 158, 'Floor', 'end'), 174)
    return disclose('Isolate the crate and reveal its forces', pair(scene, diagram(part.diagram)) +
      caption('The diagonal arrow is one tension. Split it into rightward and upward components when writing the two equations.'))
  }

  function collision() {
    const carts = [[2, 3], [1, -3]]
    const { mass, momentum, velocity, beforeEnergy, afterEnergy } = latchState(carts)
    const cart = (x, m, v) => '<path d="M' + (x - 28) + ' 96h56v-34h-56Z"/>' +
      label(x, 84, m + ' kg', 'middle') + dot(x - 13, 100) + dot(x + 13, 100) +
      arrow(x, 39, 17 * v, 0) + label(x, 22, (v > 0 ? '+' : '−') + Math.abs(v) + ' m/s', 'middle')
    const track = '<path d="M20 108H340"/>'
    const before = drawing('Before contact', 'The 2 kg cart moves right and the 1 kg cart moves left. Arrow length represents speed.',
      track + cart(88, ...carts[0]) + cart(267, ...carts[1]), 125)
    const after = drawing('After latching', 'The joined carts move right at ' + velocity + ' m/s.',
      track + cart(180, mass, velocity) + '<path d="M180 94v-7"/>', 125)
    return disclose('Compare the carts before and after',
      pair(before, after) + table({ caption: 'Momentum and kinetic energy of the pair', columns: ['Quantity', 'Before', 'After'],
        rows: [['Horizontal momentum (kg·m/s)', '2 × 3 + 1 × (−3) = +' + momentum, mass + ' × ' + velocity + ' = +' + momentum],
          ['Translational kinetic energy (J)', String(beforeEnergy), String(afterEnergy)]] }) +
      caption('Trace the arrows using signs. The total momentum stays the same because external horizontal impulse is negligible. Latching can change the kinetic energy.'))
  }

  function electric() {
    const sources = [[-1, 0, 1], [0, 1, -1]]
    const { contributions, field, force } = electricProbe(sources, -1)
    const atX = 165, atY = 112
    const fieldArrow = ([x, y]) => arrow(atX, atY, x / 185, -y / 185)
    const location = ([x, y]) => [atX + 75 * x, atY - 75 * y]
    const left = drawing('Find the field at the origin',
      'The left positive source contributes rightward. The upper negative source contributes upward. Both field arrows start at the same probe point.',
      sources.map(source => { const [x, y] = location(source)
        return '<circle class="physics-charge" cx="' + x + '" cy="' + y + '" r="12"/>' +
          label(x, y + 5, source[2] > 0 ? '+' : '−', 'middle') + label(x, y + 29, '1 μC', 'middle')
      }).join('') + dot(atX, atY) + contributions.map(fieldArrow).join('') +
      label(atX + 61, atY + 6, 'E from +') + label(atX + 9, atY - 33, 'E from −') + label(atX, atY + 25, 'Origin', 'middle'), 157)
    const right = drawing('Place a −1 μC test charge',
      'The net field points right and up. The force on the negative test charge points left and down. The two arrow lengths use different units.',
      dot(atX, atY) + fieldArrow(field) + arrow(atX, atY, force[0] * 6, -force[1] * 6, 'physics-vector-alt') +
      label(atX + 57, atY - 51, 'Net field') + label(atX - 61, atY + 46, 'Force', 'end'), 185)
    const vector = values => '(' + values.join(', ').replaceAll('-', '−') + ')'
    return disclose('Reveal field contributions and the test charge force', pair(left, right) +
      table({ caption: 'Add the field components before multiplying by the test charge', columns: ['Quantity at origin', '(right, up)'],
        rows: [['Field from + source (N/C)', vector(contributions[0])], ['Field from − source (N/C)', vector(contributions[1])],
          ['Net field (N/C)', vector(field)], ['Force on −1 μC (mN)', vector(force)]] }))
  }

  function magnetism() {
    const picture = sign => {
      const up = intoPageForce(sign)[1]
      const kind = up > 0 ? 'Positive' : 'Negative'
      return drawing(kind + ' charge',
        'Velocity points right and B points into the page. The initial magnetic force points ' + (up > 0 ? 'up.' : 'down.'),
        '<path d="M36 80l14 14m0-14L36 94"/>' + label(30, 118, 'B into page') +
        dot(157, 90) + arrow(157, 90, 100, 0, 'physics-vector-alt') + arrow(157, 90, 0, -52 * up) +
        label(271, 95, 'Velocity') + label(172, 95 - 52 * up, 'Force'), 166)
    }
    return disclose('Reveal the two initial force directions', pair(picture(1), picture(-1)) +
      caption('Keep the velocity and field fixed. Reverse the sign of the charge and only the force arrow reverses. Both arrows stay perpendicular to the velocity.'))
  }

  return { pairedGraphs, pair, circuitDrawing, caption,
    concept(part) {
      if (part.id === 'physics-components') return crate(part)
      if (part.id === 'physics-impulse') return '<p class="study-prediction">Sketch the two velocity arrows. If the carts latch, predict which way the pair moves.</p>' + collision()
      if (part.id === 'physics-electric-field') return '<p class="study-prediction">Sketch the two field arrows at the origin. Which way does the force on a negative test charge point?</p>' + electric()
      if (part.id === 'physics-magnetic-force') return '<p class="study-prediction">Predict what changes when only the charge sign reverses.</p>' + magnetism()
      return null
    }
  }
}

