import { choice } from './studio-defs.mjs'
import { intervalSlopes, slopeGraph } from './physics-visuals.mjs'
import { numericProblem, openStaxPhysics, mitElectromagnetism, waveform } from './physics-study.mjs'
import { codingTask } from './math-linear.mjs'

const id = 'physics-induction'
const flux = 'physics-magnetic-flux', change = 'physics-faraday-lenz', generation = 'physics-generator-transformer', light = 'physics-electromagnetic-waves'
export const inductionTask = numericProblem('physics-check-coil-reversal', id, change, 'Explain a pickup coil’s changing signal', [30, 0, -60], {
  prompt: 'A fixed 6-turn coil has the same signed flux per turn at a given instant. Positive flux points out of the page; positive emf runs counterclockwise as viewed from the front. Its flux per turn is [−10, −20, −20, +10] μWb at times [0, 2, 3, 6] ms. Assume a straight flux segment between each pair of readings. Use 1 μWb/ms = 1 mV. Enter the average signed emf on each successive interval as three whole numbers in mV, in time order.',
  reflection: 'Optional model check. Which interval has zero emf despite nonzero flux? Explain how the last sign follows from the change in flux.',
  category: 'signed-flux-rate',
  hints: ['Compute the flux difference separately on each interval, even if both endpoints are negative.', 'Divide by the width of that interval. Then apply the turn count and Lenz minus sign.'],
  explanation: 'The changes are −10, 0 and +30 μWb over 2, 1 and 3 ms. Multiplying the rates by −6 gives +30, 0 and −60 mV. The constant middle flux gives zero emf.'
})
export const lightTask = numericProblem('physics-transfer-radio-delay', id, light, 'Compare two signals crossing empty space', [3, 2, 1], {
  kind: 'transfer',
  prompt: 'Two vacuum radio signals share the same path, one at 100 MHz and one at 150 MHz. The path is 300 km long. Use c = 3 × 10⁸ m/s, 1 MHz = 10⁶ Hz, and 1 km = 1000 m. Enter [wavelength of the 100 MHz signal in m, wavelength of the 150 MHz signal in m, travel time for either signal in ms] as whole numbers.',
  category: 'vacuum-wave-speed',
  hints: ['Both signals propagate at c in this model. First compute what changes when frequency changes.'],
  explanation: 'Dividing the same speed by 100 MHz and 150 MHz gives 3 m and 2 m. The 300 km path takes 0.001 s = 1 ms for both.'
})

export const inductionLab = { ...codingTask('physics-induction-emf-lab', id, change, 'lab',
  'Estimate signed emf from a sampled flux log',
  'Implement coil_emf(turns, readings). Turns is a positive integer. Each row is [time_ms, flux_uWb_per_turn], with whole-number times increasing strictly and signed whole-number flux. Use the same sign convention for both readings in a pair. Return one average signed emf in millivolts per interval, in chronological order, rounded to six decimal places. Return [] for fewer than two readings. 1 μWb/ms = 1 mV.',
  'def coil_emf(turns, readings):\n    result = []\n    for (t0, phi0), (t1, phi1) in zip(readings, readings[1:]):\n        # Measure how much flux changes per turn over the actual interval.\n        pass\n    return result',
  'def coil_emf(turns, readings):\n    return [round(-turns * (phi1 - phi0) / (t1 - t0), 6)\n            for (t0, phi0), (t1, phi1) in zip(readings, readings[1:])]',
  [['coil_emf', [10, [[0, 4], [2, 8], [5, 8], [7, 2]]], [-20, 0, 30], 'Rise, plateau, and reversal', 'The change is positive, zero, then negative. The emf reverses each nonzero sign.'],
    ['coil_emf', [2, [[2, -3], [5, -2], [9, -3]]], [-0.666667, 0.5], 'Unequal widths and fractional readings', 'Use 3 ms then 4 ms; the absolute flux stays negative throughout.'],
    ['coil_emf', [1, [[0, 25], [40000, 24]]], [0.000025], 'Slow change near zero', 'A small positive emf can differ from zero.'],
    ['coil_emf', [3, [[9, 6]]], [], 'One reading', 'One sample has no interval.'],
    ['coil_emf', [1, []], [], 'Empty log', 'There is no change to measure.']],
  ['Look at an interval where flux stays high but does not change. What should it report?', 'Compute Δflux ÷ Δtime at one pair, then multiply by −turns.'],
  'The average emf depends on the signed change and the width of each interval. Flux itself is not the emf.'), optional: true }

const emfSamples = [[0, 4], [2, 8], [5, 8], [7, 2]]
const turns = 10
const intervals = intervalSlopes(emfSamples, -turns)
const fluxGraph = { ...waveform('Signed flux per turn', 'Flux rises from 4 to 8 μWb by 2 ms, stays at 8 until 5 ms, then falls to 2 at 7 ms.',
  'Time (ms)', 'Flux per turn (μWb)', [0, 2, 5, 7], [0, 2, 4, 6, 8],
  [{ label: 'Straight segments between samples', points: emfSamples }]), dots: emfSamples }
const emfGraph = slopeGraph(intervals, { caption: 'Signed induced emf in all 10 turns',
  description: 'Minus 20 mV during the rise, zero during the plateau, and plus 30 mV during the fall.',
  xLabel: 'Time (ms)', yLabel: 'Induced emf (mV)', quantity: 'Constant within each interval' }, [-30, -20, 0, 20, 30])
const signed = n => (n > 0 ? '+' + n : String(n).replace('-', '−'))
const intervalRow = ({ start, end, change, rate }) => [start + '–' + end, signed(change), String(end - start), signed(rate)]
const emfChoices = intervals.map(interval => {
  const { start, end, change, rate } = interval
  const guides = [{ x: start, label: 'Start' }, { x: end, label: 'End' }]
  return { id: String(start), label: start + ' to ' + end + ' ms', graph: { ...fluxGraph, guides }, secondaryGraph: { ...emfGraph, guides },
    explanation: 'Over ' + start + ' to ' + end + ' ms, flux per turn changes by ' + signed(change) + ' μWb in ' + (end - start) +
      ' ms. Applying the minus sign and ' + turns + ' turns gives ' + signed(rate) + ' mV.',
    table: { caption: 'Apply −10 × flux change ÷ interval width', columns: ['Time (ms)', 'Change (μWb per turn)', 'Width (ms)', 'Emf (mV)'],
      rows: [intervalRow(interval)] }
  }
})
export const inductionUnit = {
  id, title: 'Induction and electromagnetic waves', requires: ['physics-wave-motion', 'physics-magnetic-fields'],
  intro: 'Predict the sign of an induced voltage, explain how a changing flux powers a generator, and connect electric and magnetic fields to light.',
  before: 'Bring magnetic field direction, dot products or perpendicular components, and the idea of a signed rate of change. The optional links refresh each one.',
  practice: inductionTask.id,
  parts: [
    {
      id: flux, title: 'Project a magnetic field through an oriented area',
      lesson: [
        'Look at a thin loop edge-on. A field skimming along the face contributes no magnetic flux. A field straight through it contributes the most. Draw a perpendicular arrow called the normal. It marks which direction through the loop counts as positive.',
        'Predict before reading on. A flat loop of area 0.040 m² sits in a uniform 0.50 T field. The field points 30° above the plane. Choose the upward normal. Is the flux closer to half or nearly all of the largest possible value?',
        'The plane and its normal are 90° apart. Measure θ from the normal. The field is 30° from the plane, leaving 60° between the field and the chosen normal. The short vertical side of the triangle gives the component through the loop.',
        'Project onto the normal. The component is 0.50 T × cos 60° = 0.25 T. Multiplying by 0.040 m² gives +0.010 T·m², or +0.010 Wb. The maximum magnitude BA is 0.020 Wb, so the flux Φ is half the maximum.',
        'Test the angle choice by flattening the field until it lies in the plane. The normal angle becomes 90° and the flux vanishes. Using the plane angle in the cosine would predict maximum flux there and give 0.017 Wb in the original example. Reverse only the normal and the reading changes sign without changing the field.'
      ],
      prose: [
        'For a flat loop in a uniform magnetic field, Φ = BA cos θ, where θ is measured from the chosen normal, not from the plane. Flux is signed. If B points along the normal, Φ = +BA. If B points opposite to it, Φ = −BA. If B runs along the plane, Φ = 0. The weber (Wb) is a tesla times a square metre.',
        'Imagine a 0.020 m² loop with a uniform 0.30 T field. Start with B aligned with your normal, giving +0.006 Wb. Rotate the loop until B lies in its plane and the flux falls to zero. The field strength can stay fixed while the flux changes. A nonuniform field instead requires adding the normal contributions over the area.'
      ],
      math: ['Φ = B · A = BA cos θ for a uniform field over a flat loop'],
      worked: ['A new 0.020 m² loop sits in a uniform 0.30 T field. Its normal points directly against the field. What is the signed flux?', 'The angle from the normal is 180°, so the flux is −(0.30 T)(0.020 m²) = −0.006 Wb. Reversing the chosen normal would give +0.006 Wb.'],
      check: ['The field is parallel to the loop’s normal. What can change the flux if the field strength and angle are fixed?', ['The loop’s area', 'The wire material alone', 'Moving the loop within a region of identical uniform field'], 0, 'With B and the angle fixed, Φ is proportional to area.'],
      mistakes: {
        1: 'Magnetic flux Φ = BA cos θ depends purely on field, area, and orientation—not on whether the frame is copper or aluminium.',
        2: 'Translating a rigid loop inside an identical uniform field leaves B, A, and θ all unchanged, so flux stays constant.'
      },
      teaching: {
        predict: 'Keep the loop still and turn the field from the normal toward the plane and then past it. Where does the flux vanish? When does it become negative?',
        columns: ['Field orientation', 'Angle θ from normal n̂', 'cos θ', 'Signed flux Φ'],
        rows: [
          ['Along normal n̂', '0°', '+1', '+BA'],
          ['30° from loop plane', '60°', '+0.5', '+0.5 BA'],
          ['Lying in loop plane', '90°', '0', '0'],
          ['Opposite normal n̂', '180°', '−1', '−BA']
        ],
        experiment: {
          prompt: 'Verify normal-vs-plane angle conversion and reversing the chosen normal.',
          inputs: [
            {
              id: 'normal-vs-plane-angle',
              label: '30° from plane means 60° from normal (cos 60° = 0.5)',
              code: 'from math import cos, radians\nb, area = 0.50, 0.040\nfor deg_from_normal in [0, 60, 90]:\n    print(deg_from_normal, round(b * area * cos(radians(deg_from_normal)), 4))',
              observed: '0 0.02\n60 0.01\n90 0.0',
              explanation: 'A field lying in the loop plane (θ = 90° from normal) sends zero magnetic lines through the loop.'
            },
            {
              id: 'flip-normal',
              label: 'Reversing normal (θ = 180°) flips flux sign',
              code: 'from math import cos, radians\nfor deg in [0, 180]:\n    print(deg, round(0.30 * 0.020 * cos(radians(deg)), 4))',
              observed: '0 0.006\n180 -0.006',
              explanation: 'Flux is signed relative to the chosen normal direction.'
            }
          ]
        },
        reflection: {
          question: 'When can you NOT compute magnetic flux simply by multiplying B · A · cos θ?',
          answer: 'Whenever the magnetic field varies significantly across the area or the surface is curved, you must divide the surface into small flat patches and sum B_⊥ ΔA.'
        }
      },
      bridge: 'flux-dot',
      source: mitElectromagnetism('Chapter 10, §10.1 Magnetic flux and changing flux', 'cha10faraday_law')
    },
    {
      id: change, title: 'Predict when induced emf reverses or vanishes',
      lesson: [
        'A magnet can induce a brief voltage, called an electromotive force or emf, as it enters a coil and again as it leaves. Can two pulses of different heights have zero average voltage over the whole trip? Compare the area of each pulse on a voltage–time graph.',
        'Predict before reading on. View a 50-turn coil from the front. Choose outward flux and counterclockwise emf as positive. A magnet raises flux per turn from zero to +2.0 mWb in 0.10 s, then returns it to zero in 0.20 s. Sketch the average emf over each interval.',
        'All N = 50 turns see the same change in flux Φ. On entry, convert 2.0 mWb to 0.0020 Wb and divide by 0.10 s. The slope is +0.020 Wb/s. Faraday’s minus sign gives −50 × 0.020 = −1.0 V. In a closed resistive coil a clockwise current produces an inward field opposing the rise.',
        'On withdrawal the slope is −0.0020 Wb / 0.20 s = −0.010 Wb/s. The emf is +0.50 V. A counterclockwise current now supports the fading outward flux. In each case the induced field opposes the change in flux. This is Lenz’s law.',
        'Multiply each average voltage by its duration. The signed areas are −0.10 and +0.10 V·s. They sum to zero because the flux returns to its starting value. A closed resistive coil still warms up because power depends on current squared. The work of moving the magnet against the magnetic force supplies that energy.'
      ],
      prose: [
        'The average induced electromotive force (emf) around an N-turn loop is −NΔΦ/Δt when each turn links the same flux. Current direction depends on the circuit. In a closed resistive coil the induced current produces a field opposing the change in flux; in an open coil a changing flux can induce a voltage without a sustained loop current.',
        'Choose the outward normal so the positive sense around the loop is counterclockwise as seen from the front. Increasing outward flux drives a clockwise current in a simple closed resistive loop. Decreasing outward flux drives counterclockwise current, reinforcing the outward field as it falls. A large but steady flux produces no emf.',
        'For the ten-turn example, the flux per turn goes from +4 to +8 μWb in 2 ms, then stays at +8 for 3 ms and falls to +2 in 2 ms. Use each interval’s flux change and width. A straight line between points makes the emf constant within that interval.'
      ],
      math: ['Average emf = −NΔΦ/Δt', '1 Wb/s = 1 V; 1 μWb/ms = 1 mV'],
      prediction: 'Predict the sign during the rise, the plateau, and the fall. In which interval is the flux positive and the emf zero?',
      graph: fluxGraph,
      investigation: {
        prompt: 'The coil has 10 turns. Viewed face-on, its chosen normal points out of the page and counterclockwise emf is positive. Every turn links the same flux. Choose a time interval and predict its emf sign before comparing.',
        label: 'Time interval', action: 'Reveal flux and emf', choices: emfChoices,
        caption: 'Start and End mark one interval on both time axes. Read the slope on the flux graph and the value on the emf graph. Flux uses μWb per turn and emf uses mV for the whole coil. Corners mark idealized abrupt slope changes.'
      },
      worked: ['The outward flux in a single loop drops by 6 μWb in 3 ms. Predict the average emf and current direction for a closed resistive loop.', 'The rate is −2 μWb/ms, giving +2 mV. The positive sense is counterclockwise from the front, producing an outward field while the original outward flux decreases.'],
      check: ['A magnet is held motionless relative to a fixed coil for a long time, with no other change. What does an ideal induced-emf sensor read?', ['A constant positive voltage', 'A constant negative voltage', 'Zero induced emf'], 2, 'The field can thread the coil without producing an emf if the flux remains constant.'],
      mistakes: {
        0: 'A strong magnet sitting motionless produces large steady flux, NOT changing flux; ΔΦ/Δt = 0 gives zero induced emf.',
        1: 'Induced emf depends on the time rate of change −N ΔΦ/Δt, which vanishes when nothing is moving or varying.'
      },
      teaching: {
        predict: 'Try a 10-turn coil with outward flux per turn held at +8 μWb from 2 to 5 ms. Compare this interval with the rise just before it. When would a voltmeter show the larger magnitude?',
        columns: ['Interval (10 turns, outward n̂)', 'ΔΦ per turn (μWb)', 'Duration (ms)', 'Induced emf (mV)', 'Induced current sense'],
        rows: [
          ['0–2 ms (rising)', '+4', '2', '−20', 'Clockwise (opposes rise)'],
          ['2–5 ms (high plateau)', '0', '3', '0', 'None (steady flux)'],
          ['5–7 ms (falling)', '−6', '2', '+30', 'CCW (opposes drop)']
        ],
        experiment: {
          prompt: 'Verify steady-flux zero emf and check why averaging across a symmetric rise-and-fall window hides nonzero pulses.',
          inputs: [
            {
              id: 'steady-vs-changing',
              label: 'Large steady flux gives zero emf; fast pull gives larger emf',
              code: 'for n, dphi, dt in [(50, 0.0, 0.10), (50, 0.002, 0.10), (50, -0.002, 0.20)]:\n    print(dphi, dt, round(-n * dphi / dt, 2) + 0.0)',
              observed: '0.0 0.1 0.0\n0.002 0.1 -1.0\n-0.002 0.2 0.5',
              explanation: 'Zero change yields 0 V; halving duration doubles emf magnitude for the same total flux change.'
            },
            {
              id: 'hidden-reversal-window',
              label: 'Long 0–4 ms window hides −4 mV and +4 mV pulses',
              code: 'def phi(t): return t * (4 - t)\nfor a, b in [(0, 4), (0, 2), (2, 4)]:\n    print(a, b, -2 * (phi(b) - phi(a)) / (b - a))',
              observed: '0 4 0.0\n0 2 -4.0\n2 4 4.0',
              explanation: 'Because Φ(0) = Φ(4) = 0, a single average across 0–4 ms cancels out the −4 mV and +4 mV sub-intervals!'
            }
          ]
        },
        reflection: {
          question: 'When a loop is open-circuited (broken wire), does changing magnetic flux still induce an emf across the gap, and does energy dissipate?',
          answer: 'Yes, an open-circuit emf still appears across the terminals, while induced loop current is zero so no magnetic braking force or I²R heating occurs.'
        }
      },
      bridge: 'flux-rate',
      example: { label: 'Run the signed slope calculation', prediction: 'Which interval produces the largest magnitude signal?',
        code: 'samples = [[0, 4], [2, 8], [5, 8], [7, 2]]\nfor (a, f0), (b, f1) in zip(samples, samples[1:]):\n    print(b - a, -10 * (f1 - f0) / (b - a))',
        observed: '2 -20.0\n3 0.0\n2 30.0' },
      margin: { title: 'Faraday looked for the effect of change', text: 'In 1831 Faraday described induction in a secondary circuit when the current in a nearby circuit changed. The brief response at switching gives a way to distinguish a magnetic influence that is present from a flux that is changing.', source: ['Faraday · Experimental Researches in Electricity (1831), Royal Society Archives', 'https://makingscience.royalsociety.org/items/pt_20_4/paper-experimental-researches-in-electricity-by-m-michael-faraday'] },
      source: openStaxPhysics('23.2 Faraday’s law and Lenz’s law', '23-2-faradays-law-of-induction-lenzs-law')
    },
    {
      id: generation, title: 'Follow energy through a generator or transformer',
      lesson: [
        'A rotating generator changes the flux through its coils, turning mechanical work into electrical energy. A transformer lets us send the same power along a wire with much less heating. The key is to follow what must happen to current as voltage rises.',
        'Predict before reading on. At the sending end of a line, supply 10 kW at 1000 V, then at 10 000 V using an ideal transformer. The two wires together have 5 Ω resistance. Assume sinusoidal AC with voltage and current in phase and use RMS values. How much power reaches the load each time?',
        'The primary and secondary windings share changing magnetic flux. A secondary with ten times the turns develops ten times the voltage. With no losses in the transformer, power stays 10 000 W. Divide that by each sending voltage. The line currents are 10 A and 1 A.',
        'The same 5 Ω line dissipates I²R. The first case loses 10² × 5 = 500 W, leaving 9500 W for the load. The second loses 1² × 5 = 5 W, leaving 9995 W. A tenfold current reduction cuts this loss by a factor of one hundred.',
        'Check with voltage drops. The line drops 50 V at 10 A and 5 V at 1 A. Multiply the receiving voltages, 950 V and 9995 V, by the corresponding currents. Both power budgets close. A steady core flux would induce no secondary voltage.'
      ],
      prose: [
        'In a simple generator a coil rotates in a magnetic field. The flux depends on the angle of the normal, so continuous rotation makes the flux change sign each half turn and gives an alternating emf. When the flux reaches either extreme, its rate of change is momentarily zero. The largest emf occurs when the sinusoidal flux crosses zero, where its slope magnitude is greatest.',
        'In an ideal transformer both coils link the same changing core flux per turn. The ratio of secondary to primary voltage magnitudes equals the ratio of turn counts under ideal AC operation. In a loaded lossless transformer the input and output powers balance, so stepping up voltage steps down current. With a steady DC input there is no sustained change of flux and no sustained induced secondary voltage.'
      ],
      math: ['Ideal transformer: |V_secondary/V_primary| = N_secondary/N_primary'],
      worked: ['An ideal transformer has 100 primary turns, 25 secondary turns, and 12 V RMS applied to the primary. What is the secondary RMS voltage?', 'The ratio is 25/100 = 1/4, so the secondary voltage is 3 V RMS. “RMS” denotes the effective magnitude used for this AC comparison.'],
      check: ['The flux of a steadily rotating generator coil is at the top of a sine curve. At that instant what is its emf?', ['Largest positive', 'Largest negative', 'Zero'], 2, 'The curve’s instantaneous slope is zero at the peak.'],
      mistakes: {
        0: 'Flux is largest at the sine peak, which means its instantaneous slope dΦ/dt is momentarily ZERO!',
        1: 'Negative peak emf occurs later when flux drops steepest through zero, not at the flat crest of the flux curve.'
      },
      teaching: {
        predict: 'A transformer steps up a sinusoidal voltage by a factor of ten. Imagine the core flux becomes constant. What would the secondary voltmeter read once the change has ended?',
        columns: ['Device / Input', 'Core flux behavior', 'Secondary voltage V_s', 'Line loss (10 kW, 5 Ω)'],
        rows: [
          ['AC step-up (1000 -> 10,000 V)', 'Alternating dΦ/dt', '10× primary', 'Drops 500 W -> 5 W'],
          ['Steady DC input', 'Constant flux (dΦ/dt = 0)', '0 V steady', 'No AC transfer']
        ],
        experiment: {
          prompt: 'Verify 100× reduction in I²R line heating under 10× step-up and contrast AC vs steady DC.',
          inputs: [
            {
              id: 'step-up-line-loss',
              label: '1000 V vs 10 000 V cuts 5 Ω line loss 100×',
              code: 'p, r = 10000, 5\nfor v in [1000, 10000]:\n    i = p / v\n    print(v, i, i * i * r)',
              observed: '1000 10.0 500.0\n10000 1.0 5.0',
              explanation: 'Stepping voltage up 10× reduces transmission current 10× and cuts I²R resistive losses 100×.'
            },
            {
              id: 'ac-vs-dc-transformer',
              label: 'AC transforms by turn ratio; steady DC gives 0 V secondary',
              code: 'np, ns, vp = 100, 25, 12\nfor mode, dphi_dt in [("AC", 1), ("DC", 0)]:\n    print(mode, (vp * ns / np) if dphi_dt else 0.0)',
              observed: 'AC 3.0\nDC 0.0',
              explanation: 'Without changing flux dΦ/dt, a steady DC primary produces zero sustained output voltage.'
            }
          ]
        },
        reflection: {
          question: 'When a step-up transformer raises voltage 10×, why does it NOT violate energy conservation?',
          answer: 'A loaded ideal transformer steps current DOWN by the same factor of 10 so input power V_p I_p equals output power V_s I_s.'
        }
      },
      source: openStaxPhysics('23.7 Transformers', '23-7-transformers')
    },
    {
      id: light, title: 'Connect field waves to light and radio',
      lesson: [
        'A microwave and visible light can cross the same distance in vacuum in the same time. Imagine counting how many crests pass you during that trip. Which wave must fit more cycles into each metre?',
        'Predict before reading on. Compare a 2.45 GHz microwave with green light of wavelength 550 nm in vacuum. Which oscillates faster, and by about what factor? For a plane radio wave with peak electric field 3.0 V/m, predict the peak magnetic field.',
        'A gigahertz is a billion cycles per second. The wave travels one wavelength λ each cycle, so frequency f times λ gives the speed c. Divide the vacuum speed 3.00 × 10⁸ m/s by 2.45 × 10⁹ Hz. One microwave cycle spans 0.122 m, about 12 cm. One green cycle spans only 550 × 10⁻⁹ m.',
        'At equal speed the shorter wavelength gives the higher frequency. Dividing 0.122 m by 5.50 × 10⁻⁷ m gives about 220 000 green cycles per microwave cycle. The green frequency is about 5.45 × 10¹⁴ Hz. The two drawings use different distance scales.',
        'In a plane wave in vacuum the electric and magnetic fields peak together. Each is perpendicular to the other and to the direction of travel. Their amplitudes satisfy E = cB. Divide 3.0 V/m by 3.00 × 10⁸ m/s to get 1.0 × 10⁻⁸ T, or 10 nT. Even with these different numerical values, the two fields carry equal shares of the wave energy.'
      ],
      prose: [
        'In a linearly polarized plane wave in vacuum the E and B vectors are perpendicular to each other and to the direction of propagation. Their sinusoidal components reach their maxima and zeros together. If E points up and B out of the page at one instant, their right-hand cross product points right, the direction in which energy travels.',
        'Maxwell’s equations relate time-varying fields and their spatial changes. In empty space they allow travelling waves at c ≈ 3.00 × 10⁸ m/s. Like a string wave, a sinusoidal electromagnetic wave has v = fλ. It differs in what oscillates: the field values rather than the displacement of matter. Frequency distinguishes radio waves, infrared, visible light, and other regions of the spectrum; in vacuum they share the same speed.'
      ],
      math: ['λ = c/f in vacuum', 'For a plane wave in vacuum: |E| = c|B|'],
      worked: ['Predict the wavelength of a 200 MHz signal in vacuum using c = 3 × 10⁸ m/s.', 'Convert 200 MHz to 2 × 10⁸ Hz. Dividing c by this frequency gives 1.5 m. A 100 MHz signal in vacuum goes at the same speed and has twice the wavelength.'],
      check: ['Compare two vacuum radio waves. Which has the shorter wavelength?', ['The lower frequency wave', 'The higher frequency wave', 'Neither, because their speeds are equal'], 1, 'Each cycle takes less time at higher frequency, so at the same speed it covers less distance: λ = c/f.'],
      mistakes: {
        0: 'Because λ = c/f at constant c, lower frequency gives a LONGER wavelength, not shorter.',
        2: 'Equal vacuum speed c means wavelength and frequency are inversely proportional: higher frequency yields shorter wavelength.'
      },
      teaching: {
        predict: 'An FM radio signal in vacuum oscillates at 100 MHz. Before reading the table, rank the radio, microwave and green light by wavelength. Rank them again by speed.',
        columns: ['Vacuum EM wave', 'Frequency f', 'Wavelength λ = c/f', 'Speed in vacuum'],
        rows: [
          ['100 MHz FM radio', '1.0 × 10⁸ Hz', '3.0 m', '3.00 × 10⁸ m/s'],
          ['2.45 GHz microwave', '2.45 × 10⁹ Hz', '0.122 m', '3.00 × 10⁸ m/s'],
          ['550 nm green light', '5.45 × 10¹⁴ Hz', '5.5 × 10⁻⁷ m', '3.00 × 10⁸ m/s']
        ],
        experiment: {
          prompt: 'Compare microwave vs visible-light frequencies at speed c and verify |B| = |E|/c.',
          inputs: [
            {
              id: 'microwave-vs-green',
              label: 'Microwave (2.45 GHz) vs green light (550 nm) share speed c',
              code: 'c = 3.0e8\nprint("microwave lam (m):", round(c / 2.45e9, 3))\nprint("green f (Hz):", round(c / 550e-9 / 1e14, 2), "x 1e14")',
              observed: 'microwave lam (m): 0.122\ngreen f (Hz): 5.45 x 1e14',
              explanation: 'Green light oscillates over 200,000 times faster than 2.45 GHz microwaves while both travel at c.'
            },
            {
              id: 'field-amplitude-ratio',
              label: 'Magnetic amplitude |B| = |E|/c is tiny in teslas',
              code: 'c = 3.0e8\nfor e in [3.0, 6.0]:\n    print(e, e / c)',
              observed: '3.0 1e-08\n6.0 2e-08',
              explanation: 'Dividing E by c = 3 × 10⁸ gives tiny B values in teslas even though E and B carry equal energy density.'
            }
          ]
        },
        reflection: {
          question: 'How does an electromagnetic wave differ from sound when crossing empty space between the Sun and Earth?',
          answer: 'Sound requires matter (air/water/solid) to compress, whereas oscillating E and B fields regenerate each other via Maxwell\'s equations directly in vacuum.'
        }
      },
      margin: { title: 'Maxwell compared two measurements of speed', text: 'In Part VI of Maxwell’s 1865 paper, the wave speed calculated from electromagnetic quantities is compared with measurements of the speed of light. The match gave a reason to treat light as an electromagnetic wave and apply the same relations beyond visible light.', source: ['Maxwell · A Dynamical Theory of the Electromagnetic Field (1865), Part VI', 'https://library.si.edu/digital-library/book/dynamicaltheoryo00maxw'] },
      source: mitElectromagnetism('Chapter 13, §13.4 Plane electromagnetic waves', 'chapte13em_waves')
    }
  ],
  quiz: [
    { ...choice('physics-q-flux-angle', flux, 'A uniform field of fixed magnitude turns from parallel to a loop’s area normal to perpendicular to it. What happens to flux magnitude?', ['It falls to zero', 'It stays fixed', 'It doubles'], 0, 'Use the component along the area normal.'),
      mistakes: { 1: 'Flux Φ = BA cos θ depends on the angle θ from the normal: turning to 90° drops cos θ from 1 to 0.', 2: 'Turning perpendicular to the normal sends field lines parallel to the loop plane so zero lines thread it.' } },
    { ...choice('physics-q-lenz', change, 'The positive flux through a resistive loop is dropping. Which way is the induced field relative to the chosen positive normal?', ['Along it', 'Opposite it', 'There is no induced field'], 0, 'An induced field in the positive direction opposes a decrease in positive flux.'),
      mistakes: { 1: 'An induced field opposite the normal would make the outward flux fall even faster, violating Lenz\'s opposition to change.', 2: 'Whenever flux is actively changing in a closed resistive loop, an induced current creates an opposing magnetic field.' } },
    { ...choice('physics-q-transformer', generation, 'An ideal AC transformer has twice as many secondary as primary turns. How do the voltage magnitudes compare?', ['Secondary is half', 'They match', 'Secondary is double'], 2, 'The turns ratio sets the voltage ratio for shared changing flux.'),
      mistakes: { 0: 'Secondary voltage scales proportionally with secondary turns (V_s/V_p = N_s/N_p), so 2× turns gives 2× voltage.', 1: 'Turns ratio sets voltage ratio: equal voltages occur only when N_s = N_p.' } },
    { ...choice('physics-q-light-travel', light, 'In a vacuum plane wave, how are the electric field and direction of travel related?', ['Parallel', 'Perpendicular', 'They alternate between parallel and perpendicular'], 1, 'Electric and magnetic fields are transverse to propagation.'),
      mistakes: { 0: 'Sound in air is longitudinal, whereas vacuum electromagnetic waves are strictly transverse (E ⊥ B ⊥ direction of travel).', 2: 'E and B oscillate in size and reverse sign while staying perpendicular to propagation at every instant.' } }
  ]
}
