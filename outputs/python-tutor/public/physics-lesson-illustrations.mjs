// Two readings of one diagram. No animation or new saved state. A learner can
// revisit the bare setup after checking the answer without changing the lab.
import { area, arrow, dot, esc, poly, seg, svg, text, ticks } from './physics-stage.mjs'
import { equationLine } from './math-typeset.mjs'

const label = (x, y, value, q, anchor = 'middle') => text(x, y, value, { anchor, q, cls: 'st-halo' })
const wire = points => poly(points, 'guide-wire')
const guide = (x1, y1, x2, y2) => seg(x1, y1, x2, y2, 'st-guide')
const dimension = (a, b, y, value) => seg(a, y, b, y, 'guide-dim') +
  [a, b].map(x => seg(x, y - 5, x, y + 5, 'guide-dim')).join('') + label((a + b) / 2, y + 5, value)
const bead = (x, y, sign) => dot(x, y, 'st-open q-charge', 13) + label(x, y + 5, sign, 'charge')
const bar = (x, y, width, height, q) => area([[x, y], [x + width, y], [x + width, y + height], [x, y + height]], 'st-area q-' + q)
const resistor = (x, y) => wire([[x - 30, y], ...ticks(0, 7, 1).map(i => [x - 24.5 + 7 * i, y + (i % 2 ? 6 : -6)]), [x + 30, y]])
const angles = (a, b) => ticks(0, 48, 1).map(i => (a + (b - a) * i / 48) * Math.PI / 180)
const arc = (x, y, r, a, b, cls = 'guide-dim') => poly(angles(a, b).map(t => [x + r * Math.cos(t), y - r * Math.sin(t)]), cls)

// Descriptions carry the geometry as well as the direction or magnitude of each result.
const drawings = {
  'physics-charge-interactions': {
    labels: ['Compare the pair', 'Balance a third bead', 'Test the signs'],
    equation: '1/x² = 4/(0.30 − x)²',
    captions: ['The +1 μC source is on the left. Mark a possible balance point, then draw the two forces on the third bead.',
      'Each source pushes the other with 0.40 N. The lower arrows act on a single bead 10 cm from the left and cancel.'],
    draw(show) {
      let body = wire([[70, 66], [310, 66]]) + bead(70, 66, '+') + bead(310, 66, '+') +
        label(70, 31, '+1 μC', 'charge') + label(310, 31, '+4 μC', 'charge') + dimension(70, 310, 165, '30 cm')
      if (!show) return body + label(190, 113, 'Where is the net force zero?')
      body += arrow(55, 66, 10, 66, 'force') + arrow(325, 66, 370, 66, 'force') +
        label(150, 31, 'balance') + dot(150, 66, 'st-ball', 6) +
        arrow(150, 96, 115, 96, 'force') + arrow(150, 96, 185, 96, 'force') +
        dimension(70, 150, 129, '10 cm') + dimension(150, 310, 129, '20 cm')
      return body
    }
  },
  'physics-electric-field': {
    labels: ['Describe the source', 'Use each probe', 'Recover the field'],
    equation: 'Eₓ = Fₓ/q',
    captions: ['Exchange the probes at one point 0.30 m to the right of a positive source. Sketch the force on each.',
      'Both trials give the same rightward field. The force changes from 0.20 mN right to 0.60 mN left.'],
    draw(show) {
      let body = dimension(64, 214, 28, '0.30 m') + guide(214, 35, 214, 170)
      for (const [y, charge, dx] of [[75, '+1 nC', 34], [143, '−3 nC', -102]]) {
        body += bead(64, y, '+') + label(64, y + 31, '+2 μC') + bead(214, y, charge[0]) + label(214, y + 31, charge)
        if (show) body += arrow(214 + Math.sign(dx) * 14, y, 214 + Math.sign(dx) * 14 + dx, y, 'force') +
          label(326, y + 5, dx > 0 ? '+0.2 mN' : '−0.6 mN', 'force')
        else body += label(307, y + 4, 'Force?', 'force')
      }
      return body
    }
  },
  'physics-electric-potential': {
    labels: ['Read the voltage slope', 'Apply the electron’s sign', 'Balance the energy'],
    equation: 'ΔK = −qΔV',
    captions: ['The voltage rises from left to right. Predict the field and the force on the electron separately.',
      'The field points left. The electron accelerates right, toward higher voltage and lower potential energy.'],
    draw(show) {
      let body = label(48, 24, '0 V', 'voltage') + label(332, 24, '100 V', 'voltage') +
        dimension(48, 332, 166, '2.0 cm')
      for (const x of [48, 332]) body += seg(x, 35, x, 144, 'st-line q-voltage')
      body += bead(48, 100, '−')
      for (let i = 1; i < 4; i++) body += guide(48 + 71 * i, 35, 48 + 71 * i, 144) + label(48 + 71 * i, 24, i * 25 + ' V')
      if (show) body += arrow(276, 61, 126, 61, 'efield') + label(200, 53, 'field', 'efield') +
        arrow(62, 100, 250, 100, 'force') + label(175, 124, 'force on electron', 'force')
      else body += label(195, 105, 'Which way?')
      return body
    }
  },
  'physics-capacitance': {
    labels: ['Count the charge', 'Read the triangle', 'Account for the rest'],
    equation: 'U = QV/2 = CV²/2',
    captions: ['The battery stays at 6 V. The capacitor climbs from 0 to 6 V as charge moves. Which area represents stored energy?',
      'The full rectangle is 360 μJ of battery work. The lower triangle stores 180 μJ. The upper one gives 180 μJ of heat.'],
    draw(show) {
      let body = wire([[51, 25], [51, 145], [343, 145]]) + seg(51, 35, 327, 35, 'st-line q-voltage st-dashed') +
        seg(51, 145, 327, 35, 'st-line q-voltage') + label(26, 40, '6 V') + label(26, 150, '0 V') +
        label(327, 169, show ? '60 μC' : 'Final Q') + label(100, 22, 'Battery', 'voltage') + label(107, 169, 'Plate charge')
      if (show) body += area([[51, 145], [327, 35], [327, 145]], 'st-area q-energy') +
        area([[51, 145], [51, 35], [327, 35]], 'st-area q-thermal') +
        label(119, 69, 'Heat', 'thermal') + label(119, 88, '180 μJ', 'thermal') +
        label(262, 110, 'Stored', 'energy') + label(262, 129, '180 μJ', 'energy')
      else body += label(132, 72, 'Area above?') + label(268, 122, 'Area below?')
      return body
    }
  },
  'physics-current-voltage': {
    labels: ['Divide the units', 'Count one crossing', 'Check the energy'],
    equation: 'W = VQ = Pt',
    captions: ['Two ammeters flank the 60 W lamp. What would a difference between their readings imply?',
      'Each meter reads 0.50 A. The same charge flow enters and leaves, while 60 joules per second leave as light and heat.'],
    draw(show) {
      let body = wire([[32, 88], [348, 88]]) + label(190, 26, '60 W lamp') + dot(190, 88, 'st-ball', 23) +
        wire([[174, 72], [206, 104]]) + wire([[174, 104], [206, 72]])
      for (const x of [75, 305]) body += dot(x, 88, 'st-open q-current', 18) + label(x, 93, 'A', 'current') +
        label(x, 53, show ? '0.50 A' : '? A', 'current')
      if (show) body += arrow(101, 88, 153, 88, 'current') + arrow(227, 88, 279, 88, 'current') +
        arrow(190, 115, 190, 145, 'energy') + label(190, 168, '60 J each second', 'energy')
      else body += dimension(144, 236, 149, '120 V')
      return body
    }
  },
  'physics-resistor-network': {
    labels: ['Follow the single path', 'Compare the branches', 'Recombine the currents'],
    equation: 'I_total = I₁ + I₂',
    captions: ['On the left the 4 Ω resistor leads into the 12 Ω resistor. On the right each connects directly across the supply. Where can the current split?',
      'Series gives 0.75 A through both, with drops of 3 and 9 V. Parallel gives 3 and 1 A, with 12 V across each.'],
    draw(show) {
      let body = label(93, 21, 'Series', 'neutral') + label(283, 21, 'Parallel', 'neutral') + guide(187, 15, 187, 175)
      for (const x of [93, 283]) {
        body += label(x - 64, 49, '12 V', 'voltage') + label(x + 64, 49, '0 V', 'voltage')
        for (const dx of [-64, 64]) body += dot(x + dx, 62, 'st-wheel', 3)
      }
      body += wire([[29, 62], [29, 99]]) + resistor(59, 99) + wire([[89, 99], [97, 99]]) +
        resistor(127, 99) + wire([[157, 99], [157, 62]]) + label(59, 81, '4 Ω') + label(127, 81, '12 Ω') +
        wire([[219, 62], [219, 143]]) + wire([[347, 62], [347, 143]])
      for (const [y, value, current] of [[88, '4 Ω', '3 A'], [143, '12 Ω', '1 A']]) {
        body += wire([[219, y], [253, y]]) + resistor(283, y) + wire([[313, y], [347, y]]) + label(283, y - 13, value)
        if (show) body += label(283, y + 23, current, 'current')
      }
      if (show) body += label(59, 132, '3 V', 'voltage') + label(127, 132, '9 V', 'voltage') +
        label(93, 165, '0.75 A', 'current')
      return body
    }
  },
  'physics-kirchhoff': {
    labels: ['Choose a walk', 'Close the loop', 'Check with power'],
    equation: '9 − 3 − 2I − 4I = 0',
    captions: ['Walk from left to right and finish where you started. The 9 V rise is followed by a 3 V drop and two resistors.',
      'The potential goes from 0 to 9 to 6 to 4 and back to 0 V. Each resistor carries 1 A.'],
    draw(show) {
      const levels = [0, 9, 6, 4, 0]
      let body = guide(25, 139, 355, 139)
      for (const [i, value] of levels.entries()) {
        const x = 35 + i * 77, y = 139 - value * 10
        if (i < 3 || show) {
          body += seg(x - 18, y, x + 18, y, 'st-line q-voltage') + label(x, y - 12, value + ' V', 'voltage')
          if (i) body += arrow(x - 58, 139 - levels[i - 1] * 10, x - 19, y, 'voltage')
        } else body += label(x, 121, '? V')
      }
      return body + ['Start', '+9 V', '−3 V', '2 Ω', '4 Ω'].map((name, i) => label(35 + i * 77, 169, name)).join('')
    }
  },
  'physics-capacitor-time': {
    labels: ['Start with the resistor', 'Shrink the gap', 'Check the limit'],
    equation: 'V_R + V_C = V_supply',
    captions: ['Each bar spans 9 V. From left to right, how much goes to the capacitor and how much to the resistor at 0, 1, 2 and 5 s?',
      'The capacitor voltage rises from 0 to 5.69, 7.78 and 8.94 V. Each bar totals 9 V. The remaining gap drives the current.'],
    draw(show) {
      let body = label(149, 24, 'Voltage split') + label(273, 24, 'Cap.', 'voltage') + label(338, 24, 'Res.', 'current')
      for (const [i, t] of [0, 1, 2, 5].entries()) {
        const y = 40 + 37 * i, V = 9 * (1 - Math.exp(-t)), split = 59 + 20 * V
        body += label(28, y + 16, t + ' s')
        if (!t || show) {
          body += bar(59, y, split - 59, 22, 'voltage') + bar(split, y, 239 - split, 22, 'current') +
            seg(59, y + 22, split, y + 22, 'st-line q-voltage') + seg(split, y + 22, 239, y + 22, 'st-line q-current') +
            label(273, y + 16, +V.toFixed(2) + ' V', 'voltage') + label(338, y + 16, +(9 - V).toFixed(2) + ' V', 'current')
        } else body += guide(59, y + 11, 239, y + 11) + label(149, y + 16, 'Split?') +
          label(273, y + 16, '?', 'voltage') + label(338, y + 16, '?', 'current')
      }
      return body
    }
  },
  'physics-magnetic-sources': {
    labels: ['Look along the wire', 'Add the fields', 'Reverse one thing'],
    equation: 'tan θ = 100/25 = 4',
    captions: ['Left, look north at a wire carrying current away from you. The compass is below it. Right, look down at the table.',
      'Below the wire the tangent points west. The needle turns 76° west of north. Without Earth’s field it would lie along the horizontal field arrow, due west.'],
    draw(show) {
      let body = label(94, 22, 'Looking north', 'neutral') + label(282, 22, 'From above', 'neutral') + guide(184, 16, 184, 174) +
        dot(94, 91, 'st-guide', 47) + dot(94, 91, 'st-open q-current', 13) + label(94, 96, '×', 'current') +
        label(94, 65, '10 A', 'current') + dot(94, 138, 'st-ball', 5) + label(94, 164, 'Compass') +
        label(28, 96, 'W') + label(160, 96, 'E') + label(327, 50, 'N') +
        guide(327, 55, 327, 158) + guide(207, 120, 351, 120) + label(201, 125, 'W') + label(359, 125, 'E')
      if (show) body += arrow(88, 138, 38, 138, 'bfield') + arrow(327, 120, 219, 120, 'bfield') +
        arrow(219, 120, 219, 93, 'position', { head: 6 }) + arrow(327, 120, 219, 93, 'neutral') +
        label(270, 146, '100 μT', 'bfield') + label(222, 77, '25 μT', 'position') + label(285, 79, 'Needle', 'neutral') +
        arc(327, 120, 32, 90, 166) + label(297, 99, '76°', 'neutral')
      else body += arrow(327, 120, 327, 93, 'position') + label(277, 87, 'Earth', 'position')
      return body
    }
  },
  'physics-magnetic-force': {
    labels: ['Choose the direction', 'Project the speed', 'Check the extreme'],
    equation: '|F| = |q|vB sin θ',
    captions: ['Left, dots mean the field comes out of the page. Right, look from the side as the proton tilts toward the field.',
      'The proton bends down in the front view. At 30° from the field only half the original speed is transverse.'],
    draw(show) {
      let body = label(94, 23, 'Front', 'neutral') + label(284, 23, 'Side after tilt', 'neutral') + guide(184, 15, 184, 172)
      for (const x of [30, 72, 114, 156]) for (const y of [50, 90, 130]) body += dot(x, y, 'st-fill q-bfield', 2.5)
      body += bead(68, 90, '+') + arrow(82, 90, 158, 90, 'velocity') + label(120, 79, 'v', 'velocity') +
        arrow(240, 148, 240, 36, 'bfield') + label(223, 49, 'B', 'bfield') +
        arrow(240, 148, 296, 51, 'velocity') + label(308, 59, 'v', 'velocity') + arc(240, 148, 43, 60, 90) + label(259, 91, '30°')
      if (show) body += arrow(68, 104, 68, 158, 'force') + label(88, 149, 'F', 'force') +
        guide(296, 51, 296, 148) + arrow(240, 148, 296, 148, 'velocity') + label(271, 170, 'v / 2', 'velocity')
      return body
    }
  },
  'physics-magnetic-paths': {
    labels: ['Find the first bend', 'Match the inward force', 'Compare scales'],
    equation: 'r = mv/(|q|B)',
    captions: ['Both particles start to the right. The magnetic field goes into the page. Draw the first bend on each side.',
      'Separate scales. The proton bends up with radius 10.4 cm. The electron bends down with radius 0.057 mm.'],
    draw(show) {
      let body = guide(190, 18, 190, 172)
      for (const [x, name, sign, r] of [[95, 'Proton', '+', '10.4 cm'], [285, 'Electron', '−', '0.057 mm']]) {
        const up = sign === '+', y = show ? (up ? 136 : 54) : 93
        body += label(x, 22, name, 'neutral') + label(x - 61, 55, '× B', 'bfield')
        if (show) body += arc(x, 95, 41, up ? -90 : 90, up ? 180 : -180, 'st-line q-velocity') +
          arrow(x, y + (up ? -14 : 14), x, 95, 'force') + label(x, 174, 'r = ' + r)
        body += bead(x, y, sign) + arrow(x + 14, y, x + 68, y, 'velocity')
      }
      return body
    }
  },
  'physics-magnetic-flux': {
    labels: ['Choose the angle', 'Project the field', 'Try a grazing field'],
    equation: 'Φ = BA cos θ',
    captions: ['The field is 30° above the edge-on loop. Which angle lies between the field and the upward normal?',
      'The normal angle is 60°. The upward component is half the field, giving +0.010 Wb.'],
    draw(show) {
      const x = 99, y = 143, tip = x + 94 * Math.sqrt(3)
      let body = seg(25, y, 351, y, 'st-rail') + label(260, 171, 'Plane of the loop') +
        arrow(x, y, x, 19, 'neutral') + label(57, 35, 'Normal') +
        wire([[x + 12, y], [x + 12, y - 12], [x, y - 12]]) +
        arrow(x, y, tip, y - 94, 'bfield') + label(tip + 39, 48, '0.50 T', 'bfield') +
        arc(x, y, 74, 0, 30) + label(195, 123, '30°')
      if (show) body += arc(x, y, 53, 30, 90) + label(135, 82, '60°') +
        guide(x, 49, tip, 49) + arrow(x - 12, y, x - 12, 49, 'bfield') + label(47, 95, '0.25 T', 'bfield')
      return body
    }
  },
  'physics-faraday-lenz': {
    labels: ['Divide by the entry time', 'Reverse the change', 'Compare signed areas'],
    equation: 'ℰ_avg = −N ΔΦ/Δt',
    captions: ['Flux rises to +2 mWb in 0.10 s and returns to zero over the next 0.20 s. Draw the two average emfs below.',
      'The short pulse is −1 V. The longer one is +0.5 V. Both shaded regions have magnitude 0.10 V·s.'],
    draw(show) {
      const middle = 121
      let body = label(45, 42, 'Flux', 'bfield') + label(45, middle + 4, 'Emf', 'voltage') +
        guide(90, 62, 345, 62) + guide(175, 15, 175, 165) + guide(90, middle, 345, middle) +
        poly([[90, 62], [175, 24], [345, 62]], 'st-line q-bfield') + label(235, 21, '+2 mWb', 'bfield') +
        label(90, 179, '0') + label(175, 179, '0.10 s') + label(345, 179, '0.30 s')
      if (show) body += bar(90, middle, 85, 36, 'voltage') + bar(175, middle - 18, 170, 18, 'voltage') +
        seg(90, middle + 36, 175, middle + 36, 'st-line q-voltage') +
        seg(175, middle - 18, 345, middle - 18, 'st-line q-voltage') +
        label(132, 143, '−1 V', 'voltage') + label(260, 94, '+0.50 V', 'voltage')
      else body += label(132, 126, '?') + label(260, 126, '?')
      return body
    }
  },
  'physics-generator-transformer': {
    labels: ['Hold power fixed', 'Subtract wire heating', 'Check the voltage drop'],
    equation: 'P_loss = I²R',
    captions: ['Both lines take 10 kW at the sending end. The same total wire resistance of 5 Ω applies to each case.',
      'At 1000 V the line loses 500 W. At 10 000 V it loses only 5 W. The load receives 9500 W or 9995 W respectively.'],
    draw(show) {
      let body = label(58, 22, 'Send', 'neutral') + label(190, 22, '5 Ω line', 'neutral') + label(320, 22, 'Receive', 'neutral')
      for (const [y, voltage, current, heat, load] of [[64, '1000 V', '10 A', '500 W', '9500 W'], [142, '10 000 V', '1 A', '5 W', '9995 W']]) {
        body += label(58, y + 5, voltage, 'voltage') + wire([[99, y], [160, y]]) + resistor(190, y) +
          arrow(220, y, 274, y, 'current') + label(320, y + 5, show ? load : '? W', 'energy')
        if (show) body += label(126, y - 9, current, 'current') + label(190, y + 25, heat + ' heat', 'thermal')
      }
      return body
    }
  },
  'physics-electromagnetic-waves': {
    labels: ['Convert the prefixes', 'Count the cycles', 'Link the fields'],
    equation: 'c = fλ',
    captions: ['Each row shows one complete spatial cycle on its own scale. Convert both distances to metres to compare them.',
      'In the time a microwave advances by one wavelength, about 220 000 green wavelengths pass the same point.'],
    draw(show) {
      let body = ''
      const rows = [
        [52, 'Microwave', '2.45 GHz', show ? '0.122 m' : '?'],
        [140, 'Green light', show ? '5.45 × 10¹⁴ Hz' : '?', '550 nm']
      ]
      for (const [y, name, frequency, wavelength] of rows) {
        body += label(24, y - 27, name, 'neutral', 'start') + label(354, y - 27, 'f = ' + frequency, 'efield', 'end') +
          guide(30, y, 350, y) + poly(angles(0, 360).map((t, i) => [30 + i * 320 / 48, y - 16 * Math.sin(t)]), 'st-line q-efield') +
          dimension(30, 350, y + 30, 'λ = ' + wavelength)
      }
      return body
    }
  }
}

export function lessonIllustration(id) {
  if (!Object.hasOwn(drawings, id)) return
  const drawing = drawings[id]
  return (paragraphs, format = esc) => {
    // Each caption doubles as the image alternative. Expose it to assistive technology only once.
    const figures = drawing.captions.map((caption, i) => {
      const solved = i === 1
      return `<figure class="guide-${solved ? 'result' : 'setup'}"><div class="stage-panel">${svg(380, 193, caption, drawing.draw(solved))}</div><figcaption aria-hidden="true">${esc(caption)}</figcaption></figure>`
    }).join('')
    const steps = paragraphs.map((p, i) => `<li><strong>${esc(drawing.labels[i])}</strong><p>${format(p)}</p></li>`).join('')
    return `<div class="physics-example-guide" data-illustration="${esc(id)}">${figures}
      <details class="study-disclosure predict-answer"><summary>Check your prediction</summary>
        <ol class="guide-steps">${steps}</ol>${equationLine(drawing.equation)}
      </details></div>`
  }
}
