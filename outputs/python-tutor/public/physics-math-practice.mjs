// Independent transfer to changed parameters. A real Practice submission uses
// the normal Physics grader. Exploring the nearby lesson never submits one.
import { practice } from './studio-defs.mjs'
import { symbolicProblem } from './physics-symbolic.mjs'

function problem(skill, part, title, prompt, parameters, body, hints, takeaway, cases) {
  const signature = 'import math\n\ndef ' + cases.fn + '(' + parameters + '):\n    '
  const tests = symbolicProblem(cases)
  return {
    ...practice('physics-model-' + part, 'physics-' + skill, 'independent', title, {
      objective: 'physics-' + part, prompt, starter: signature + 'pass', solution: signature + body,
      hints, tests, study: { sample: 0, takeaway, feedback: tests.map(test => test.label + '.') }
    }), optional: true, rung: 'verify', mathsLab: true
  }
}

export const mathsProblems = [
  problem('induction', 'faraday-lenz', 'Measure across a corner in a flux trace',
    'A meter averages over a window containing a corner. Flux per turn has a constant signed slope before the corner and another after it. Implement meter(turns, before, after, left, right). Slopes before and after are in Wb/s. The window covers left seconds before the corner and right seconds after it, with positive total duration. Return the signed mean emf in volts. Use the positive circulation paired with the flux normal.',
    'turns, before, after, left, right', 'change = before * left + after * right\n    return -turns * change / (left + right)',
    ['Sketch a separate straight segment for each rate. Which interval lasts longer?',
      'Multiply each slope by its duration to get a signed flux change, then add.',
      'Apply Faraday’s law to the net change over the full window. Test a plateau followed by a short ramp.'],
    'A duration-weighted mean still works when one slope is zero. Equal and opposite slopes cancel only for equal durations.',
    { fn: 'meter', label: 'signed mean emf', points: [[20, 0.03, -0.01, 0.1, 0.2], [5, 0, -2, 3, 1], [8, -1, 3, 0.5, 0.5], [3, 2, -1, 1, 2], [10, 1, 0, 0, 1]],
      reference: (n, a, b, l, r) => -n * (a * l + b * r) / (l + r),
      others: { unweighted: (n, a, b) => -n * (a + b) / 2, perTurn: (n, a, b, l, r) => -(a * l + b * r) / (l + r) },
      messages: { unweighted: 'This gives both slopes equal time. Weight each by the seconds it actually lasts.',
        perTurn: 'That is the emf of one turn. How many turns share the flux change?' } }),

  problem('circuits', 'capacitor-time', 'Predict a capacitor voltage after switching supplies',
    'An ideal capacitor starts at initial volts. A constant supply of supply volts is connected through a resistor. Implement voltage(initial, supply, resistance, capacitance, t) with positive resistance in ohms, positive capacitance in farads and t in seconds from the switch. Return the exact capacitor voltage at t, including when the old voltage exceeds the new supply.',
    'initial, supply, resistance, capacitance, t', 'gap = supply - initial\n    return supply - gap * math.exp(-t / (resistance * capacitance))',
    ['Write the current into the positive plate using the difference in voltages.',
      'Select a variable with equilibrium at zero. What is its initial value?',
      'Check t = 0, equal voltages and the limit as time grows. The exponent must be dimensionless.'],
    'A first-order equation needs one initial value. The signed gap covers charging and discharging in the same expression.',
    { fn: 'voltage', label: 'capacitor voltage', points: [[3, 9, 1000, 0.001, 0.5], [12, 3, 200, 0.01, 2], [4, 4, 10, 0.1, 1], [6, 0, 2000, 0.002, 0], [8, 0, 50, 0.01, 1]],
      reference: (v, s, r, c, t) => v + (s - v) * -Math.expm1(-t / (r * c)),
      others: { empty: (v, s, r, c, t) => s * (1 - Math.exp(-t / (r * c))),
        tangent: (v, s, r, c, t) => v + t * (s - v) / (r * c) },
      messages: { empty: 'Your curve starts at zero. The plates already hold charge at the switch.',
        tangent: 'That is a single Euler step. The current changes throughout the interval.' } }),

  problem('circuits', 'kirchhoff', 'Reconstruct a voltage from two decay modes',
    'Two equal capacitors share grounded lower plates. Their upper nodes start at a and b volts. A resistor joins the nodes. Each node also has an identical leakage path to ground. Implement node_a(a, b, bridge, leak, t). Here bridge = 1/(RC) for the joining resistor and leak is the corresponding rate for each ground path, both in 1/s. A missing path has rate zero. Return the exact voltage at A after t seconds.',
    'a, b, bridge, leak, t', 'mean = (a + b) / 2 * math.exp(-leak * t)\n    half = (a - b) / 2 * math.exp(-(2 * bridge + leak) * t)\n    return mean + half',
    ['Draw the joining current leaving A and entering B. Draw a separate loss at each node.',
      'Add the two rate equations. Then subtract them. Which calculation makes the joining current disappear?',
      'Solve the two scalar decay equations. Rebuild A and check the cases a = b and bridge = 0.'],
    'The eigenvalues determine how quickly each mode changes. The initial voltages determine how much of each mode is present.',
    { fn: 'node_a', label: 'reconstructed node A', points: [[8, 2, 0.5, 0.25, 2], [0, 10, 1, 0, 0.5], [4, 4, 5, 2, 0.2], [5, -5, 1, 0.1, 1.5], [6, 2, 0, 0.5, 2], [3, 8, 1, 2, 0]],
      reference: (a, b, g, l, t) => Math.exp(-l * t) * (a + (b - a) * -Math.expm1(-2 * g * t) / 2),
      others: { single: (a, b, g, l, t) => Math.exp(-l * t) * (a + b + (a - b) * Math.exp(-g * t)) / 2,
        isolated: (a, b, g, l, t) => (a + b + (a - b) * Math.exp(-2 * g * t)) / 2 },
      messages: { single: 'The bridge changes both plates in opposite directions. Subtract their rates to find the missing factor.',
        isolated: 'This preserves the mean even with leakage. Follow charge through the two paths to ground.' } }),

  problem('oscillators', 'damped-motion', 'Find the first crossing at critical damping',
    'An unforced critically damped mass starts at x > 0 metres with signed velocity v in m/s. Its characteristic equation has a double root −rate, with rate > 0 in 1/s. Implement crossing(x, v, rate). Return the first positive time in seconds at which displacement vanishes, or −1 if it never does. Solve analytically so a very late crossing still counts.',
    'x, v, rate', 'slope = v + rate * x\n    return -x / slope if slope < 0 else -1',
    ['Separate an exponential from the remaining linear factor. Which factor can change sign?',
      'Differentiate the product at zero. The slope of the linear factor differs from v.',
      'Find the time at which the linear factor vanishes. Check for a positive time before dividing.'],
    'The displacement can cross once without oscillating. The threshold depends on both the starting displacement and the decay rate.',
    { fn: 'crossing', label: 'first zero', points: [[2, -7, 2], [1, -5, 5], [1, -4, 5], [0.5, 1, 1], [1, -1.001, 1], [3, -21, 3]],
      reference: (x, v, r) => -v > x * r ? 1 / (-v / x - r) : -1,
      others: { straight: (x, v) => v < 0 ? -x / v : -1, never: () => -1 },
      messages: { straight: 'This extends the initial tangent as a straight line. The exponential contributes to the initial derivative too.',
        never: 'Critical damping precludes repeated crossings. A sufficiently negative initial velocity can still give one.' } })
]
